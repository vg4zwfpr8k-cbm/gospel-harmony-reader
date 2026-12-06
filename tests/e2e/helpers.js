// helpers.js - shared fixtures for the e2e specs. No Scripture text is written here: passages
// are compared with data/texts/<id>/<gospel>.json read at run time; mocked API passages use
// obviously fake strings.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { expect } from '@playwright/test';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const GOSPELS = ['matt', 'mark', 'luke', 'john'];
export const modUrl = (rel) => pathToFileURL(path.join(ROOT, rel)).href;

const invite = await import(modUrl('js/invite.js'));
export const FAKE_CODE = 'GHR-TEST-ABCD';
const SALT = '00112233445566778899aabbccddeeff';
export const inviteFixture = (codes = [FAKE_CODE]) => ({
  version: 1,
  algorithm: "sha256-hex(salt + ':' + code)",
  codes: codes.map((c, i) => ({ id: `t${i + 1}`, salt: SALT, hash: invite.hashCode(SALT, c) })),
});
export const inviteFixtureRevoked = () => ({ version: 1, algorithm: "sha256-hex(salt + ':' + code)", codes: [] });

const realHarmony = await import(modUrl('harmony-data.js'));
export const EVENTS = realHarmony.EVENTS;
export const eventBySection = (s) => EVENTS.find((e) => e.robertsonSection === s);

export const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
export const readText = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const js = (body, status = 200) => ({ status, contentType: 'text/javascript; charset=utf-8', body });
const json = (obj, status = 200) => ({ status, contentType: 'application/json; charset=utf-8', body: JSON.stringify(obj) });
export { js, json };

/** Real review exports (read at run time). */
export async function realReview() {
  const m = await import(modUrl('data/review-status.js') + `?t=${Date.now()}`);
  return { REVIEW_LOG: structuredClone(m.REVIEW_LOG), ITEM_REVIEW: structuredClone(m.ITEM_REVIEW) };
}
export function reviewModuleSource({ REVIEW_LOG, ITEM_REVIEW }) {
  return `export const REVIEW_LOG = ${JSON.stringify(REVIEW_LOG)};\nexport const ITEM_REVIEW = ${JSON.stringify(ITEM_REVIEW)};\n`;
}

/** Serve a review-status.js built from the real one; mutate(review) edits it first. */
export async function routeReview(context, mutate) {
  const review = await realReview();
  if (mutate) mutate(review);
  await context.route('**/data/review-status.js', (r) => r.fulfill(js(reviewModuleSource(review))));
  return review;
}

/** Make the bundled BSB readable (its shipped status is needs-review). */
export const approveBsb = (review) => {
  review.REVIEW_LOG['Berean Standard Bible (BSB)'] = { ...review.REVIEW_LOG['Berean Standard Bible (BSB)'], status: 'approved' };
};

/** Standard context set-up: invite fixture, seeded storage (only when absent), BSB approved. */
export async function prepare(context, {
  settings = {}, invite: inviteState = 'valid', review = true, setupDone = true, extra = {},
} = {}) {
  await context.route('**/data/invite-codes.json', (r) => r.fulfill(json(inviteFixture())));
  if (review) await routeReview(context, typeof review === 'function' ? review : approveBsb);
  const hasSettings = setupDone || Object.keys(settings).length;
  const seed = {
    'ghr.settings': hasSettings ? JSON.stringify({ setupDone, ...settings }) : null,
    'ghr.invite': inviteState === 'valid' ? JSON.stringify({ code: FAKE_CODE, id: 't1' }) : null,
    ...extra,
  };
  await context.addInitScript((s) => {
    if (sessionStorage.getItem('__seeded')) return;
    sessionStorage.setItem('__seeded', '1');
    for (const [k, v] of Object.entries(s)) if (v !== null && v !== undefined) localStorage.setItem(k, v);
  }, seed);
}

/**
 * Wait until passages have settled (no skeletons, no busy columns). Phone "stacked" columns load
 * lazily as they near the viewport, so only passages within a screen of the viewport count.
 */
export async function settled(page) {
  await page.waitForFunction(() => {
    if (document.querySelector('.boot-loading')) return false;
    for (const p of document.querySelectorAll('.passage[aria-busy="true"]')) {
      const r = p.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;               // hidden tab panel / collapsed
      if (r.top < innerHeight + 700 && r.left < innerWidth + 50 && r.right > -50) return false;
    }
    return true;
  }, null, { timeout: 20000 });
}

export async function openHash(page, hash, query = '') {
  await page.goto(`/index.html${query}#/${hash.replace(/^#?\/?/, '')}`);
  await page.waitForSelector('main[data-route], .gate');
}

export function trackErrors(page) {
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  return errors;
}

export async function noHorizontalOverflow(page) {
  const o = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth, bw: document.body.scrollWidth }));
  expect(o.sw, `page scrollWidth ${o.sw} vs viewport ${o.cw}`).toBeLessThanOrEqual(o.cw + 1);
  expect(o.bw, `body scrollWidth ${o.bw} vs viewport ${o.cw}`).toBeLessThanOrEqual(o.cw + 1);
}
