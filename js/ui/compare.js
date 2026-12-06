// ui/compare.js - one event's passages in up to three translations side by side (§1).

import { el, clear, announce, uid, append } from '../dom.js';
import { t, localized, dataLang } from '../i18n.js';
import { CONFIG } from '../../config.js';
import { GOSPELS } from '../refs.js';
import * as H from '../harmony.js';
import { getSettings, setSetting } from '../state.js';
import { getPassage, readyTranslations, pickTranslation, resetPageBudget } from '../texts/index.js';
import { gospelBadge, sectionBadge, messageBox } from './shell.js';
import { renderPassageResult, refText } from './reader.js';

export function renderCompare(container, ctx, { id }) {
  const ev = H.getEvent(id);
  if (!ev) {
    append(container, el('div', { class: 'page' }, el('h1', { tabindex: '-1' }, t('reader.notFoundTitle')), messageBox('error', t('reader.notFound', { id }))));
    return null;
  }
  resetPageBudget();
  const ready = readyTranslations();
  const s = getSettings();
  let chosen = s.compareTranslations.filter((x) => ready.some((r) => r.id === x));
  if (!chosen.length) {
    const p = pickTranslation(s.primaryTranslation, dataLang());
    chosen = p ? [p.id] : [];
  }
  const max = CONFIG.maxCompareTranslations;
  const page = el('div', { class: 'page page-compare' });
  const results = el('div', { class: 'compare-results' });
  const hint = el('p', { class: 'hint', 'aria-live': 'polite' });

  const boxes = ready.map((tr) => {
    const bid = uid('cmp');
    const box = el('input', { type: 'checkbox', id: bid, value: tr.id, checked: chosen.includes(tr.id) });
    box.addEventListener('change', () => {
      const sel = boxes.filter((b) => b.box.checked).map((b) => b.box.value);
      if (sel.length > max) {
        box.checked = false;
        hint.textContent = t('compare.max', { n: max });
        announce(t('compare.max', { n: max }), { assertive: true });
        return;
      }
      hint.textContent = '';
      chosen = sel;
      setSetting('compareTranslations', chosen);
      draw();
    });
    return { box, label: el('label', { class: 'check', for: bid }, box, ' ', `${tr.abbr} — ${tr.name}`) };
  });

  function draw() {
    clear(results);
    resetPageBudget();
    if (!chosen.length) { append(results, messageBox('info', t('compare.chooseOne'))); return; }
    for (const g of GOSPELS) {
      const ranges = ev.refs?.[g] || [];
      if (!ranges.length) {
        if (!s.hideEmpty) append(results, el('p', { class: 'not-recorded' }, gospelBadge(g), ' ', t('reader.notRecordedIn', { gospel: t(`gospel.${g}`) })));
        continue;
      }
      const hid = uid('cg');
      const grid = el('div', { class: 'compare-grid', style: { '--cols': String(chosen.length) } });
      append(results, el('section', { class: `compare-gospel g-${g}`, 'aria-labelledby': hid },
        el('h2', { id: hid, class: 'gcol-head' }, gospelBadge(g), ' ', t(`gospel.${g}`), ' ', el('span', { class: 'gcol-refs' }, refText(ranges))),
        grid));
      for (const trId of chosen) {
        const tr = ready.find((x) => x.id === trId);
        const passage = el('div', { class: 'passage is-loading', 'aria-busy': 'true', style: { '--verses': String(H.verseCount(ev, g)) } });
        append(grid, el('div', { class: 'compare-cell' }, el('h3', { class: 'compare-tr' }, tr ? tr.abbr : trId), passage));
        const load = () => getPassage({ translationId: trId, gospel: g, ranges, options: { verseNumbers: s.verseNumbers, headings: s.headings, footnotes: s.footnotes } })
          .then((res) => { if (passage.isConnected) renderPassageResult(passage, res, { ev, gospel: g, ctx, retry: load }); });
        load();
      }
    }
  }

  append(page, 
    el('p', { class: 'crumb' }, el('a', { href: `#/event/${ev.id}` }, t('compare.back'))),
    el('h1', { tabindex: '-1' }, t('compare.title', { title: localized(ev.title) })),
    el('p', { class: 'event-kicker' }, sectionBadge(ev)),
    ready.length
      ? el('fieldset', { class: 'compare-pick' }, el('legend', {}, t('compare.pick', { n: max })), boxes.map((b) => b.label), hint)
      : messageBox('warn', t('reader.noTranslation'), el('p', {}, el('a', { class: 'btn', href: '#/setup' }, t('nav.setup')))),
    results);
  append(container, page);
  draw();
  return null;
}
