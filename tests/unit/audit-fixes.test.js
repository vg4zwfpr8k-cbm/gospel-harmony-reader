// Regression tests for the code-review fixes (docs/audit-code.md rows 8, 16, 17, 18, 19, 21, 28, 30, 32
// and the new i18n keys). Fixtures only: no Scripture text, no network.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { spawnSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';
import { JSDOM } from 'jsdom';
import { checkCode, verifyStored, storeCode, sessionCode, hashCode } from '../../js/invite.js';

const ROOT = path.resolve('.');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

// ---------- 8: storing the code can fail; the reader still gets in ----------
test('storeCode: blocked storage does not throw, keeps the code for the session and reports false', () => {
  const blocked = { setItem() { throw new DOMException('denied', 'SecurityError'); } };
  assert.equal(storeCode('ghr-abcd-2345', 'c0001', blocked), false);
  assert.deepEqual(sessionCode(), { code: 'GHR-ABCD-2345', id: 'c0001' });
  const saved = new Map();
  assert.equal(storeCode('GHR-ABCD-2345', 'c0001', { setItem: (k, v) => saved.set(k, v) }), true);
  assert.equal(JSON.parse(saved.get('ghr.invite')).id, 'c0001');
});

// ---------- 17: HTTP 404 is "list missing", not offline ----------
test('invite list: HTTP 404 is reported as missing, other failures as offline, and the stored code is kept', async () => {
  const f404 = async () => ({ ok: false, status: 404 });
  const f500 = async () => ({ ok: false, status: 500 });
  const down = async () => { throw new TypeError('network'); };
  assert.deepEqual(await checkCode(f404, 'GHR-ABCD-2345'), { result: 'missing' });
  assert.deepEqual(await checkCode(f500, 'GHR-ABCD-2345'), { result: 'offline' });
  assert.deepEqual(await checkCode(down, 'GHR-ABCD-2345'), { result: 'offline' });
  const salt = '00112233445566778899aabbccddeeff';
  const list = { codes: [{ id: 'c1', salt, hash: hashCode(salt, 'GHR-ABCD-2345') }] };
  assert.deepEqual(await checkCode(async () => ({ ok: true, json: async () => list }), 'GHR-ABCD-2345'), { result: 'valid', id: 'c1' });
  const m = new Map([['ghr.invite', JSON.stringify({ code: 'GHR-ABCD-2345', id: 'c1' })]]);
  const storage = { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
  assert.equal(await verifyStored(f404, storage), 'missing');
  assert.ok(m.has('ghr.invite'), 'a missing list must not erase the stored code');
  assert.equal(await verifyStored(down, storage), 'offline');
});

// ---------- 16 / 17: service worker ----------
const SW_SRC = read('sw.js');
function loadSw({ add, fetchImpl = async () => new Response('fresh'), online = true, cached = new Map() } = {}) {
  const listeners = {};
  const cache = {
    add: add || (async () => {}),
    put: async (req, res) => { cached.set(req.url, res); },
    match: async (req) => cached.get(typeof req === 'string' ? req : req.url),
  };
  class Req { constructor(url, init) { this.url = url; Object.assign(this, init); } }
  const ctx = {
    self: {
      addEventListener: (type, fn) => { listeners[type] = fn; }, location: { origin: 'http://localhost:8765' },
      navigator: { onLine: online }, skipWaiting: async () => {}, clients: { claim: async () => {} },
    },
    caches: { open: async () => cache, keys: async () => [], delete: async () => true },
    fetch: fetchImpl, Request: Req, Response, URL, setTimeout, clearTimeout, console, Promise,
  };
  vm.runInNewContext(SW_SRC, ctx);
  return { listeners, cached };
}
const install = async (sw) => { let p; sw.listeners.install({ waitUntil: (x) => { p = x; } }); return p; };
const inviteEvent = () => { const e = { request: new Request('http://localhost:8765/data/invite-codes.json'), respondWith(p) { e.p = p; } }; return e; };

test('sw install: a file that fails once is retried; one that keeps failing fails the install', async () => {
  const tries = new Map();
  const flaky = loadSw({ add: async (r) => { const n = (tries.get(r.url) || 0) + 1; tries.set(r.url, n); if (r.url === 'harmony-data.js' && n === 1) throw new Error('blip'); } });
  await install(flaky);
  assert.equal(tries.get('harmony-data.js'), 2);
  const broken = loadSw({ add: async (r) => { if (r.url === 'harmony-data.js') throw new Error('gone'); } });
  await assert.rejects(install(broken), /precache failed: harmony-data\.js/);
});

test('sw invite list: online it never answers from a stale cached copy; offline it may', async () => {
  const stale = new Map([['http://localhost:8765/data/invite-codes.json', new Response('stale')]]);
  const online = loadSw({ fetchImpl: async () => { throw new TypeError('slow or broken network'); }, cached: stale });
  const e1 = inviteEvent();
  online.listeners.fetch(e1);
  await assert.rejects(e1.p);                       // no fallback to the stale list while online
  const fresh = loadSw({ fetchImpl: async () => new Response('fresh'), cached: stale });
  const e2 = inviteEvent(); fresh.listeners.fetch(e2);
  assert.equal(await (await e2.p).text(), 'fresh');
  const missing = loadSw({ fetchImpl: async () => new Response('nope', { status: 404 }), cached: stale });
  const e3 = inviteEvent(); missing.listeners.fetch(e3);
  assert.equal((await e3.p).status, 404);           // a 404 is passed on as a 404
  const off = loadSw({ online: false, cached: new Map([['http://localhost:8765/data/invite-codes.json', new Response('stored')]]) });
  const e4 = inviteEvent(); off.listeners.fetch(e4);
  assert.equal(await (await e4.p).text(), 'stored');
});

// ---------- 18 / 19: contrast of the tokens that were fixed ----------
const lum = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a, b) => { const x = lum(a); const y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const css = read('styles.css');
const block = (selector) => {
  const i = css.indexOf(`${selector} {`);
  assert.ok(i >= 0, `${selector} block`);
  return css.slice(i, css.indexOf('\n}', i));
};
const tok = (b, name) => new RegExp(`${name}:\\s*(#[0-9a-fA-F]{6})`).exec(b)?.[1];

test('timeline: the no-region bar keeps 3:1 in all four theme/dark combinations and read bars are not dimmed', () => {
  const light = block(':root'); const dark = block('[data-dark="dark"]');
  const modern = block('[data-theme="modern"]'); const modernDark = block('[data-theme="modern"][data-dark="dark"]');
  const surfaces = [
    [tok(light, '--r-none'), tok(light, '--surface')], [tok(light, '--r-none'), tok(modern, '--surface')],
    [tok(dark, '--r-none'), tok(dark, '--surface')], [tok(dark, '--r-none'), tok(modernDark, '--surface')],
  ];
  for (const [c, bg] of surfaces) assert.ok(ratio(c, bg) >= 3, `${c} on ${bg} = ${ratio(c, bg).toFixed(2)}`);
  assert.ok(!/\.tl-marker\.is-read \.tl-bar\s*\{[^}]*opacity/.test(css), 'read bars must not be dimmed with opacity');
});

test('map: water labels use --map-river-text, at least 4.5:1 on sea and land in light and dark', () => {
  assert.equal((read('js/ui/map.js').match(/--map-river-text/g) || []).length, 3);
  assert.ok(!/fill: 'var\(--map-river,/.test(read('js/ui/map.js')));
  const section = css.slice(css.indexOf('/* ---------- map (js/ui/map.js'));
  const lightBlock = section.slice(0, section.indexOf('}'));
  const i = section.indexOf('[data-dark="dark"] {');
  const dark = section.slice(i, section.indexOf('}', i));
  for (const b of [lightBlock, dark]) {
    const text = tok(b, '--map-river-text');
    for (const bg of [tok(b, '--map-sea'), tok(b, '--map-land')]) assert.ok(ratio(text, bg) >= 4.5, `${text} on ${bg} = ${ratio(text, bg).toFixed(2)}`);
  }
});

// ---------- 21: Passion grid, RTL ----------
test('passion grid: ArrowRight moves to the previous day in RTL; day headings are h2', async () => {
  const dom = new JSDOM('<!doctype html><html dir="rtl"><body><div id="c"></div></body></html>');
  globalThis.document = dom.window.document;
  const { renderPassionGrid } = await import('../../js/ui/passion.js');
  const days = [{ id: 'mon', order: 1, title: { en: 'Day A' } }, { id: 'tue', order: 2, title: { en: 'Day B' } }];
  const events = [{ id: 'e1', number: 1, title: { en: 'One' }, passionDay: 'mon' }, { id: 'e2', number: 2, title: { en: 'Two' }, passionDay: 'tue' }];
  const c = document.getElementById('c');
  renderPassionGrid(c, { events, days, lang: 'en' });
  assert.equal(c.querySelectorAll('h3').length, 0);
  assert.equal(c.querySelectorAll('h2.ghr-passion__title').length, 2);
  const press = (el, key) => el.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }));
  const second = c.querySelector('[data-event="e2"]');
  second.focus(); press(second, 'ArrowRight');
  assert.equal(document.activeElement.dataset.event, 'e1');   // RTL: right = earlier day
  press(document.activeElement, 'ArrowLeft');
  assert.equal(document.activeElement.dataset.event, 'e2');
  dom.window.document.documentElement.dir = 'ltr';
  const first = c.querySelector('[data-event="e1"]');
  first.focus(); press(first, 'ArrowRight');
  assert.equal(document.activeElement.dataset.event, 'e2');
});

// ---------- 28: verify warns, never fails, when the gate is on and the list is empty ----------
test('verify-all: warning when requireInviteCode is true and the invite list has no codes', async () => {
  const { inviteListWarnings } = await import(pathToFileURL(path.join(ROOT, 'scripts', 'verify-all.js')).href);
  const mk = (on, list) => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-vw-'));
    fs.mkdirSync(path.join(d, 'data'));
    fs.writeFileSync(path.join(d, 'config.js'), `export const CONFIG = { requireInviteCode: ${on} };\n`);
    if (list) fs.writeFileSync(path.join(d, 'data', 'invite-codes.json'), JSON.stringify(list));
    return d;
  };
  assert.equal((await inviteListWarnings(mk(true, { version: 1, codes: [] }))).length, 1);
  assert.equal((await inviteListWarnings(mk(true, null))).length, 1);                     // list missing
  assert.equal((await inviteListWarnings(mk(true, { version: 1, codes: [{ id: 'c1', salt: 'a', hash: 'b' }] }))).length, 0);
  assert.equal((await inviteListWarnings(mk(false, { version: 1, codes: [] }))).length, 0);
  // The CLI step prints the warning and still passes.
  const r = spawnSync(process.execPath, ['-e', `
    const m = await import(${JSON.stringify(pathToFileURL(path.join(ROOT, 'scripts', 'verify-all.js')).href)});
    process.exit(Array.isArray(await m.inviteListWarnings()) ? 0 : 1);`, '--input-type=module'], { encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
});

// ---------- 30: strict local-host check ----------
test('i18n isLocalHost: dotted-quad private ranges only, like review.js', async () => {
  const { isLocalHost } = await import('../../js/i18n.js');
  for (const h of ['localhost', '127.0.0.1', '[::1]', '10.1.2.3', '192.168.0.9', '172.16.0.1', '172.31.255.255']) assert.equal(isLocalHost(h), true, h);
  for (const h of ['10.example.org', '192.168.example.com', '172.16.evil.test', '172.32.0.1', '10.1.2.999', '10.1.2', 'example.org']) assert.equal(isLocalHost(h), false, h);
});

// ---------- 32: repo-scan ----------
test('repo-scan: finds uppercase-hex keys and keys inside large files (chunk boundary included)', () => {
  const scan = (files) => {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-scan-'));
    for (const [name, data] of Object.entries(files)) fs.writeFileSync(path.join(d, name), data);
    return spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'repo-scan.js'), '--root', d], { encoding: 'utf8' });
  };
  const KEY40 = 'ABCDEF0123456789'.repeat(3).slice(0, 40);   // built at run time so this file is not itself a hit
  assert.equal(scan({ 'a.txt': 'nothing to see\n' }).status, 0);
  const upper = scan({ 'a.txt': `key = ${KEY40}\n` });
  assert.equal(upper.status, 1);
  assert.match(upper.stderr, /ESV API key/);
  const filler = (n) => Buffer.alloc(n, 'x'.repeat(79) + '\n');
  const big = scan({ 'big.txt': Buffer.concat([filler(5 * 1024 * 1024), Buffer.from(` ${KEY40}\n`)]) });
  assert.equal(big.status, 1);
  assert.match(big.stderr, /big\.txt:\d+ looks like an ESV API key/);
  const edge = scan({ 'edge.txt': Buffer.concat([filler(1024 * 1024 - 20), Buffer.from(` ${KEY40} `), filler(2 * 1024 * 1024)]) });
  assert.equal(edge.status, 1);                        // the key straddles the 1 MiB chunk boundary
  const clean = scan({ 'big.txt': filler(5 * 1024 * 1024) });
  assert.equal(clean.status, 0, clean.stderr);
});

// ---------- new UI strings exist in all three languages ----------
test('i18n: the keys added for the code-review fixes exist in en, ca and es', () => {
  for (const lang of ['en', 'ca', 'es']) {
    const j = JSON.parse(read(`i18n/${lang}.json`));
    for (const k of ['gate.listMissing', 'key.showKey', 'key.hideKey', 'reader.passageLoaded', 'reader.footnoteBack']) {
      assert.ok(typeof j[k] === 'string' && j[k].length > 2, `${lang}: ${k}`);
    }
    assert.match(j['reader.passageLoaded'], /\{gospel\}/);
  }
});
