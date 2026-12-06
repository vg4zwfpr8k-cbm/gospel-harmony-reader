// refs.js - Gospel reference parsing, validation and formatting.
// Works in the browser and in Node (ES module, no DOM). Used by the app,
// the coverage check and verify-references. References are whole verses only.
//
// Range string formats (no book name; the Gospel is given separately):
//   "3:16"          one verse
//   "1:1-17"        verses within one chapter
//   "1:18-2:12"     across chapters

import { VERSIFICATION } from '../data/versification.js';

export const GOSPELS = ['matt', 'mark', 'luke', 'john'];

/** Book identifiers per Gospel for each text source. */
export const BOOKS = {
  matt: { usfm: 'MAT', esv: 'Matthew', bsbTxt: 'Matthew', order: 1 },
  mark: { usfm: 'MRK', esv: 'Mark', bsbTxt: 'Mark', order: 2 },
  luke: { usfm: 'LUK', esv: 'Luke', bsbTxt: 'Luke', order: 3 },
  john: { usfm: 'JHN', esv: 'John', bsbTxt: 'John', order: 4 },
};

const RANGE_RE = /^(\d+):(\d+)(?:-(?:(\d+):)?(\d+))?$/;

/**
 * Parse a range string into {start:{c,v}, end:{c,v}}.
 * Throws Error with a plain message when the syntax is wrong.
 */
export function parseRange(str) {
  const m = RANGE_RE.exec(String(str).trim());
  if (!m) throw new Error(`Bad reference syntax: "${str}"`);
  const c1 = Number(m[1]);
  const v1 = Number(m[2]);
  let c2 = c1;
  let v2 = v1;
  if (m[4] !== undefined) {
    c2 = m[3] !== undefined ? Number(m[3]) : c1;
    v2 = Number(m[4]);
  }
  return { start: { c: c1, v: v1 }, end: { c: c2, v: v2 } };
}

/** Negative if a is before b, 0 if equal, positive if after. */
export function compareVerse(a, b) {
  return a.c !== b.c ? a.c - b.c : a.v - b.v;
}

export function verseKey(c, v) {
  return `${c}:${v}`;
}

/** Number of chapters in a Gospel. */
export function chapterCount(gospel) {
  return VERSIFICATION[gospel] ? VERSIFICATION[gospel].length : 0;
}

/** Last verse number of a chapter, or 0 if the chapter does not exist. */
export function lastVerse(gospel, chapter) {
  const t = VERSIFICATION[gospel];
  return t && chapter >= 1 && chapter <= t.length ? t[chapter - 1] : 0;
}

/**
 * Validate a range for a Gospel: book exists, chapters exist, verses exist,
 * start <= end. Returns {ok:true} or {ok:false, error}.
 */
export function validateRange(gospel, str) {
  if (!VERSIFICATION[gospel]) return { ok: false, error: `Unknown Gospel "${gospel}"` };
  let r;
  try {
    r = parseRange(str);
  } catch (e) {
    return { ok: false, error: e.message };
  }
  for (const p of [r.start, r.end]) {
    const max = lastVerse(gospel, p.c);
    if (!max) return { ok: false, error: `${gospel} ${str}: chapter ${p.c} does not exist` };
    if (p.v < 1 || p.v > max) return { ok: false, error: `${gospel} ${str}: verse ${p.c}:${p.v} does not exist (chapter has ${max})` };
  }
  if (compareVerse(r.start, r.end) > 0) return { ok: false, error: `${gospel} ${str}: start is after end` };
  return { ok: true };
}

/** Expand a valid range into ["c:v", ...] in order. Throws on invalid ranges. */
export function expandRange(gospel, str) {
  const check = validateRange(gospel, str);
  if (!check.ok) throw new Error(check.error);
  const { start, end } = parseRange(str);
  const out = [];
  for (let c = start.c; c <= end.c; c++) {
    const from = c === start.c ? start.v : 1;
    const to = c === end.c ? end.v : lastVerse(gospel, c);
    for (let v = from; v <= to; v++) out.push(verseKey(c, v));
  }
  return out;
}

/** Every verse key of a Gospel, in order. */
export function allVerses(gospel) {
  const out = [];
  VERSIFICATION[gospel].forEach((n, i) => {
    for (let v = 1; v <= n; v++) out.push(verseKey(i + 1, v));
  });
  return out;
}

/** Canonical string for a parsed range ("1:1-17", "1:18-2:12", "3:16"). */
export function formatRange(r) {
  const { start, end } = r;
  if (start.c === end.c && start.v === end.v) return `${start.c}:${start.v}`;
  if (start.c === end.c) return `${start.c}:${start.v}-${end.v}`;
  return `${start.c}:${start.v}-${end.c}:${end.v}`;
}

/** Normalise a range string to canonical form (throws on bad syntax). */
export function normalizeRange(str) {
  return formatRange(parseRange(str));
}

/** Query string for the ESV API: "Matthew 14:13-21; Matthew 15:1". */
export function toEsvQuery(gospel, ranges) {
  return ranges.map((r) => `${BOOKS[gospel].esv} ${normalizeRange(r)}`).join('; ');
}

/** API.Bible passage id for one range: "MAT.14.13-MAT.14.21" or "MAT.3.16". */
export function toApiBiblePassageId(gospel, range) {
  const b = BOOKS[gospel].usfm;
  const { start, end } = parseRange(range);
  const a = `${b}.${start.c}.${start.v}`;
  if (start.c === end.c && start.v === end.v) return a;
  return `${a}-${b}.${end.c}.${end.v}`;
}

/** Total verses covered by a list of ranges. */
export function countVerses(gospel, ranges) {
  return ranges.reduce((n, r) => n + expandRange(gospel, r).length, 0);
}
