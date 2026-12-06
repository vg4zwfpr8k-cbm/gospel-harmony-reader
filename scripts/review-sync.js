#!/usr/bin/env node
// review-sync.js - "review export/import" for the owner's review workflow.
//
//   node scripts/review-sync.js           sync: write everything derived from the two CSVs
//   node scripts/review-sync.js --check   exit 1 if anything on disk is out of sync (writes nothing)
//   node scripts/review-sync.js --export  also write data/review-export.csv (items awaiting review)
//
// Sources of truth: data/review-log.csv (translations, resources) and data/notes-review.csv
// (notes and data items: keys note:/merged:/unique:/disputed:<eventId>).
// Derived: data/review-status.js; status/note/sourceChecked/reviewer/date in translations.js and
// resources.js; status in notes.js; missing notes-review rows; CHANGELOG.md lines.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseCsv, toCsv } from './lib/csv.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const P = (...p) => path.join(ROOT, ...p);
const args = new Set(process.argv.slice(2));
const CHECK = args.has('--check');
const EXPORT = args.has('--export');

const LABELS = {
  approved: 'approved', 'approved with note': 'approved-with-note', 'needs review': 'needs-review',
  'on hold': 'on-hold', 'not included': 'not-included',
};
const IDS = new Set(Object.values(LABELS));
const NOTES_HEADER = ['key', 'type', 'eventId', 'status', 'note', 'reviewer', 'date'];
const errors = [];
const problems = []; // out-of-sync findings for --check

function statusId(raw, where) {
  const s = String(raw ?? '').trim();
  if (IDS.has(s)) return s;
  const id = LABELS[s.toLowerCase()];
  if (!id) { errors.push(`${where}: unknown status "${s}"`); return 'needs-review'; }
  return id;
}
const read = (f) => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : null);
const eolOf = (t) => (t.includes('\r\n') ? '\r\n' : '\n');

// ---------- load the two CSVs ----------
const logText = read(P('data', 'review-log.csv'));
if (logText === null) { console.error('review-sync: data/review-log.csv is missing'); process.exit(1); }
const REVIEW_LOG = {};
for (const r of parseCsv(logText).records) {
  const key = r.Resource;
  if (!key) continue;
  if (REVIEW_LOG[key]) errors.push(`review-log.csv: duplicate Resource "${key}"`);
  REVIEW_LOG[key] = {
    status: statusId(r.Status, `review-log.csv "${key}"`), note: r['Cautions / notes'] || '',
    sourceChecked: r['Source checked'] || '', reviewer: r.Reviewer || '', date: r['Date reviewed'] || '',
  };
}
const logType = Object.fromEntries(parseCsv(logText).records.map((r) => [r.Resource, r.Type]));

let notesRows = [];
const notesText = read(P('data', 'notes-review.csv'));
if (notesText !== null) notesRows = parseCsv(notesText).records.map((r) => ({ ...r, status: statusId(r.status, `notes-review.csv "${r.key}"`) }));

// ---------- data modules (may be absent while other parts are being built) ----------
async function load(file, name) {
  const f = P(file);
  if (!fs.existsSync(f)) return null;
  const m = await import(`${pathToFileURL(f).href}?t=${Date.now()}`);
  return m[name];
}
const EVENTS = await load('harmony-data.js', 'EVENTS');
const NOTES = (await load('notes.js', 'NOTES')) || [];
if (!EVENTS) console.warn('review-sync: harmony-data.js not found - no rows added for events yet');

// ---------- add missing notes-review rows ----------
const have = new Set(notesRows.map((r) => r.key));
const added = [];
function need(key, type, eventId) {
  if (have.has(key)) return;
  have.add(key);
  added.push({ key, type, eventId, status: 'needs-review', note: '', reviewer: '', date: '' });
}
// Optional seed rows (e.g. disputed-event drafts written by another tool): merged once, by key.
const seedText = read(P('data', 'disputed-review-seed.csv'));
if (seedText !== null) {
  for (const r of parseCsv(seedText).records) {
    if (!r.key || have.has(r.key)) continue;
    have.add(r.key);
    added.push({ key: r.key, type: r.type || 'disputed', eventId: r.eventId || r.key.split(':')[1] || '',
      status: statusId(r.status || 'needs-review', `disputed-review-seed.csv "${r.key}"`), note: r.note || '', reviewer: r.reviewer || '', date: r.date || '' });
  }
}
// Reader prose shown on a page only after approval (js/ui/pages.js renderViewOfScripture).
need('page:view-of-scripture', 'page', '');
for (const n of NOTES) need(n.id, 'note', n.eventId);
for (const e of EVENTS || []) {
  if (e.mergedSequence) need(`merged:${e.id}`, 'merged', e.id);
  if (e.uniqueDetails) need(`unique:${e.id}`, 'unique', e.id);
  if (e.disputed) need(`disputed:${e.id}`, 'disputed', e.id);
}
const allNotesRows = [...notesRows, ...added];
const ITEM_REVIEW = {};
for (const r of allNotesRows) ITEM_REVIEW[r.key] = { status: r.status, note: r.note || '', reviewer: r.reviewer || '', date: r.date || '' };

// ---------- previous state (for the change log) ----------
let prev = { REVIEW_LOG: {}, ITEM_REVIEW: {} };
const statusFile = P('data', 'review-status.js');
if (fs.existsSync(statusFile)) {
  try { prev = await import(`${pathToFileURL(statusFile).href}?t=${Date.now()}`); } catch { /* regenerate */ }
}
const changes = [];
for (const [k, v] of Object.entries(REVIEW_LOG)) {
  const old = prev.REVIEW_LOG?.[k]?.status;
  if (old !== v.status && !(old === undefined && v.status === 'needs-review')) changes.push([`log:${k}`, old ?? '(new)', v.status]);
}
for (const [k, v] of Object.entries(ITEM_REVIEW)) {
  const old = prev.ITEM_REVIEW?.[k]?.status;
  if (old !== v.status && !(old === undefined && v.status === 'needs-review')) changes.push([k, old ?? '(new)', v.status]);
}

// ---------- outputs ----------
const out = new Map(); // file -> new text

out.set(statusFile, `// GENERATED by scripts/review-sync.js from data/review-log.csv and data/notes-review.csv. Do not edit.\n`
  + `export const REVIEW_LOG = ${JSON.stringify(REVIEW_LOG, null, 2)};\n`
  + `export const ITEM_REVIEW = ${JSON.stringify(ITEM_REVIEW, null, 2)};\n`);

if (added.length || (notesText === null)) out.set(P('data', 'notes-review.csv'), toCsv(NOTES_HEADER, allNotesRows));

/**
 * Update `fields` of every object block whose key line (`keyField: "..."`) matches, in place.
 * Blocks are expected one property per line, entries indented 2 spaces, properties 4.
 */
function patchBlocks(text, keyField, valuesFor, fields, label) {
  const eol = eolOf(text);
  const lines = text.split(/\r?\n/);
  const keyRe = new RegExp(`^(\\s+)${keyField}: ["'](.*)["'],\\s*$`);
  for (let i = 0; i < lines.length; i++) {
    const m = keyRe.exec(lines[i]);
    if (!m) continue;
    const indent = m[1];
    const values = valuesFor(m[2].replace(/\\"/g, '"'));
    if (!values) { if (label) errors.push(`${label}: key "${m[2]}" has no row in the review CSVs`); continue; }
    // block bounds by indentation
    const outer = indent.slice(2);
    let start = i; while (start > 0 && lines[start] !== `${outer}{`) start--;
    let end = i; while (end < lines.length - 1 && !/^\s*\},?\s*$/.test(lines[end])) end++;
    for (const f of fields) {
      const fieldRe = new RegExp(`^${indent}${f}: .*,\\s*$`);
      const newLine = `${indent}${f}: ${JSON.stringify(values[f] ?? '')},`;
      let found = -1;
      for (let k = start; k <= end; k++) if (fieldRe.test(lines[k])) { found = k; break; }
      if (found >= 0) lines[found] = newLine;
      else { lines.splice(i + 1, 0, newLine); end++; }
    }
    // skip past this block
    i = end;
  }
  return lines.join(eol);
}

const FIELDS = ['status', 'note', 'sourceChecked', 'reviewer', 'date'];
function patchFile(file, keyField, valuesFor, fields, label) {
  const text = read(file);
  if (text === null) return;
  const next = patchBlocks(text, keyField, valuesFor, fields, label);
  if (next !== text) out.set(file, next);
}
const logValues = (key) => {
  const k = key.startsWith('log:') ? key.slice(4) : key;
  return REVIEW_LOG[k] || null;
};
patchFile(P('translations.js'), 'reviewKey', logValues, FIELDS, 'translations.js');
patchFile(P('resources.js'), 'reviewKey', logValues, FIELDS, 'resources.js');
patchFile(P('notes.js'), 'id', (id) => ITEM_REVIEW[id] || { status: 'needs-review' }, ['status'], null);

// ---------- export for the owner ----------
if (EXPORT) {
  const rows = [];
  for (const [k, v] of Object.entries(REVIEW_LOG)) if (v.status === 'needs-review') rows.push({ key: `log:${k}`, type: logType[k] || 'resource', event: '', status: v.status });
  for (const r of allNotesRows) if (r.status === 'needs-review') rows.push({ key: r.key, type: r.type, event: r.eventId, status: r.status });
  out.set(P('data', 'review-export.csv'), toCsv(['key', 'type', 'event', 'status'], rows));
}

// ---------- apply or check ----------
if (errors.length) { for (const e of errors) console.error(`review-sync: ${e}`); process.exit(1); }

if (CHECK) {
  for (const [file, text] of out) {
    if (file.endsWith('review-export.csv')) continue;
    if (read(file) !== text) problems.push(path.relative(ROOT, file));
  }
  if (problems.length) {
    console.error(`review-sync --check: out of sync: ${problems.join(', ')} (run: node scripts/review-sync.js)`);
    process.exit(1);
  }
  console.log('review-sync --check: in sync');
  process.exit(0);
}

for (const [file, text] of out) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, text, 'utf8');
}
if (changes.length) {
  const f = P('CHANGELOG.md');
  const date = new Date();
  const ymd = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  let text = read(f) ?? '# Changelog\n\nReview status changes and other notable changes, newest last.\n\n';
  if (!text.endsWith('\n')) text += '\n';
  text += changes.map(([k, a, b]) => `- ${ymd} review: ${k} ${a} → ${b}`).join('\n') + '\n';
  fs.writeFileSync(f, text, 'utf8');
}
console.log(`review-sync: wrote ${[...out.keys()].map((f) => path.relative(ROOT, f)).join(', ') || 'nothing'}; `
  + `${changes.length} status change(s); ${added.length} notes-review row(s) added`);
