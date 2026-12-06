// 11. Code-review fixes (docs/audit-code.md rows 6, 7, 8, 10, 11, 13, 18, 20, 22, 29).
// No Scripture text is written here: passages come from the bundled texts the app already ships.
import { test, expect } from '@playwright/test';
import { prepare, openHash, settled, eventBySection, FAKE_CODE, modUrl } from './helpers.js';

const FIVE = eventBySection('72');   // four Gospels
const harmony = await import(modUrl('harmony-data.js'));

async function withSettings(page, hash, settings) {
  await openHash(page, hash);
  await page.evaluate((o) => { const s = JSON.parse(localStorage.getItem('ghr.settings') || '{}'); localStorage.setItem('ghr.settings', JSON.stringify({ ...s, ...o })); }, settings);
  await page.reload();
  await page.waitForSelector('main[data-route]');
  await settled(page);
}
const hashOf = (page) => page.evaluate(() => location.hash);

// Every test starts from the standard fixture (valid code stored, BSB approved), except the gate test.
const t = (name, fn) => test(name, async ({ context, page }) => { await prepare(context); return fn({ context, page }); });

t('7: study mode: arrow, page and space keys scroll a column that has more text and move on only at its end', async ({ page }) => {
  await withSettings(page, `event/${FIVE.id}`, { studyMode: true });
  await expect(page.locator('.study')).toBeVisible();
  // The page's CSP forbids injected <style>; the CSSOM is allowed. Make every column overflow.
  await page.evaluate(() => document.querySelectorAll('.study .gcol-body').forEach((b) => { b.style.maxHeight = '60px'; b.style.overflowY = 'auto'; }));
  const start = await hashOf(page);
  const body = page.locator('.study .gcol-body').first();
  const top = () => body.evaluate((b) => b.scrollTop);
  expect(await body.evaluate((b) => b.scrollHeight - b.clientHeight)).toBeGreaterThan(20);

  await page.keyboard.press('ArrowDown');                       // focus is on the heading: the first column scrolls
  await expect.poll(top).toBeGreaterThan(0);
  expect(await hashOf(page)).toBe(start);
  const t1 = await top();
  await body.focus();
  await page.keyboard.press(' ');                               // focused column: Space scrolls it
  await expect.poll(top).toBeGreaterThan(t1);
  const t2 = await top();
  await page.keyboard.press('PageDown');
  await expect.poll(top).toBeGreaterThan(t2);
  expect(await hashOf(page)).toBe(start);
  const t3 = await top();
  await page.keyboard.press('ArrowUp');                         // and back up while there is room
  await expect.poll(top).toBeLessThan(t3);
  expect(await hashOf(page)).toBe(start);

  let presses = 0;
  while ((await hashOf(page)) === start && presses < 200) { await page.keyboard.press('PageDown'); presses++; }
  expect(presses).toBeGreaterThan(1);                           // it took several presses, then it moved on
  expect(await hashOf(page)).not.toBe(start);
});

t('7/11: Exit from study mode puts focus on the page heading (the controls have ids)', async ({ page }) => {
  await withSettings(page, `event/${FIVE.id}`, { studyMode: true });
  await expect(page.locator('#study-exit')).toBeVisible();
  await page.locator('#study-exit').click();
  await expect(page.locator('.reader-page')).toBeVisible();
  await expect(page.locator('main h1')).toBeFocused();
});

test('8: a valid invite code lets the reader in even when storage is blocked', async ({ context, page }) => {
  await prepare(context, { invite: 'none' });
  await context.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError'); } });
  });
  await openHash(page, 'timeline');
  await expect(page.locator('input.code-input')).toBeVisible();
  await page.locator('input.code-input').fill(FAKE_CODE);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.gate')).toHaveCount(0);
  await expect(page.locator('main[data-route]')).toBeVisible();
  await expect(page.locator('#banners .banner-warn')).toContainText('not saving data');
});

test.describe('drawer (phone)', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });
  t('10: a route change from outside the drawer closes it and frees the page behind it', async ({ page }) => {
    await openHash(page, `event/${FIVE.id}`);
    await settled(page);
    await page.getByRole('button', { name: 'Contents' }).click();
    await expect(page.locator('.drawer-overlay')).toBeVisible();
    await expect(page.locator('#main')).toHaveAttribute('inert', '');
    await page.evaluate(() => { location.hash = '#/list'; });   // browser Back, Android back gesture, ...
    await expect(page.locator('main[data-route="list"] h1')).toBeVisible();
    await expect(page.locator('.drawer-overlay')).toHaveCount(0);
    expect(await page.locator('#main').getAttribute('inert')).toBeNull();
    expect(await page.locator('#site-header').getAttribute('inert')).toBeNull();
  });
});

t('6: passages are not live regions; a short "loaded" status is announced instead', async ({ page }) => {
  await page.addInitScript(() => {
    window.__live = [];
    document.addEventListener('DOMContentLoaded', () => {
      const live = document.getElementById('live');
      new MutationObserver(() => { if (live.textContent) window.__live.push(live.textContent); }).observe(live, { childList: true, characterData: true, subtree: true });
    });
  });
  await openHash(page, `event/${FIVE.id}`);
  await settled(page);
  await expect(page.locator('.passage')).not.toHaveCount(0);
  await expect(page.locator('.passage[aria-live]')).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => window.__live.some((m) => /loaded/.test(m)))).toBe(true);
  const longest = await page.evaluate(() => Math.max(0, ...window.__live.map((m) => m.length)));
  expect(longest).toBeLessThan(120);
});

t('13: Space on a focused link at the end of a continuous page does not move to the next event', async ({ page }) => {
  await withSettings(page, `event/${FIVE.id}`, { continuous: true });
  await page.evaluate(() => {
    document.querySelectorAll('.gcol-body').forEach((b) => { b.scrollTop = b.scrollHeight; });
    window.scrollTo(0, document.documentElement.scrollHeight);
  });
  const here = await hashOf(page);
  await page.locator('.event-nav-end a[rel="prev"]').focus();
  await page.keyboard.press(' ');
  await page.waitForTimeout(400);
  expect(await hashOf(page)).toBe(here);
  await page.evaluate(() => document.activeElement.blur());
  await page.keyboard.press(' ');                               // control: with nothing focused it does continue
  await expect.poll(() => hashOf(page)).not.toBe(here);
});

t('22: two quick navigations leave exactly one page in main', async ({ page }) => {
  await withSettings(page, 'list', { studyMode: true });
  await page.evaluate((id) => { location.hash = `#/event/${id}`; setTimeout(() => { location.hash = '#/timeline'; }, 0); }, FIVE.id);
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await page.waitForTimeout(800);
  await expect(page.locator('main .study, main .reader-page, main .toc')).toHaveCount(0);
  expect(await page.locator('main > *').count()).toBeGreaterThan(0);
  await expect(page.locator('main h1')).toHaveCount(1);
});

t('20: footnote buttons are at least 24 x 24 px and each note has a back-to-verse button', async ({ page }) => {
  await openHash(page, 'event/e002');
  await settled(page);
  const btn = page.locator('.fnbtn').first();
  await expect(btn).toBeVisible();
  const box = await btn.boundingBox();
  expect(box.width).toBeGreaterThanOrEqual(24);
  expect(box.height).toBeGreaterThanOrEqual(24);
  await btn.click();
  const back = page.locator('.footnotes .fn-back').first();
  await expect(back).toBeVisible();
  await back.click();
  await expect(page.locator('.fnbtn').first()).toBeFocused();
});

t('18: the timeline tooltip names the region', async ({ page }) => {
  const ev = harmony.EVENTS.find((e) => e.region && e.region !== 'none' && harmony.REGIONS.some((r) => r.id === e.region));
  const region = harmony.REGIONS.find((r) => r.id === ev.region).name.en;
  await openHash(page, 'timeline');
  const marker = page.locator(`.tl-band .tl-marker[href="#/event/${ev.id}"]`).first();
  await marker.focus();
  await expect(page.locator('.tl-tip')).toBeVisible();
  await expect(page.locator('.tl-tip')).toContainText(region);
});

t('29: key fields are password inputs with a show/hide toggle and autocomplete off', async ({ page }) => {
  await openHash(page, 'settings');
  const input = page.locator('input.key-input').first();
  await expect(input).toHaveAttribute('type', 'password');
  await expect(input).toHaveAttribute('autocomplete', 'off');
  const toggle = page.locator('.key-toggle').first();
  await toggle.click();
  await expect(input).toHaveAttribute('type', 'text');
  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  await toggle.click();
  await expect(input).toHaveAttribute('type', 'password');
});
