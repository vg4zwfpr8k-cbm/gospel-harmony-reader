// check-live.js - Phase B checks against the published site (brief §6, "Phase B (live)").
//   node scripts/check-live.js [siteUrl]      default: CONFIG.siteUrl or the Pages URL below
// Checks: https only (http redirects), the CSP meta matches index.html in the repo and is enforced, noindex meta,
// robots.txt, the invite gate blocks a fresh visitor, the invite list carries hashes only, and on an emulated phone
// (installed Edge): service worker + precache, install criteria (no installability errors), and offline navigation
// and bundled-text reading. The invite list is answered inside the page with the test fixture (code GHR-TEST-ABCD,
// which is not valid on the live site), so no real code is used. Scripture is compared with the bundled JSON files,
// never typed. Prints PASS/FAIL per check; exit 1 on any failure.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { chromium, devices } from 'playwright';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mod = (rel) => import(pathToFileURL(path.join(ROOT, rel)).href);
const SITE = (process.argv[2] || 'https://vg4zwfpr8k-cbm.github.io/gospel-harmony-reader/').replace(/\/?$/, '/');
const results = [];
const check = (name, ok, detail = '') => { results.push({ name, ok }); console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${detail ? `  (${detail})` : ''}`); };
const words = (s) => String(s).split(/\s+/).filter(Boolean).join(' ');

const invite = await mod('js/invite.js');
const { EVENTS } = await mod('harmony-data.js');
const refs = await mod('js/refs.js');
const { REVIEW_LOG } = await mod('data/review-status.js');
const SALT = '00112233445566778899aabbccddeeff';
const FIXTURE = { version: 1, algorithm: "sha256-hex(salt + ':' + code)", codes: [{ id: 't1', salt: SALT, hash: invite.hashCode(SALT, 'GHR-TEST-ABCD') }] };

// ---------- 1. HTTP-level checks ----------
const u = new URL(SITE);
const httpRes = await fetch(`http://${u.host}${u.pathname}`, { redirect: 'manual' });
check('http redirects to https', [301, 302, 307, 308].includes(httpRes.status) && (httpRes.headers.get('location') || '').startsWith('https://'), `${httpRes.status} -> ${httpRes.headers.get('location')}`);
const idx = await fetch(SITE, { cache: 'no-store' });
const html = await idx.text();
check('site loads over https', idx.ok && idx.url.startsWith('https://'), `${idx.status} ${idx.url}`);
const metaCsp = (s) => (/<meta[^>]+http-equiv="Content-Security-Policy"[^>]+content="([^"]+)"/i.exec(s) || [])[1] || '';
const localHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
check('CSP meta matches the repo', metaCsp(html) !== '' && metaCsp(html) === metaCsp(localHtml));
const { CONFIG } = await mod('config.js');
const hasNoindex = /<meta[^>]+name="robots"[^>]+content="[^"]*noindex/i.test(html);
check(`noindex meta ${CONFIG.requireInviteCode ? 'present' : 'absent'} (gate ${CONFIG.requireInviteCode ? 'on' : 'off'})`, hasNoindex === CONFIG.requireInviteCode);
const robots = await fetch(new URL('robots.txt', SITE));
const robotsText = await robots.text();
check('robots.txt present and in step with the gate', robots.ok && /Disallow: \/\s*$/m.test(robotsText) === CONFIG.requireInviteCode);
const listRes = await fetch(new URL('data/invite-codes.json', SITE), { cache: 'no-store' });
const list = listRes.ok ? await listRes.json() : null;
const onlyHashes = Boolean(list) && list.codes.every((c) => Object.keys(c).sort().join() === 'hash,id,salt' && /^[0-9a-f]{64}$/.test(c.hash));
check('invite list: hashes and ids only', onlyHashes, list ? `${list.codes.length} code(s)` : `HTTP ${listRes.status}`);
for (const f of ['manifest.webmanifest', 'sw.js', 'icons/icon-192.png', 'icons/icon-512.png']) {
  const r = await fetch(new URL(f, SITE), { cache: 'no-store' });
  check(`${f} served`, r.ok, `${r.status} ${r.headers.get('content-type')}`);
}

// ---------- 2. Browser checks ----------
const browser = await chromium.launch({ channel: 'msedge' });
try {
  // 2a. A fresh visitor meets the gate; CSP is enforced (no eval).
  const fresh = await browser.newContext({ ...devices['Desktop Edge'], serviceWorkers: 'block' });
  const p1 = await fresh.newPage();
  await p1.goto(SITE);
  const gate = await p1.locator('input.code-input').waitFor({ timeout: 20000 }).then(() => true, () => false);
  check('invite gate blocks a fresh visitor', gate && (await p1.locator('main[data-route]').count()) === 0);
  // DevTools evaluation is exempt from CSP, so test a DOM-inserted inline script, as a page script would.
  const csp = await p1.evaluate(() => new Promise((resolve) => {
    let violation = '';
    document.addEventListener('securitypolicyviolation', (e) => { violation = e.violatedDirective; }, { once: true });
    const s = document.createElement('script');
    s.textContent = 'window.__inlineRan = true;';
    document.head.appendChild(s);
    setTimeout(() => resolve({ ran: window.__inlineRan === true, violation }), 300);
  }));
  check('CSP enforced in the browser (inline script refused)', !csp.ran && csp.violation.startsWith('script-src'), csp.violation);
  await fresh.close();

  // 2b. Phone: service worker, install criteria, offline reading. A persistent profile (a throwaway one
  // counts as incognito, where apps cannot be installed), deleted afterwards.
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'ghr-live-'));
  const { defaultBrowserType, ...pixel } = devices['Pixel 7'];
  const phone = await chromium.launchPersistentContext(profile, { channel: 'msedge', ...pixel, serviceWorkers: 'allow' });
  const shown = (name) => ['approved', 'approved-with-note'].includes(REVIEW_LOG[name]?.status);
  const primary = shown('Berean Standard Bible (BSB)') ? 'bsb' : 'rv1909';
  await phone.addInitScript(({ fixture, primary }) => {
    const f = window.fetch;
    window.fetch = (url, o) => (String(url).includes('invite-codes.json')
      ? Promise.resolve(new Response(JSON.stringify(fixture), { headers: { 'content-type': 'application/json' } }))
      : f.call(window, url, o));
    if (!sessionStorage.getItem('__seeded')) {
      sessionStorage.setItem('__seeded', '1');
      localStorage.setItem('ghr.settings', JSON.stringify({ setupDone: true, primaryTranslation: primary }));
      localStorage.setItem('ghr.invite', JSON.stringify({ code: 'GHR-TEST-ABCD', id: 't1' }));
    }
  }, { fixture: FIXTURE, primary });
  const page = await phone.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${SITE}#/timeline`);
  await page.locator('main[data-route="timeline"] h1').waitFor({ timeout: 30000 });
  const reg = await page.evaluate(async () => { const r = await navigator.serviceWorker.ready; return { scope: r.scope, state: r.active && r.active.state }; });
  check('service worker active for the site scope', reg.scope === SITE && ['activated', 'activating'].includes(reg.state), reg.scope);
  const precache = (fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8').match(/PRECACHE = \[([\s\S]*?)\];/)[1].match(/'[^']+'/g) || []).length;
  let cached = 0;
  for (let i = 0; i < 60 && cached < precache; i++) {
    cached = await page.evaluate(async () => { const n = (await caches.keys()).filter((k) => k.startsWith('ghr-cache-')); return n.length ? (await (await caches.open(n[0])).keys()).length : 0; });
    if (cached < precache) await page.waitForTimeout(1000);
  }
  check('precache filled', cached >= precache, `${cached}/${precache}`);
  await page.reload();
  await page.locator('main[data-route="timeline"] h1').waitFor();
  const controlled = await page.evaluate(() => Boolean(navigator.serviceWorker.controller));
  check('page controlled by the service worker', controlled);
  const cdp = await phone.newCDPSession(page);
  const inst = await cdp.send('Page.getInstallabilityErrors');
  check('installable to the home screen (no installability errors)', inst.installabilityErrors.length === 0, JSON.stringify(inst.installabilityErrors.map((e) => e.errorId)));
  const man = await cdp.send('Page.getAppManifest');
  check('manifest parsed without errors', man.errors.length === 0 && Boolean(man.url), man.url);

  await phone.setOffline(true);
  await page.reload();
  await page.locator('main[data-route="timeline"] h1').waitFor({ timeout: 20000 });
  check('offline: timeline loads from the cache', true);
  const ev = EVENTS.find((e) => e.robertsonSection === '72');
  await page.goto(`${SITE}#/event/${ev.id}`);
  await page.locator('h1.event-title').waitFor({ timeout: 20000 });
  check('offline: event page opens', (await page.locator('h1.event-title').textContent()) === ev.title.en);
  await page.locator('.vtext').first().waitFor({ timeout: 20000 });
  const firstShown = words(await page.locator('.vtext').first().textContent());
  const expected = Object.keys(ev.refs).map((g) => {
    const key = refs.expandRange(g, ev.refs[g][0])[0];
    const data = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'texts', primary, `${g}.json`), 'utf8'));
    return words(data.verses[key].t);
  });
  check(`offline: ${primary.toUpperCase()} passage shown exactly as bundled`, expected.includes(firstShown));
  check('no page errors', errors.length === 0, errors.join(' | '));
  await phone.setOffline(false);
  await phone.close();
  fs.rmSync(profile, { recursive: true, force: true });
} finally {
  await browser.close();
}
const failed = results.filter((r) => !r.ok).length;
console.log(`\ncheck-live: ${results.length - failed}/${results.length} passed${failed ? `, ${failed} FAILED` : ''}`);
process.exit(failed ? 1 : 0);
