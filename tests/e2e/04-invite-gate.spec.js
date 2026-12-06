// 4. Invite gate (ARCHITECTURE §8). Codes are fake ("GHR-TEST-...") and their hashes are computed
// here with js/invite.js's algorithm; nothing real is ever used.
import { test, expect } from '@playwright/test';
import { prepare, openHash, readText, json, js, FAKE_CODE, inviteFixture, inviteFixtureRevoked, settled } from './helpers.js';

const gateInput = (page) => page.locator('input.code-input');

test('invite gate: blocks the app without a code', async ({ context, page }) => {
  await prepare(context, { invite: 'none' });
  await openHash(page, 'timeline');
  await expect(gateInput(page)).toBeVisible();
  await expect(page.locator('h1')).toHaveText('Enter your invite code');
  await expect(page.locator('html')).toHaveAttribute('data-gate', 'on');
  await expect(page.locator('.reader-page, .tl-band, .toc')).toHaveCount(0);
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.gate-msg')).toContainText('Please type your invite code');
  await gateInput(page).fill('GHR-TEST-ZZZZ');
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('.gate-msg')).toContainText('was not found');
  await expect(page.locator('.tl-band')).toHaveCount(0);
});

test('invite gate: accepts a valid code and remembers it', async ({ context, page }) => {
  await prepare(context, { invite: 'none' });
  await openHash(page, 'timeline');
  await gateInput(page).fill(FAKE_CODE.toLowerCase().replace(/-/g, ' ')); // spaces / case / dashes are forgiven
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await expect(gateInput(page)).toHaveCount(0);
  const stored = JSON.parse(await page.evaluate(() => localStorage.getItem('ghr.invite')));
  expect(stored.code).toBe(FAKE_CODE);
  await page.reload();                                   // the stored code is re-checked and still valid
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await expect(gateInput(page)).toHaveCount(0);
});

test('invite gate: a revoked code is rejected on the next online launch', async ({ context, page }) => {
  await prepare(context, { invite: 'valid' });
  await openHash(page, 'timeline');
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  // The owner revokes the code: the list no longer holds its hash.
  await context.unroute('**/data/invite-codes.json');
  await context.route('**/data/invite-codes.json', (r) => r.fulfill(json(inviteFixtureRevoked())));
  await page.reload();
  await expect(gateInput(page)).toBeVisible();
  await expect(page.locator('.gate-msg')).toContainText('no longer active');
  expect(await page.evaluate(() => localStorage.getItem('ghr.invite'))).toBeNull();
});

test('invite gate: an offline launch keeps working with a stored code', async ({ context, page }) => {
  await prepare(context, { invite: 'valid' });
  await openHash(page, 'timeline');
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await context.unroute('**/data/invite-codes.json');
  await context.route('**/data/invite-codes.json', (r) => r.abort('internetdisconnected'));
  await page.reload();
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await expect(gateInput(page)).toHaveCount(0);
  // An unreachable list also never revokes the stored code.
  expect(JSON.parse(await page.evaluate(() => localStorage.getItem('ghr.invite'))).code).toBe(FAKE_CODE);
});

test('invite gate: with requireInviteCode false in config.js there is no gate', async ({ context, page }) => {
  await prepare(context, { invite: 'none' });
  const cfg = readText('config.js');
  expect(cfg).toMatch(/requireInviteCode:\s*true/);
  await context.route('**/config.js', (r) => r.fulfill(js(cfg.replace(/requireInviteCode:\s*true/, 'requireInviteCode: false'))));
  await openHash(page, 'timeline');
  await expect(page.locator('main[data-route="timeline"] h1')).toBeVisible();
  await expect(gateInput(page)).toHaveCount(0);
  await expect(page.locator('html')).not.toHaveAttribute('data-gate', 'on');
});
