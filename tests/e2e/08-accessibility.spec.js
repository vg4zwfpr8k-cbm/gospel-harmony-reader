// 8. Accessibility: axe (zero serious/critical), keyboard-only path, accessible names.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { prepare, openHash, settled, eventBySection, FAKE_CODE } from './helpers.js';

const FIVE = eventBySection('72');

const PAGES = [
  ['timeline', 'timeline'],
  ['list', 'list'],
  ['event with four Gospels', `event/${FIVE.id}`],
  ['map', 'map'],
  ['Passion Week', 'passion'],
  ['settings', 'settings'],
  ['setup', 'setup'],
  ['resources', 'resources'],
  ['about', 'about'],
];

const fmt = (violations) => violations.map((v) => `${v.impact} ${v.id}: ${v.help} -> ${v.nodes.slice(0, 5).map((n) => n.target.join(' ')).join(' | ')}`);
async function serious(page) {
  const res = await new AxeBuilder({ page }).analyze();
  return fmt(res.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical'));
}

for (const [name, hash] of PAGES) {
  test(`axe: ${name} has no serious or critical violations`, async ({ context, page }) => {
    await prepare(context);
    await openHash(page, hash);
    await settled(page);
    await page.waitForTimeout(300);
    expect(await serious(page)).toEqual([]);
  });
}

test('axe: the invite gate has no serious or critical violations', async ({ context, page }) => {
  await prepare(context, { invite: 'none' });
  await openHash(page, 'timeline');
  await expect(page.locator('input.code-input')).toBeVisible();
  expect(await serious(page)).toEqual([]);
  // ...and with an error message showing
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.gate-msg')).toContainText('Please type');
  expect(await serious(page)).toEqual([]);
});

test('keyboard only: gate, setup, event, next event', async ({ context, page }) => {
  await prepare(context, { invite: 'none', setupDone: false });
  const tabTo = async (matcher, max = 120) => {
    for (let i = 0; i < max; i++) {
      await page.keyboard.press('Tab');
      const name = await page.evaluate(() => {
        const a = document.activeElement;
        if (!a) return '';
        return (a.getAttribute('aria-label') || a.textContent || a.value || '').replace(/\s+/g, ' ').trim();
      });
      if (matcher.test(name)) return name;
    }
    throw new Error(`could not reach ${matcher} with the Tab key`);
  };
  await page.goto('/index.html');
  // Gate: the code field has focus from the start.
  await expect(page.locator('input.code-input')).toBeFocused();
  await page.keyboard.type(FAKE_CODE);
  await page.keyboard.press('Enter');
  // Setup wizard (first launch)
  await expect(page.locator('main[data-route="setup"] h1')).toBeVisible();
  await tabTo(/Start reading now/i);
  await page.keyboard.press('Enter');
  // The reader opens on the first event.
  await expect(page.locator('main[data-route="event"] h1.event-title')).toBeVisible();
  const first = await page.evaluate(() => location.hash);
  expect(first).toMatch(/^#\/event\/e\d+$/);
  await settled(page);
  await tabTo(/^Next/i);
  await page.keyboard.press('Enter');
  await expect.poll(() => page.evaluate(() => location.hash)).not.toBe(first);
  await expect(page.locator('main[data-route="event"] h1.event-title')).toBeVisible();
  // Focus moved to the new heading (screen-reader users land on the content).
  await expect(page.locator('h1.event-title')).toBeFocused();
});

test('every interactive element has an accessible name', async ({ context, page }) => {
  await prepare(context);
  const missing = [];
  for (const hash of ['timeline', 'list', `event/${FIVE.id}`, 'map', 'passion', 'settings', 'setup', 'resources', 'about', `compare/${FIVE.id}`]) {
    await openHash(page, hash);
    await settled(page);
    await page.waitForTimeout(200);
    const bad = await page.evaluate(() => {
      const nameOf = (n) => {
        const lab = n.getAttribute('aria-labelledby');
        if (lab) { const t = lab.split(/\s+/).map((id) => document.getElementById(id)?.textContent || '').join(' ').trim(); if (t) return t; }
        const al = n.getAttribute('aria-label');
        if (al && al.trim()) return al.trim();
        if (n.labels && n.labels.length) { const t = [...n.labels].map((l) => l.textContent).join(' ').trim(); if (t) return t; }
        if (n.tagName === 'INPUT' && ['button', 'submit', 'reset'].includes(n.type) && n.value) return n.value;
        if (n.tagName === 'IMG' && n.alt) return n.alt;
        const txt = (n.textContent || '').trim();
        if (txt) return txt;
        const img = n.querySelector('img[alt]:not([alt=""]), svg title');
        if (img) return img.alt || img.textContent;
        return (n.getAttribute('title') || '').trim();
      };
      const sel = 'a[href], button, input:not([type="hidden"]), select, textarea, summary, [role="button"], [role="tab"], [role="link"], [tabindex="0"]';
      const out = [];
      for (const n of document.querySelectorAll(sel)) {
        const r = n.getBoundingClientRect();
        const hidden = n.closest('[hidden]') || getComputedStyle(n).visibility === 'hidden' || getComputedStyle(n).display === 'none';
        if (hidden) continue;
        if (!nameOf(n)) out.push(`${n.tagName.toLowerCase()}${n.id ? `#${n.id}` : ''}.${String(n.className).split(' ')[0]}`);
      }
      return out;
    });
    for (const b of bad) missing.push(`${hash}: ${b}`);
  }
  expect(missing).toEqual([]);
});
