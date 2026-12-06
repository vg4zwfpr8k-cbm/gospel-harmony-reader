// 7. Offline: the service worker registers (Edge on localhost), precaches the shell, and after
// context.setOffline(true) timeline/list navigation, personal notes and BSB + RV1909 reading keep working.
// Request interception does not see service-worker traffic, so this spec does not route: the invite
// list is answered inside the page (fetch patch) and the awaiting-review BSB is reached with ?review=1.
import { test, expect } from '@playwright/test';
import { inviteFixture, FAKE_CODE, readJson, modUrl, eventBySection, readText } from './helpers.js';

test.use({ serviceWorkers: 'allow' });

const refs = await import(modUrl('js/refs.js'));
const EV = eventBySection('72');
const words = (s) => String(s).split(/\s+/).filter(Boolean);
const PRECACHE_COUNT = (readText('sw.js').match(/PRECACHE = \[([\s\S]*?)\];/)[1].match(/'[^']+'/g) || []).length;

function firstVerseWords(id, gospel) {
  const key = refs.expandRange(gospel, EV.refs[gospel][0])[0];
  return words(readJson(`data/texts/${id}/${gospel}.json`).verses[key].t);
}

test('offline: service worker registers, then timeline/list, notes and BSB + RV1909 reading work offline', async ({ context, page }) => {
  test.setTimeout(150_000);
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await context.addInitScript((fixture) => {
    const f = window.fetch;
    window.fetch = (u, o) => (String(u).includes('invite-codes.json')
      ? Promise.resolve(new Response(JSON.stringify(fixture), { headers: { 'content-type': 'application/json' } }))
      : f.call(window, u, o));
    if (!sessionStorage.getItem('__seeded')) {
      sessionStorage.setItem('__seeded', '1');
      localStorage.setItem('ghr.settings', JSON.stringify({ setupDone: true, primaryTranslation: 'rv1909' }));
      localStorage.setItem('ghr.invite', JSON.stringify({ code: 'GHR-TEST-ABCD', id: 't1' }));
    }
  }, inviteFixture());
  expect(FAKE_CODE).toBe('GHR-TEST-ABCD');

  await page.goto('/index.html?review=1#/timeline');
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();

  // 1. The service worker registers and activates (diagnosis for the "failed to register" report).
  const reg = await page.evaluate(async () => {
    const r = await navigator.serviceWorker.ready;
    return { scope: r.scope, state: r.active && r.active.state, script: r.active && r.active.scriptURL };
  });
  expect(reg.scope).toBe('http://localhost:8765/');
  expect(reg.script).toBe('http://localhost:8765/sw.js');
  expect(['activated', 'activating']).toContain(reg.state);
  // The precache fills (every listed file is fetched; a failing file would lower the count).
  await expect.poll(async () => page.evaluate(async () => {
    const names = (await caches.keys()).filter((k) => k.startsWith('ghr-cache-'));
    if (!names.length) return 0;
    return (await (await caches.open(names[0])).keys()).length;
  }), { timeout: 30_000 }).toBeGreaterThanOrEqual(PRECACHE_COUNT);
  // Reload so the page is controlled by the worker.
  await page.reload();
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await expect.poll(() => page.evaluate(() => Boolean(navigator.serviceWorker.controller))).toBe(true);

  // 2. Offline.
  await context.setOffline(true);
  await page.reload();                                   // the app shell comes from the cache
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await expect(page.locator('.tl-band')).toBeVisible();
  await page.locator('#primary-nav a[data-nav="list"]').click();
  await expect(page.locator('main[data-route="list"] h1')).toBeVisible();
  await expect(page.locator('.toc-link').first()).toBeVisible();
  await page.locator(`.toc-link[href="#/event/${EV.id}"]`).click();
  await expect(page.locator('h1.event-title')).toHaveText(EV.title.en);

  // RV1909 (approved) reads offline.
  const mark = page.locator('.reader-main .gcol[data-gospel="mark"]');
  await expect(mark.locator('.vtext').first()).toBeVisible({ timeout: 15_000 });
  expect(words(await mark.locator('.vtext').first().textContent())).toEqual(firstVerseWords('rv1909', 'mark'));
  await expect(page.locator('.reader-main .msg-error')).toHaveCount(0);

  // BSB (shown through ?review=1) reads offline too.
  await page.locator('#reader-translation').selectOption('bsb');
  await expect(page.locator('h1.event-title')).toBeVisible();
  await expect(mark.locator('.vtext').first()).toBeVisible({ timeout: 15_000 });
  await expect.poll(async () => words(await mark.locator('.vtext').first().textContent())).toEqual(firstVerseWords('bsb', 'mark'));
  await expect(page.locator('.reader-main .msg-error')).toHaveCount(0);

  // Personal notes save and survive an offline reload.
  const ta = page.locator('textarea.mynote');
  await ta.fill('[fake personal note: offline test]');
  await expect(page.locator('.save-status')).toHaveText(/Saved/i, { timeout: 5000 });
  await page.reload();
  await expect(page.locator('h1.event-title')).toHaveText(EV.title.en);
  await expect(page.locator('textarea.mynote')).toHaveValue('[fake personal note: offline test]');

  // Timeline navigation still works from the event page.
  await page.locator('#primary-nav a[data-nav="timeline"]').click();
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  expect(errors).toEqual([]);
  await context.setOffline(false);
});
