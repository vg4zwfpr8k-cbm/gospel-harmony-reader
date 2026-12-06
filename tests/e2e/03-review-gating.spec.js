// 3. Review gating (ARCHITECTURE §2.5): nothing awaiting review reaches readers; approved items do;
// ?review=1 on localhost shows awaiting-review items with the draft banner.
// Fixture modules carry obviously fake content ("[fake ...]"); no Scripture text anywhere.
import { test, expect } from '@playwright/test';
import { prepare, openHash, settled, routeReview, js, EVENTS, FAKE_CODE, json, inviteFixture } from './helpers.js';

const EV = 'e072';
const DISPUTED = EVENTS.find((e) => e.disputed && e.disputedNote);
const DISPUTED_TEXT = DISPUTED.disputedNote.en;

const FAKE_DRAFTS = `export const EVENT_DRAFTS = { ${EV}: {
  mergedSequence: { draft: true, segments: [
    { gospel: 'mark', range: '6:30-31' }, { gospel: 'matt', range: '14:13-14' }, { gospel: 'john', range: '6:1-4' } ] },
  uniqueDetails: { draft: true, items: [ { gospel: 'mark', range: '6:39', detail: { en: '[fake unique detail]' } } ] },
} };\n`;
const FAKE_NOTES = `export const NOTES = [ { id: 'note:${EV}', eventId: '${EV}', draft: true, status: 'needs-review',
  differenceTypes: ['wording'], summary: { en: '[fake note summary]' }, quotes: [], links: [] } ];\n`;
const RESOURCE_KEY = 'Blomberg, The Historical Reliability of the Gospels';
const RESOURCE_TITLE = /Blomberg/;

async function routeFixtures(context) {
  await context.route('**/data/event-drafts.js', (r) => r.fulfill(js(FAKE_DRAFTS)));
  await context.route('**/notes.js', (r) => r.fulfill(js(FAKE_NOTES)));
}
const body = (page) => page.locator('body').innerText();

async function phone(page) { await page.setViewportSize({ width: 390, height: 844 }); }

test('review gating: with the shipped data a needs-review resource and disputed note do not appear', async ({ context, page }) => {
  await prepare(context, { review: false });
  await openHash(page, 'resources');
  await expect(page.locator('h1')).toBeVisible();
  const text = await body(page);
  expect(text).toMatch(/Poythress/);               // approved in the shipped log
  expect(text).not.toMatch(RESOURCE_TITLE);        // needs-review
  expect(text).not.toMatch(/Licona/);              // on-hold
  await openHash(page, `event/${DISPUTED.id}`);
  await settled(page);
  await expect(page.locator('.disputed-box')).toBeVisible();   // the dispute itself is shown...
  expect(await body(page)).not.toContain(DISPUTED_TEXT);        // ...the unreviewed note is not
  await expect(page.locator('.draft-label')).toHaveCount(0);
  await expect(page.locator('.banner-review')).toHaveCount(0);
});

test('review gating: fixture note, mergedSequence and uniqueDetails stay hidden while not approved', async ({ context, page }) => {
  await prepare(context, { review: true });
  await routeFixtures(context);
  await phone(page);
  await page.addInitScript(() => localStorage.setItem('ghr.settings', JSON.stringify({ setupDone: true, phoneMode: 'merged' })));
  await openHash(page, `event/${EV}`);
  await settled(page);
  expect(await body(page)).not.toContain('[fake unique detail]');
  expect(await body(page)).not.toContain('[fake note summary]');
  await expect(page.locator('.merged')).toHaveCount(0);                // merged reading falls back
  await expect(page.locator('.msg-info')).toContainText('merged reading has not been approved');
  await expect(page.locator('.gcol[data-gospel="mark"]')).toBeVisible(); // stacked fallback
  await expect(page.locator('.unique-list')).toHaveCount(0);
  await expect(page.locator('.why-note')).toHaveCount(0);
});

test('review gating: an approved note, mergedSequence, uniqueDetails, disputedNote and resource DO appear', async ({ context, page }) => {
  await prepare(context, {
    review: (rv) => {
      rv.ITEM_REVIEW[`note:${EV}`] = { status: 'approved', note: '', reviewer: 'test', date: '2026-01-01' };
      rv.ITEM_REVIEW[`merged:${EV}`] = { status: 'approved', note: '', reviewer: 'test', date: '2026-01-01' };
      rv.ITEM_REVIEW[`unique:${EV}`] = { status: 'approved', note: '', reviewer: 'test', date: '2026-01-01' };
      rv.ITEM_REVIEW[`disputed:${DISPUTED.id}`] = { status: 'approved', note: '', reviewer: 'test', date: '2026-01-01' };
      rv.REVIEW_LOG[RESOURCE_KEY] = { ...rv.REVIEW_LOG[RESOURCE_KEY], status: 'approved' };
      rv.REVIEW_LOG['Berean Standard Bible (BSB)'].status = 'approved';
    },
  });
  await routeFixtures(context);
  // wide layout: note, unique details
  await openHash(page, `event/${EV}`);
  await settled(page);
  await expect(page.locator('.notes-panel')).toContainText('[fake note summary]');
  await expect(page.locator('.unique-list')).toContainText('[fake unique detail]');
  await expect(page.locator('.draft-label')).toHaveCount(0);   // approved: no draft label
  // disputed note
  await openHash(page, `event/${DISPUTED.id}`);
  await settled(page);
  await expect(page.locator('.disputed-box')).toContainText(DISPUTED_TEXT);
  // resource
  await openHash(page, 'resources');
  await expect(page.locator('.res-cards')).toContainText(RESOURCE_TITLE);
  // merged reading on a phone
  await phone(page);
  await page.evaluate(() => { const s = JSON.parse(localStorage.getItem('ghr.settings')); s.phoneMode = 'merged'; localStorage.setItem('ghr.settings', JSON.stringify(s)); });
  await openHash(page, `event/${EV}`);
  await page.reload();
  await settled(page);
  await expect(page.locator('.merged .merged-seg')).toHaveCount(3);
  await expect(page.locator('.merged .seg-tag').first()).toBeVisible();
});

test('review gating: approved-with-note shows its note', async ({ context, page }) => {
  await prepare(context, {
    review: (rv) => {
      rv.ITEM_REVIEW[`note:${EV}`] = { status: 'approved-with-note', note: '[fake reviewer note]', reviewer: 'test', date: '2026-01-01' };
      rv.REVIEW_LOG[RESOURCE_KEY] = { ...rv.REVIEW_LOG[RESOURCE_KEY], status: 'approved-with-note', note: '[fake resource note]' };
      rv.REVIEW_LOG['Berean Standard Bible (BSB)'].status = 'approved';
    },
  });
  await routeFixtures(context);
  await openHash(page, `event/${EV}`);
  await settled(page);
  await expect(page.locator('.notes-panel .why-note .reader-note')).toHaveText('[fake reviewer note]');
  await openHash(page, 'resources');
  await expect(page.locator('.res-card', { hasText: 'Blomberg' }).locator('.reader-note')).toHaveText('[fake resource note]');
});

test('review gating: ?review=1 on localhost shows awaiting-review items under the draft banner', async ({ context, page }) => {
  await prepare(context, { review: true });
  await routeFixtures(context);
  // Without the switch nothing shows.
  await openHash(page, `event/${EV}`);
  await settled(page);
  await expect(page.locator('.banner-review')).toHaveCount(0);
  expect(await body(page)).not.toContain('[fake note summary]');
  // With ?review=1 (localhost) the draft banner and the awaiting-review items appear.
  await page.goto(`/index.html?review=1#/event/${EV}`);
  await settled(page);
  await expect(page.locator('.banner-review')).toContainText('Awaiting review');
  await expect(page.locator('.notes-panel')).toContainText('[fake note summary]');
  await expect(page.locator('.unique-list')).toContainText('[fake unique detail]');
  await expect(page.locator('.notes-panel .draft-label').first()).toBeVisible();
  await page.goto(`/index.html?review=1#/event/${DISPUTED.id}`);
  await settled(page);
  await expect(page.locator('.disputed-box')).toContainText(DISPUTED_TEXT);
  await expect(page.locator('.disputed-box .draft-label')).toBeVisible();
  await page.goto('/index.html?review=1#/resources');
  await expect(page.locator('.res-cards')).toContainText(RESOURCE_TITLE);
  await expect(page.locator('.res-card', { hasText: 'Blomberg' }).locator('.draft-label')).toBeVisible();
});
