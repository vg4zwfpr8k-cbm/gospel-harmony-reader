// 9. i18n: switching to Catalan and Spanish shows no raw keys and no English fallbacks for keys
// that the language file has.
import { test, expect } from '@playwright/test';
import { prepare, openHash, settled, readJson, eventBySection } from './helpers.js';

const EN = readJson('i18n/en.json');
const FIVE = eventBySection('72');
const ROUTES = ['timeline', 'list', `event/${FIVE.id}`, 'map', 'passion', 'settings', 'setup', 'resources', 'about', 'copyright', `compare/${FIVE.id}`];

/** Everything a reader (or a screen reader) is given on the page: text, labels, titles, placeholders. */
async function pageStrings(page) {
  return page.evaluate(() => {
    const out = [document.body.innerText];
    for (const n of document.querySelectorAll('[aria-label], [title], [placeholder], option')) {
      for (const a of ['aria-label', 'title', 'placeholder']) { const v = n.getAttribute(a); if (v) out.push(v); }
    }
    return out.join('\n');
  });
}
/** Individual strings: every line of text and every label (whole-string matches, no substring noise). */
const linesOf = (text) => new Set(text.split('\n').map((l) => l.trim()).filter(Boolean));
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

for (const lang of ['ca', 'es']) {
  test(`i18n: ${lang} shows no raw keys and no English fallbacks`, async ({ context, page }) => {
    test.setTimeout(150_000);
    await prepare(context, { settings: { lang } });
    const LANG = readJson(`i18n/${lang}.json`);
    const warnings = [];
    page.on('console', (m) => { if (m.type() === 'warning' && /i18n: missing key/.test(m.text())) warnings.push(m.text()); });
    // English strings that would only appear through the fallback: the language file has the key
    // with a different value; skip short or templated strings (they can legitimately recur).
    const fallbackProbes = Object.keys(EN)
      .filter((k) => k !== '_meta' && typeof LANG[k] === 'string' && LANG[k] !== EN[k] && EN[k].length >= 14 && !EN[k].includes('{'))
      .map((k) => [k, EN[k]]);
    const keyRes = Object.keys(EN).filter((k) => k !== '_meta').map((k) => [k, new RegExp(`(?<![\\w.-])${escapeRe(k)}(?![\\w-])`)]);
    for (const hash of ROUTES) {
      await openHash(page, hash);
      await settled(page);
      await page.waitForTimeout(200);
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const text = await pageStrings(page);
      const rawKeys = keyRes.filter(([, re]) => re.test(text)).map(([k]) => k);
      expect(rawKeys, `raw keys on #/${hash}`).toEqual([]);
      const lines = linesOf(text);
      const english = fallbackProbes.filter(([, v]) => lines.has(v) || (v.length >= 60 && text.includes(v))).map(([k]) => k);
      expect(english, `English fallbacks on #/${hash}`).toEqual([]);
    }
    expect(warnings).toEqual([]);
  });

  test(`i18n: switching the language to ${lang} in Settings updates the page`, async ({ context, page }) => {
    await prepare(context, { settings: { lang: 'en' } });
    await openHash(page, 'settings');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await page.locator('#set-lang').selectOption(lang);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    const LANG = readJson(`i18n/${lang}.json`);
    await expect(page.locator('main h1')).toHaveText(LANG['settings.title'] || /./);
    await expect(page.locator('#primary-nav')).toContainText(LANG['nav.timeline']);
    await expect(page.locator('#primary-nav')).not.toContainText(EN['nav.timeline'] === LANG['nav.timeline'] ? '\u0000' : EN['nav.timeline']);
    expect(JSON.parse(await page.evaluate(() => localStorage.getItem('ghr.settings'))).lang).toBe(lang);
  });
}
