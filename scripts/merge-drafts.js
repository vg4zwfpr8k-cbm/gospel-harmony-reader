#!/usr/bin/env node
// merge-drafts.js - merges drafting batch files (data/drafts/batch-*.json, checked by check-drafts.js)
// into data/event-drafts.js (mergedSequence / uniqueDetails) and notes.js (notes).
// Existing entries for the same event are replaced; everything else is kept. Run review-sync afterwards.
//   node scripts/merge-drafts.js data/drafts/batch-1.json [...]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { EVENT_DRAFTS } = await import(pathToFileURL(path.join(root, 'data/event-drafts.js')).href);
const { NOTES } = await import(pathToFileURL(path.join(root, 'notes.js')).href);

const drafts = { ...EVENT_DRAFTS };
const notes = new Map(NOTES.map((n) => [n.id, n]));
for (const f of process.argv.slice(2)) {
  const b = JSON.parse(fs.readFileSync(f, 'utf8'));
  Object.assign(drafts, b.eventDrafts || {});
  for (const n of b.notes || []) notes.set(n.id, n);
}
const sortedDrafts = Object.fromEntries(Object.keys(drafts).sort().map((k) => [k, drafts[k]]));
const sortedNotes = [...notes.values()].sort((a, b) => a.eventId.localeCompare(b.eventId));

const ed = fs.readFileSync(path.join(root, 'data/event-drafts.js'), 'utf8');
const head = ed.slice(0, ed.indexOf('export const EVENT_DRAFTS'));
fs.writeFileSync(path.join(root, 'data/event-drafts.js'), `${head}export const EVENT_DRAFTS = ${JSON.stringify(sortedDrafts, null, 2)};\n`);

const nj = fs.readFileSync(path.join(root, 'notes.js'), 'utf8');
const nhead = nj.slice(0, nj.indexOf('export const NOTES'));
fs.writeFileSync(path.join(root, 'notes.js'), `${nhead}export const NOTES = ${JSON.stringify(sortedNotes, null, 2)};\n`);
console.log(`merge-drafts: ${Object.keys(sortedDrafts).length} event drafts, ${sortedNotes.length} notes`);
