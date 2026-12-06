#!/usr/bin/env node
// build-texts.js - deterministic converter from the stored source files to
// data/texts/<translation>/<gospel>.json (format: docs/ARCHITECTURE.md 2.6) and
// data/sources.json (provenance index).
//
// The script only moves bytes from the source files through a parser: it holds
// no Scripture text. USFM markers are removed, nothing else is changed (no
// quote, dash, apostrophe, accent, Unicode normalisation or case change).
//
// Usage:
//   node scripts/build-texts.js                       write data/texts/** and data/sources.json
//   node scripts/build-texts.js --extract-bsb-txt <path-to-bsb.txt>
//        (one-off, before the build) write data/sources/bsb/official/bsb-gospels.txt
//
// Exports are used by scripts/verify-texts.js and tests/unit/texts.test.js.
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { VERSIFICATION } from '../data/versification.js';

export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
export const GOSPELS = ['matt', 'mark', 'luke', 'john'];
export const BOOK_INFO = {
  matt: { usfm: 'MAT', txt: 'Matthew', num: 1, bss: '01_Matthew_', bssBook: 40, ebibleNo: '70' },
  mark: { usfm: 'MRK', txt: 'Mark', num: 2, bss: '02_Mark_', bssBook: 41, ebibleNo: '71' },
  luke: { usfm: 'LUK', txt: 'Luke', num: 3, bss: '03_Luke_', bssBook: 42, ebibleNo: '72' },
  john: { usfm: 'JHN', txt: 'John', num: 4, bss: '04_John_', bssBook: 43, ebibleNo: '73' },
};

/** Source locations (repo-relative, forward slashes). */
export function sourcePath(kind, gospel) {
  const b = BOOK_INFO[gospel];
  switch (kind) {
    case 'bsb-official-usfm': return `data/sources/bsb/official/${b.usfm}.usfm`;
    case 'bsb-ebible-usfm': return `data/sources/bsb/ebible/${b.ebibleNo}-${b.usfm}engbsb.usfm`;
    case 'rv1909-ebible-usfm': return `data/sources/rv1909/ebible/${b.ebibleNo}-${b.usfm}spaRV1909.usfm`;
    default: throw new Error(`unknown source kind ${kind}`);
  }
}
export const BSB_TXT_PATH = 'data/sources/bsb/official/bsb-gospels.txt';
export const BSS_DIR = 'data/sources/rv1909/biblesupersearch';
export const TRANSLATIONS = {
  bsb: { primary: 'bsb-official-usfm' },
  rv1909: { primary: 'rv1909-ebible-usfm' },
};

export const abs = (rel) => path.join(ROOT, ...rel.split('/'));
export const sha256 = (buf) => crypto.createHash('sha256').update(buf).digest('hex');
export const readSource = (rel) => fs.readFileSync(abs(rel));

// ---------------------------------------------------------------------------
// USFM parser
// ---------------------------------------------------------------------------
const BREAK = '\u0001'; // private marker for an in-verse paragraph / poetry break
const IGNORED_LINE = new Set(['id', 'ide', 'h', 'toc1', 'toc2', 'toc3', 'mt', 'mt1', 'mt2', 'mt3', 'r', 'b']);
const PARA_LINE = new Set(['p', 'm', 'pi', 'pi1', 'pi2', 'pc', 'mi', 'nb', 'q', 'q1', 'q2', 'q3', 'q4', 'qr', 'qc', 'qm', 'qm1', 'qm2']);
const PARA_VERSE_START = new Set(['p', 'm', 'pi', 'pi1', 'pi2']); // marks "p": true when directly before a verse
const OPEN_CHAR_MARKERS = 'add|wj|nd|qs|it|bd|em|sc|tl|k|pn|png|bk|sig|dc';

function spaceCollapse(s) {
  return s.replace(/[ \t\r\n]+/g, ' ');
}
function trimAscii(s) {
  return s.replace(/^ +| +$/g, '');
}

function cleanFootnote(inner, where) {
  const m = /^\s*([+\-?])\s+/.exec(inner);
  if (!m) throw new Error(`${where}: footnote without caller`);
  let s = inner.slice(m[0].length);
  const fvs = [];
  s = s.replace(/\\fr\s[^\\]*/g, '');
  s = s.replace(/\\fv\s+(\d+)\\fv\*/g, (all, n) => { fvs.push(Number(n)); return n; });
  s = s.replace(/\\ref\s+([^|\\]*?)(?:\|[^\\]*)?\\ref\*/g, '$1');
  s = s.replace(/\\w\s+([^|\\]*?)(?:\|[^\\]*)?\\w\*/g, '$1');
  s = s.replace(/\\[a-z]+\d?\*/g, '');
  s = s.replace(/\\(?:ft|fqa|fq|fk|fl|fw|fp|fdc|fm|fv|add|wj|nd|it|bd|em)\s?/g, '');
  if (s.includes('\\')) throw new Error(`${where}: unhandled marker inside footnote: ${[...s.matchAll(/\\[a-z0-9+*]+/g)].map((x) => x[0]).join(' ')}`);
  return { text: trimAscii(spaceCollapse(s)), fvs };
}

function cleanBody(raw, where) {
  let body = raw.replace(/\\x\s.*?\\x\*/gs, '');
  body = body.replace(/\\ref\s[^\\]*\\ref\*/g, '');
  body = body.replace(/\\w\s+([^|\\]*?)(?:\|[^\\]*)?\\w\*/g, '$1');
  body = body.replace(/\\[a-z]+\d?\*/g, '');
  body = body.replace(new RegExp(`\\\\(?:${OPEN_CHAR_MARKERS})(?![a-z0-9])\\s?`, 'g'), '');
  if (body.includes('\\')) throw new Error(`${where}: unhandled marker: ${[...body.matchAll(/\\[a-z0-9+*]+/g)].map((x) => x[0]).join(' ')}`);
  body = spaceCollapse(body);
  body = body.replace(new RegExp(` ?${BREAK} ?`, 'g'), '\n');
  return trimAscii(body);
}

/**
 * Parse one USFM book. Returns { verses: {"c:v": {t,h?,p?,f?}}, footnoteRefs: [{chapter, verse, fvs, text}] }.
 * Throws on any marker it does not know, so nothing is dropped silently.
 */
export function parseUsfm(source, label = 'usfm') {
  const text = source.replace(/^﻿/, '');
  if (text.includes(BREAK)) throw new Error(`${label}: source contains the private break character`);
  const lines = text.split(/\r\n|\n|\r/);
  const verses = new Map();
  let chapter = 0;
  let cur = null;
  let pend = null; // paragraph/poetry marker seen with no text since
  let headings = [];
  let headingLines = 0;

  const openVerse = (num, startsPara) => {
    if (!/^\d+$/.test(num)) throw new Error(`${label}: unsupported verse number "${num}" in chapter ${chapter}`);
    if (!chapter) throw new Error(`${label}: verse before chapter`);
    const key = `${chapter}:${Number(num)}`;
    if (verses.has(key)) throw new Error(`${label}: duplicate verse ${key}`);
    cur = { key, chapter, verse: Number(num), raw: '', heading: headings.length ? headings.join(' ') : null, p: startsPara };
    headings = [];
    verses.set(key, cur);
    pend = null;
  };
  const addText = (s) => {
    if (s.trim() === '') return;
    if (!cur) throw new Error(`${label}: text outside a verse in chapter ${chapter}`);
    if (pend && trimAscii(cur.raw) !== '') cur.raw += BREAK;
    else if (cur.raw !== '' && !/[ \t]$/.test(cur.raw) && !cur.raw.endsWith(BREAK)) cur.raw += ' ';
    pend = null;
    cur.raw += s;
  };
  const processRest = (rest, startsParaCandidate) => {
    // split at \v n
    const re = /\\v\s+(\S+)\s*/g;
    let last = 0;
    let m;
    let first = true;
    while ((m = re.exec(rest))) {
      const before = rest.slice(last, m.index);
      addText(before);
      const atStart = first && before.trim() === '' && startsParaCandidate;
      openVerse(m[1], atStart);
      first = false;
      last = m.index + m[0].length;
    }
    addText(rest.slice(last));
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim() === '') continue;
    const m = /^\\([a-z]+\d?)(?:[ \t]+(.*))?$/.exec(line);
    if (!m) {
      if (line.startsWith('\\')) throw new Error(`${label}:${i + 1}: cannot parse line start`);
      processRest(line, false);
      continue;
    }
    const marker = m[1];
    const rest = m[2] === undefined ? '' : m[2];
    if (marker === 'c') {
      chapter = Number(rest.trim());
      if (!Number.isInteger(chapter)) throw new Error(`${label}:${i + 1}: bad chapter`);
      cur = null;
      pend = null;
    } else if (marker === 'v') {
      processRest(`\\v ${rest}`, !!(pend && PARA_VERSE_START.has(pend)));
    } else if (/^s\d?$/.test(marker)) {
      headingLines++;
      const h = trimAscii(spaceCollapse(rest));
      if (/\\[a-z]/.test(h)) {
        const cleaned = cleanBody(rest, `${label}:${i + 1} heading`);
        if (cleaned) headings.push(cleaned);
      } else if (h) headings.push(h);
    } else if (IGNORED_LINE.has(marker)) {
      // header lines, \r parallel references, \b blank lines: dropped
    } else if (PARA_LINE.has(marker)) {
      pend = marker;
      processRest(rest, true);
    } else {
      throw new Error(`${label}:${i + 1}: unknown USFM marker \\${marker}`);
    }
  }

  const out = {};
  const footnoteRefs = [];
  for (const v of verses.values()) {
    const where = `${label} ${v.key}`;
    const notes = [];
    const body = v.raw.replace(/\\f\s+(.*?)\\f\*/gs, (all, inner) => {
      notes.push(cleanFootnote(inner, where));
      return '';
    });
    const t = cleanBody(body, where);
    const entry = { t };
    if (v.heading) entry.h = v.heading;
    if (v.p) entry.p = true;
    if (notes.length) entry.f = notes.map((n) => n.text);
    out[v.key] = entry;
    for (const n of notes) footnoteRefs.push({ chapter: v.chapter, verse: v.verse, fvs: n.fvs, text: n.text });
  }
  const attached = [...verses.values()].filter((v) => v.heading).length;
  return { verses: out, footnoteRefs, stats: { headingLines, headingVerses: attached, headingsPending: headings.length, verseCount: verses.size } };
}

// ---------------------------------------------------------------------------
// Second-copy readers (used by verify-texts.js)
// ---------------------------------------------------------------------------
/** bsb.txt lines for one Gospel -> { "c:v": text } (text exactly as after the TAB, line end removed). */
export function parseBsbTxt(buf, gospel) {
  const name = BOOK_INFO[gospel].txt;
  const out = {};
  const re = new RegExp(`^${name} (\\d+):(\\d+)\\t(.*)$`);
  for (const line of buf.toString('utf8').split('\n')) {
    const l = line.replace(/\r$/, '');
    const m = re.exec(l);
    if (!m) continue;
    const key = `${Number(m[1])}:${Number(m[2])}`;
    if (key in out) throw new Error(`bsb.txt: duplicate ${gospel} ${key}`);
    out[key] = m[3];
  }
  return out;
}

/** Bible SuperSearch raw chapter files for one Gospel -> { "c:v": text }. */
export function parseBss(gospel) {
  const b = BOOK_INFO[gospel];
  const dir = abs(BSS_DIR);
  const files = fs.readdirSync(dir).filter((f) => f.startsWith(b.bss) && f.endsWith('.json')).sort();
  const out = {};
  for (const f of files) {
    const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
    const rows = j.results && j.results.rv_1909;
    if (!Array.isArray(rows)) throw new Error(`${f}: no results.rv_1909`);
    for (const r of rows) {
      if (r.book !== b.bssBook) throw new Error(`${f}: unexpected book ${r.book}`);
      const key = `${r.chapter}:${r.verse}`;
      if (key in out) throw new Error(`${f}: duplicate ${key}`);
      out[key] = String(r.text).replace(/^ +| +$/g, '');
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------
function versesInVersification(gospel) {
  const keys = [];
  VERSIFICATION[gospel].forEach((n, i) => { for (let v = 1; v <= n; v++) keys.push(`${i + 1}:${v}`); });
  return keys;
}
export const versificationKeys = versesInVersification;

function keyOrder(a, b) {
  const [ac, av] = a.split(':').map(Number);
  const [bc, bv] = b.split(':').map(Number);
  return ac - bc || av - bv;
}

export function buildGospel(translation, gospel) {
  const kind = TRANSLATIONS[translation].primary;
  const rel = sourcePath(kind, gospel);
  const buf = readSource(rel);
  const parsed = parseUsfm(buf.toString('utf8'), rel);
  const verses = {};
  for (const k of Object.keys(parsed.verses).sort(keyOrder)) verses[k] = parsed.verses[k];
  const absent = [];
  for (const key of versesInVersification(gospel)) {
    if (key in verses) continue;
    const [c, v] = key.split(':').map(Number);
    const note = parsed.footnoteRefs.find((n) => n.chapter === c && n.fvs.includes(v));
    absent.push({
      ref: key,
      reason: note ? `Source footnote at ${c}:${note.verse} refers to this verse: ${note.text}` : 'absent in source file',
    });
  }
  return { translation, gospel, source: { file: rel, sha256: sha256(buf) }, verses, absent };
}

export function serialize(obj) {
  const lines = [];
  lines.push('{');
  lines.push(`  "translation": ${JSON.stringify(obj.translation)},`);
  lines.push(`  "gospel": ${JSON.stringify(obj.gospel)},`);
  lines.push(`  "source": ${JSON.stringify(obj.source)},`);
  lines.push('  "verses": {');
  const keys = Object.keys(obj.verses);
  keys.forEach((k, i) => lines.push(`    ${JSON.stringify(k)}: ${JSON.stringify(obj.verses[k])}${i < keys.length - 1 ? ',' : ''}`));
  lines.push('  },');
  lines.push('  "absent": [');
  obj.absent.forEach((a, i) => lines.push(`    ${JSON.stringify(a)}${i < obj.absent.length - 1 ? ',' : ''}`));
  lines.push('  ]');
  lines.push('}');
  return lines.join('\n') + '\n';
}

/** Returns Map(repoRelPath -> string content) for every data/texts file. */
export function buildAllTexts() {
  const out = new Map();
  for (const tr of Object.keys(TRANSLATIONS)) {
    for (const g of GOSPELS) out.set(`data/texts/${tr}/${g}.json`, serialize(buildGospel(tr, g)));
  }
  return out;
}

// ---------------------------------------------------------------------------
// sources.json
// ---------------------------------------------------------------------------
function fileEntry(rel, extra = {}) {
  const buf = readSource(rel);
  return { path: rel, sha256: sha256(buf), bytes: buf.length, ...extra };
}
function readJson(rel) {
  return JSON.parse(fs.readFileSync(abs(rel), 'utf8').replace(/^﻿/, ''));
}
function listDir(rel, exclude = []) {
  return fs.readdirSync(abs(rel)).filter((f) => !exclude.includes(f) && fs.statSync(path.join(abs(rel), f)).isFile()).sort().map((f) => `${rel}/${f}`);
}

export const BSB_TXT_FULL = {
  url: 'https://bereanbible.com/bsb.txt',
  bytes: 4331393,
  sha256: '2ac3af1de52d4e68261cba91d85c320b7eadc6560e830d99e591767b8ff5ca96',
};

export function buildSourcesJson() {
  const downloaded = '2026-12-06';
  const list = [];
  list.push({
    id: 'bsb-official-usfm',
    title: 'Berean Standard Bible - official USFM (Matthew, Mark, Luke, John)',
    kind: 'bible-text',
    role: 'primary',
    url: 'https://bereanbible.com/bsb_usfm.zip',
    downloaded,
    files: GOSPELS.map((g) => fileEntry(sourcePath('bsb-official-usfm', g))),
    license: 'Public Domain (berean.bible downloads page and terms page, dedicated to the public domain 2023-04-30)',
    edition: 'bsb_usfm.zip as served 2026-12-06 (HTTP Last-Modified 2026-11-29); no version stated in the files; zip sha256 be31ef23eb38492de9e6e17983b7d46a1a4abe010bd1ff2ad3e338795d21233d',
  });
  list.push({
    id: 'bsb-official-txt',
    title: 'Berean Standard Bible - official bsb.txt, Gospel lines only',
    kind: 'bible-text',
    role: 'second-copy',
    url: BSB_TXT_FULL.url,
    downloaded,
    files: [fileEntry(BSB_TXT_PATH, { extractOf: { file: 'bsb.txt', bytes: BSB_TXT_FULL.bytes, sha256: BSB_TXT_FULL.sha256 } })],
    license: 'Public Domain (bsb.txt header: dedicated to the public domain)',
    edition: 'bsb.txt as served 2026-12-06 (HTTP Last-Modified 2026-07-31); the 3 header lines and the Matthew, Mark, Luke and John lines copied byte-for-byte. Same publisher as the USFM, so a format check, not an independent digitisation.',
  });
  list.push({
    id: 'bsb-ebible-usfm',
    title: 'Berean Standard Bible - eBible.org USFM (engbsb), Gospels',
    kind: 'bible-text',
    role: 'second-copy',
    url: 'https://ebible.org/Scriptures/engbsb_usfm.zip',
    downloaded,
    files: GOSPELS.map((g) => fileEntry(sourcePath('bsb-ebible-usfm', g))),
    license: 'Public Domain (eBible.org details page and copr.htm in the zip)',
    edition: 'eBible engbsb, last updated 2026-10-30; zip sha256 75ca91d5a5c69ca4cbdeabdb03ea1a458db20cf3966abe15d86df086acf7fbc4',
  });
  list.push({
    id: 'rv1909-ebible-usfm',
    title: 'Reina-Valera 1909 - eBible.org USFM (spaRV1909), Gospels',
    kind: 'bible-text',
    role: 'primary',
    url: 'https://ebible.org/Scriptures/spaRV1909_usfm.zip',
    downloaded,
    files: GOSPELS.map((g) => fileEntry(sourcePath('rv1909-ebible-usfm', g))),
    license: 'Public Domain (eBible.org details page and copr.htm in the zip)',
    edition: 'eBible spaRV1909, last updated 2013-12-13 (Castellano 1909); zip sha256 56937c2be9ad278aed91370d6a15a98fe976f275d0cbaa6e26910291d949c7a5',
  });
  list.push({
    id: 'rv1909-biblesupersearch',
    title: 'Reina-Valera 1909 - Bible SuperSearch API raw chapter files (module rv_1909), Gospels',
    kind: 'bible-text',
    role: 'second-copy',
    url: 'https://api.biblesupersearch.com/api?bible=rv_1909&reference=<Book> <chapter>&data_format=raw',
    downloaded,
    files: listDir(BSS_DIR).map((p) => fileEntry(p)),
    license: 'Public Domain (module record: "This Bible is in the Public Domain."); imported from The Unbound Bible',
    edition: 'Reina Valera (1909) as served by the Bible SuperSearch API on 2026-12-06; one unedited response per chapter',
  });

  // Merge the pre-existing per-source metadata so sources.json is the single index.
  const rob = readJson('data/sources/robertson-1922/source.json');
  list.push({
    id: 'robertson-1922',
    title: `${rob.title}: ${rob.subtitle}`,
    kind: 'harmony',
    role: 'reference',
    url: rob.itemUrl,
    downloaded: rob.downloadedDate,
    files: listDir('data/sources/robertson-1922', ['source.json']).map((p) => fileEntry(p)),
    license: 'Public domain (first published 1922 in the United States; archive.org possible-copyright-status NOT_IN_COPYRIGHT)',
    edition: `${rob.author}, ${rob.publisher}, ${rob.place} ${rob.year}; archive.org item ${rob.archiveItemId}. Details: data/sources/robertson-1922/source.json`,
  });
  const aug = readJson('data/sources/augustine/source.json');
  for (const f of aug.files) {
    list.push({
      id: `augustine-${f.file.replace(/\.txt$/, '')}`,
      title: `${f.work} (${f.translator}), ${f.file}`,
      kind: 'commentary',
      role: 'reference',
      url: f.url,
      downloaded: f.downloadedDate,
      files: [fileEntry(`data/sources/augustine/${f.file}`)],
      license: f.licenseStatement,
      edition: f.edition,
    });
  }
  const cal = readJson('data/sources/calvin/source.json');
  for (const f of cal) {
    list.push({
      id: `calvin-${f.file.replace(/\.txt$/, '')}`,
      title: `${f.work} (${f.translator}), ${f.file}`,
      kind: 'commentary',
      role: 'reference',
      url: f.url,
      downloaded: f.downloadedDate,
      files: [fileEntry(`data/sources/calvin/${f.file}`)],
      license: f.licenseStatement,
      edition: f.edition,
    });
  }
  list.push({
    id: 'versification-eng',
    title: 'Paratext English versification (eng.vrs / eng.json), Gospel verse counts',
    kind: 'versification',
    role: 'reference',
    url: 'https://raw.githubusercontent.com/ubsicap/versification_json/master/examples/eng.json',
    downloaded,
    files: listDir('data/sources/versification').map((p) => fileEntry(p)),
    license: 'MIT License, Copyright (c) 2019 United Bible Societies Institute for Computer Assisted Publishing (ubsicap/versification_json)',
    edition: 'eng.vrs Version=2.0 (modifications by Reinier de Blois, 13 March 2012); repository commit seen 2020-03-11',
  });
  return list;
}

export function serializeSources(list) {
  return JSON.stringify(list, null, 2) + '\n';
}

// ---------------------------------------------------------------------------
// bsb.txt extraction (one-off)
// ---------------------------------------------------------------------------
export function extractBsbGospels(fullBuf) {
  const s = fullBuf.toString('latin1'); // 1 char = 1 byte, so the copy is byte-exact
  const lines = s.split(/(?<=\n)/);
  const re = /^(Matthew|Mark|Luke|John) \d+:\d+\t/;
  const kept = [];
  let n = 0;
  for (const l of lines) {
    if (n < 3) { kept.push(l); n++; continue; } // 2 prose header lines + the column header row
    if (re.test(l)) kept.push(l);
  }
  return Buffer.from(kept.join(''), 'latin1');
}

// ---------------------------------------------------------------------------
function main() {
  const args = process.argv.slice(2);
  const ei = args.indexOf('--extract-bsb-txt');
  if (ei >= 0) {
    const full = fs.readFileSync(args[ei + 1]);
    const hash = sha256(full);
    if (hash !== BSB_TXT_FULL.sha256) throw new Error(`bsb.txt sha256 ${hash} differs from the recorded ${BSB_TXT_FULL.sha256}`);
    const ex = extractBsbGospels(full);
    fs.writeFileSync(abs(BSB_TXT_PATH), ex);
    console.log(`wrote ${BSB_TXT_PATH}: ${ex.length} bytes sha256 ${sha256(ex)} (full file ${full.length} bytes sha256 ${hash})`);
    return;
  }
  const texts = buildAllTexts();
  for (const [rel, content] of texts) {
    fs.mkdirSync(path.dirname(abs(rel)), { recursive: true });
    fs.writeFileSync(abs(rel), content, 'utf8');
  }
  fs.writeFileSync(abs('data/sources.json'), serializeSources(buildSourcesJson()), 'utf8');
  console.log(`wrote ${texts.size} text files and data/sources.json`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { main(); } catch (e) { console.error(`build-texts: ${e.message}`); process.exit(1); }
}
