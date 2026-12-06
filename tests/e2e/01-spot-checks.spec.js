// 1. Spot checks in the UI: the harmony's well-known events and Robertson section badges.
import { test, expect } from '@playwright/test';
import { prepare, openHash, settled, EVENTS, eventBySection, GOSPELS } from './helpers.js';

test.beforeEach(async ({ context }) => { await prepare(context); });

const FOUR = [
  ['72', 'feeding of the 5,000'],
  ['128b', 'triumphal entry'],
  ['153', 'arrest'],
  ['164', 'crucifixion'],
  ['171', 'empty tomb'],
];

for (const [section, label] of FOUR) {
  test(`spot check: ${label} (Robertson §${section}) shows all four Gospel columns`, async ({ page }) => {
    const ev = eventBySection(section);
    expect(ev, `event for §${section}`).toBeTruthy();
    for (const g of GOSPELS) expect(ev.refs[g].length, `${g} refs of §${section}`).toBeGreaterThan(0);
    await openHash(page, `event/${ev.id}`);
    await settled(page);
    const cols = page.locator('.reader-main .gcol');
    await expect(cols).toHaveCount(4);
    await expect(page.locator('.reader-main .gcol:not(.is-empty)')).toHaveCount(4);
    for (const g of GOSPELS) {
      const col = page.locator(`.reader-main .gcol[data-gospel="${g}"]`);
      await expect(col).toBeVisible();
      await expect(col.locator('.verse').first()).toBeVisible();
    }
    await expect(page.locator('.event-kicker .sbadge')).toContainText(`§${section}`);
  });
}

test('baptism (§24) comes before the temptation (§25) in the list', async ({ page }) => {
  const baptism = eventBySection('24');
  const temptation = eventBySection('25');
  await openHash(page, 'list');
  await page.waitForSelector('.toc-link');
  const hrefs = await page.locator('.toc-link').evaluateAll((as) => as.map((a) => a.getAttribute('href')));
  const iB = hrefs.indexOf(`#/event/${baptism.id}`);
  const iT = hrefs.indexOf(`#/event/${temptation.id}`);
  expect(iB).toBeGreaterThanOrEqual(0);
  expect(iT).toBeGreaterThanOrEqual(0);
  expect(iB).toBeLessThan(iT);
  expect(baptism.number).toBeLessThan(temptation.number);
});

test('the 4,000 (§79) and the 5,000 (§72) are separate events with their own pages', async ({ page }) => {
  const five = eventBySection('72');
  const four = eventBySection('79');
  expect(five.id).not.toBe(four.id);
  expect(JSON.stringify(five.refs)).not.toBe(JSON.stringify(four.refs));
  await openHash(page, `event/${five.id}`);
  await expect(page.locator('h1.event-title')).toHaveText(five.title.en);
  await expect(page.locator('h1.event-title')).toContainText(/five thousand/i);
  await openHash(page, `event/${four.id}`);
  await expect(page.locator('h1.event-title')).toHaveText(four.title.en);
  await expect(page.locator('h1.event-title')).toContainText(/four thousand/i);
  await expect(page.locator('.event-kicker .sbadge')).toContainText('§79');
  // Both appear as separate rows in the list.
  await openHash(page, 'list');
  await expect(page.locator(`.toc-link[href="#/event/${five.id}"]`)).toHaveCount(1);
  await expect(page.locator(`.toc-link[href="#/event/${four.id}"]`)).toHaveCount(1);
});

test('every one of the 185 event pages shows its Robertson section badge', async ({ page }) => {
  test.setTimeout(240_000);
  expect(EVENTS.length).toBe(185);
  await openHash(page, `event/${EVENTS[0].id}`);
  const bad = await page.evaluate(async (events) => {
    const out = [];
    const waitFor = (fn, ms = 8000) => new Promise((res) => {
      const t0 = performance.now();
      const tick = () => { if (fn()) res(true); else if (performance.now() - t0 > ms) res(false); else setTimeout(tick, 15); };
      tick();
    });
    for (const e of events) {
      location.hash = `#/event/${e.id}`;
      const ok = await waitFor(() => {
        const h1 = document.querySelector('h1.event-title');
        return h1 && h1.textContent === e.title.en && document.querySelector('.event-kicker .sbadge');
      });
      const badge = document.querySelector('.event-kicker .sbadge');
      const text = badge ? badge.textContent : '';
      if (!ok || !text.includes(`§${e.robertsonSection}`)) out.push(`${e.id}: expected §${e.robertsonSection}, got "${text}"`);
    }
    return out;
  }, EVENTS.map((e) => ({ id: e.id, title: e.title, robertsonSection: e.robertsonSection })));
  expect(bad).toEqual([]);
});
