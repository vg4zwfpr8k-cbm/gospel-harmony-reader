// 10. Key-transfer link and copyright page (code-review audit, docs/audit-code.md rows 3, 4 and 9).
// Keys are fake ("fake-test-key-…"); no real service is called.
import { test, expect } from '@playwright/test';
import { prepare, openHash, routeReview } from './helpers.js';

const b64url = (s) => Buffer.from(s, 'utf8').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const LINK = b64url(JSON.stringify({ v: 1, e: 'fake-test-key-esv-1234' }));

test('import link: keys leave the address bar before the invite gate is shown', async ({ context, page }) => {
  await prepare(context, { invite: 'none' });
  await page.goto(`/index.html#/import-keys/${LINK}`);
  await expect(page.locator('input.code-input')).toBeVisible();          // the gate is up
  const hash = await page.evaluate(() => location.hash);
  expect(hash).toBe('#/import-keys/pending');
  expect(hash).not.toContain(LINK);
});

test('import link: confirm stores the key, the fragment is cleared and Settings opens', async ({ context, page }) => {
  await prepare(context);
  await page.goto(`/index.html#/import-keys/${LINK}`);
  await expect(page.locator('main[data-route="import-keys"] h1')).toHaveText('Import keys');
  expect(await page.evaluate(() => location.hash)).toBe('#/import-keys/pending');
  await page.getByRole('button', { name: 'Import the keys' }).click();
  await expect(page.locator('main .msg-ok')).toBeVisible();
  expect(await page.evaluate(() => location.hash)).toBe('#/import-keys/done');
  const keys = await page.evaluate(() => JSON.parse(localStorage.getItem('ghr.keys') || '{}'));
  expect(keys.esv).toBe('fake-test-key-esv-1234');
  await page.locator('main a.btn[href="#/settings"]').click();
  await expect(page.locator('main[data-route="settings"]')).toBeVisible();
  await page.reload();                                                    // nothing is left to import
  await expect(page.locator('main[data-route="settings"]')).toBeVisible();
});

test('import link: reopening the cleared route offers nothing to import', async ({ context, page }) => {
  await prepare(context);
  await openHash(page, 'import-keys/done');
  await expect(page.locator('main')).toContainText('nothing to import');
  await expect(page.getByRole('button', { name: 'Import the keys' })).toHaveCount(0);
});

test('copyright page: a translation still under review is not listed', async ({ context, page }) => {
  await prepare(context, { review: true });          // the helper approves BSB: check the reviewed state first
  await openHash(page, 'copyright');
  await expect(page.locator('.notice-block h3', { hasText: '(BSB)' })).toHaveCount(1);
  await context.unroute('**/data/review-status.js');  // now BSB back under review
  await routeReview(context, (r) => { r.REVIEW_LOG['Berean Standard Bible (BSB)'].status = 'needs-review'; });
  await page.reload();
  await expect(page.locator('main[data-route="copyright"] h1')).toBeVisible();
  await expect(page.locator('.notice-block h3', { hasText: '(BSB)' })).toHaveCount(0);
  await expect(page.locator('.notice-block h3', { hasText: '(RV1909)' })).toHaveCount(1);
});
