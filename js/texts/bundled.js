// texts/bundled.js - bundled text loader (§2.6, §4 "Bundled").
// Each data/texts/<id>/<gospel>.json is fetched once and kept in memory (the service worker
// keeps a copy for offline use). Verses are returned exactly as stored: no text is changed.

import { expandRange, validateRange } from '../refs.js';

const books = new Map(); // `${id}/${gospel}` -> Promise<json>

function bookUrl(tr, gospel) {
  const path = tr.path || `data/texts/${tr.id}/`;
  return new URL(`../../${path.replace(/^\/+/, '')}${path.endsWith('/') ? '' : '/'}${gospel}.json`, import.meta.url);
}

function fail(code, detail) {
  return { ok: false, code, messageKey: `error.${code}`, detail: detail ?? null };
}

/** Fetch (once) the JSON book for a bundled translation. Rejects with {code}. */
export function loadBundledBook(tr, gospel) {
  const k = `${tr.id}/${gospel}`;
  if (!books.has(k)) {
    const p = (async () => {
      let res;
      try {
        res = await fetch(bookUrl(tr, gospel));
      } catch {
        throw { code: globalThis.navigator?.onLine === false ? 'offline' : 'network' };
      }
      if (res.status === 404) throw { code: 'not-found', detail: `HTTP 404 ${tr.id}/${gospel}` };
      if (!res.ok) throw { code: 'server', detail: `HTTP ${res.status}` };
      let json;
      try { json = await res.json(); } catch { throw { code: 'server', detail: 'unreadable file' }; }
      if (!json || typeof json.verses !== 'object') throw { code: 'server', detail: 'unexpected file shape' };
      return json;
    })();
    p.catch(() => books.delete(k)); // allow a retry after a failure
    books.set(k, p);
  }
  return books.get(k);
}

/**
 * Passage from a bundled translation in the getPassage 'bundled' shape:
 * { ok, translationId, abbr, label, gospel, ranges, kind:'bundled', verses:[{key,t,h?,p?,f?}], absent:[{ref,reason}], notice, link }
 */
export async function bundledPassage(tr, gospel, ranges) {
  for (const r of ranges) {
    const v = validateRange(gospel, r);
    if (!v.ok) return fail('not-found', v.error);
  }
  let book;
  try {
    book = await loadBundledBook(tr, gospel);
  } catch (e) {
    return fail(e && e.code ? e.code : 'network', e && e.detail);
  }
  const absentList = Array.isArray(book.absent) ? book.absent : [];
  const verses = [];
  const absent = [];
  for (const r of ranges) {
    for (const key of expandRange(gospel, r)) {
      const v = book.verses[key];
      if (v && typeof v.t === 'string') {
        verses.push({ key, t: v.t, h: v.h, p: v.p, f: Array.isArray(v.f) ? v.f : undefined, range: r });
      } else {
        const a = absentList.find((x) => x && x.ref === key);
        absent.push({ ref: key, reason: a && typeof a.reason === 'string' ? a.reason : '' });
      }
    }
  }
  if (!verses.length) return fail('not-found', 'no verses in this text for the requested range');
  return {
    ok: true, translationId: tr.id, abbr: tr.abbr, label: tr.name, gospel, ranges,
    kind: 'bundled', verses, absent, notice: tr.notice || null, link: tr.noticeUrl || null,
  };
}

/** Forget loaded books (used after a translation data update). */
export function clearBundled() { books.clear(); }
