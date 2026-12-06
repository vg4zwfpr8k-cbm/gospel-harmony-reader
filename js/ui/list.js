// ui/list.js - table of contents: collapsible periods / sub-periods, reference badges,
// search by title or reference, filters (all four / one Gospel only / by Gospel / disputed) (§1).

import { el, clear, $, announce, debounce, uid, focusNode, append, scrollIntoContainer } from '../dom.js';
import { t, localized, fmtNumber } from '../i18n.js';
import { GOSPELS } from '../refs.js';
import * as H from '../harmony.js';
import { getProgress } from '../state.js';
import { gospelBadge, sectionBadge } from './shell.js';

let saved = { q: '', filter: 'all' }; // kept while the app is open

function eventRow(ev, read, currentId, compact) {
  const cur = ev.id === currentId;
  return el('li', { class: `toc-item${cur ? ' is-current' : ''}${read[ev.id] ? ' is-read' : ''}` },
    el('a', { href: `#/event/${ev.id}`, class: 'toc-link', 'aria-current': cur ? 'true' : null },
      el('span', { class: 'toc-num' }, `${ev.number}.`), ' ',
      el('span', { class: 'toc-title' }, localized(ev.title))),
    compact ? null : el('span', { class: 'toc-meta' },
      sectionBadge(ev),
      GOSPELS.filter((g) => ev.refs?.[g]?.length).map((g) => gospelBadge(g, ev.refs[g].join('; '))),
      ev.disputed ? el('span', { class: 'disputed-flag' }, el('span', { 'aria-hidden': 'true' }, '? '), t('event.disputed')) : null),
    read[ev.id] ? el('span', { class: 'read-flag' }, el('span', { 'aria-hidden': 'true' }, '✓'), el('span', { class: 'sr-only' }, t('progress.read'))) : null);
}

function buildTree(list, { currentId = null, compact = false, openAll = false } = {}) {
  const read = getProgress().read;
  const cur = currentId ? H.getEvent(currentId) : null;
  const root = el('div', { class: `toc${compact ? ' is-compact' : ''}` });
  for (const g of H.eventsByPeriod(list)) {
    const n = g.groups.reduce((a, x) => a + x.events.length, 0);
    const open = openAll || !compact || (cur && cur.period === g.period.id);
    const det = el('details', { class: 'toc-period', open },
      el('summary', {}, el('span', { class: 'toc-period-title' }, localized(g.period.title)), ' ',
        el('span', { class: 'toc-count' }, t('list.count', { n: fmtNumber(n) }))));
    for (const grp of g.groups) {
      const items = el('ol', { class: 'toc-list' }, grp.events.map((ev) => eventRow(ev, read, currentId, compact)));
      if (grp.subPeriod && !compact) {
        append(det, el('details', { class: 'toc-sub', open: true },
          el('summary', {}, grp.subPeriod, ' ', el('span', { class: 'toc-count' }, t('list.count', { n: fmtNumber(grp.events.length) }))),
          items));
      } else {
        append(det, items);
      }
    }
    append(root, det);
  }
  return root;
}

/** Compact list for the reader's sidebar / drawer (current period open, current event marked). */
export function renderCompactList(container, ctx, { currentId = null } = {}) {
  clear(container);
  const search = el('input', { type: 'search', class: 'toc-search', 'aria-label': t('list.searchLabel'), placeholder: t('list.searchPlaceholder') });
  const host = el('div');
  const draw = () => {
    clear(host);
    const q = search.value.trim();
    const list = q ? H.searchEvents(q) : H.allEvents();
    if (!list.length) { append(host, el('p', { class: 'muted' }, t('list.noResults'))); return; }
    append(host, buildTree(list, { currentId, compact: true, openAll: Boolean(q) }));
  };
  search.addEventListener('input', debounce(draw, 200));
  append(container, search, host);
  draw();
  requestAnimationFrame(() => {
    const c = $('.toc-item.is-current', host);
    if (c && c.closest('.reader-sidebar, .drawer')) scrollIntoContainer(c);
  });
}

/** #/list */
export function renderList(container, ctx) {
  const total = H.eventCount();
  const sid = uid('q');
  const fid = uid('f');
  const search = el('input', {
    type: 'search', id: sid, class: 'toc-search', value: saved.q, autocomplete: 'off',
    placeholder: t('list.searchPlaceholder'), 'aria-describedby': `${sid}-hint`,
  });
  const filter = el('select', { id: fid },
    [['all', 'list.filter.all'], ['all4', 'list.filter.all4'], ['single', 'list.filter.single'],
      ...GOSPELS.map((g) => [g, `list.filter.${g}`]),
      ...GOSPELS.map((g) => [`only-${g}`, `list.filter.only-${g}`]),
      ['disputed', 'list.filter.disputed']]
      .map(([v, k]) => el('option', { value: v, selected: saved.filter === v }, t(k))));
  const count = el('p', { class: 'toc-results', 'aria-live': 'polite' });
  const host = el('div', { class: 'toc-host' });
  const expand = el('button', { type: 'button', class: 'btn btn-small' }, t('list.expandAll'));
  const collapse = el('button', { type: 'button', class: 'btn btn-small' }, t('list.collapseAll'));
  expand.addEventListener('click', () => host.querySelectorAll('details').forEach((d) => { d.open = true; }));
  collapse.addEventListener('click', () => host.querySelectorAll('details').forEach((d) => { d.open = false; }));

  const draw = () => {
    saved = { q: search.value, filter: filter.value };
    clear(host);
    let list = H.filterEvents(H.allEvents(), filter.value);
    list = H.searchEvents(search.value, list);
    count.textContent = t('list.results', { n: fmtNumber(list.length), total: fmtNumber(total) });
    if (!list.length) { append(host, el('p', { class: 'muted' }, t('list.noResults'))); return; }
    append(host, buildTree(list, { currentId: getProgress().last }));
  };
  const drawSoon = debounce(draw, 200);
  search.addEventListener('input', drawSoon);
  filter.addEventListener('change', draw);

  append(container, el('div', { class: 'page page-list' },
    el('h1', { tabindex: '-1' }, t('list.title')),
    el('div', { class: 'toc-controls' },
      el('div', { class: 'field' }, el('label', { for: sid }, t('list.searchLabel')), search,
        el('p', { class: 'hint', id: `${sid}-hint` }, t('list.searchHint'))),
      el('div', { class: 'field' }, el('label', { for: fid }, t('list.filterLabel')), filter),
      el('div', { class: 'field field-buttons' }, expand, collapse)),
    count, host));
  draw();
  return null;
}
