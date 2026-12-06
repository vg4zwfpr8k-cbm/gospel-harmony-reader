// Unit tests for harmony-data.js: exactly-once coverage, structure, Robertson's order, spot checks,
// textual notes, disputed placements and the reference checker. References only, no Scripture text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { GOSPELS, expandRange } from '../../js/refs.js';
import * as H from '../../harmony-data.js';
import { computeCoverage, isExact } from '../../scripts/check-coverage.js';
import { verifyHarmony, verifyAll, verifyNotes, verifyResources } from '../../scripts/verify-references.js';

const { EVENTS, PERIODS, PASSION_DAYS } = H;
const sections = JSON.parse(readFileSync(new URL('../../data/sources/robertson-1922/sections.json', import.meta.url), 'utf8'));
const bySection = (s) => EVENTS.find((e) => e.robertsonSection === s);
const gospelsWith = (ev) => GOSPELS.filter((g) => ev.refs[g].length > 0);
const verses = (ev, g) => new Set(ev.refs[g].flatMap((r) => expandRange(g, r)));

test('coverage is exactly once: 3,779 verses, no gaps, no overlaps, no invalid refs', () => {
  const r = computeCoverage(EVENTS);
  assert.deepEqual(r.invalid, []);
  assert.ok(isExact(r));
  const totals = Object.fromEntries(GOSPELS.map((g) => [g, r.gospels[g].covered]));
  assert.deepEqual(totals, { matt: 1071, mark: 678, luke: 1151, john: 879 });
  for (const g of GOSPELS) {
    assert.deepEqual(r.gospels[g].gaps, [], `${g} gaps`);
    assert.deepEqual(r.gospels[g].overlaps, [], `${g} overlaps`);
  }
});

test('the coverage check detects a gap and an overlap', () => {
  const copy = structuredClone(EVENTS);
  copy[0].refs.luke = ['1:1-3']; // drop Luke 1:4 -> gap
  copy[1].refs.luke = ['1:1']; // Luke 1:1 twice -> overlap
  const r = computeCoverage(copy);
  assert.equal(isExact(r), false);
  assert.deepEqual(r.gospels.luke.gaps, ['1:4']);
  assert.deepEqual(r.gospels.luke.overlaps, [{ key: '1:1', events: ['e001', 'e002'] }]);
});

test('one event per Robertson section, in his order, with sequential ids', () => {
  assert.equal(EVENTS.length, 185);
  assert.equal(sections.length, 185);
  EVENTS.forEach((ev, i) => {
    assert.equal(ev.id, `e${String(i + 1).padStart(3, '0')}`);
    assert.equal(ev.number, i + 1);
    assert.equal(ev.robertsonSection, String(sections[i].section));
    assert.equal(ev.robertsonTitle, sections[i].title);
  });
  assert.equal(bySection('128a').id, 'e128');
  assert.equal(bySection('128b').id, 'e129');
  assert.equal(bySection('184').id, 'e185');
});

test('refs equal Robertson\'s printed refs unless robertsonRefs records the original', () => {
  EVENTS.forEach((ev, i) => {
    const printed = sections[i].refs;
    if (ev.robertsonRefs) {
      assert.deepEqual(ev.robertsonRefs, printed, `${ev.id} robertsonRefs`);
      assert.notDeepEqual(ev.refs, printed, `${ev.id} has robertsonRefs but refs are unchanged`);
    } else {
      assert.deepEqual(ev.refs, printed, `${ev.id} refs changed without robertsonRefs`);
    }
    assert.deepEqual(ev.otherRefs, sections[i].otherRefs || [], `${ev.id} otherRefs`);
  });
  assert.equal(EVENTS.filter((e) => e.robertsonRefs).length, 13);
});

test('periods are the eight architecture ids and run in order through the events', () => {
  assert.deepEqual(PERIODS.map((p) => p.id), ['birth', 'preparation', 'early-judean', 'galilean', 'later-judean-perean', 'passion-week', 'death-burial', 'resurrection']);
  const order = Object.fromEntries(PERIODS.map((p) => [p.id, p.order]));
  for (let i = 1; i < EVENTS.length; i++) assert.ok(order[EVENTS[i].period] >= order[EVENTS[i - 1].period], `${EVENTS[i].id} period goes backwards`);
  assert.equal(bySection('3').period, 'birth');
  assert.equal(bySection('25').period, 'preparation');
  assert.equal(bySection('26').period, 'early-judean');
  assert.equal(bySection('162').period, 'passion-week');
  assert.equal(bySection('163').period, 'death-burial');
  assert.equal(bySection('169').period, 'resurrection');
});

test('passion days follow the week', () => {
  const order = Object.fromEntries(PASSION_DAYS.map((d) => [d.id, d.order]));
  const days = EVENTS.filter((e) => e.passionDay).map((e) => order[e.passionDay]);
  for (let i = 1; i < days.length; i++) assert.ok(days[i] >= days[i - 1], 'passion days go backwards');
  assert.equal(bySection('128b').passionDay, 'sun1');
  assert.equal(bySection('153').passionDay, 'fri');
  assert.equal(bySection('171').passionDay, 'sun2');
  assert.equal(bySection('179').passionDay, null);
});

test('spot check: feeding of the five thousand groups all four Gospels', () => {
  assert.deepEqual(gospelsWith(bySection('72')), GOSPELS);
});

test('spot check: triumphal entry, arrest, crucifixion and empty tomb each group all four Gospels', () => {
  for (const s of ['128b', '153', '164', '171']) assert.deepEqual(gospelsWith(bySection(s)), GOSPELS, `§${s}`);
});

test('spot check: baptism comes before temptation', () => {
  assert.ok(bySection('24').number < bySection('25').number);
  assert.ok(verses(bySection('24'), 'mark').has('1:9'));
  assert.ok(verses(bySection('25'), 'mark').has('1:12'));
});

test('spot check: feeding of the four thousand is separate from the five thousand', () => {
  const five = bySection('72');
  const four = bySection('79');
  assert.notEqual(five.id, four.id);
  assert.ok(verses(four, 'mark').has('8:1') && verses(four, 'matt').has('15:32'));
  for (const g of GOSPELS) for (const k of verses(four, g)) assert.ok(!verses(five, g).has(k));
});

test('spot check: the Luke 7 anointing is separate from the Bethany anointing', () => {
  const luke7 = bySection('59');
  const bethany = bySection('141');
  assert.notEqual(luke7.id, bethany.id);
  assert.ok(verses(luke7, 'luke').has('7:36'));
  assert.ok(verses(bethany, 'john').has('12:3') && verses(bethany, 'mark').has('14:3'));
});

test('textual notes: the eleven omitted verses and the two bracketed passages, inside their events', () => {
  const notes = EVENTS.flatMap((e) => (e.textualNotes || []).map((t) => ({ ...t, ev: e })));
  const omitted = notes.filter((t) => t.kind === 'omitted-in-some').map((t) => `${t.gospel} ${t.range}`).sort();
  assert.deepEqual(omitted, ['john 5:4', 'luke 17:36', 'luke 23:17', 'mark 11:26', 'mark 15:28', 'mark 7:16', 'mark 9:44', 'mark 9:46', 'matt 17:21', 'matt 18:11', 'matt 23:14'].sort());
  const bracketed = notes.filter((t) => t.kind === 'bracketed');
  const brVerses = bracketed.flatMap((t) => expandRange(t.gospel, t.range).map((k) => `${t.gospel} ${k}`));
  assert.equal(brVerses.filter((v) => v.startsWith('mark 16:')).length, 12); // Mark 16:9-20
  assert.equal(brVerses.filter((v) => v.startsWith('john ')).length, 12); // John 7:53-8:11
  for (const t of notes) for (const k of expandRange(t.gospel, t.range)) assert.ok(verses(t.ev, t.gospel).has(k), `${t.ev.id} ${t.gospel} ${k}`);
});

test('disputed placements carry a three-language note and a review-gate row', () => {
  const seed = readFileSync(new URL('../../data/disputed-review-seed.csv', import.meta.url), 'utf8');
  for (const s of ['31', '129', '54', '173', '174', '141', '148', '49']) assert.equal(bySection(s).disputed, true, `§${s} should be disputed`);
  for (const ev of EVENTS) {
    if (ev.disputed) {
      for (const l of ['en', 'ca', 'es']) assert.ok(ev.disputedNote[l].length > 40, `${ev.id} note ${l}`);
      assert.ok(seed.includes(`disputed:${ev.id},disputed,${ev.id},needs-review,,,`), `${ev.id} seed row`);
    } else assert.equal(ev.disputedNote, null);
  }
  assert.equal(seed.trim().split(/\r?\n/)[0], 'key,type,eventId,status,note,reviewer,date');
});

test('drafted mergedSequence / uniqueDetails are marked draft and have a review row', () => {
  const csv = readFileSync(new URL('../../data/notes-review.csv', import.meta.url), 'utf8');
  const keys = new Set(csv.split(/\r?\n/).slice(1).map((l) => l.split(',')[0]).filter(Boolean));
  for (const ev of EVENTS) {
    for (const [field, prefix] of [['mergedSequence', 'merged'], ['uniqueDetails', 'unique']]) {
      if (ev[field] === null) continue;
      assert.equal(ev[field].draft, true, `${ev.id} ${field} must be a draft`);
      assert.ok(keys.has(`${prefix}:${ev.id}`), `${ev.id} ${field} has no review row`);
    }
  }
});

test('verify-references passes on the real data and catches broken references', async () => {
  assert.deepEqual(await verifyAll(), []);
  const broken = structuredClone(EVENTS);
  broken[71].refs.john = ['6:1-72']; // John 6 has 71 verses
  broken[71].mergedSequence = { draft: true, segments: [{ gospel: 'mark', range: '7:1' }] }; // outside the event
  broken[71].uniqueDetails = { draft: true, items: [{ gospel: 'luke', range: '9:10', detail: { en: '[fixture]' } }] }; // inside: fine
  broken[0].placeId = 'atlantis';
  const errs = verifyHarmony({ ...H, EVENTS: broken });
  assert.ok(errs.some((e) => /e072\.refs\.john: .*verse 6:72 does not exist/.test(e)), errs.join('\n'));
  assert.ok(errs.some((e) => /e072\.mergedSequence\.segments\[0\]: mark 7:1 is not inside/.test(e)), errs.join('\n'));
  assert.ok(!errs.some((e) => /uniqueDetails/.test(e)), errs.join('\n'));
  assert.ok(errs.some((e) => /e001: unknown placeId "atlantis"/.test(e)));
  const ids = new Set(EVENTS.map((e) => e.id));
  assert.deepEqual(verifyNotes([{ id: 'note:e999', eventId: 'e999' }], ids), ['notes.js note:e999: eventId "e999" does not exist in harmony-data.js']);
  assert.deepEqual(verifyResources([{ id: 'r1', eventTags: ['all', 'e072', 'e500'] }], ids), ['resources.js r1: eventTag "e500" does not exist in harmony-data.js']);
});
