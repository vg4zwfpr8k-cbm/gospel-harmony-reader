// esv.js - Crossway ESV API client (ARCHITECTURE §4).
//
// Terms honoured here: 1 request at a time, >= 1100 ms apart; refuse before exceeding
// 60/min, 1,000/h, 5,000/day (counters persisted per key fingerprint); at most 500 verses
// per query; in-memory cache of at most 500 verses (never persisted); the returned "(ESV)"
// mark is kept (the sanitiser keeps every text node); the passage is only shown when the
// API's canonical reference matches what was asked for. Text is never sent anywhere else.
//
// Test seams (all optional, in `opts`): fetch, storage, now, sleep, throttle, cache, doc, baseUrl.

import { BOOKS, normalizeRange, validateRange, countVerses, toEsvQuery, allVerses } from '../refs.js';
import { sanitizePassageHtml } from '../sanitize.js';
import {
  VerseLRU, createThrottle, UsageStore, defaultStorage, fail, classifyStatus,
  keyFingerprint, normalizeRefForCompare,
} from './cache.js';

export const ESV_BASE = 'https://api.esv.org/v3/passage/html/';
export const ESV_LIMITS = { minute: 60, hour: 1000, day: 5000 };
export const ESV_MAX_VERSES = 500;

/** Crossway: at most 500 verses or half of the book, whichever is less (per query and per page). */
export function esvMaxVerses(gospel) {
  return Math.min(ESV_MAX_VERSES, Math.floor(allVerses(gospel).length / 2));
}

let sharedThrottle = null;
let sharedCache = null;
const throttleOf = (opts) => opts.throttle || (sharedThrottle ||= createThrottle({ minGapMs: 1100 }));
const cacheOf = (opts) => opts.cache || (sharedCache ||= new VerseLRU(ESV_MAX_VERSES));
const usageOf = (opts) => new UsageStore(opts.storage || defaultStorage(), opts.now || (() => Date.now()));

/** Reset module-level cache/throttle (tests, and "forget cached text" in settings). */
export function esvReset() { sharedThrottle = null; sharedCache?.clear(); sharedCache = null; }

/** {minute, hour, day, limits} for the key (all keys when omitted). */
export function esvUsage(key, opts = {}) {
  const c = usageOf(opts).esvCounts(key ? keyFingerprint(key) : undefined);
  return { ...c, limits: { ...ESV_LIMITS } };
}

function flag(v, dflt = true) { return v === undefined ? dflt : Boolean(v); }

function buildUrl(base, query, o) {
  const p = new URLSearchParams({
    q: query,
    'include-passage-references': 'false',
    'include-short-copyright': 'true',
    'include-copyright': 'false',
    'include-audio-link': 'false',
    'include-chapter-numbers': 'false',
    'include-verse-numbers': String(o.verseNumbers),
    'include-headings': String(o.headings),
    'include-footnotes': String(o.footnotes),
    'include-footnote-body': String(o.footnotes),
  });
  return `${base}?${p.toString()}`;
}

/** Send one throttled request. Returns {ok:true, json} or a failure result. */
async function request(key, url, opts) {
  const usage = usageOf(opts);
  const fp = keyFingerprint(key);
  const doFetch = opts.fetch || globalThis.fetch;
  return throttleOf(opts).run(async () => {
    const c = usage.esvCounts(fp); // counted when the request actually starts
    if (c.minute >= ESV_LIMITS.minute) return fail('rate', 'limit: 60 per minute');
    if (c.hour >= ESV_LIMITS.hour) return fail('rate', 'limit: 1,000 per hour');
    if (c.day >= ESV_LIMITS.day) return fail('rate', 'limit: 5,000 per day');
    usage.esvRecord(fp);
    let res;
    try {
      res = await doFetch(url, { headers: { Authorization: `Token ${key}` }, credentials: 'omit', cache: 'no-store' });
    } catch {
      // Crossway answers a refused key (401/403) without CORS headers, so the browser reports it as a failed
      // request, the same as no connection (checked 2026-12-06). "Offline" only when the browser says so;
      // otherwise the key is the likely cause.
      const online = 'online' in opts ? opts.online : globalThis.navigator?.onLine;
      return online === false ? fail('offline', 'request did not complete')
        : fail('esv-no-answer', 'request failed while online (a refused key looks like this)');
    }
    const code = classifyStatus(res.status);
    if (code) return fail(code, `HTTP ${res.status}`);
    let json;
    try { json = await res.json(); } catch { return fail('server', 'unreadable response'); }
    return { ok: true, json };
  });
}

/**
 * Fetch ranges of one Gospel. Returns the getPassage "html" shape without translation labels:
 *   { ok:true, kind:'html', fragments:[{range, fragment, canonical}], notice:null, link }
 * or { ok:false, code, messageKey, detail }. On a canonical mismatch NO text is returned.
 */
export async function esvPassage(key, gospel, ranges, opts = {}) {
  if (!key) return fail('missing-key');
  if (!BOOKS[gospel] || !Array.isArray(ranges) || !ranges.length) return fail('not-found', 'bad request');
  for (const r of ranges) {
    const v = validateRange(gospel, r);
    if (!v.ok) return fail('not-found', v.error);
  }
  const norm = ranges.map(normalizeRange);
  const cap = esvMaxVerses(gospel);
  if (countVerses(gospel, norm) > cap) return fail('unavailable', `more than ${cap} verses`);

  const o = { verseNumbers: flag(opts.verseNumbers), headings: flag(opts.headings), footnotes: flag(opts.footnotes) };
  const flags = `${+o.verseNumbers}${+o.headings}${+o.footnotes}`;
  const cache = cacheOf(opts);
  const cacheKey = (r) => `esv|${gospel}|${r}|${flags}`;
  const link = 'https://www.esv.org';
  const doc = opts.doc || globalThis.document;
  const build = (items) => ({
    ok: true, kind: 'html', notice: null, link,
    fragments: items.map((it) => ({ range: it.range, fragment: sanitizePassageHtml(it.html, doc), canonical: it.canonical })),
  });

  const cached = norm.map((r) => cache.get(cacheKey(r)));
  if (cached.every(Boolean)) return build(cached);

  const query = toEsvQuery(gospel, norm);
  const res = await request(key, buildUrl(opts.baseUrl || ESV_BASE, query, o), opts);
  if (!res.ok) return res;
  const { passages, passage_meta: meta } = res.json || {};
  if (!Array.isArray(passages) || !Array.isArray(meta) || passages.length !== norm.length || meta.length !== norm.length) {
    return fail('mismatch', 'response does not match the request');
  }
  const items = [];
  for (let i = 0; i < norm.length; i++) {
    const want = normalizeRefForCompare(`${BOOKS[gospel].esv} ${norm[i]}`);
    const got = normalizeRefForCompare(meta[i] && meta[i].canonical);
    if (typeof passages[i] !== 'string' || want !== got) {
      return fail('mismatch', `asked for ${BOOKS[gospel].esv} ${norm[i]}, received ${meta[i] && meta[i].canonical}`);
    }
    items.push({ range: norm[i], html: passages[i], canonical: meta[i].canonical });
  }
  items.forEach((it) => cache.set(cacheKey(it.range), it, countVerses(gospel, [it.range])));
  return build(items);
}

/**
 * Check that a key works with one small request; the returned text is discarded.
 * Resolves {ok, messageKey}: 'key.ok' on success, 'error.<code>' otherwise.
 */
export async function esvTestKey(key, opts = {}) {
  if (!key) return { ok: false, messageKey: 'error.missing-key' };
  const url = buildUrl(opts.baseUrl || ESV_BASE, `${BOOKS.john.esv} 1:1`,
    { verseNumbers: false, headings: false, footnotes: false });
  const res = await request(key, url, opts);
  if (!res.ok) return { ok: false, messageKey: res.messageKey };
  return Array.isArray(res.json && res.json.passages)
    ? { ok: true, messageKey: 'key.ok' } : { ok: false, messageKey: 'error.server' };
}
