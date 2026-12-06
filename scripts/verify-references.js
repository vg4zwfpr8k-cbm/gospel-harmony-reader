// verify-references.js - every reference and cross-reference in the data modules must be valid.
// Usage: node scripts/verify-references.js   (exit 1 on any problem, with one plain message per problem)
//
// Checks harmony-data.js (refs, robertsonRefs, textualNotes, mergedSequence, uniqueDetails, ids, lookups),
// notes.js and resources.js when they exist (eventId / eventTags must name real events; ref fields valid),
// and the eventId column of the review CSVs (data/disputed-review-seed.csv, data/notes-review.csv).
// verifyAll() is exported for the unit tests.

import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { GOSPELS, validateRange, expandRange } from '../js/refs.js';

const ROOT = new URL('../', import.meta.url);
const OTHER_REF_RE = /^(Acts|1 Cor) \d+:\d+(-\d+)?$/; // non-Gospel parallels Robertson prints
const TEXTUAL_KINDS = ['omitted-in-some', 'bracketed'];
const LANGS = ['en', 'ca', 'es'];

/** Set of "c:v" keys an event covers in one Gospel. */
function versesOf(ev, gospel) {
  const set = new Set();
  for (const r of (ev.refs && ev.refs[gospel]) || []) {
    if (validateRange(gospel, r).ok) for (const k of expandRange(gospel, r)) set.add(k);
  }
  return set;
}

/** Check one {gospel, range} item; when `inside` is given, every verse must be in the event's refs. */
function checkItem(errors, where, ev, item) {
  if (!item || !GOSPELS.includes(item.gospel)) { errors.push(`${where}: unknown gospel "${item && item.gospel}"`); return; }
  const v = validateRange(item.gospel, item.range);
  if (!v.ok) { errors.push(`${where}: ${v.error}`); return; }
  const own = versesOf(ev, item.gospel);
  const outside = expandRange(item.gospel, item.range).filter((k) => !own.has(k));
  if (outside.length) errors.push(`${where}: ${item.gospel} ${item.range} is not inside the event's refs (outside: ${outside.slice(0, 5).join(', ')}${outside.length > 5 ? ', ...' : ''})`);
}

function checkRefsObject(errors, where, refs) {
  if (!refs || typeof refs !== 'object') { errors.push(`${where}: missing refs object`); return; }
  for (const g of GOSPELS) {
    if (!Array.isArray(refs[g])) { errors.push(`${where}.${g}: must be an array`); continue; }
    for (const r of refs[g]) {
      const v = validateRange(g, r);
      if (!v.ok) errors.push(`${where}.${g}: ${v.error}`);
    }
  }
  for (const k of Object.keys(refs)) if (!GOSPELS.includes(k)) errors.push(`${where}: unknown key "${k}"`);
}

function checkLang(errors, where, obj) {
  if (!obj || typeof obj !== 'object') { errors.push(`${where}: missing {en, ca, es}`); return; }
  for (const l of LANGS) if (typeof obj[l] !== 'string' || !obj[l].trim()) errors.push(`${where}.${l}: missing text`);
}

/** All checks on the harmony module. */
export function verifyHarmony(h) {
  const errors = [];
  const { EVENTS, PERIODS, REGIONS, PLACES, PASSION_DAYS } = h;
  const periodIds = new Set(PERIODS.map((p) => p.id));
  const regionIds = new Set(REGIONS.map((r) => r.id));
  const placeIds = new Set(PLACES.map((p) => p.id));
  const dayIds = new Set(PASSION_DAYS.map((d) => d.id));

  for (const p of PLACES) {
    if (!regionIds.has(p.region)) errors.push(`PLACES ${p.id}: unknown region "${p.region}"`);
    if (!(p.lat >= 29 && p.lat <= 34.5 && p.lon >= 34 && p.lon <= 36.5)) errors.push(`PLACES ${p.id}: lat/lon ${p.lat},${p.lon} outside the map area`);
    checkLang(errors, `PLACES ${p.id}.name`, p.name);
  }

  const seenIds = new Set();
  const seenSections = new Set();
  EVENTS.forEach((ev, i) => {
    const at = ev.id || `EVENTS[${i}]`;
    if (!/^e\d{3}$/.test(ev.id || '')) errors.push(`${at}: id must look like e001`);
    if (seenIds.has(ev.id)) errors.push(`${at}: duplicate id`);
    seenIds.add(ev.id);
    if (ev.number !== i + 1) errors.push(`${at}: number ${ev.number} should be ${i + 1} (display order)`);
    if (seenSections.has(ev.robertsonSection)) errors.push(`${at}: duplicate robertsonSection ${ev.robertsonSection}`);
    seenSections.add(ev.robertsonSection);
    if (!periodIds.has(ev.period)) errors.push(`${at}: unknown period "${ev.period}"`);
    if (!regionIds.has(ev.region)) errors.push(`${at}: unknown region "${ev.region}"`);
    if (ev.placeId !== null && !placeIds.has(ev.placeId)) errors.push(`${at}: unknown placeId "${ev.placeId}"`);
    else if (ev.placeId && PLACES.find((p) => p.id === ev.placeId).region !== ev.region) errors.push(`${at}: region "${ev.region}" differs from the region of place "${ev.placeId}"`);
    if (ev.passionDay !== null && !dayIds.has(ev.passionDay)) errors.push(`${at}: unknown passionDay "${ev.passionDay}"`);
    checkLang(errors, `${at}.title`, ev.title);
    checkLang(errors, `${at}.subPeriod`, ev.subPeriod);
    checkLang(errors, `${at}.dateLabel`, ev.dateLabel);

    checkRefsObject(errors, `${at}.refs`, ev.refs);
    if (ev.robertsonRefs !== undefined) checkRefsObject(errors, `${at}.robertsonRefs`, ev.robertsonRefs);
    for (const o of ev.otherRefs || []) if (!OTHER_REF_RE.test(o)) errors.push(`${at}.otherRefs: "${o}" is not "Acts c:v" / "1 Cor c:v" form`);

    (ev.textualNotes || []).forEach((t, k) => {
      if (!TEXTUAL_KINDS.includes(t.kind)) errors.push(`${at}.textualNotes[${k}]: unknown kind "${t.kind}"`);
      checkItem(errors, `${at}.textualNotes[${k}]`, ev, t);
    });

    if (ev.disputed === true) checkLang(errors, `${at}.disputedNote`, ev.disputedNote);
    else if (ev.disputed !== false) errors.push(`${at}: disputed must be true or false`);
    else if (ev.disputedNote !== null) errors.push(`${at}: disputedNote must be null when disputed is false`);

    if (ev.mergedSequence !== null && ev.mergedSequence !== undefined) {
      (ev.mergedSequence.segments || []).forEach((s, k) => checkItem(errors, `${at}.mergedSequence.segments[${k}]`, ev, s));
    }
    if (ev.uniqueDetails !== null && ev.uniqueDetails !== undefined) {
      (ev.uniqueDetails.items || []).forEach((s, k) => checkItem(errors, `${at}.uniqueDetails.items[${k}]`, ev, s));
    }
  });
  return errors;
}

/** Walk any object and validate {gospel, range} pairs and refs-shaped objects (for notes.js / resources.js). */
function checkRefFields(errors, where, value) {
  if (!value || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach((v, i) => checkRefFields(errors, `${where}[${i}]`, v)); return; }
  if (typeof value.gospel === 'string' && typeof value.range === 'string') {
    if (!GOSPELS.includes(value.gospel)) errors.push(`${where}: unknown gospel "${value.gospel}"`);
    else { const v = validateRange(value.gospel, value.range); if (!v.ok) errors.push(`${where}: ${v.error}`); }
  }
  for (const [k, v] of Object.entries(value)) {
    if (k === 'refs' && v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).some((g) => GOSPELS.includes(g))) checkRefsObject(errors, `${where}.refs`, v);
    else if (typeof v === 'object') checkRefFields(errors, `${where}.${k}`, v);
  }
}

export function verifyNotes(NOTES, eventIds) {
  const errors = [];
  for (const n of NOTES || []) {
    const at = `notes.js ${n.id || '(no id)'}`;
    if (!eventIds.has(n.eventId)) errors.push(`${at}: eventId "${n.eventId}" does not exist in harmony-data.js`);
    checkRefFields(errors, at, n);
  }
  return errors;
}

export function verifyResources(RESOURCES, eventIds) {
  const errors = [];
  for (const r of RESOURCES || []) {
    const at = `resources.js ${r.id || '(no id)'}`;
    for (const t of r.eventTags || []) if (t !== 'all' && !eventIds.has(t)) errors.push(`${at}: eventTag "${t}" does not exist in harmony-data.js`);
    checkRefFields(errors, at, r);
  }
  return errors;
}

/** eventId column of a review CSV (simple CSV: the first three columns never contain commas). */
export function verifyReviewCsv(text, file, eventIds) {
  const errors = [];
  const lines = text.split(/\r?\n/).filter((l) => l.trim());
  const head = lines.shift().split(',');
  const col = head.indexOf('eventId');
  if (col < 0) return [`${file}: no eventId column`];
  for (const l of lines) {
    const cells = l.split(',');
    const id = cells[col];
    if (id && !eventIds.has(id)) errors.push(`${file}: eventId "${id}" (key ${cells[0]}) does not exist in harmony-data.js`);
  }
  return errors;
}

/** Run every check. Returns a list of plain messages (empty = all good). */
export async function verifyAll() {
  const errors = [];
  const h = await import(new URL('harmony-data.js', ROOT));
  errors.push(...verifyHarmony(h));
  const eventIds = new Set(h.EVENTS.map((e) => e.id));

  for (const [file, key, fn] of [['notes.js', 'NOTES', verifyNotes], ['resources.js', 'RESOURCES', verifyResources]]) {
    const url = new URL(file, ROOT);
    if (!existsSync(fileURLToPath(url))) continue;
    const mod = await import(url);
    errors.push(...fn(mod[key], eventIds));
  }
  for (const file of ['data/disputed-review-seed.csv', 'data/notes-review.csv']) {
    const path = fileURLToPath(new URL(file, ROOT));
    if (existsSync(path)) errors.push(...verifyReviewCsv(readFileSync(path, 'utf8'), file, eventIds));
  }
  // every disputed event needs a review key so the gate can hide its draft note
  const seed = fileURLToPath(new URL('data/disputed-review-seed.csv', ROOT));
  const keys = existsSync(seed) ? readFileSync(seed, 'utf8') : '';
  const review = fileURLToPath(new URL('data/notes-review.csv', ROOT));
  const keys2 = existsSync(review) ? readFileSync(review, 'utf8') : '';
  for (const ev of h.EVENTS) {
    if (ev.disputed && !keys.includes(`disputed:${ev.id},`) && !keys2.includes(`disputed:${ev.id},`)) errors.push(`${ev.id}: disputed but no "disputed:${ev.id}" row in data/disputed-review-seed.csv or data/notes-review.csv`);
  }
  return errors;
}

async function main() {
  const errors = await verifyAll();
  if (errors.length) {
    for (const e of errors) console.log(`ERROR ${e}`);
    console.log(`FAIL: ${errors.length} reference problem(s).`);
    process.exit(1);
  }
  console.log('PASS: all references valid.');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main();
