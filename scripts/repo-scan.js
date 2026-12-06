#!/usr/bin/env node
// repo-scan.js - keeps secrets, invite details, licensed text and media out of the repository.
//
// Scans every tracked file (git ls-files), every staged file and the working tree
// (skipping .git, node_modules, test-results, playwright-report).
//
// HARD failures (exit 1):
//   - API-key shapes: 40-hex (ESV), 32-hex (API.Bible), "Token <hex>"
//   - plain invite codes GHR-XXXX-XXXX (allowed: anything under tests/, the fake patterns
//     GHR-TEST-... and GHR-XXXX-XXXX in docs/ and elsewhere)
//   - names or codes from the private invite list (../gospel-harmony-private/invite-codes.csv):
//     only COUNTS are printed, never the values
//   - ESV / API.Bible text markers: "(ESV)" in data files (json/csv/txt/usfm/xml/html) and
//     fumsToken in fixtures/data; code and docs that explain the marker are fine
//   - downloaded media: mp4 / webm / mov / mp3, or anything under a "bibleproject" folder
// WARNINGS (human review): long quoted English sentences in js/, tests/ and scripts/ that look
// like Scripture rather than UI strings (UI strings belong in i18n/*.json).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { parseCsv } from './lib/csv.js';

// --root <dir> scans <dir> instead of the repository (tests).
const rootArg = process.argv.indexOf('--root');
const ROOT = rootArg >= 0 && process.argv[rootArg + 1]
  ? path.resolve(process.argv[rootArg + 1])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PRIVATE_CSV = path.resolve(ROOT, '..', 'gospel-harmony-private', 'invite-codes.csv');
const SKIP_DIRS = new Set(['.git', 'node_modules', 'test-results', 'playwright-report']);
const CHUNK_BYTES = 1024 * 1024;   // files are scanned in chunks of this size ...
const CHUNK_OVERLAP = 4096;        // ... overlapping so a key on a chunk boundary is still seen
const TEXT_EXT = new Set(['.js', '.mjs', '.cjs', '.json', '.csv', '.txt', '.md', '.html', '.css', '.xml', '.usfm', '.sfm',
  '.ps1', '.sh', '.webmanifest', '.svg', '.yml', '.yaml', '.vrs', '']);
const MEDIA_EXT = new Set(['.mp4', '.webm', '.mov', '.mp3']);
const DATA_EXT = new Set(['.json', '.csv', '.txt', '.usfm', '.xml', '.html', '.sfm']);

const rel = (f) => path.relative(ROOT, f).split(path.sep).join('/');
const hard = []; const warn = [];

// ---------- file list ----------
function git(args) {
  try { return execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).split('\n').filter(Boolean); }
  catch { return []; }
}
function walk(dir, out) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.isDirectory()) { if (!SKIP_DIRS.has(e.name)) walk(path.join(dir, e.name), out); }
    else out.push(path.join(dir, e.name));
  }
}
const files = new Set();
for (const f of [...git(['ls-files']), ...git(['diff', '--cached', '--name-only', '--diff-filter=ACMR'])]) {
  const abs = path.join(ROOT, f);
  if (fs.existsSync(abs)) files.add(abs);
}
{ const all = []; walk(ROOT, all); all.forEach((f) => files.add(f)); }

// ---------- private invite list (values never printed) ----------
let privateTerms = [];
if (fs.existsSync(PRIVATE_CSV)) {
  const { records } = parseCsv(fs.readFileSync(PRIVATE_CSV, 'utf8'));
  for (const r of records) {
    if (r.name && r.name.trim().length >= 3) privateTerms.push({ kind: 'name', re: new RegExp(`(^|[^\\p{L}])${r.name.trim().replace(/^'(?=[=+\-@])/, '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}])`, 'iu') });
    if (r.code && /^GHR-/i.test(r.code.trim())) privateTerms.push({ kind: 'code', re: new RegExp(r.code.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') });
  }
}

// ---------- patterns ----------
const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const INVITE_RE = new RegExp(`\\bGHR-[${ALPHA}]{4}-[${ALPHA}]{4}\\b`, 'g');
const HEX40 = /(?<![0-9A-Za-z])[0-9a-f]{40}(?![0-9A-Za-z])/gi;
const HEX32 = /(?<![0-9A-Za-z])[0-9a-f]{32}(?![0-9A-Za-z])/gi;
const TOKEN_RE = /\bToken\s+[0-9a-f]{20,}\b/gi;
const FAKE32 = /^(.)\1+$|^(0123456789abcdef)+$|^00112233445566778899aabbccddeeff$|^(abcdef0123456789)+$/i;
const STOP = new Set(['the', 'and', 'of', 'to', 'that', 'he', 'his', 'him', 'said', 'unto', 'in', 'a', 'was', 'they', 'them', 'for', 'with', 'is', 'not', 'but', 'you', 'who', 'had', 'were']);

/** A 32-hex value on a line that names it an MD5 / checksum / etag is a file hash, not a key. */
function isChecksumLine(text, index) {
  const start = text.lastIndexOf('\n', index) + 1;
  const end = text.indexOf('\n', index);
  return /md5|etag|checksum/i.test(text.slice(start, end < 0 ? undefined : end));
}

let lineBase = 0; // newlines before the chunk being scanned (large files)
function lineOf(text, index) { return lineBase + text.slice(0, index).split('\n').length; }

function scanText(file, text) {
  const r = rel(file);
  const ext = path.extname(file).toLowerCase();
  const inTests = r.startsWith('tests/');
  const isInviteJson = r === 'data/invite-codes.json';
  const skipKeys = r === 'package-lock.json';

  if (!skipKeys) {
    for (const m of text.matchAll(HEX40)) hard.push(`${r}:${lineOf(text, m.index)} looks like an ESV API key (40 hex characters)`);
    for (const m of text.matchAll(TOKEN_RE)) hard.push(`${r}:${lineOf(text, m.index)} "Token <hex>" authorization value`);
    if (!isInviteJson) {
      for (const m of text.matchAll(HEX32)) if (!FAKE32.test(m[0]) && !isChecksumLine(text, m.index)) hard.push(`${r}:${lineOf(text, m.index)} looks like an API.Bible key (32 hex characters)`);
    } else {
      // salts are 32 hex by design; they must sit in "salt" fields only
      for (const m of text.matchAll(HEX32)) {
        const before = text.slice(Math.max(0, m.index - 12), m.index);
        if (!/"salt":\s*"$/.test(before)) hard.push(`${r}:${lineOf(text, m.index)} 32-hex value outside a salt field`);
      }
    }
  }

  for (const m of text.matchAll(INVITE_RE)) {
    const code = m[0];
    if (inTests) continue;
    if (code.startsWith('GHR-TEST-') || code === 'GHR-XXXX-XXXX') continue;
    hard.push(`${r}:${lineOf(text, m.index)} plain invite code`);
  }

  if (DATA_EXT.has(ext) && !r.startsWith('docs/')) {
    for (const m of text.matchAll(/\(ESV\)/g)) hard.push(`${r}:${lineOf(text, m.index)} "(ESV)" text marker in a data file`);
    for (const m of text.matchAll(/fumsToken/g)) hard.push(`${r}:${lineOf(text, m.index)} API.Bible response marker (fumsToken) in a data file`);
  }

  if (privateTerms.length && !r.startsWith('node_modules/')) {
    let nameHits = 0; let codeHits = 0;
    for (const t of privateTerms) if (t.re.test(text)) { if (t.kind === 'name') nameHits++; else codeHits++; }
    if (nameHits) hard.push(`${r}: contains ${nameHits} name(s) from the private invite list`);
    if (codeHits) hard.push(`${r}: contains ${codeHits} code(s) from the private invite list`);
  }

  if (ext === '.js' && /^(js|tests|scripts)\//.test(r) && !/^tests\/fixtures\//.test(r)) scriptureHeuristic(r, text);
}

function scriptureHeuristic(r, text) {
  const stripped = text.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/^\s*\/\/.*$/gm, '').replace(/(\s)\/\/\s.*$/gm, '$1');
  const re = /(["'`])((?:\\.|(?!\1)[^\\\n])+)\1/g;
  let hits = 0;
  for (const m of stripped.matchAll(re)) {
    const s = m[2];
    if (s.length < 70 || s.includes('${') || /fixture|example|lorem/i.test(s) || /^[[{<]/.test(s) || /[\\/]{1}\w+\.\w+/.test(s)) continue;
    const words = s.split(/\s+/);
    if (words.length < 10) continue;
    const letters = (s.match(/[A-Za-z\s,.;:'’“”"!?-]/g) || []).length / s.length;
    const stops = words.filter((w) => STOP.has(w.toLowerCase().replace(/[^a-z]/g, ''))).length;
    if (letters > 0.9 && stops >= 3) {
      hits++;
      if (hits <= 3) warn.push(`${r}:${lineOf(stripped, m.index)} long English sentence in code (${words.length} words, "${s.slice(0, 30)}..."): confirm it is not Scripture`);
    }
  }
  if (hits > 3) warn.push(`${r}: ${hits - 3} more long English sentence(s) in code`);
}

/** Scan a large file chunk by chunk (never the whole file in memory); line numbers stay file-wide. */
function scanLarge(file) {
  const fd = fs.openSync(file, 'r');
  try {
    const size = fs.fstatSync(fd).size;
    const buf = Buffer.alloc(CHUNK_BYTES + CHUNK_OVERLAP);
    let pos = 0; let lines = 0;
    while (pos < size) {
      const n = fs.readSync(fd, buf, 0, buf.length, pos);
      if (n <= 0) break;
      lineBase = lines;
      scanText(file, buf.toString('utf8', 0, n));
      if (pos + n >= size) break;
      for (let i = 0; i < CHUNK_BYTES; i++) if (buf[i] === 10) lines++;
      pos += CHUNK_BYTES;
    }
  } finally {
    lineBase = 0;
    fs.closeSync(fd);
  }
}

for (const f of files) {
  const r = rel(f);
  const ext = path.extname(f).toLowerCase();
  if (MEDIA_EXT.has(ext)) hard.push(`${r}: media file (${ext}) must not be in the repository`);
  if (/(^|\/)bibleproject[^/]*(\/|$)/i.test(r)) hard.push(`${r}: file under a bibleproject folder (downloaded BibleProject media is not allowed)`);
  let st; try { st = fs.statSync(f); } catch { continue; }
  if (!st.isFile() || !TEXT_EXT.has(ext)) continue;
  if (st.size <= CHUNK_BYTES + CHUNK_OVERLAP) scanText(f, fs.readFileSync(f, 'utf8'));
  else scanLarge(f);
}

for (const w of warn) console.warn(`repo-scan: warning: ${w}`);
if (hard.length) {
  for (const h of [...new Set(hard)]) console.error(`repo-scan: FAIL ${h}`);
  console.error(`repo-scan: ${new Set(hard).size} problem(s)`);
  process.exit(1);
}
console.log(`repo-scan: ${files.size} files scanned, no problems${warn.length ? `, ${warn.length} warning(s) for review` : ''}`
  + (privateTerms.length ? `; private list checked (${privateTerms.length} term(s))` : '; no private invite list found'));
