// cache.js - shared helpers for the two API text clients (esv.js, apibible.js):
//   VerseLRU        verse-counted in-memory LRU cache (ESV terms: at most 500 verses, memory only)
//   createThrottle  serialises requests and keeps a minimum gap between them
//   UsageStore      persisted request counters (localStorage key 'ghr.usage', per key fingerprint)
//   memoryStorage / defaultStorage   small storage adapters (inject one in tests)
//   fail / classifyStatus / randomId / deviceId   small shared utilities
// Nothing here ever touches Scripture text; values are stored as given.

import { sha256Hex } from '../sha256.js';

// ---------- storage adapters ----------
/** In-memory storage with the localStorage subset used here. */
export function memoryStorage(initial = {}) {
  const m = new Map(Object.entries(initial));
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

/** localStorage when usable, otherwise an in-memory fallback. */
export function defaultStorage() {
  try {
    const s = globalThis.localStorage;
    if (s) return s;
  } catch { /* blocked */ }
  return memoryStorage();
}

// ---------- verse-counted LRU ----------
export class VerseLRU {
  /** @param maxVerses total verses kept; @param maxAgeMs optional expiry (0/undefined = none) */
  constructor(maxVerses = 500, maxAgeMs = 0, now = () => Date.now()) {
    this.maxVerses = maxVerses;
    this.maxAgeMs = maxAgeMs;
    this.now = now;
    this.map = new Map(); // key -> { value, verses, at }; Map order = recency (oldest first)
    this._verses = 0;
  }
  get verses() { return this._verses; }
  get size() { return this.map.size; }
  has(key) { return this.get(key) !== undefined; }
  get(key) {
    const e = this.map.get(key);
    if (!e) return undefined;
    if (this.maxAgeMs && this.now() - e.at > this.maxAgeMs) { this._drop(key); return undefined; }
    this.map.delete(key); this.map.set(key, e); // most recent
    return e.value;
  }
  /** Store value counting `verseCount` verses; evicts the least recently used. Items larger than the cap are not kept. */
  set(key, value, verseCount = 1) {
    if (this.map.has(key)) this._drop(key);
    if (verseCount > this.maxVerses) return false;
    this.map.set(key, { value, verses: verseCount, at: this.now() });
    this._verses += verseCount;
    while (this._verses > this.maxVerses) this._drop(this.map.keys().next().value);
    return true;
  }
  clear() { this.map.clear(); this._verses = 0; }
  _drop(key) {
    const e = this.map.get(key);
    if (e) { this._verses -= e.verses; this.map.delete(key); }
  }
}

// ---------- throttle ----------
/**
 * One request at a time, at least minGapMs between the start of consecutive requests.
 * run(fn) resolves with fn()'s result. now/sleep are injectable for tests.
 */
export function createThrottle({ minGapMs = 1100, now = () => Date.now(),
  sleep = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}) {
  let last = -Infinity;
  let chain = Promise.resolve();
  return {
    run(fn) {
      const p = chain.then(async () => {
        const wait = last + minGapMs - now();
        if (wait > 0) await sleep(wait);
        last = now();
        return fn();
      });
      chain = p.catch(() => {});
      return p;
    },
  };
}

// ---------- usage counters ----------
export const USAGE_KEY = 'ghr.usage';

/** Short non-reversible fingerprint of an API key (the key itself is never stored here). */
export function keyFingerprint(key) { return sha256Hex(`ghr-usage:${key}`).slice(0, 12); }

/**
 * Persisted counters. Shape of ghr.usage:
 *   { v: 1, esv: { <fp>: [epochSeconds, ...] }, apiBible: { <fp>: { month: 'YYYY-MM', n } } }
 */
export class UsageStore {
  constructor(storage = defaultStorage(), now = () => Date.now()) { this.storage = storage; this.now = now; }
  _read() {
    try {
      const o = JSON.parse(this.storage.getItem(USAGE_KEY));
      if (o && typeof o === 'object') return { v: 1, esv: o.esv || {}, apiBible: o.apiBible || {} };
    } catch { /* corrupt: start over */ }
    return { v: 1, esv: {}, apiBible: {} };
  }
  _write(o) { try { this.storage.setItem(USAGE_KEY, JSON.stringify(o)); } catch { /* quota */ } }

  /** ESV counts in the last minute / hour / day for one key fingerprint (or all when fp is omitted). */
  esvCounts(fp) {
    const o = this._read();
    const nowS = Math.floor(this.now() / 1000);
    const lists = fp ? [o.esv[fp] || []] : Object.values(o.esv);
    const c = { minute: 0, hour: 0, day: 0 };
    for (const list of lists) for (const t of list) {
      const age = nowS - t;
      if (age < 60) c.minute++;
      if (age < 3600) c.hour++;
      if (age < 86400) c.day++;
    }
    return c;
  }
  esvRecord(fp) {
    const o = this._read();
    const nowS = Math.floor(this.now() / 1000);
    const list = (o.esv[fp] || []).filter((t) => nowS - t < 86400);
    list.push(nowS);
    o.esv[fp] = list;
    this._write(o);
  }
  monthKey() { return new Date(this.now()).toISOString().slice(0, 7); }
  abCount(fp) {
    const o = this._read();
    const months = fp ? [o.apiBible[fp]] : Object.values(o.apiBible);
    return months.reduce((n, m) => n + (m && m.month === this.monthKey() ? m.n : 0), 0);
  }
  abRecord(fp) {
    const o = this._read();
    const mk = this.monthKey();
    const cur = o.apiBible[fp];
    o.apiBible[fp] = cur && cur.month === mk ? { month: mk, n: cur.n + 1 } : { month: mk, n: 1 };
    this._write(o);
  }
}

// ---------- shared helpers ----------
/** Failure result in the getPassage contract. `detail` must never contain Scripture text. */
export function fail(code, detail) {
  return { ok: false, code, messageKey: `error.${code}`, detail: detail ?? null };
}

/** Map an HTTP status to a contract error code (null = success). */
export function classifyStatus(status) {
  if (status >= 200 && status < 300) return null;
  if (status === 401 || status === 403) return 'bad-key';
  if (status === 429) return 'rate';
  if (status === 404 || status === 400) return 'not-found';
  if (status >= 500) return 'server';
  return 'network';
}

/** Random hex id (crypto when present). */
export function randomId(bytes = 16) {
  const a = new Uint8Array(bytes);
  if (globalThis.crypto && globalThis.crypto.getRandomValues) globalThis.crypto.getRandomValues(a);
  else for (let i = 0; i < bytes; i++) a[i] = Math.floor(Math.random() * 256);
  return Array.from(a, (b) => b.toString(16).padStart(2, '0')).join('');
}

/** Stable random device id kept in localStorage 'ghr.device'. */
export function deviceId(storage = defaultStorage()) {
  try {
    const cur = storage.getItem('ghr.device');
    if (cur && /^[0-9a-f]{16,64}$/.test(cur)) return cur;
    const id = randomId(16);
    storage.setItem('ghr.device', id);
    return id;
  } catch { return randomId(16); }
}

/** Compare reference strings ignoring dash style and spaces (comparison only; never used for display). */
export function normalizeRefForCompare(s) {
  return String(s).replace(/[‐-―−]/g, '-').replace(/\s+/g, '').toLowerCase();
}
