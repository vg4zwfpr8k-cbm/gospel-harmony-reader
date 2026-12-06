// sync-gate.js with the gate flag turned OFF: the noindex meta is removed and robots.txt allows
// indexing; turning it back ON restores both. Runs against a temp copy (--root), never the repo.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const REPO = path.resolve('.');
const SCRIPT = path.join(REPO, 'scripts', 'sync-gate.js');
const META = '<meta name="robots" content="noindex, nofollow">';

function mkRoot(flag) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-gate-'));
  fs.writeFileSync(path.join(root, 'package.json'), '{"type":"module"}\n');
  fs.copyFileSync(path.join(REPO, 'index.html'), path.join(root, 'index.html'));
  fs.copyFileSync(path.join(REPO, 'robots.txt'), path.join(root, 'robots.txt'));
  const cfg = fs.readFileSync(path.join(REPO, 'config.js'), 'utf8').replace(/requireInviteCode:\s*(true|false)/, `requireInviteCode: ${flag}`);
  fs.writeFileSync(path.join(root, 'config.js'), cfg);
  return root;
}
const run = (root, ...args) => spawnSync(process.execPath, [SCRIPT, '--root', root, ...args], { encoding: 'utf8' });

test('sync-gate with the flag false removes the noindex meta and lets robots.txt allow indexing', () => {
  const root = mkRoot(false);
  const html0 = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(html0.includes(META), 'the copied index.html starts with the meta (gate on)');
  const check = run(root, '--check');
  assert.equal(check.status, 1, 'out of step before the sync');
  const r = run(root);
  assert.equal(r.status, 0, r.stderr);
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  assert.ok(!html.includes(META) && !/name="robots"/.test(html), 'noindex meta removed');
  assert.ok(html.includes('<!-- gate:noindex:start -->') && html.includes('<!-- gate:noindex:end -->'), 'markers kept');
  assert.equal(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), 'User-agent: *\nAllow: /\n');
  assert.equal(run(root, '--check').status, 0, 'in step afterwards');
  // The repository itself was not touched.
  assert.ok(fs.readFileSync(path.join(REPO, 'index.html'), 'utf8').includes(META));
});

test('sync-gate with the flag true keeps the meta and Disallow (flip back restores both)', () => {
  const root = mkRoot(false);
  run(root);
  fs.writeFileSync(path.join(root, 'config.js'), fs.readFileSync(path.join(root, 'config.js'), 'utf8').replace('requireInviteCode: false', 'requireInviteCode: true'));
  assert.equal(run(root).status, 0);
  assert.ok(fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes(META));
  assert.equal(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), 'User-agent: *\nDisallow: /\n');
});
