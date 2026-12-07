// 5. Mocked ESV and API.Bible. api.esv.org / rest.api.bible / fums.api.bible are routed to fake
// responses ("[fake ESV 14:13]"); no real key, no real text, no network.
import { test, expect } from '@playwright/test';
import { prepare, openHash, settled, json, eventBySection } from './helpers.js';

const EV = eventBySection('79'); // Matthew 15:29-38 and Mark 7:31-8:9: two single-range passages
const FAKE_KEY = 'fake-test-key-0000';

const keys = (o) => ({ 'ghr.keys': JSON.stringify(o) });

async function mockEsv(context, { mismatch = false, status = 200, abort = false } = {}) {
  const seen = [];
  seen.auth = [];
  await context.route('https://api.esv.org/**', async (route) => {
    seen.push(route.request().url());
    seen.auth.push(route.request().headers().authorization);
    if (abort) return route.abort('internetdisconnected');
    if (status !== 200) return route.fulfill({ status, contentType: 'application/json', body: '{}' });
    const q = new URL(route.request().url()).searchParams.get('q');
    const parts = q.split(';').map((s) => s.trim());
    const canon = (p) => (mismatch ? 'Psalm 117:1' : p.replace(/-/g, '–'));
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({
        query: q, canonical: parts[0],
        passages: parts.map((p) => `<p>[fake ESV 14:13] ${p} (ESV)</p>`),
        passage_meta: parts.map((p) => ({ canonical: canon(p) })),
      }),
    });
  });
  return seen;
}

async function mockApiBible(context, { mismatch = false, status = 200, abort = false } = {}) {
  const fums = [];
  const apiCalls = [];
  const listCalls = [];
  await context.route('https://fums.api.bible/**', (route) => { fums.push(route.request().url()); return route.fulfill({ status: 200, contentType: 'text/plain', body: '' }); });
  await context.route('https://rest.api.bible/**', async (route) => {
    const u = new URL(route.request().url());
    if (u.pathname === '/v1/bibles') {
      // App start re-reads the saved Bibles' metadata (no fetchedAt yet): answer with the saved fake Bible.
      listCalls.push(route.request().url());
      return route.fulfill({
        status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify({ data: [{ id: 'fake-bible-1', abbreviation: 'NASB', name: 'Fake NASB', copyright: '[fake API.Bible copyright notice]' }] }),
      });
    }
    apiCalls.push(route.request().url());
    if (abort) return route.abort('internetdisconnected');
    if (status !== 200) return route.fulfill({ status, contentType: 'application/json', body: '{}' });
    const m = /\/bibles\/([^/]+)\/passages\/([^/?]+)/.exec(u.pathname);
    const id = decodeURIComponent(m[2]);
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      headers: { 'access-control-allow-origin': '*' },
      body: JSON.stringify({
        data: {
          id: mismatch ? 'PSA.117.1' : id, bibleId: decodeURIComponent(m[1]), reference: id,
          content: `<p class="p">[fake API.Bible 14:13] ${id}</p>`, copyright: '[fake API.Bible copyright notice]',
        },
        meta: { fumsToken: 'fake-fums-token-123' },
      }),
    });
  });
  return { fums, apiCalls, listCalls };
}

const esvSettings = { primaryTranslation: 'esv', hideEmpty: true };
const abSettings = {
  primaryTranslation: 'nasb', hideEmpty: true,
  apiBibleBibles: [{ bibleId: 'fake-bible-1', translationId: 'nasb', abbr: 'NASB', name: 'Fake NASB', copyright: '[fake API.Bible copyright notice]' }],
};

test.describe('ESV (mocked)', () => {
  test('ESV label kept, www.esv.org link and copyright link shown', async ({ context, page }) => {
    await prepare(context, { settings: esvSettings, extra: keys({ esv: FAKE_KEY }) });
    const seen = await mockEsv(context);
    await openHash(page, `event/${EV.id}`);
    await expect(page.locator('.gcol[data-gospel="matt"] .p-html')).toContainText('[fake ESV 14:13]', { timeout: 20000 });
    await expect(page.locator('.gcol[data-gospel="mark"] .p-html')).toContainText('[fake ESV 14:13]', { timeout: 20000 });
    expect(seen.length).toBe(2);
    await expect(page.locator('.gcol[data-gospel="matt"] .p-html')).toContainText('(ESV)');   // the API's own mark is kept
    const notice = page.locator('.gcol[data-gospel="matt"] .passage-notice');
    await expect(notice).toContainText('ESV');
    await expect(notice.locator('a[href="https://www.esv.org"]')).toBeVisible();
    await expect(notice.locator('a[href="#/copyright"]')).toBeVisible();
    await expect(page.locator('#site-footer a[href="https://www.esv.org"]')).toBeVisible();
    await expect(page.locator('#site-footer a[href="#/copyright"]').first()).toBeVisible();
    // The copyright page carries the ESV notice and link too.
    await openHash(page, 'copyright');
    await expect(page.locator('.page-about a[href="https://www.esv.org"]')).toBeVisible();
    expect(await page.locator('.page-about').innerText()).toContain('Crossway');
  });

  test('ESV: a canonical mismatch shows a plain message and no text', async ({ context, page }) => {
    await prepare(context, { settings: esvSettings, extra: keys({ esv: FAKE_KEY }) });
    await mockEsv(context, { mismatch: true });
    await openHash(page, `event/${EV.id}`);
    await expect(page.locator('.gcol[data-gospel="matt"] .msg-error')).toContainText('different passage than the one asked for', { timeout: 20000 });
    expect(await page.locator('body').innerText()).not.toContain('[fake ESV');
    await expect(page.locator('.gcol[data-gospel="matt"] .p-html')).toHaveCount(0);
  });

  test('ESV: HTTP 429 and offline show plain messages', async ({ context, page }) => {
    await prepare(context, { settings: esvSettings, extra: keys({ esv: FAKE_KEY }) });
    await mockEsv(context, { status: 429 });
    await openHash(page, `event/${EV.id}`);
    await expect(page.locator('.gcol[data-gospel="matt"] .msg-error')).toContainText('Too many requests', { timeout: 20000 });
    expect(await page.locator('body').innerText()).not.toContain('[fake ESV');
    await context.unroute('https://api.esv.org/**');
    await mockEsv(context, { abort: true });
    await page.reload();
    // Online, a request that fails outright is most likely a refused key (Crossway's 401/403 carry no CORS headers).
    const matt = page.locator('.gcol[data-gospel="matt"]');
    await expect(matt.locator('.msg-error')).toContainText('The ESV service did not answer', { timeout: 20000 });
    await expect(matt.locator('.msg-actions a[href="#/settings"]')).toBeVisible();
    // Offline (the browser says so), the same failure reads "offline".
    await context.setOffline(true);
    await matt.getByRole('button', { name: 'Try again' }).click();
    await expect(matt.locator('.msg-error')).toContainText('offline', { timeout: 20000 });
    await context.setOffline(false);
    expect(await page.locator('body').innerText()).not.toContain('[fake ESV');
  });

  // Crossway's application page shows the key as the line "Authorization: Token <key>" (checked 2026-12-06).
  test('ESV key form: five sign-up steps; the whole "Authorization: Token" line saves only the key', async ({ context, page }) => {
    await prepare(context);
    const seen = await mockEsv(context);
    await openHash(page, 'settings');
    const card = page.locator('.signup-details').filter({ has: page.locator('a[href*="api.esv.org"]') });
    await card.locator('summary').click();
    await expect(card.locator('ol.steps > li')).toHaveCount(5);
    // API.Bible: eight steps checked on its live sign-up (2026-12-06); the button opens the Starter plan sign-up.
    const ab = page.locator('.signup-details').filter({ has: page.locator('a[href="https://api.bible/sign-up/starter"]') });
    await ab.locator('summary').click();
    await expect(ab.locator('ol.steps > li')).toHaveCount(8);
    const form = page.locator('form.key-form').filter({ hasText: 'Paste your ESV API key' });
    await form.locator('input.key-input').fill(`Authorization: Token ${FAKE_KEY}`);
    await form.getByRole('button', { name: 'Test and save' }).click();
    await expect.poll(async () => page.evaluate(() => JSON.parse(localStorage.getItem('ghr.keys') || '{}').esv)).toBe(FAKE_KEY);
    expect(seen.auth).toEqual([`Token ${FAKE_KEY}`]);
  });
});

test.describe('API.Bible (mocked)', () => {
  // ARCHITECTURE §4 (as amended): FUMS is reported through the official tracker script
  // https://pkg.api.bible/fumsV3.min.js (the only third-party script), with the documented manual
  // beacon GET https://fums.api.bible/f3 as the fallback when the tracker cannot load.
  const TRACKER = 'https://pkg.api.bible/fumsV3.min.js';
  const FAKE_TRACKER = "(function(){var q=window.fumsData||[];window.__fumsCalls=[];var rec=function(a){window.__fumsCalls.push(Array.prototype.slice.call(a));};q.forEach(rec);window.fums=function(){rec(arguments);};})();";

  test('API.Bible: copyright and api.bible link shown; FUMS tracker reports the token; no other third-party script', async ({ context, page }) => {
    await prepare(context, { settings: abSettings, extra: keys({ apiBible: FAKE_KEY }) });
    const { fums, apiCalls } = await mockApiBible(context);
    await context.route(TRACKER, (r) => r.fulfill({ status: 200, contentType: 'text/javascript', body: FAKE_TRACKER }));
    const scripts = [];
    page.on('request', (req) => {
      const u = new URL(req.url());
      if (req.resourceType() === 'script' && u.hostname !== 'localhost') scripts.push(req.url());
    });
    await openHash(page, `event/${EV.id}`);
    const matt = page.locator('.gcol[data-gospel="matt"]');
    await expect(matt.locator('.p-html')).toContainText('[fake API.Bible 14:13]', { timeout: 20000 });
    await expect(page.locator('.gcol[data-gospel="mark"] .p-html')).toContainText('[fake API.Bible 14:13]');
    await expect(matt.locator('.passage-notice')).toContainText('[fake API.Bible copyright notice]');
    await expect(matt.locator('.passage-notice a[href="https://api.bible"]')).toBeVisible();
    await expect(page.locator('#site-footer a[href="https://api.bible"]')).toBeVisible();
    expect(apiCalls.length).toBe(2);
    await expect.poll(() => page.evaluate(() => (window.__fumsCalls || []).length)).toBeGreaterThanOrEqual(2);
    const calls = await page.evaluate(() => window.__fumsCalls);
    for (const c of calls) expect(c).toEqual(['trackView', 'fake-fums-token-123']);
    expect([...new Set(scripts)]).toEqual([TRACKER]);   // the only third-party script
    expect(fums.length).toBe(0);                         // the tracker handled it: no manual beacon
  });

  test('API.Bible: stale Bible metadata is re-read once at start; the copyright page links the rights holder', async ({ context, page }) => {
    await prepare(context, { settings: abSettings, extra: keys({ apiBible: FAKE_KEY }) });
    const { listCalls } = await mockApiBible(context);
    await openHash(page, 'copyright');
    await expect.poll(() => listCalls.length).toBe(1);
    await expect.poll(() => page.evaluate(() => {
      for (let i = 0; i < localStorage.length; i++) {
        const v = localStorage.getItem(localStorage.key(i));
        if (v && v.includes('fake-bible-1') && v.includes('fetchedAt')) return true;
      }
      return false;
    })).toBe(true);
    await page.reload();
    await expect(page.locator('a[href="https://www.lockman.org/"]')).toBeVisible({ timeout: 20000 });
    await expect(page.locator('#main')).toContainText('[fake API.Bible copyright notice]');
    expect(listCalls.length).toBe(1);                    // fresh now: no second list call after the reload
  });

  test('API.Bible: if the FUMS tracker cannot load, the manual beacon reaches fums.api.bible with the token', async ({ context, page }) => {
    await prepare(context, { settings: abSettings, extra: keys({ apiBible: FAKE_KEY }) });
    const { fums } = await mockApiBible(context);
    await context.route(TRACKER, (r) => r.abort('blockedbyclient'));
    await openHash(page, `event/${EV.id}`);
    await expect(page.locator('.gcol[data-gospel="matt"] .p-html')).toContainText('[fake API.Bible 14:13]', { timeout: 20000 });
    await expect.poll(() => fums.length).toBeGreaterThanOrEqual(2);
    for (const u of fums) {
      const q = new URL(u).searchParams;
      expect(new URL(u).origin + new URL(u).pathname).toBe('https://fums.api.bible/f3');
      expect(q.get('t')).toBe('fake-fums-token-123');
      expect(q.get('dId')).toBeTruthy();
      expect(q.get('sId')).toBeTruthy();
    }
  });

  test('API.Bible: an id mismatch shows a plain message and no text', async ({ context, page }) => {
    await prepare(context, { settings: abSettings, extra: keys({ apiBible: FAKE_KEY }) });
    const { fums } = await mockApiBible(context, { mismatch: true });
    await openHash(page, `event/${EV.id}`);
    await expect(page.locator('.gcol[data-gospel="matt"] .msg-error')).toContainText('different passage than the one asked for', { timeout: 20000 });
    expect(await page.locator('body').innerText()).not.toContain('[fake API.Bible');
    expect(fums.length).toBe(0); // nothing was displayed, so nothing is reported
  });

  test('API.Bible: HTTP 429 and offline show plain messages', async ({ context, page }) => {
    await prepare(context, { settings: abSettings, extra: keys({ apiBible: FAKE_KEY }) });
    await mockApiBible(context, { status: 429 });
    await openHash(page, `event/${EV.id}`);
    await expect(page.locator('.gcol[data-gospel="matt"] .msg-error')).toContainText('Too many requests', { timeout: 20000 });
    await context.unroute('https://rest.api.bible/**');
    await mockApiBible(context, { abort: true });
    await page.reload();
    await expect(page.locator('.gcol[data-gospel="matt"] .msg-error')).toContainText('offline', { timeout: 20000 });
    expect(await page.locator('body').innerText()).not.toContain('[fake API.Bible');
  });
});
