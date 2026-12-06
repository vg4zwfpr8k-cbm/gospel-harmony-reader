import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { hashCode, findCode, isWellFormed } from '../../js/invite.js';
import { sha256Hex } from '../../js/sha256.js';

const NEW = path.resolve('scripts/new-code.ps1');
const REVOKE = path.resolve('scripts/revoke-code.ps1');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-invite-'));
const invite = path.join(tmp, 'invite-codes.json');
const priv = path.join(tmp, 'private', 'invite-codes.csv');

function ps(script, args) {
  return spawnSync('powershell.exe', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', script, ...args], { encoding: 'utf8' });
}
const codeFrom = (out) => /\b(GHR-[A-Z2-9]{4}-[A-Z2-9]{4})\b/.exec(out)[1];

test('new-code.ps1 creates verifiable hashes and a private list; revoke-code.ps1 removes them', () => {
  const r1 = ps(NEW, ['-Name', 'Test Person One', '-PrivateList', priv, '-InviteFile', invite]);
  assert.equal(r1.status, 0, r1.stderr + r1.stdout);
  const code1 = codeFrom(r1.stdout);
  assert.ok(isWellFormed(code1));
  const r2 = ps(NEW, ['-Name', 'Second, "Quoted" Person', '-PrivateList', priv, '-InviteFile', invite]);
  assert.equal(r2.status, 0, r2.stderr + r2.stdout);
  const code2 = codeFrom(r2.stdout);
  assert.notEqual(code1, code2);

  const raw = fs.readFileSync(invite, 'utf8');
  assert.ok(!raw.startsWith('﻿'), 'no BOM');
  const json = JSON.parse(raw);
  assert.equal(raw, `${JSON.stringify(json, null, 2)}\n`, 'stable 2-space layout');
  assert.equal(json.version, 1);
  assert.deepEqual(json.codes.map((c) => c.id), ['c0001', 'c0002']);
  for (const [i, code] of [code1, code2].entries()) {
    const c = json.codes[i];
    assert.match(c.salt, /^[0-9a-f]{32}$/);
    assert.match(c.hash, /^[0-9a-f]{64}$/);
    assert.equal(c.hash, sha256Hex(`${c.salt}:${code}`));
    assert.equal(c.hash, hashCode(c.salt, code));
    assert.equal(findCode(json, code), c.id);
  }
  assert.ok(!raw.includes(code1) && !raw.includes('Person'), 'no plain code or name in the repo file');

  const csv = fs.readFileSync(priv, 'utf8').split('\n');
  assert.equal(csv[0], 'id,code,name,created');
  assert.match(csv[1], new RegExp(`^c0001,${code1},Test Person One,\\d{4}-\\d{2}-\\d{2}$`));
  assert.match(csv[2], /^c0002,GHR-[A-Z2-9]{4}-[A-Z2-9]{4},"Second, ""Quoted"" Person",/);

  // revoke by id
  const rv = ps(REVOKE, ['-Id', 'c0001', '-PrivateList', priv, '-InviteFile', invite]);
  assert.equal(rv.status, 0, rv.stderr + rv.stdout);
  let after = JSON.parse(fs.readFileSync(invite, 'utf8'));
  assert.deepEqual(after.codes.map((c) => c.id), ['c0002']);
  assert.equal(findCode(after, code1), null);
  assert.equal(findCode(after, code2), 'c0002');
  const rows = fs.readFileSync(priv, 'utf8').split('\n');
  assert.equal(rows[0], 'id,code,name,created,revoked');
  assert.match(rows[1], /,\d{4}-\d{2}-\d{2}$/);       // c0001 marked
  assert.ok(rows[2].endsWith(','));                    // c0002 not revoked

  // revoke by code
  const rv2 = ps(REVOKE, ['-Code', code2.toLowerCase().replace(/-/g, ' '), '-PrivateList', priv, '-InviteFile', invite]);
  assert.equal(rv2.status, 0, rv2.stderr + rv2.stdout);
  after = JSON.parse(fs.readFileSync(invite, 'utf8'));
  assert.deepEqual(after.codes, []);
  assert.equal(fs.readFileSync(invite, 'utf8'), '{\n  "version": 1,\n  "algorithm": "sha256-hex(salt + \':\' + code)",\n  "codes": []\n}\n');

  // ids are never reused after a revoke
  const r3 = ps(NEW, ['-Name', 'Third', '-PrivateList', priv, '-InviteFile', invite]);
  assert.equal(r3.status, 0, r3.stderr + r3.stdout);
  assert.deepEqual(JSON.parse(fs.readFileSync(invite, 'utf8')).codes.map((c) => c.id), ['c0003']);

  // unknown id fails
  assert.notEqual(ps(REVOKE, ['-Id', 'c9999', '-PrivateList', priv, '-InviteFile', invite]).status, 0);
});

test('new-code.ps1 refuses a private list inside the repository', () => {
  const inside = path.resolve('data', 'should-not-exist-private.csv');
  const r = ps(NEW, ['-Name', 'X', '-PrivateList', inside, '-InviteFile', path.join(tmp, 'other.json')]);
  assert.notEqual(r.status, 0);
  assert.equal(fs.existsSync(inside), false);
  assert.equal(fs.existsSync(path.join(tmp, 'other.json')), false);
});

test('new-code.ps1 protects private CSV fields that start with = + - @ against spreadsheet formulas', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-invite-f-'));
  const inv = path.join(dir, 'invite-codes.json');
  const pr = path.join(dir, 'private', 'invite-codes.csv');
  const names = ['=1+1', '+SUM(A1)', '-2+3', '@cmd', 'Plain Name'];
  for (const n of names) {
    const r = ps(NEW, [`-Name:${n}`, '-PrivateList', pr, '-InviteFile', inv]);
    assert.equal(r.status, 0, r.stderr + r.stdout);
  }
  const rows = fs.readFileSync(pr, 'utf8').split('\n').slice(1, 6).map((l) => l.split(',')[2]);
  assert.deepEqual(rows, ["'=1+1", "'+SUM(A1)", "'-2+3", "'@cmd", 'Plain Name']);
  // A revoke rewrites every field; an already-protected field is not prefixed twice.
  const rv = ps(REVOKE, ['-Id', 'c0001', '-PrivateList', pr, '-InviteFile', inv]);
  assert.equal(rv.status, 0, rv.stderr + rv.stdout);
  assert.equal(fs.readFileSync(pr, 'utf8').split('\n')[1].split(',')[2], "'=1+1");
});
