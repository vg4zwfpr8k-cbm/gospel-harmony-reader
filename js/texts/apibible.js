// apibible.js - API.Bible client (ARCHITECTURE §4).
//
// - abListBibles(key): the user's Bibles; only those matching an APPROVED translation entry
//   (TRANSLATIONS.apiBibleMatch + review status) are selectable, the rest are listed as
//   "not reviewed for this app".
// - abPassage(): GET /bibles/{id}/passages/{passageId}; canonical check = data.id must equal
//   the requested passage id (and data.bibleId the requested Bible); otherwise 'mismatch'
//   and no text. data.copyright is returned for display.
// - FUMS (fair-use reporting, required for web apps by the API.Bible Terms): in a browser the
//   official tracker https://pkg.api.bible/fumsV3.min.js is loaded on first use (the only
//   third-party script, allowed by the owner's brief and the CSP) and fums('trackView', token)
//   is called for every displayed response. If the tracker cannot load, or outside a browser
//   (tests), the documented manual beacon GET https://fums.api.bible/f3?... is sent instead.
// - Usage counted per key fingerprint per calendar month (limit 5,000).
//
// Test seams (opts): fetch, storage, now, cache, doc, baseUrl, sessionId, translations, isPublished.

import { BOOKS, validateRange, normalizeRange, toApiBiblePassageId, countVerses } from '../refs.js';
import { sanitizePassageHtml } from '../sanitize.js';
import { TRANSLATIONS } from '../../translations.js';
import { isPublished } from '../review.js';
import {
  VerseLRU, UsageStore, defaultStorage, fail, classifyStatus, keyFingerprint, deviceId, randomId,
} from './cache.js';

export const AB_BASE = 'https://rest.api.bible/v1';
export const AB_FUMS = 'https://fums.api.bible/f3';
export const AB_MONTH_LIMIT = 5000;
const AB_CACHE_AGE_MS = 14 * 24 * 3600 * 1000;

let sharedCache = null;
let pageSession = null;
const cacheOf = (opts) => opts.cache || (sharedCache ||= new VerseLRU(500, AB_CACHE_AGE_MS));
const usageOf = (opts) => new UsageStore(opts.storage || defaultStorage(), opts.now || (() => Date.now()));
const sessionOf = (opts) => opts.sessionId || (pageSession ||= randomId(16));

export function abReset() { sharedCache?.clear(); sharedCache = null; }

/** {month: requests this calendar month, limit} for the key (all keys when omitted). */
export function abUsage(key, opts = {}) {
  return { month: usageOf(opts).abCount(key ? keyFingerprint(key) : undefined), limit: AB_MONTH_LIMIT };
}

async function call(key, path, opts) {
  const usage = usageOf(opts);
  const fp = keyFingerprint(key);
  if (usage.abCount(fp) >= AB_MONTH_LIMIT) return fail('quota', 'limit: 5,000 per month');
  usage.abRecord(fp);
  const doFetch = opts.fetch || globalThis.fetch;
  let res;
  try {
    res = await doFetch(`${opts.baseUrl || AB_BASE}${path}`, { headers: { 'api-key': key }, credentials: 'omit', cache: 'no-store' });
  } catch {
    return fail('offline', 'request did not complete');
  }
  const code = classifyStatus(res.status);
  if (code) return fail(code, `HTTP ${res.status}`);
  let json;
  try { json = await res.json(); } catch { return fail('server', 'unreadable response'); }
  return { ok: true, json };
}

/** Which approved translation (if any) a Bible from the API.Bible list corresponds to. */
export function matchBible(bible, translations = TRANSLATIONS, published = isPublished) {
  // Match on the abbreviation fields only (exact patterns in translations.js), never on free-text names.
  const names = [bible.abbreviation, bible.abbreviationLocal].filter(Boolean);
  for (const t of translations) {
    if (t.source !== 'api-bible' || !(t.apiBibleMatch instanceof RegExp)) continue;
    if (names.some((n) => t.apiBibleMatch.test(n))) {
      return { translationId: t.id, selectable: t.available !== false && Boolean(published(t.reviewKey)) };
    }
  }
  return null;
}

/**
 * List the key's Bibles. Resolves
 * { ok:true, bibles:[{id, abbreviation, name, language, copyright, translationId|null, selectable, reason}] }
 * where reason is 'not-reviewed' for Bibles with no approved translation entry.
 */
export async function abListBibles(key, opts = {}) {
  if (!key) return fail('missing-key');
  const res = await call(key, '/bibles?include-full-details=true', opts);
  if (!res.ok) return res;
  const list = res.json && res.json.data;
  if (!Array.isArray(list)) return fail('server', 'unexpected list shape');
  const bibles = list.map((b) => {
    const m = matchBible(b, opts.translations || TRANSLATIONS, opts.isPublished || isPublished);
    return {
      id: b.id, abbreviation: b.abbreviation || b.abbreviationLocal || '', name: b.nameLocal || b.name || '',
      language: (b.language && (b.language.name || b.language.id)) || '', copyright: b.copyright || '',
      translationId: m ? m.translationId : null,
      selectable: Boolean(m && m.selectable),
      reason: m ? (m.selectable ? null : 'not-approved') : 'not-reviewed',
    };
  });
  return { ok: true, bibles };
}

/** Saved Bible metadata (copyright) older than this is fetched again (API.Bible: keep it current). */
export const AB_META_MAX_AGE_MS = 14 * 24 * 3600 * 1000;

/** True when any saved selection has no fetchedAt or one older than AB_META_MAX_AGE_MS. */
export function abSelectionsStale(selections, now = Date.now()) {
  return (selections || []).some((s) => !Number.isFinite(s.fetchedAt) || now - s.fetchedAt > AB_META_MAX_AGE_MS);
}

/**
 * Re-read the reader's saved Bibles from API.Bible (one list call): copyright, abbreviation and name are
 * replaced by the current values and fetchedAt is set; a Bible that is listed but no longer matches an
 * approved translation is dropped. A Bible missing from the list (possibly a partial answer) is kept
 * unchanged, without a new fetchedAt, so it is checked again next time.
 * Resolves { ok:true, bibles, dropped:[abbr|bibleId], missing:[abbr|bibleId] } or a failure.
 */
export async function abRefreshSelections(key, selections, opts = {}) {
  const list = selections || [];
  if (!key || !list.length) return { ok: true, bibles: list, dropped: [], missing: [] };
  const res = await abListBibles(key, opts);
  if (!res.ok) return res;
  const now = (opts.now || (() => Date.now()))();
  const bibles = [];
  const dropped = [];
  const missing = [];
  for (const s of list) {
    const b = res.bibles.find((x) => x.id === s.bibleId);
    if (!b) { missing.push(s.abbr || s.bibleId); bibles.push(s); continue; }
    if (!b.selectable || b.translationId !== s.translationId) { dropped.push(s.abbr || s.bibleId); continue; }
    bibles.push({ ...s, abbr: b.abbreviation, name: b.name, copyright: b.copyright, fetchedAt: now });
  }
  return { ok: true, bibles, dropped, missing };
}

export const AB_FUMS_SCRIPT = 'https://pkg.api.bible/fumsV3.min.js';
let fumsState = 'idle'; // idle | loading | ready | failed

/** Load the official FUMS tracker once; tokens reported before it loads are queued by its stub. */
function loadFumsTracker(doc) {
  const w = doc.defaultView || globalThis;
  if (!w.fums) {
    w.fumsData = w.fumsData || [];
    w.fums = function fumsStub() { w.fumsData.push(arguments); };
  }
  if (fumsState !== 'idle') return;
  fumsState = 'loading';
  const s = doc.createElement('script');
  s.src = AB_FUMS_SCRIPT;
  s.async = true;
  s.addEventListener('load', () => { fumsState = 'ready'; });
  s.addEventListener('error', () => {
    fumsState = 'failed';
    // Report the queued views with the manual beacon so no displayed passage goes unreported.
    for (const args of w.fumsData.splice(0)) if (args[0] === 'trackView') manualBeacon(args[1], {});
  });
  doc.head.appendChild(s);
}

/** Report a displayed response to FUMS (fire and forget, errors ignored). */
export function fumsBeacon(token, opts = {}) {
  if (!token) return;
  const doc = opts.doc || globalThis.document;
  if (!opts.fetch && doc && doc.head && fumsState !== 'failed') {
    loadFumsTracker(doc);
    (doc.defaultView || globalThis).fums('trackView', token);
    return;
  }
  manualBeacon(token, opts);
}

/** The documented manual FUMS beacon. */
function manualBeacon(token, opts) {
  const doFetch = opts.fetch || globalThis.fetch;
  const url = `${AB_FUMS}?t=${encodeURIComponent(token)}&dId=${encodeURIComponent(deviceId(opts.storage || defaultStorage()))}`
    + `&sId=${encodeURIComponent(sessionOf(opts))}`;
  try {
    Promise.resolve(doFetch(url, { mode: 'no-cors', credentials: 'omit' })).catch(() => {});
  } catch { /* ignore */ }
}

/**
 * One range of one Gospel from one Bible. Resolves the getPassage "html" shape:
 *   { ok:true, kind:'html', fragments:[{range, fragment, canonical}], notice: <data.copyright>, link:'https://api.bible' }
 * or a failure result; on id mismatch no text is returned.
 */
export async function abPassage(key, bibleId, gospel, range, opts = {}) {
  if (!key) return fail('missing-key');
  if (!bibleId || !BOOKS[gospel]) return fail('not-found', 'bad request');
  const v = validateRange(gospel, range);
  if (!v.ok) return fail('not-found', v.error);
  const norm = normalizeRange(range);
  const passageId = toApiBiblePassageId(gospel, norm);
  const o = {
    verseNumbers: opts.verseNumbers === undefined ? true : Boolean(opts.verseNumbers),
    headings: opts.headings === undefined ? true : Boolean(opts.headings),
    footnotes: opts.footnotes === undefined ? true : Boolean(opts.footnotes),
  };
  const cache = cacheOf(opts);
  const ck = `ab|${bibleId}|${passageId}|${+o.verseNumbers}${+o.headings}${+o.footnotes}`;
  const doc = opts.doc || globalThis.document;
  const out = (e) => {
    fumsBeacon(e.fums, opts); // every display reports usage
    return {
      ok: true, kind: 'html', notice: e.copyright || null, link: 'https://api.bible',
      fragments: [{ range: norm, fragment: sanitizePassageHtml(e.html, doc), canonical: e.canonical }],
    };
  };
  const hit = cache.get(ck);
  if (hit) return out(hit);

  const qs = new URLSearchParams({
    'content-type': 'html',
    'include-notes': String(o.footnotes),
    'include-titles': String(o.headings),
    'include-chapter-numbers': 'false',
    'include-verse-numbers': String(o.verseNumbers),
    'include-verse-spans': 'false',
  });
  const res = await call(key, `/bibles/${encodeURIComponent(bibleId)}/passages/${encodeURIComponent(passageId)}?${qs}`, opts);
  if (!res.ok) return res;
  const d = res.json && res.json.data;
  if (!d || d.id !== passageId || (d.bibleId && d.bibleId !== bibleId) || typeof d.content !== 'string') {
    return fail('mismatch', `asked for ${passageId}, received ${d && d.id}`);
  }
  const entry = {
    html: d.content, canonical: d.reference || d.id, copyright: d.copyright || '',
    fums: res.json.meta && res.json.meta.fumsToken,
  };
  cache.set(ck, entry, countVerses(gospel, [norm]));
  return out(entry);
}

/** Check the key with the cheapest call (the Bible list). Resolves {ok, messageKey}. */
export async function abTestKey(key, opts = {}) {
  if (!key) return { ok: false, messageKey: 'error.missing-key' };
  const res = await call(key, '/bibles?include-full-details=false', opts);
  if (!res.ok) return { ok: false, messageKey: res.messageKey };
  return Array.isArray(res.json && res.json.data) ? { ok: true, messageKey: 'key.ok' } : { ok: false, messageKey: 'error.server' };
}
