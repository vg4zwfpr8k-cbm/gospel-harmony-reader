// harmony.js - event queries, filters and search over harmony-data.js (§2.1, §3).
// harmony-data.js is loaded on demand so a missing or broken data file produces a plain message.

import { GOSPELS, countVerses, parseRange, expandRange, compareVerse } from './refs.js';
import { localized } from './i18n.js';

let D = null;
let byId = new Map();
let ordered = [];
let loadError = null;

/** Load harmony-data.js once. Throws Error with messageKey 'error.dataMissing' when it cannot load. */
export async function loadHarmony() {
  if (D) return D;
  try {
    D = await import('../harmony-data.js');
  } catch (e) {
    loadError = e;
    console.error('harmony-data.js could not be loaded', e);
    throw Object.assign(new Error('harmony-data.js missing'), { messageKey: 'error.dataMissing' });
  }
  ordered = [...(D.EVENTS || [])].sort((a, b) => (a.number || 0) - (b.number || 0));
  byId = new Map(ordered.map((e, i) => [e.id, { ev: e, index: i }]));
  return D;
}

export function harmonyLoaded() { return Boolean(D); }
export function harmonyError() { return loadError; }
export function harmonySource() { return D?.HARMONY_SOURCE || null; }

export function allEvents() { return ordered; }
export function eventCount() { return ordered.length; }
export function getEvent(id) { return byId.get(id)?.ev || null; }
export function eventIndex(id) { const x = byId.get(id); return x ? x.index : -1; }
export function nextEvent(id) { const i = eventIndex(id); return i >= 0 && i + 1 < ordered.length ? ordered[i + 1] : null; }
export function prevEvent(id) { const i = eventIndex(id); return i > 0 ? ordered[i - 1] : null; }
export function firstEvent() { return ordered[0] || null; }

export function periods() { return [...(D?.PERIODS || [])].sort((a, b) => (a.order || 0) - (b.order || 0)); }
export function getPeriod(id) { return (D?.PERIODS || []).find((p) => p.id === id) || null; }
export function regions() { return D?.REGIONS || []; }
export function getRegion(id) { return (D?.REGIONS || []).find((r) => r.id === id) || null; }
export function places() { return D?.PLACES || []; }
export function getPlace(id) { return id ? (D?.PLACES || []).find((p) => p.id === id) || null : null; }
export function passionDays() { return [...(D?.PASSION_DAYS || [])].sort((a, b) => (a.order || 0) - (b.order || 0)); }
export function getPassionDay(id) { return id ? (D?.PASSION_DAYS || []).find((d) => d.id === id) || null : null; }

/** Gospels that record the event, in canonical order. */
export function gospelsOf(ev) { return GOSPELS.filter((g) => ev?.refs?.[g]?.length); }

const vcCache = new Map();
/** Verses of the event in one Gospel (0 when absent or when the refs are invalid). */
export function verseCount(ev, gospel) {
  const k = `${ev.id}|${gospel}`;
  if (!vcCache.has(k)) {
    let n = 0;
    try { n = ev.refs?.[gospel]?.length ? countVerses(gospel, ev.refs[gospel]) : 0; } catch { n = 0; }
    vcCache.set(k, n);
  }
  return vcCache.get(k);
}

/** The Gospel with the most verses (ties: canonical order). */
export function mainGospel(ev) {
  let best = null;
  let n = -1;
  for (const g of gospelsOf(ev)) { const c = verseCount(ev, g); if (c > n) { best = g; n = c; } }
  return best;
}

/** Events grouped [{period, groups:[{subPeriod (localized string), events:[]}]}] in order. */
export function eventsByPeriod(list = ordered) {
  const out = [];
  const pIndex = new Map();
  for (const p of periods()) { const entry = { period: p, groups: [] }; out.push(entry); pIndex.set(p.id, entry); }
  for (const ev of list) {
    let entry = pIndex.get(ev.period);
    if (!entry) { entry = { period: { id: ev.period, title: { en: ev.period } }, groups: [] }; out.push(entry); pIndex.set(ev.period, entry); }
    const sub = localized(ev.subPeriod) || '';
    let g = entry.groups[entry.groups.length - 1];
    if (!g || g.subPeriod !== sub) { g = { subPeriod: sub, events: [] }; entry.groups.push(g); }
    g.events.push(ev);
  }
  return out.filter((e) => e.groups.length);
}

// ---------- filters ----------
/**
 * filter: 'all' | 'all4' (in all four Gospels) | 'single' (one Gospel only) |
 *         'matt' | 'mark' | 'luke' | 'john' (recorded in that Gospel) |
 *         'only-matt' … (recorded only in that Gospel) | 'disputed'
 */
export function filterEvents(list, filter = 'all') {
  switch (filter) {
    case 'all4': return list.filter((e) => gospelsOf(e).length === 4);
    case 'single': return list.filter((e) => gospelsOf(e).length === 1);
    case 'disputed': return list.filter((e) => e.disputed);
    default:
      if (GOSPELS.includes(filter)) return list.filter((e) => e.refs?.[filter]?.length);
      if (/^only-/.test(filter)) {
        const g = filter.slice(5);
        return list.filter((e) => { const gs = gospelsOf(e); return gs.length === 1 && gs[0] === g; });
      }
      return list;
  }
}

// ---------- search ----------
const BOOK_ALIASES = {
  matt: ['matthew', 'matt', 'mat', 'mt', 'mateo', 'mateu', 'mte'],
  mark: ['mark', 'mrk', 'mk', 'mr', 'marcos', 'marc', 'mc'],
  luke: ['luke', 'luk', 'lk', 'lu', 'lucas', 'lluc', 'lc'],
  john: ['john', 'jhn', 'joh', 'jn', 'juan', 'joan', 'jo'],
};
const ALIAS_TO_GOSPEL = new Map();
for (const [g, list] of Object.entries(BOOK_ALIASES)) for (const a of list) ALIAS_TO_GOSPEL.set(a, g);

function fold(s) {
  return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
}

/** Parse "Mark 6", "Mk 6:30", "jn 3:16-21", "Luke" into {gospel, start?, end?} or null. */
export function parseRefQuery(q) {
  const m = /^\s*([1-3]?\s*[a-zÀ-ɏ.]+)\.?\s*(\d+)?(?::(\d+))?(?:\s*[-–]\s*(?:(\d+):)?(\d+))?\s*$/i.exec(fold(q));
  if (!m) return null;
  const gospel = ALIAS_TO_GOSPEL.get(m[1].replace(/[.\s]/g, ''));
  if (!gospel) return null;
  if (!m[2]) return { gospel };
  const c = Number(m[2]);
  if (!m[3]) {
    const c2 = m[5] && !m[4] ? Number(m[5]) : c;   // "Mark 6-7" = chapters
    return { gospel, start: { c, v: 1 }, end: { c: c2, v: 999 } };
  }
  const v = Number(m[3]);
  let end = { c, v };
  if (m[5]) end = { c: m[4] ? Number(m[4]) : c, v: Number(m[5]) };
  return { gospel, start: { c, v }, end };
}

function rangeOverlaps(gospel, rangeStr, q) {
  try {
    const r = parseRange(rangeStr);
    return compareVerse(r.start, q.end) <= 0 && compareVerse(r.end, q.start) >= 0;
  } catch { return false; }
}

/** Events touching a reference query (see parseRefQuery). */
export function eventsForRef(q, list = ordered) {
  return list.filter((e) => {
    const ranges = e.refs?.[q.gospel] || [];
    if (!ranges.length) return false;
    if (!q.start) return true;
    return ranges.some((r) => rangeOverlaps(q.gospel, r, q));
  });
}

/** Search by title (any language field + Robertson title + section) or by reference. */
export function searchEvents(query, list = ordered) {
  const q = String(query || '').trim();
  if (!q) return list;
  const ref = parseRefQuery(q);
  if (ref) return eventsForRef(ref, list);
  const words = fold(q).split(/\s+/).filter(Boolean);
  const sectionQ = /^(?:§\s*)?(\d+[a-z]?)$/i.exec(q);
  return list.filter((e) => {
    if (sectionQ && String(e.robertsonSection).toLowerCase() === sectionQ[1].toLowerCase()) return true;
    const hay = fold([e.title?.en, e.title?.ca, e.title?.es, e.robertsonTitle, localized(e.title)].filter(Boolean).join(' '));
    return words.every((w) => hay.includes(w));
  });
}

/** Does the event include this verse of this Gospel? */
export function eventHasVerse(ev, gospel, key) {
  const ranges = ev.refs?.[gospel] || [];
  for (const r of ranges) {
    try { if (expandRange(gospel, r).includes(key)) return true; } catch { /* invalid range */ }
  }
  return false;
}

/** Verse keys of a list of ranges (invalid ranges are skipped). */
export function versesOf(gospel, ranges) {
  const out = [];
  for (const r of ranges || []) { try { out.push(...expandRange(gospel, r)); } catch { /* skip */ } }
  return out;
}

/** Events at a place (map link). */
export function eventsAtPlace(placeId) { return ordered.filter((e) => e.placeId === placeId); }
