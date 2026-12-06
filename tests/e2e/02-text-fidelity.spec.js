// 2. Text fidelity: the words shown in the reader equal the words in data/texts/<id>/<gospel>.json.
// The expected words are read from the JSON at run time; nothing is typed here.
import { test, expect } from '@playwright/test';
import { prepare, openHash, settled, EVENTS, GOSPELS, readJson, modUrl } from './helpers.js';

const refs = await import(modUrl('js/refs.js'));
const words = (s) => String(s).split(/\s+/).filter(Boolean);

/** 25 deterministic (event, gospel) samples spread across the whole harmony. */
function samples(n = 25) {
  const out = [];
  const seen = new Set();
  for (let i = 0; out.length < n; i++) {
    const ev = EVENTS[(i * 7 + 3) % EVENTS.length];
    const present = GOSPELS.filter((g) => ev.refs[g].length);
    const gospel = present[i % present.length];
    const k = `${ev.id}|${gospel}`;
    if (seen.has(k)) continue;
    seen.add(k);
    out.push({ ev, gospel });
  }
  return out;
}

for (const [id, abbr] of [['bsb', 'BSB'], ['rv1909', 'RV1909']]) {
  test(`text fidelity: 25 sampled passages of ${abbr} display exactly the words in the JSON`, async ({ context, page }) => {
    test.setTimeout(240_000);
    await prepare(context, { settings: { primaryTranslation: id, verseNumbers: false, headings: false, footnotes: false, hideEmpty: false } });
    const books = Object.fromEntries(GOSPELS.map((g) => [g, readJson(`data/texts/${id}/${g}.json`)]));
    await openHash(page, `event/${EVENTS[0].id}`);
    await settled(page);
    for (const { ev, gospel } of samples()) {
      const expected = [];
      for (const key of ev.refs[gospel].flatMap((r) => refs.expandRange(gospel, r))) {
        const v = books[gospel].verses[key];
        if (v && typeof v.t === 'string') expected.push(...words(v.t));
      }
      expect(expected.length, `${id} ${ev.id} ${gospel} has words`).toBeGreaterThan(0);
      await page.evaluate((h) => { location.hash = h; }, `#/event/${ev.id}`);
      await expect(page.locator('h1.event-title')).toHaveText(ev.title.en);
      await settled(page);
      const col = page.locator(`.reader-main .gcol[data-gospel="${gospel}"]`);
      await expect(col.locator('.vnum')).toHaveCount(0);
      await expect(col.locator('.p-heading')).toHaveCount(0);
      await expect(col.locator('.fnref')).toHaveCount(0);
      const shown = await col.locator('.vtext').evaluateAll((ns) => ns.map((n) => n.textContent).join(' '));
      expect(words(shown), `${id} ${ev.id} ${gospel}`).toEqual(expected);
    }
  });
}
