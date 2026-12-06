#!/usr/bin/env node
// sync-gate.js - keeps index.html's noindex meta and robots.txt in step with config.js
// requireInviteCode (ARCHITECTURE §8).
//
//   gate ON : <meta name="robots" content="noindex, nofollow"> between the gate:noindex markers,
//             robots.txt = "User-agent: *" + "Disallow: /"
//   gate OFF: nothing between the markers, robots.txt = "User-agent: *" + "Allow: /"
//
//   node scripts/sync-gate.js          rewrite what is out of step
//   node scripts/sync-gate.js --check  exit 1 if anything is out of step (writes nothing)
//   node scripts/sync-gate.js --root <dir>  operate on <dir>/{config.js,index.html,robots.txt} instead of the repository (tests)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const argv = process.argv.slice(2);
const rootArg = argv.indexOf('--root');
const ROOT = rootArg >= 0 && argv[rootArg + 1]
  ? path.resolve(argv[rootArg + 1])
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CHECK = process.argv.includes('--check');
const START = '<!-- gate:noindex:start -->';
const END = '<!-- gate:noindex:end -->';
const META = '<meta name="robots" content="noindex, nofollow">';

const configFile = path.join(ROOT, 'config.js');
if (!fs.existsSync(configFile)) { console.error('sync-gate: config.js is missing'); process.exit(1); }
const { CONFIG } = await import(pathToFileURL(configFile).href);
if (typeof CONFIG?.requireInviteCode !== 'boolean') {
  console.error('sync-gate: CONFIG.requireInviteCode must be true or false'); process.exit(1);
}
const on = CONFIG.requireInviteCode;

const results = [];

// ---- index.html ----
const htmlFile = path.join(ROOT, 'index.html');
if (!fs.existsSync(htmlFile)) {
  console.error('sync-gate: index.html is missing'); process.exit(1);
}
const html = fs.readFileSync(htmlFile, 'utf8');
const eol = html.includes('\r\n') ? '\r\n' : '\n';
const re = /([ \t]*)<!-- gate:noindex:start -->[\s\S]*?<!-- gate:noindex:end -->/;
const m = re.exec(html);
if (!m) {
  console.error(`sync-gate: index.html needs the markers ${START} ... ${END} inside <head>`); process.exit(1);
}
const indent = m[1];
const block = on ? `${indent}${START}${eol}${indent}${META}${eol}${indent}${END}` : `${indent}${START}${eol}${indent}${END}`;
const nextHtml = html.replace(re, () => block);
results.push({ file: htmlFile, name: 'index.html', next: nextHtml, cur: html });

// ---- robots.txt ----
const robotsFile = path.join(ROOT, 'robots.txt');
const robots = fs.existsSync(robotsFile) ? fs.readFileSync(robotsFile, 'utf8') : null;
const nextRobots = `User-agent: *\n${on ? 'Disallow: /' : 'Allow: /'}\n`;
results.push({ file: robotsFile, name: 'robots.txt', next: nextRobots, cur: robots });

const stale = results.filter((r) => r.cur !== r.next);
if (CHECK) {
  if (stale.length) {
    console.error(`sync-gate --check: out of step with requireInviteCode=${on}: ${stale.map((r) => r.name).join(', ')} (run: node scripts/sync-gate.js)`);
    process.exit(1);
  }
  console.log(`sync-gate --check: in step (gate ${on ? 'ON' : 'OFF'})`);
} else {
  for (const r of stale) fs.writeFileSync(r.file, r.next, 'utf8');
  console.log(`sync-gate: gate ${on ? 'ON' : 'OFF'}; ${stale.length ? `updated ${stale.map((r) => r.name).join(', ')}` : 'nothing to change'}`);
}
