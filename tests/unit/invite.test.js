import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeCode, isWellFormed, hashCode, findCode, verifyStored, checkCode } from '../../js/invite.js';

const CODE = 'GHR-TEST-AB23';
const salt = '00112233445566778899aabbccddeeff';
const list = { version: 1, codes: [{ id: 'c0001', salt, hash: hashCode(salt, CODE) }] };
const okFetch = (json) => async () => ({ ok: true, json: async () => json });
const mem = (init) => {
  const m = new Map(init ? [['ghr.invite', JSON.stringify(init)]] : []);
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};

test('normalise and well-formed', () => {
  assert.equal(normalizeCode('  ghr test ab23 '), 'GHR-TEST-AB23');
  assert.equal(normalizeCode('ghrtestab23'), 'GHR-TEST-AB23');
  assert.ok(isWellFormed('ghr-test-ab23'));
  assert.ok(!isWellFormed('GHR-TEST-AB2'));
  assert.ok(!isWellFormed('GHR-TEST-AB0O')); // 0 and O are not in the alphabet
});

test('findCode', () => {
  assert.equal(findCode(list, 'ghrtestab23'), 'c0001');
  assert.equal(findCode(list, 'GHR-TEST-AB24'), null);
  assert.equal(findCode(null, CODE), null);
});

test('verifyStored: valid / revoked / offline / none / malformed', async () => {
  let s = mem({ code: CODE, id: 'c0001' });
  assert.equal(await verifyStored(okFetch(list), s), 'valid');
  assert.ok(s.getItem('ghr.invite'));
  s = mem({ code: CODE, id: 'c0001' });
  assert.equal(await verifyStored(okFetch({ version: 1, codes: [] }), s), 'revoked');
  assert.equal(s.getItem('ghr.invite'), null);
  s = mem({ code: CODE, id: 'c0001' });
  assert.equal(await verifyStored(async () => { throw new TypeError('offline'); }, s), 'offline');
  assert.ok(s.getItem('ghr.invite'));
  assert.equal(await verifyStored(async () => ({ ok: false }), s), 'offline');
  assert.equal(await verifyStored(okFetch({ nope: 1 }), s), 'offline');
  assert.equal(await verifyStored(okFetch(list), mem(null)), 'none');
  assert.equal(await verifyStored(okFetch(list), mem({ code: 'junk' })), 'none');
});

test('checkCode', async () => {
  assert.deepEqual(await checkCode(okFetch(list), 'ghr test ab23'), { result: 'valid', id: 'c0001' });
  assert.equal((await checkCode(okFetch(list), 'GHR-TEST-ZZZZ')).result, 'invalid');
  assert.equal((await checkCode(okFetch(list), 'bad')).result, 'malformed');
  assert.equal((await checkCode(async () => { throw new Error('x'); }, CODE)).result, 'offline');
});
