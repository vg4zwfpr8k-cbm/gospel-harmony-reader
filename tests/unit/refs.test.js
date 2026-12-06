// Unit tests for js/refs.js: parsing, validation, expansion, formatting. References only, no Scripture text.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GOSPELS, parseRange, validateRange, expandRange, allVerses, normalizeRange, formatRange,
  countVerses, compareVerse, lastVerse, chapterCount, toEsvQuery, toApiBiblePassageId,
} from '../../js/refs.js';

test('parses a single verse, a range in one chapter and a cross-chapter range', () => {
  assert.deepEqual(parseRange('3:16'), { start: { c: 3, v: 16 }, end: { c: 3, v: 16 } });
  assert.deepEqual(parseRange('1:1-17'), { start: { c: 1, v: 1 }, end: { c: 1, v: 17 } });
  assert.deepEqual(parseRange('1:18-2:12'), { start: { c: 1, v: 18 }, end: { c: 2, v: 12 } });
});

test('trims surrounding whitespace', () => {
  assert.deepEqual(parseRange('  3:16 '), parseRange('3:16'));
});

test('rejects bad syntax', () => {
  for (const bad of ['', '3', '3:', ':16', '3:16-', '3:16a', '3:16-17a', 'Matt 3:16', '3-4', '3:16–17', '3:16,17', '3.16', '3:16-:17', '3:16-2:', 'x:y']) {
    assert.throws(() => parseRange(bad), /Bad reference syntax/, `should reject "${bad}"`);
    assert.equal(validateRange('matt', bad).ok, false, `validateRange should reject "${bad}"`);
  }
});

test('rejects references that do not exist', () => {
  assert.match(validateRange('acts', '1:1').error, /Unknown Gospel/);
  assert.match(validateRange('matt', '29:1').error, /chapter 29 does not exist/);
  assert.match(validateRange('matt', '0:1').error, /chapter 0 does not exist/);
  assert.match(validateRange('matt', '1:0').error, /verse 1:0 does not exist/);
  assert.match(validateRange('matt', '1:26').error, /verse 1:26 does not exist \(chapter has 25\)/);
  assert.match(validateRange('mark', '16:21').error, /does not exist/);
  assert.match(validateRange('john', '21:26').error, /does not exist/);
  assert.match(validateRange('luke', '2:5-2:3').error, /start is after end/);
  assert.match(validateRange('luke', '3:5-2:9').error, /start is after end/);
  assert.match(validateRange('luke', '2:9-5').error, /start is after end/);
});

test('accepts the last verse of every Gospel and verses some translations omit', () => {
  for (const [g, r] of [['matt', '28:20'], ['mark', '16:20'], ['luke', '24:53'], ['john', '21:25'], ['matt', '17:21'], ['john', '5:4'], ['mark', '16:9-20'], ['john', '7:53-8:11']]) {
    assert.ok(validateRange(g, r).ok, `${g} ${r}`);
  }
});

test('expandRange lists every verse in order, across chapters', () => {
  assert.deepEqual(expandRange('john', '3:16'), ['3:16']);
  const m = expandRange('matt', '1:18-2:12');
  assert.equal(m.length, 8 + 12);
  assert.equal(m[0], '1:18');
  assert.equal(m[7], '1:25');
  assert.equal(m[8], '2:1');
  assert.equal(m.at(-1), '2:12');
  assert.equal(expandRange('john', '7:53-8:11').length, 12);
  assert.equal(expandRange('matt', '5:1-8:1').length, 48 + 34 + 29 + 1);
  assert.throws(() => expandRange('matt', '1:26'), /does not exist/);
});

test('versification totals: 3,779 Gospel verses', () => {
  const totals = Object.fromEntries(GOSPELS.map((g) => [g, allVerses(g).length]));
  assert.deepEqual(totals, { matt: 1071, mark: 678, luke: 1151, john: 879 });
  assert.equal(Object.values(totals).reduce((a, b) => a + b, 0), 3779);
  assert.equal(chapterCount('matt'), 28);
  assert.equal(chapterCount('john'), 21);
  assert.equal(lastVerse('luke', 1), 80);
  assert.equal(lastVerse('luke', 25), 0);
});

test('normalizeRange and formatRange produce canonical strings', () => {
  assert.equal(normalizeRange('1:5-1:9'), '1:5-9');
  assert.equal(normalizeRange('2:3-2:3'), '2:3');
  assert.equal(normalizeRange(' 1:18-2:12 '), '1:18-2:12');
  assert.equal(formatRange({ start: { c: 4, v: 1 }, end: { c: 4, v: 1 } }), '4:1');
  assert.throws(() => normalizeRange('1:5 - 9'), /Bad reference syntax/);
});

test('compareVerse orders by chapter then verse', () => {
  assert.ok(compareVerse({ c: 1, v: 9 }, { c: 2, v: 1 }) < 0);
  assert.ok(compareVerse({ c: 2, v: 10 }, { c: 2, v: 9 }) > 0);
  assert.equal(compareVerse({ c: 3, v: 3 }, { c: 3, v: 3 }), 0);
});

test('countVerses and the text-source query builders', () => {
  assert.equal(countVerses('matt', ['21:18-19', '21:12-13']), 4);
  assert.equal(toEsvQuery('matt', ['14:13-21', '15:1']), 'Matthew 14:13-21; Matthew 15:1');
  assert.equal(toApiBiblePassageId('mark', '6:30-44'), 'MRK.6.30-MRK.6.44');
  assert.equal(toApiBiblePassageId('john', '3:16'), 'JHN.3.16');
  assert.equal(toApiBiblePassageId('luke', '1:80-2:2'), 'LUK.1.80-LUK.2.2');
});
