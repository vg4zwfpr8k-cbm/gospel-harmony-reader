#!/usr/bin/env node
// check-drafts.js - validates a drafting batch file before it is merged into data/event-drafts.js / notes.js.
//
//   node scripts/check-drafts.js data/drafts/batch-1.json [...more]
//
// Batch file shape:
//   { "eventDrafts": { "e072": { "mergedSequence": {draft:true, segments:[{gospel, range}]},
//                                "uniqueDetails": {draft:true, items:[{gospel, range, detail:{en}}]} } },
//     "notes": [ { id:"note:e072", eventId:"e072", draft:true, status:"needs-review", differenceTypes:[...],
//                  summary:{en}, quotes:[{source,text,locator,edition,url,file}], links:[] } ],
//     "skipped": [ { eventId, reason } ] }
// Checks: every range valid and inside the event's refs for that Gospel; merged segments whole verses, no verse twice,
// in each Gospel's own verse order; notes reference real events; every quote verbatim in its stored source file.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { EVENTS } from '../harmony-data.js';
import { expandRange, validateRange } from '../js/refs.js';
import { verifyQuotes } from './verify-quotes.js';
import { verifyNotes } from './verify-references.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const byId = new Map(EVENTS.map((e) => [e.id, e]));
const TYPES = new Set(['wording', 'order', 'emphasis', 'detail']);

function eventVerses(ev, gospel) {
  return new Set((ev.refs[gospel] || []).flatMap((r) => expandRange(gospel, r)));
}

function checkBatch(file) {
  const errors = [];
  const batch = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const [id, d] of Object.entries(batch.eventDrafts || {})) {
    const ev = byId.get(id);
    if (!ev) { errors.push(`${id}: unknown event`); continue; }
    if (d.mergedSequence) {
      if (d.mergedSequence.draft !== true) errors.push(`${id}: mergedSequence.draft must be true`);
      const seen = new Set();
      const lastIndex = {};
      for (const s of d.mergedSequence.segments || []) {
        const v = validateRange(s.gospel, s.range);
        if (!v.ok) { errors.push(`${id} merged: ${v.error}`); continue; }
        const inside = eventVerses(ev, s.gospel);
        const order = [...inside];
        for (const k of expandRange(s.gospel, s.range)) {
          if (!inside.has(k)) errors.push(`${id} merged: ${s.gospel} ${k} is not in this event`);
          if (seen.has(`${s.gospel} ${k}`)) errors.push(`${id} merged: ${s.gospel} ${k} used twice`);
          seen.add(`${s.gospel} ${k}`);
          const idx = order.indexOf(k);
          if (idx < (lastIndex[s.gospel] ?? -1)) errors.push(`${id} merged: ${s.gospel} ${k} out of that Gospel's order`);
          lastIndex[s.gospel] = idx;
        }
      }
    }
    if (d.uniqueDetails) {
      if (d.uniqueDetails.draft !== true) errors.push(`${id}: uniqueDetails.draft must be true`);
      for (const it of d.uniqueDetails.items || []) {
        const v = validateRange(it.gospel, it.range);
        if (!v.ok) { errors.push(`${id} unique: ${v.error}`); continue; }
        const inside = eventVerses(ev, it.gospel);
        for (const k of expandRange(it.gospel, it.range)) {
          if (!inside.has(k)) errors.push(`${id} unique: ${it.gospel} ${k} is not in this event`);
        }
        if (!it.detail || typeof it.detail.en !== 'string' || !it.detail.en.trim()) errors.push(`${id} unique: missing detail.en`);
        else if (it.detail.en.split(/\s+/).length > 10) errors.push(`${id} unique: detail label over 10 words`);
      }
    }
  }
  const notes = batch.notes || [];
  for (const n of notes) {
    if (n.draft !== true || n.status !== 'needs-review') errors.push(`${n.id}: must be draft:true, status needs-review`);
    if (n.id !== `note:${n.eventId}`) errors.push(`${n.id}: id must be note:<eventId>`);
    for (const t of n.differenceTypes || []) if (!TYPES.has(t)) errors.push(`${n.id}: unknown difference type ${t}`);
    if (!n.summary || !n.summary.en) errors.push(`${n.id}: missing summary.en`);
  }
  errors.push(...verifyNotes(notes, new Set(byId.keys())).map((e) => `notes: ${e}`));
  const q = verifyQuotes(notes, root);
  errors.push(...q.failures.map((f) => `quote: ${f}`));
  return { errors, quotes: q.checked, events: Object.keys(batch.eventDrafts || {}).length, notes: notes.length };
}

let failed = false;
for (const f of process.argv.slice(2)) {
  const r = checkBatch(f);
  console.log(`${f}: ${r.events} event drafts, ${r.notes} notes, ${r.quotes} quotes verified, ${r.errors.length} error(s)`);
  for (const e of r.errors) console.log('  ' + e);
  if (r.errors.length) failed = true;
}
process.exit(failed ? 1 : 0);
