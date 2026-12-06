import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { verifyQuotes } from '../../scripts/verify-quotes.js';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-vq-'));
fs.mkdirSync(path.join(root, 'data'), { recursive: true });
fs.writeFileSync(path.join(root, 'data', 'src.txt'),
  'Fixture heading\n\n[fake quote one]   spans\n  two lines here.\nAnother [fake exam-\nple] with hyphenation.\n');

const base = { source: 'augustine', locator: 'Book I, Chapter 1', edition: 'Fixture edition', url: 'https://example.org/x', file: 'data/src.txt' };
const note = (quotes) => [{ id: 'note:e001', quotes }];

test('verbatim quote with different whitespace passes', () => {
  const r = verifyQuotes(note([{ ...base, text: '[fake quote one] spans two lines here.' }]), root);
  assert.deepEqual(r.failures, []);
  assert.equal(r.checked, 1);
});

test('line-break hyphenation is joined only when the source shows it', () => {
  assert.deepEqual(verifyQuotes(note([{ ...base, text: '[fake example] with hyphenation.' }]), root).failures, []);
  // a quote with an altered word must fail
  assert.equal(verifyQuotes(note([{ ...base, text: '[fake quote ONE] spans' }]), root).failures.length, 1);
  assert.equal(verifyQuotes(note([{ ...base, text: '[fake  quote two]' }]), root).failures.length, 1);
});

test('missing fields, missing file, bad path are reported', () => {
  const r = verifyQuotes(note([
    { ...base, text: '[fake quote one]', locator: '' },
    { ...base, text: '[fake quote one]', url: undefined },
    { ...base, text: '[fake quote one]', file: 'data/none.txt' },
    { ...base, text: '[fake quote one]', file: '../outside.txt' },
  ]), root);
  assert.equal(r.failures.length, 4);
  assert.match(r.failures.join('\n'), /missing locator/);
  assert.match(r.failures.join('\n'), /missing url/);
  assert.match(r.failures.join('\n'), /not found/);
  assert.match(r.failures.join('\n'), /repo-relative/);
});

test('CLI: exit 0 on good notes, exit 1 on a bad quote', () => {
  const script = path.resolve('scripts/verify-quotes.js');
  const write = (quotes) => fs.writeFileSync(path.join(root, 'notes.js'), `export const NOTES = ${JSON.stringify(note(quotes))};\n`);
  write([{ ...base, text: '[fake quote one] spans' }]);
  execFileSync(process.execPath, [script, '--root', root], { stdio: 'pipe' });
  write([{ ...base, text: '[fake quote one] spans differently' }]);
  const r = spawnSync(process.execPath, [script, '--root', root], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.match(r.stderr, /not found verbatim/);
});
