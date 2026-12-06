import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { precacheProblems } from '../../scripts/verify-all.js';

const REPO = path.resolve('.');
const w = (root, rel, text) => { const f = path.join(root, rel); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
const mkRepo = (scripts) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-sync-'));
  for (const s of scripts) w(root, `scripts/${s}`, fs.readFileSync(path.join(REPO, 'scripts', s)));
  w(root, 'package.json', '{"type":"module"}\n');
  return root;
};
const run = (root, script, args = []) => spawnSync(process.execPath, [path.join(root, 'scripts', script), ...args], { cwd: root, encoding: 'utf8' });

test('precache check: missing listed file, unlisted shipped file, ok case', () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-sw-'));
  for (const f of ['index.html', 'styles.css', 'config.js', 'js/a.js', 'i18n/en.json', 'data/texts/bsb/matt.json', 'data/versification.js']) w(root, f, 'x');
  w(root, 'sw.js', `const PRECACHE = [\n './', 'index.html', 'styles.css', 'config.js', // comment with ] bracket\n 'js/a.js', 'i18n/en.json', 'data/texts/bsb/matt.json', 'data/versification.js',\n];\n`);
  assert.deepEqual(precacheProblems(root), []);
  w(root, 'js/b.js', 'x');
  assert.deepEqual(precacheProblems(root), ['not in the precache list: js/b.js']);
  w(root, 'sw.js', `const PRECACHE = ['index.html','styles.css','config.js','js/a.js','js/b.js','js/ghost.js','i18n/en.json','data/texts/bsb/matt.json','data/versification.js'];`);
  assert.deepEqual(precacheProblems(root), ['precache lists a file that does not exist: js/ghost.js']);
  w(root, 'sw.js', 'self.addEventListener("install", () => {});');
  assert.match(precacheProblems(root)[0], /no precache array/);
});

test('sync-gate: on adds meta + Disallow, off removes meta + Allow, --check detects drift', () => {
  const root = mkRepo(['sync-gate.js']);
  const page = (inner) => `<!doctype html>\n<html><head>\n  <!-- gate:noindex:start -->${inner}\n  <!-- gate:noindex:end -->\n</head></html>\n`;
  w(root, 'config.js', 'export const CONFIG = { requireInviteCode: true };\n');
  w(root, 'index.html', page(''));
  w(root, 'robots.txt', 'User-agent: *\nAllow: /\n');
  assert.equal(run(root, 'sync-gate.js', ['--check']).status, 1);
  assert.equal(run(root, 'sync-gate.js').status, 0);
  assert.ok(fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('<meta name="robots" content="noindex, nofollow">'));
  assert.equal(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), 'User-agent: *\nDisallow: /\n');
  assert.equal(run(root, 'sync-gate.js', ['--check']).status, 0);
  w(root, 'config.js', 'export const CONFIG = { requireInviteCode: false };\n');
  assert.equal(run(root, 'sync-gate.js', ['--check']).status, 1);
  assert.equal(run(root, 'sync-gate.js').status, 0);
  assert.ok(!fs.readFileSync(path.join(root, 'index.html'), 'utf8').includes('noindex, nofollow'));
  assert.equal(fs.readFileSync(path.join(root, 'robots.txt'), 'utf8'), 'User-agent: *\nAllow: /\n');
  assert.equal(run(root, 'sync-gate.js', ['--check']).status, 0);
});

const LOG = (status1, status2) => `"Resource","Type","Status","Use in app","Inerrancy evidence","Cautions / notes","Source checked","Reviewer","Date reviewed"
"Fixture Bible","Translation - English","${status1}","x","e","Fixture caution, with comma","https://example.org/a","Rev","2026-01-02"
"Fixture Book","Book","${status2}","x","e","","https://example.org/b","Rev","2026-01-03"
`;
const TRANSLATIONS = `export const TRANSLATIONS = [
  {
    id: "fx",
    reviewKey: "log:Fixture Bible",
    status: "needs-review",
    note: "",
    sourceChecked: "",
    reviewer: "",
    date: "",
  },
];
`;
const RESOURCES = `export const RESOURCES = [
  {
    id: "rx",
    reviewKey: "log:Fixture Book",
    status: "needs-review",
  },
];
`;
const NOTES = `export const NOTES = [
  {
    id: "note:e001",
    eventId: "e001",
    status: "approved",
  },
];
`;
const HARMONY = `export const EVENTS = [
  { id: 'e001', mergedSequence: null, uniqueDetails: null, disputed: false },
  { id: 'e002', mergedSequence: { draft: true, segments: [] }, uniqueDetails: { draft: true, items: [] }, disputed: true },
];
`;

test('review-sync: sync, check, change log, notes-review rows, export', () => {
  const root = mkRepo(['review-sync.js', 'lib/csv.js']);
  w(root, 'data/review-log.csv', LOG('Approved', 'Needs review'));
  w(root, 'translations.js', TRANSLATIONS);
  w(root, 'resources.js', RESOURCES);
  w(root, 'notes.js', NOTES);
  w(root, 'harmony-data.js', HARMONY);
  assert.equal(run(root, 'review-sync.js', ['--check']).status, 1, 'out of sync before first run');
  const r = run(root, 'review-sync.js');
  assert.equal(r.status, 0, r.stderr + r.stdout);
  assert.equal(run(root, 'review-sync.js', ['--check']).status, 0);

  const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');
  const status = read('data/review-status.js');
  assert.match(status, /"Fixture Bible": \{\s+"status": "approved",\s+"note": "Fixture caution, with comma"/);
  assert.match(read('translations.js'), /status: "approved",\n    note: "Fixture caution, with comma",\n    sourceChecked: "https:\/\/example.org\/a",\n    reviewer: "Rev",\n    date: "2026-01-02",/);
  assert.match(read('resources.js'), /status: "needs-review",\n(?!.*\n  \})/);
  assert.match(read('notes.js'), /status: "needs-review"/); // no row yet for the note -> needs-review (hidden)

  const rows = read('data/notes-review.csv').trim().split('\n');
  assert.equal(rows[0], 'key,type,eventId,status,note,reviewer,date');
  assert.deepEqual(rows.slice(1).map((l) => l.split(',')[0]).sort(),
    ['disputed:e002', 'merged:e002', 'note:e001', 'page:view-of-scripture', 'unique:e002']);

  const log1 = read('CHANGELOG.md');
  assert.match(log1, /^# Changelog/);
  assert.match(log1, /- \d{4}-\d{2}-\d{2} review: log:Fixture Bible \(new\) → approved/);

  // owner edits the sheet export: Fixture Bible -> On hold, note e001 approved
  w(root, 'data/review-log.csv', LOG('On hold', 'Approved with note'));
  const csv = read('data/notes-review.csv').replace('note:e001,note,e001,needs-review', 'note:e001,note,e001,Approved');
  w(root, 'data/notes-review.csv', csv);
  assert.equal(run(root, 'review-sync.js', ['--check']).status, 1);
  assert.equal(run(root, 'review-sync.js').status, 0);
  assert.equal(run(root, 'review-sync.js', ['--check']).status, 0);
  const log2 = read('CHANGELOG.md');
  assert.match(log2, /review: log:Fixture Bible approved → on-hold/);
  assert.match(log2, /review: log:Fixture Book needs-review → approved-with-note/);
  assert.match(log2, /review: note:e001 needs-review → approved/);
  assert.match(read('notes.js'), /status: "approved"/);

  // no change -> no new log lines
  run(root, 'review-sync.js');
  assert.equal(read('CHANGELOG.md'), log2);

  // export lists items still awaiting review
  assert.equal(run(root, 'review-sync.js', ['--export']).status, 0);
  const exp = read('data/review-export.csv').trim().split('\n');
  assert.equal(exp[0], 'key,type,event,status');
  assert.ok(exp.some((l) => l.startsWith('merged:e002,merged,e002,needs-review')));
  assert.ok(!exp.some((l) => l.startsWith('log:Fixture Bible')));

  // unknown status label is an error
  w(root, 'data/review-log.csv', LOG('Maybe', 'Approved'));
  const bad = run(root, 'review-sync.js');
  assert.equal(bad.status, 1);
  assert.match(bad.stderr, /unknown status "Maybe"/);
});
