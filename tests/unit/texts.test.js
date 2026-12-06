// Unit tests for the bundled texts. Messages carry references and counts only, never verse text.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GOSPELS, TRANSLATIONS } from '../../scripts/build-texts.js';
import { checkSourceHashes, checkRebuild, runVerification, classify, charDiff } from '../../scripts/verify-texts.js';
import { validateRange } from '../../js/refs.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const load = (tr, g) => JSON.parse(fs.readFileSync(path.join(root, 'data', 'texts', tr, `${g}.json`), 'utf8'));

test('source files match data/sources.json', () => {
  const f = checkSourceHashes();
  assert.ok(f.length === 0, f.join('; '));
});

test('rebuild from stored sources reproduces data/texts byte-for-byte', () => {
  const f = checkRebuild();
  assert.ok(f.length === 0, f.join('; '));
});

test('full verification passes (totals equal the recorded report)', () => {
  const r = runVerification();
  assert.ok(r.ok, r.failures.join('; '));
});

test('JSON schema (docs/ARCHITECTURE.md 2.6)', () => {
  for (const tr of Object.keys(TRANSLATIONS)) {
    for (const g of GOSPELS) {
      const where = `${tr}/${g}`;
      const j = load(tr, g);
      assert.deepEqual(Object.keys(j), ['translation', 'gospel', 'source', 'verses', 'absent'], where);
      assert.ok(j.translation === tr && j.gospel === g, `${where}: ids`);
      assert.ok(typeof j.source.file === 'string' && /^[0-9a-f]{64}$/.test(j.source.sha256), `${where}: source`);
      assert.ok(Array.isArray(j.absent), `${where}: absent`);
      for (const a of j.absent) {
        assert.ok(/^\d+:\d+$/.test(a.ref) && typeof a.reason === 'string' && a.reason.length > 0, `${where}: absent entry ${a.ref}`);
      }
      for (const [k, v] of Object.entries(j.verses)) {
        assert.ok(typeof v.t === 'string' && v.t.length > 0, `${where} ${k}: t`);
        for (const key of Object.keys(v)) assert.ok(['t', 'h', 'p', 'f'].includes(key), `${where} ${k}: field ${key}`);
        if ('h' in v) assert.ok(typeof v.h === 'string' && v.h.length > 0, `${where} ${k}: h`);
        if ('p' in v) assert.ok(v.p === true, `${where} ${k}: p`);
        if ('f' in v) assert.ok(Array.isArray(v.f) && v.f.length > 0 && v.f.every((x) => typeof x === 'string'), `${where} ${k}: f`);
        assert.ok(!/^ | $/.test(v.t), `${where} ${k}: t not trimmed`);
      }
    }
  }
});

test('no USFM markup left in data/texts', () => {
  for (const tr of Object.keys(TRANSLATIONS)) {
    for (const g of GOSPELS) {
      const j = load(tr, g);
      const strings = [];
      for (const [k, v] of Object.entries(j.verses)) {
        strings.push([k, v.t]);
        if (v.h) strings.push([k, v.h]);
        for (const f of v.f || []) strings.push([k, f]);
      }
      for (const a of j.absent) strings.push([a.ref, a.reason]);
      for (const [k, s] of strings) {
        assert.ok(!s.includes(String.fromCharCode(92)), `${tr}/${g} ${k}: backslash left in text`);
        assert.ok(!/\|strong=/.test(s), `${tr}/${g} ${k}: attribute text left`);
        assert.ok(!/\u0001/.test(s), `${tr}/${g} ${k}: private break character left`);
      }
    }
  }
});

test('every verse key and absent ref is valid for its Gospel (js/refs.js)', () => {
  for (const tr of Object.keys(TRANSLATIONS)) {
    for (const g of GOSPELS) {
      const j = load(tr, g);
      for (const k of [...Object.keys(j.verses), ...j.absent.map((a) => a.ref)]) {
        const r = validateRange(g, k);
        assert.ok(r.ok, `${tr}/${g} ${k}: ${r.error}`);
      }
    }
  }
});

test('diff classifier (fake strings only)', () => {
  assert.equal(classify('[fixture a]', '[fixture a]').label, 'identical');
  assert.equal(classify('[fixture a]\n[fixture b]', '[fixture a] [fixture b]').label, 'whitespace-only');
  assert.equal(classify('[Fixture, a]', '[Fixture a]').label, 'punctuation-only');
  assert.equal(classify('[Fixture a]', '[fixture a]').label, 'capitalisation-only');
  assert.equal(classify('[fixture á]', '[fixture a]').label, 'accent-only');
  assert.equal(classify('[fixture one two]', '[fixture one]').label, 'wording');
  assert.ok(charDiff('[fixture one two]', '[fixture one]').includes('[-'));
});
