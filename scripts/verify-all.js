#!/usr/bin/env node
// verify-all.js - the single "is the repo healthy" command (npm run verify; run by the pre-commit hook).
//
// Runs, in order: check-coverage, verify-references, verify-texts, verify-quotes,
// review-sync --check, sync-gate --check, repo-scan, the service-worker precache check, and the
// unit tests. A script that does not exist yet counts as a failure and is named clearly.
// Every step runs even after a failure; exit code 1 if any step failed.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const results = [];

function node(args, label) {
  const r = spawnSync(process.execPath, args, { cwd: ROOT, stdio: 'inherit' });
  results.push({ label, ok: r.status === 0, note: r.status === 0 ? '' : `exit ${r.status}` });
}

function script(name, args = [], label = `${name}${args.length ? ' ' + args.join(' ') : ''}`) {
  const file = path.join('scripts', `${name}.js`);
  console.log(`\n=== ${label} ===`);
  if (!fs.existsSync(path.join(ROOT, file))) {
    console.error(`MISSING SCRIPT: ${file} (not built yet)`);
    results.push({ label, ok: false, note: `missing script ${file}` });
    return;
  }
  node([file, ...args], label);
}

// ---------- precache check ----------
const norm = (p) => p.replace(/\\/g, '/').replace(/[?#].*$/, '').replace(/^\.?\//, '');

function listFiles(dir, root = ROOT) {
  const abs = path.join(root, dir);
  if (!fs.existsSync(abs)) return [];
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p); else out.push(path.relative(root, p).split(path.sep).join('/'));
    }
  };
  walk(abs);
  return out;
}

/** Returns an array of problem strings (empty = ok). */
export function precacheProblems(root = ROOT) {
  const swFile = path.join(root, 'sw.js');
  if (!fs.existsSync(swFile)) return ['sw.js is missing'];
  const src = fs.readFileSync(swFile, 'utf8');
  const m = /(?:const|let|var)\s+\w*(?:precache|PRECACHE|Precache|ASSETS|Assets|SHELL|Shell|FILES)\w*\s*=\s*\[/.exec(src);
  if (!m) return ['sw.js: no precache array found (expected const PRECACHE = [ ... ])'];
  let depth = 1; let i = m.index + m[0].length;
  const begin = i;
  let inStr = null;
  for (; i < src.length && depth > 0; i++) {
    const c = src[i];
    if (inStr) { if (c === '\\') i++; else if (c === inStr) inStr = null; }
    else if (c === '"' || c === "'" || c === '`') inStr = c;
    else if (c === '/' && src[i + 1] === '/') { while (i < src.length && src[i] !== '\n') i++; }
    else if (c === '[') depth++;
    else if (c === ']') depth--;
  }
  const body = src.slice(begin, i - 1).replace(/\/\/.*$/gm, '');
  if (/\.\.\./.test(body)) return ['sw.js: precache array uses spread entries; list the files literally so they can be checked'];
  const listed = new Set([...body.matchAll(/(["'`])((?:\\.|(?!\1).)*)\1/g)].map((x) => norm(x[2])).map((p) => (p === '' ? 'index.html' : p)));
  const problems = [];
  for (const p of listed) {
    if (p.endsWith('/')) continue;
    if (!fs.existsSync(path.join(root, p))) problems.push(`precache lists a file that does not exist: ${p}`);
  }
  const rootFiles = fs.readdirSync(root, { withFileTypes: true })
    .filter((e) => e.isFile() && /\.(js|css|html)$/.test(e.name) && e.name !== 'sw.js' && !/\.config\.js$/.test(e.name))
    .map((e) => e.name);
  const dataModules = listFiles('data', root).filter((f) => /^data\/[^/]+\.js$/.test(f));
  const required = [...rootFiles, ...listFiles('data/texts', root), ...listFiles('i18n', root), ...listFiles('js', root), ...dataModules];
  for (const f of required) if (!listed.has(f)) problems.push(`not in the precache list: ${f}`);
  return problems;
}

function precacheStep() {
  const label = 'precache check';
  console.log(`\n=== ${label} ===`);
  const problems = precacheProblems();
  for (const p of problems) console.error(`precache: ${p}`);
  if (!problems.length) console.log('precache: every listed file exists and every shipped file is listed');
  results.push({ label, ok: problems.length === 0, note: problems.length ? `${problems.length} problem(s)` : '' });
}

// ---------- invite-list warning ----------
/** Warnings (not failures): the gate is ON but data/invite-codes.json holds no codes, so nobody gets in. */
export async function inviteListWarnings(root = ROOT) {
  const cfgFile = path.join(root, 'config.js');
  if (!fs.existsSync(cfgFile)) return [];
  let on = false;
  try { on = (await import(pathToFileURL(cfgFile).href + '?t=' + Date.now())).CONFIG?.requireInviteCode === true; } catch { return []; }
  if (!on) return [];
  const listFile = path.join(root, 'data', 'invite-codes.json');
  let codes = null;
  try { const j = JSON.parse(fs.readFileSync(listFile, 'utf8')); codes = Array.isArray(j.codes) ? j.codes : null; } catch { /* missing or unreadable */ }
  if (codes === null) return ['gate is ON but data/invite-codes.json is missing (nobody can enter)'];
  if (!codes.length) return ['gate is ON but data/invite-codes.json has no codes (nobody can enter)'];
  return [];
}

async function inviteStep() {
  console.log('\n=== invite list ===');
  const warnings = await inviteListWarnings();
  for (const w of warnings) console.warn('WARNING: ' + w);
  if (!warnings.length) console.log('invite list: ok (gate off, or at least one code on the list)');
  results.push({ label: 'invite list', ok: true, note: warnings.length ? 'WARNING: no codes on the list' : '' });
}

// ---------- run ----------
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  script('check-coverage');
  script('verify-references');
  script('verify-texts');
  script('verify-quotes');
  script('review-sync', ['--check']);
  script('sync-gate', ['--check']);
  script('repo-scan');
  precacheStep();
  await inviteStep();
  console.log('\n=== unit tests ===');
  node(['--test', 'tests/unit/**/*.test.js'], 'unit tests (node --test tests/unit)');

  console.log('\n=== summary ===');
  for (const r of results) console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.label}${r.note ? `  (${r.note})` : ''}`);
  const failed = results.filter((r) => !r.ok);
  console.log(failed.length ? `\nverify-all: ${failed.length} step(s) failed` : '\nverify-all: all steps passed');
  process.exit(failed.length ? 1 : 0);
}
