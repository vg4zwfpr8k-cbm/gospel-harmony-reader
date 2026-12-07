// cleanKey: pasted keys lose whitespace, and an ESV key copied with its "Authorization: Token" line keeps only the key
// (Crossway's application page shows the key on that line - checked 2026-12-06). Keys are fake.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanKey } from '../../js/state.js';

const K = 'fake-test-key-esv-1234';

test('ESV: the whole "Authorization: Token" line gives the key alone', () => {
  assert.equal(cleanKey('esv', `Authorization: Token ${K}`), K);
  assert.equal(cleanKey('esv', `  authorization:token   ${K}\n`), K);
  assert.equal(cleanKey('esv', `Token ${K}`), K);
  assert.equal(cleanKey('esv', `Authorization: Token\n${K}`), K);
});

test('ESV: a bare key, or one with spaces and line breaks, is kept as typed minus whitespace', () => {
  assert.equal(cleanKey('esv', K), K);
  assert.equal(cleanKey('esv', ` fake-test-key-\nesv-1234 `), K);
  assert.equal(cleanKey('esv', ''), '');
  assert.equal(cleanKey('esv', null), '');
});

test('API.Bible: no prefix is removed', () => {
  assert.equal(cleanKey('apiBible', `Token ${K}`), `Token${K}`);
  assert.equal(cleanKey('apiBible', ` ${K} `), K);
});
