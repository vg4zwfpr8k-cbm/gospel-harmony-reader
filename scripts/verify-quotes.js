#!/usr/bin/env node
// verify-quotes.js - proves every quote in notes.js appears verbatim in its stored source file.
//
// Normalisation: ONLY whitespace runs are collapsed to one space (in the quote and in the source).
// If the quote is not found that way and the source file shows line-break hyphenation
// ("exam-\nple"), the hyphen + line break is joined in the source and the search is repeated;
// nothing else is ever altered. Also checks source, locator, edition, url and file are present.
//
//   node scripts/verify-quotes.js [--root <dir>] [--notes <file>]     (defaults: repo root, notes.js)
// Exit 1 on any failure.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const collapse = (s) => s.replace(/\s+/g, ' ').trim();
const REQUIRED = ['source', 'text', 'locator', 'edition', 'url', 'file'];

/** Check notes against source files under `root`. Returns { checked, failures:[string] }. */
export function verifyQuotes(notes, root) {
  const failures = [];
  let checked = 0;
  const cache = new Map();
  const load = (rel) => {
    if (!cache.has(rel)) {
      const f = path.resolve(root, rel);
      cache.set(rel, fs.existsSync(f) ? fs.readFileSync(f, 'utf8').replace(/^﻿/, '') : null);
    }
    return cache.get(rel);
  };
  for (const note of notes) {
    (note.quotes || []).forEach((q, i) => {
      const where = `${note.id} quote ${i + 1}`;
      checked++;
      for (const f of REQUIRED) {
        if (typeof q[f] !== 'string' || !q[f].trim()) failures.push(`${where}: missing ${f}`);
      }
      if (typeof q.file !== 'string' || typeof q.text !== 'string' || !q.text.trim()) return;
      if (/^[a-z]+:\/\//i.test(q.file) || path.isAbsolute(q.file) || q.file.split(/[\\/]/).includes('..')) {
        failures.push(`${where}: file must be a repo-relative path (${q.file})`); return;
      }
      const raw = load(q.file);
      if (raw === null) { failures.push(`${where}: source file not found (${q.file})`); return; }
      const needle = collapse(q.text);
      if (collapse(raw).includes(needle)) return;
      if (/\S-[ \t]*\r?\n[ \t]*\S/.test(raw)) {
        const joined = collapse(raw.replace(/-[ \t]*\r?\n[ \t]*/g, ''));
        if (joined.includes(needle)) return;
      }
      failures.push(`${where}: text not found verbatim in ${q.file} (${needle.slice(0, 40)}...)`);
    });
  }
  return { checked, failures };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (name, dflt) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : dflt; };
  const root = path.resolve(opt('--root', path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')));
  const notesFile = path.resolve(root, opt('--notes', 'notes.js'));
  if (!fs.existsSync(notesFile)) { console.error(`verify-quotes: ${notesFile} not found`); process.exit(1); }
  const { NOTES } = await import(pathToFileURL(notesFile).href);
  if (!Array.isArray(NOTES)) { console.error('verify-quotes: notes file must export NOTES (array)'); process.exit(1); }
  const { checked, failures } = verifyQuotes(NOTES, root);
  if (failures.length) {
    for (const f of failures) console.error(`verify-quotes: ${f}`);
    console.error(`verify-quotes: ${failures.length} problem(s) in ${checked} quote(s)`);
    process.exit(1);
  }
  console.log(`verify-quotes: ${checked} quote(s) verified against source files`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
