// 6. Layout (ARCHITECTURE §5). Runs once per viewport project (390x844, 768x1024, 1024x768,
// 1440x900, 1920x1080). Screenshots go to test-results/screens/ (git-ignored).
import fs from 'node:fs';
import path from 'node:path';
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { prepare, openHash, settled, noHorizontalOverflow, eventBySection, EVENTS, ROOT, modUrl } from './helpers.js';

const refs = await import(modUrl('js/refs.js'));
const FIVE = eventBySection('72');   // four Gospels
const FOUR = eventBySection('79');   // Matthew and Mark only
const SHOTS = path.join(ROOT, 'test-results', 'screens');

function layoutFor(vp) {
  if (vp.width < 700) return 'phone';
  if (vp.width >= 1400) return 'monitor';
  return vp.height > vp.width ? 'tablet-portrait' : 'tablet-landscape';
}
const box = async (loc) => (await loc.boundingBox());
async function shot(page, testInfo, name) {
  fs.mkdirSync(SHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SHOTS, `${testInfo.project.name}-${name}.png`), fullPage: false });
}
/** Open a route, store settings (merged over the seeded ones) and reload so the app boots with them. */
async function withSettings(page, hash, settings) {
  await openHash(page, hash);
  await page.evaluate((o) => { const s = JSON.parse(localStorage.getItem('ghr.settings') || '{}'); localStorage.setItem('ghr.settings', JSON.stringify({ ...s, ...o })); }, settings);
  await page.reload();
  await page.waitForSelector('main[data-route]');
  await settled(page);
}
const col = (page, g) => page.locator(`.reader-main .gcol[data-gospel="${g}"]`);

test.describe('layout', () => {
  let layout;
  test.beforeEach(async ({ context, page }) => {
    layout = layoutFor(page.viewportSize());
    await prepare(context);
  });

  test('layout matches section 5 for this viewport', async ({ page }, testInfo) => {
    await openHash(page, `event/${FIVE.id}`);
    await settled(page);
    await expect(page.locator('html')).toHaveAttribute('data-layout', layout);
    await expect(page.locator(`.reader-page.layout-${layout}`)).toBeVisible();
    const cols = ['matt', 'mark', 'luke', 'john'];

    if (layout === 'phone') {
      await expect(page.locator('.gcols.mode-stacked')).toBeVisible();      // stacked is the default
      const boxes = [];
      for (const g of cols) boxes.push(await box(col(page, g)));
      for (let i = 1; i < 4; i++) {
        expect(boxes[i].y, `${cols[i]} below ${cols[i - 1]}`).toBeGreaterThan(boxes[i - 1].y);
        expect(Math.abs(boxes[i].x - boxes[0].x)).toBeLessThan(2);          // one column
      }
      await expect(page.locator('.reader-sidebar')).toHaveCount(0);
      await expect(page.getByRole('button', { name: 'Contents' })).toBeVisible();
    } else if (layout === 'tablet-portrait') {
      const b = {};
      for (const g of cols) b[g] = await box(col(page, g));
      expect(Math.abs(b.matt.y - b.mark.y)).toBeLessThan(4);                // Mt / Mk on top
      expect(Math.abs(b.luke.y - b.john.y)).toBeLessThan(4);                // Lk / Jn below
      expect(b.mark.x).toBeGreaterThan(b.matt.x + 50);
      expect(b.john.x).toBeGreaterThan(b.luke.x + 50);
      expect(b.luke.y).toBeGreaterThan(b.matt.y + 50);
      expect(Math.abs(b.luke.x - b.matt.x)).toBeLessThan(4);
      await expect(page.locator('.reader-sidebar')).toHaveCount(0);         // contents live in a drawer
      await expect(page.getByRole('button', { name: 'Contents' })).toBeVisible();
    } else {
      const b = [];
      for (const g of cols) b.push(await box(col(page, g)));
      for (let i = 1; i < 4; i++) {
        expect(Math.abs(b[i].y - b[0].y), `column ${i} on the same row`).toBeLessThan(4);
        expect(b[i].x).toBeGreaterThan(b[i - 1].x + 50);
      }
      await expect(page.locator('#reader-sidebar')).toBeVisible();          // sidebar open by default
      if (layout === 'tablet-landscape') {
        await expect(page.locator('#reader-sidebar .toc')).toBeVisible();
        const toggle = page.locator('button[aria-controls="reader-sidebar"]');
        await expect(toggle).toHaveAttribute('aria-expanded', 'true');
        await toggle.click();
        await expect(page.locator('#reader-sidebar')).toBeHidden();
        await toggle.click();
        await expect(page.locator('#reader-sidebar')).toBeVisible();
      } else {
        await expect(page.locator('.reader-strip .tl-band')).toBeVisible();  // horizontal timeline strip
        await expect(page.locator('.reader-strip .tl-marker, .reader-strip .tl-markers a').first()).toBeVisible();
        await expect(page.locator('#reader-sidebar .toc')).toBeVisible();    // list on the left
        const notes = page.locator('aside.notes-panel');
        await expect(notes).toBeVisible();                                   // notes panel on the right
        await expect(notes).toContainText('Why do the accounts differ?');
        const nb = await box(notes);
        expect(nb.x).toBeGreaterThan(b[3].x);
        const sb = await box(page.locator('#reader-sidebar'));
        expect(sb.x).toBeLessThan(b[0].x);
      }
    }
    await noHorizontalOverflow(page);
    await shot(page, testInfo, 'reader');
  });

  test('phone reading modes: tabs, swipe and the merged fallback', async ({ page }) => {
    test.skip(layout !== 'phone', 'phone modes apply below 700 px');
    const main = ['matt', 'mark', 'luke', 'john'].reduce((best, g) => {
      const n = refs.countVerses(g, FIVE.refs[g]);
      return !best || n > best.n ? { g, n } : best;
    }, null).g;
    // tabs
    await withSettings(page, `event/${FIVE.id}`, { phoneMode: 'tabs' });
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(4);
    await expect(page.locator('.tab[aria-selected="true"]')).toHaveCount(1);
    await expect(page.locator(`.tab.g-${main}[aria-selected="true"]`)).toHaveCount(1);   // main account first
    await expect(page.locator('.tabpanels .gcol:visible')).toHaveCount(1);
    await page.locator('.tab.g-john').click();
    await expect(page.locator('.tabpanels .gcol[data-gospel="john"]')).toBeVisible();
    await noHorizontalOverflow(page);
    // swipe
    await withSettings(page, `event/${FIVE.id}`, { phoneMode: 'swipe' });
    const track = page.locator('.swipe-track');
    await expect(track).toBeVisible();
    const snap = await track.evaluate((n) => ({ type: getComputedStyle(n).scrollSnapType, sw: n.scrollWidth, cw: n.clientWidth }));
    expect(snap.type).toMatch(/x/);
    expect(snap.sw).toBeGreaterThan(snap.cw * 1.5);
    await page.locator('.swipe-dots .dot.g-john').click();
    await expect.poll(() => track.evaluate((n) => n.scrollLeft)).toBeGreaterThan(100);
    await track.evaluate((n) => { n.scrollLeft = 0; });
    await track.focus();
    await page.keyboard.press('ArrowRight');
    await expect.poll(() => track.evaluate((n) => n.scrollLeft)).toBeGreaterThan(100);
    await noHorizontalOverflow(page);
    // merged: no approved mergedSequence in the shipped data -> notice + stacked columns
    await withSettings(page, `event/${FIVE.id}`, { phoneMode: 'merged' });
    await expect(page.locator('.msg-info')).toContainText('merged reading has not been approved');
    await expect(page.locator('.gcols.mode-stacked')).toBeVisible();
    await expect(page.locator('.merged')).toHaveCount(0);
  });

  test('"Not recorded in" markers and the hide-empty toggle', async ({ page }) => {
    await openHash(page, `event/${FOUR.id}`);
    await settled(page);
    await expect(page.locator('.reader-main .gcol.is-empty')).toHaveCount(2);
    await expect(col(page, 'luke').locator('.not-recorded')).toHaveText('Not recorded in Luke');
    await expect(col(page, 'john').locator('.not-recorded')).toHaveText('Not recorded in John');
    await expect(col(page, 'matt').locator('.verse').first()).toBeVisible();
    await page.locator('.view-options summary').click();
    await page.locator('#opt-hideEmpty').check();
    await expect(page.locator('.reader-main .gcol.is-empty')).toHaveCount(0);
    await expect(page.locator('.reader-main .gcol')).toHaveCount(2);
    await expect(page.locator('.reader-main .gcols-host')).not.toContainText('Not recorded in');
    await page.locator('#opt-hideEmpty').uncheck();
    await expect(page.locator('.reader-main .gcol.is-empty')).toHaveCount(2);
  });

  test('no horizontal page overflow on the main pages', async ({ page }, testInfo) => {
    for (const hash of [`event/${FIVE.id}`, `event/${FOUR.id}`, 'timeline', 'list', 'map', 'passion', 'settings', 'resources', 'about', 'setup']) {
      await openHash(page, hash);
      await settled(page);
      await page.waitForTimeout(150);
      await noHorizontalOverflow(page);
      if (['timeline', 'map', 'passion', 'list'].includes(hash)) await shot(page, testInfo, hash);
    }
  });

  test('group study mode keyboard: next, previous and Escape', async ({ page }) => {
    await withSettings(page, `event/${FIVE.id}`, { studyMode: true });
    await expect(page.locator('.study')).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('data-study', 'on');
    const idx = FIVE.number;
    const at = async (n) => {
      const ev = EVENTS.find((e) => e.number === n);
      await expect(page.locator('h1.study-title')).toHaveText(ev.title.en);   // the new screen is rendered
      expect(await page.evaluate(() => location.hash)).toBe(`#/event/${ev.id}`);
      await settled(page);
    };
    await at(idx);
    await page.keyboard.press('ArrowRight');
    await at(idx + 1);
    // PageDown scrolls a column that still has text below and moves on only at its end (audit 7),
    // so on a short viewport it can take several presses to reach the next event.
    const before = await page.evaluate(() => location.hash);
    for (let i = 0; i < 80 && (await page.evaluate(() => location.hash)) === before; i++) await page.keyboard.press('PageDown');
    await at(idx + 2);
    await page.keyboard.press('ArrowLeft');
    await at(idx + 1);
    await page.keyboard.press('PageUp');
    await at(idx);
    await page.keyboard.press('Escape');
    await expect(page.locator('.study')).toHaveCount(0);
    await expect(page.locator('html')).toHaveAttribute('data-study', 'off');
    await expect(page.locator('.reader-page')).toBeVisible();
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem('ghr.settings'))).studyMode).toBe(false);
  });

  for (const theme of ['classic', 'modern']) {
    for (const dark of ['light', 'dark']) {
      test(`theme ${theme} / ${dark}: data attributes set and text contrast readable (axe)`, async ({ page }, testInfo) => {
        await withSettings(page, `event/${FIVE.id}`, { theme, dark });
        await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
        await expect(page.locator('html')).toHaveAttribute('data-dark', dark);
        const bg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
        const lum = (c) => { const [r, g, b] = c.match(/\d+/g).map(Number); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
        if (dark === 'dark') expect(lum(bg)).toBeLessThan(90); else expect(lum(bg)).toBeGreaterThan(165);
        const res = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
        expect(res.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')} (${v.nodes[0]?.any?.[0]?.message || ''})`)).toEqual([]);
        if (testInfo.project.name === 'vp-1440x900') await shot(page, testInfo, `${theme}-${dark}`);
      });
    }
  }

  test('RTL test language: dir=rtl and no overflow', async ({ page }) => {
    for (const hash of [`event/${FIVE.id}`, 'timeline', 'list', 'settings']) {
      await page.goto(`/index.html?lang=rtl-test#/${hash}`);
      await page.waitForSelector('main[data-route]');
      await settled(page);
      await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
      await page.waitForTimeout(150);
      await noHorizontalOverflow(page);
    }
    // In RTL the first Gospel column sits at the right edge of a wide row.
    if (layout !== 'phone' && layout !== 'tablet-portrait') {
      await page.goto(`/index.html?lang=rtl-test#/event/${FIVE.id}`);
      await settled(page);
      const m = await box(col(page, 'matt'));
      const j = await box(col(page, 'john'));
      expect(m.x).toBeGreaterThan(j.x);
    }
  });
});

test.describe('map labels', () => {
  test('map: no two labels overlap and none runs outside the map', async ({ context, page }, testInfo) => {
    await prepare(context);
    await openHash(page, 'map');
    await page.waitForSelector('svg.ghr-map text');
    await page.waitForTimeout(400); // ResizeObserver re-layout settles
    const r = await page.evaluate(() => {
      const svg = document.querySelector('svg.ghr-map');
      const sb = svg.getBoundingClientRect();
      const labels = [...svg.querySelectorAll('text')].map((t) => {
        const b = t.getBoundingClientRect();
        return { text: t.textContent.trim(), x: b.left, y: b.top, w: b.width, h: b.height };
      }).filter((l) => l.w > 0);
      const outside = labels.filter((l) => l.x < sb.left - 0.5 || l.y < sb.top - 0.5 || l.x + l.w > sb.right + 0.5 || l.y + l.h > sb.bottom + 0.5).map((l) => l.text);
      const overlaps = [];
      for (let i = 0; i < labels.length; i++) {
        for (let j = i + 1; j < labels.length; j++) {
          const a = labels[i]; const b = labels[j];
          const ox = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
          const oy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
          if (ox > 1.5 && oy > 2.5) overlaps.push(`${a.text} / ${b.text}`);
        }
      }
      return { count: labels.length, outside, overlaps };
    });
    expect(r.count).toBeGreaterThan(25);
    expect(r.outside, 'labels outside the map').toEqual([]);
    expect(r.overlaps, 'overlapping labels').toEqual([]);
    fs.mkdirSync(SHOTS, { recursive: true });
    await page.locator('svg.ghr-map').screenshot({ path: path.join(SHOTS, `${testInfo.project.name}-map-only.png`) });
  });
});
