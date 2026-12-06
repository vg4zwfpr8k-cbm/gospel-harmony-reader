import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { sha256Hex } from '../../js/sha256.js';

const ref = (s) => createHash('sha256').update(s, 'utf8').digest('hex');

test('known vectors', () => {
  assert.equal(sha256Hex(''), 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
  assert.equal(sha256Hex('abc'), 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
});

test('matches node:crypto for lengths 0..300 around block boundaries', () => {
  for (let n = 0; n <= 300; n++) {
    const s = 'a'.repeat(n);
    assert.equal(sha256Hex(s), ref(s), `len ${n}`);
  }
});

test('matches node:crypto for Unicode and random strings', () => {
  const samples = ['é', 'Ünïcödé ✓', '日本語テキスト', 'עברית', '😀👍🏽 emoji', 'a\u0000b', 'x'.repeat(10000)];
  for (let i = 0; i < 200; i++) samples.push(randomBytes(i % 90).toString('base64'));
  for (let i = 0; i < 100; i++) {
    let s = '';
    for (let j = 0; j < i; j++) s += String.fromCodePoint(0x20 + Math.floor(Math.random() * 0xd000));
    samples.push(s);
  }
  for (const s of samples) assert.equal(sha256Hex(s), ref(s));
});
