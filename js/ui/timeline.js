// ui/timeline.js - horizontal timeline band (wide screens) and vertical path (phones) (§5).
// Band: the 8 periods (click to zoom), one marker per event coloured by region, Mt/Mk/Lk/Jn
// badges, disputed marker, current event highlighted, tooltip with title + references.
// Every marker is a link that opens the reader. Arrow keys move between markers.

import { el, clear, $, $$, uid, focusNode, append, scrollIntoContainer } from '../dom.js';
import { t, localized, fmtNumber } from '../i18n.js';
import { GOSPELS } from '../refs.js';
import * as H from '../harmony.js';
import { getProgress } from '../state.js';
import { getLayout, gospelBadge, sectionBadge } from './shell.js';

let routeZoom = null; // period zoom of the full timeline page (kept while the app is open)

function refsSummary(ev) {
  return GOSPELS.filter((g) => ev.refs?.[g]?.length).map((g) => `${t(`gospel.${g}.abbr`)} ${ev.refs[g].join('; ')}`).join(' · ');
}

function regionOf(ev) {
  const r = H.getRegion(ev.region);
  return r ? localized(r.name) : '';
}

function markerLabel(ev) {
  const region = H.getRegion(ev.region);
  return [
    t('timeline.markerEvent', { n: ev.number, title: localized(ev.title) }),
    t('event.robertsonSection', { section: ev.robertsonSection }),
    refsSummary(ev),
    region ? localized(region.name) : '',
    ev.disputed ? t('event.disputed') : '',
  ].filter(Boolean).join('. ');
}

function miniBadges(ev) {
  return el('span', { class: 'tl-gospels', 'aria-hidden': 'true' },
    GOSPELS.map((g) => el('span', { class: `tl-g g-${g}${ev.refs?.[g]?.length ? '' : ' is-off'}` }, t(`gospel.${g}.abbr`))));
}

/** Horizontal band. opts: { currentId, compact } */
export function renderTimelineBand(container, ctx, { currentId = null, compact = false } = {}) {
  clear(container);
  const all = H.allEvents();
  const pers = H.periods();
  const current = currentId ? H.getEvent(currentId) : null;
  let zoom = compact ? null : routeZoom;
  const read = getProgress().read;

  const band = el('div', { class: `tl-band${compact ? ' is-compact' : ''}` });
  const tip = el('div', { class: 'tl-tip', role: 'tooltip', id: uid('tltip'), hidden: true });
  const crumbs = el('div', { class: 'tl-crumbs' });
  const periodsRow = el('div', { class: 'tl-periods', role: 'group', 'aria-label': t('timeline.periodsLabel') });
  const markers = el('div', { class: 'tl-markers', role: 'group', 'aria-label': t('timeline.markersLabel') });

  const counts = new Map(pers.map((p) => [p.id, all.filter((e) => e.period === p.id).length]));

  function showTip(a, ev) {
    clear(tip);
    append(tip, 
      el('strong', {}, localized(ev.title)),
      el('span', { class: 'tip-line' }, `§${ev.robertsonSection} · ${t('timeline.eventNumber', { n: ev.number })}`),
      el('span', { class: 'tip-line' }, refsSummary(ev)),
      regionOf(ev) ? el('span', { class: 'tip-line' }, regionOf(ev)) : null,
      ev.disputed ? el('span', { class: 'tip-line' }, t('event.disputed')) : null);
    tip.hidden = false;
    const br = band.getBoundingClientRect();
    const ar = a.getBoundingClientRect();
    const tw = tip.offsetWidth;
    let x = ar.left - br.left + ar.width / 2 - tw / 2;
    x = Math.max(4, Math.min(br.width - tw - 4, x));
    tip.style.left = `${Math.round(x)}px`;
    tip.style.top = `${Math.round(ar.bottom - br.top + 6)}px`;
    a.setAttribute('aria-describedby', tip.id);
  }
  function hideTip(a) { tip.hidden = true; if (a) a.removeAttribute('aria-describedby'); }

  function draw() {
    clear(periodsRow); clear(markers); clear(crumbs);
    // Breadcrumb / zoom out
    if (zoom) {
      const p = H.getPeriod(zoom);
      append(crumbs, 
        el('button', { type: 'button', class: 'btn btn-small', on: { click: () => setZoom(null) } }, t('timeline.allPeriods')),
        el('span', { class: 'tl-crumb' }, localized(p?.title)));
    }
    // Period segments (proportional to their number of events)
    for (const p of pers) {
      const n = counts.get(p.id) || 0;
      if (!n) continue;
      const on = zoom === p.id;
      const isCur = current && current.period === p.id;
      const btn = el('button', {
        type: 'button', class: `tl-period${on ? ' is-zoomed' : ''}${isCur ? ' has-current' : ''}`,
        'aria-pressed': String(on), title: localized(p.title),
        style: { flexGrow: String(zoom && !on ? 0.0001 : n) },
      }, el('span', { class: 'tl-period-name' }, localized(p.title)),
      // The accessible name is built from the content (no aria-label), so it always contains the visible text.
      compact ? null : el('span', { class: 'tl-period-count', 'aria-hidden': 'true' }, fmtNumber(n)),
      el('span', { class: 'sr-only' }, t('timeline.periodButton', { period: '', n }).trim()));
      btn.addEventListener('click', () => setZoom(on ? null : p.id));
      if (zoom && !on) btn.classList.add('is-collapsed');
      append(periodsRow, btn);
    }
    // Markers
    const list = zoom ? all.filter((e) => e.period === zoom) : all;
    markers.classList.toggle('is-zoomed', Boolean(zoom));
    markers.style.setProperty('--n', String(list.length));
    let focusIdx = list.findIndex((e) => e.id === currentId);
    if (focusIdx < 0) focusIdx = 0;
    list.forEach((ev, i) => {
      const cls = ['tl-marker', `r-${ev.region || 'none'}`];
      if (ev.id === currentId) cls.push('is-current');
      if (ev.disputed) cls.push('is-disputed');
      if (read[ev.id]) cls.push('is-read');
      const a = el('a', {
        href: `#/event/${ev.id}`, class: cls.join(' '), tabindex: i === focusIdx ? '0' : '-1',
        'aria-label': markerLabel(ev), 'aria-current': ev.id === currentId ? 'true' : null, 'data-i': String(i),
      },
      el('span', { class: 'tl-bar', 'aria-hidden': 'true' }),
      ev.disputed ? el('span', { class: 'tl-disputed', 'aria-hidden': 'true' }, '?') : null,
      (zoom || !compact) ? miniBadges(ev) : null,
      zoom && !compact ? el('span', { class: 'tl-num', 'aria-hidden': 'true' }, String(ev.number)) : null);
      a.addEventListener('mouseenter', () => showTip(a, ev));
      a.addEventListener('mouseleave', () => hideTip(a));
      a.addEventListener('focus', () => showTip(a, ev));
      a.addEventListener('blur', () => hideTip(a));
      append(markers, a);
    });
  }

  function setZoom(id) {
    zoom = id;
    if (!compact) routeZoom = id;
    draw();
    const target = $('.tl-marker[tabindex="0"]', markers);
    if (target && id) focusNode(target);
  }

  // Roving focus with arrow keys (RTL aware).
  markers.addEventListener('keydown', (e) => {
    const items = $$('.tl-marker', markers);
    const i = items.indexOf(document.activeElement);
    if (i < 0) return;
    const rtl = document.documentElement.dir === 'rtl';
    let j = null;
    if (e.key === 'ArrowRight') j = i + (rtl ? -1 : 1);
    if (e.key === 'ArrowLeft') j = i + (rtl ? 1 : -1);
    if (e.key === 'Home') j = 0;
    if (e.key === 'End') j = items.length - 1;
    if (e.key === 'Escape') { hideTip(items[i]); return; }
    if (j === null) return;
    e.preventDefault();
    j = Math.max(0, Math.min(items.length - 1, j));
    items[i].tabIndex = -1;
    items[j].tabIndex = 0;
    items[j].focus();
  });
  band.addEventListener('keydown', (e) => { if (e.key === 'Escape') tip.hidden = true; });

  append(band, crumbs, periodsRow, markers, tip);
  append(container, band);
  if (!compact) append(container, regionLegend());
  draw();
  if (compact && current) {
    // Keep the current marker in view on narrow bands.
    requestAnimationFrame(() => scrollIntoContainer($('.tl-marker.is-current', markers), 'x'));
  }
}

export function regionLegend() {
  const used = new Set(H.allEvents().map((e) => e.region || 'none'));
  return el('div', { class: 'tl-legend' },
    el('h2', { class: 'h-small' }, t('timeline.legend')),
    el('ul', {}, H.regions().filter((r) => used.has(r.id)).map((r) =>
      el('li', {}, el('span', { class: `swatch r-${r.id}`, 'aria-hidden': 'true' }), localized(r.name)))),
    el('p', { class: 'hint' }, el('span', { class: 'tl-disputed-sample', 'aria-hidden': 'true' }, '?'), ' ', t('timeline.legendDisputed')));
}

/** Vertical path (phones; compact in the sidebar/drawer). opts: { currentId, compact } */
export function renderPath(container, ctx, { currentId = null, compact = false } = {}) {
  clear(container);
  const read = getProgress().read;
  const groups = H.eventsByPeriod();
  const Hn = compact ? 'h3' : 'h2';
  const root = el('div', { class: `tl-path${compact ? ' is-compact' : ''}` });
  for (const g of groups) {
    const pid = uid('tlp');
    const sec = el('section', { class: 'tl-path-period', 'aria-labelledby': pid, id: compact ? null : `period-${g.period.id}` },
      el(Hn, { id: pid, class: 'tl-path-title' }, localized(g.period.title)));
    const ol = el('ol', { class: 'tl-path-list' });
    for (const grp of g.groups) {
      if (grp.subPeriod && !compact) append(ol, el('li', { class: 'tl-path-sub', 'aria-hidden': 'false' }, grp.subPeriod));
      for (const ev of grp.events) {
        const cur = ev.id === currentId;
        append(ol, el('li', { class: `tl-node r-${ev.region || 'none'}${cur ? ' is-current' : ''}${read[ev.id] ? ' is-read' : ''}` },
          el('a', { href: `#/event/${ev.id}`, 'aria-current': cur ? 'true' : null },
            el('span', { class: 'node-dot', 'aria-hidden': 'true' }),
            el('span', { class: 'node-main' },
              el('span', { class: 'node-title' }, `${ev.number}. ${localized(ev.title)}`),
              compact ? null : el('span', { class: 'node-meta' },
                sectionBadge(ev),
                GOSPELS.filter((x) => ev.refs?.[x]?.length).map((x) => gospelBadge(x)),
                ev.disputed ? el('span', { class: 'disputed-flag' }, el('span', { 'aria-hidden': 'true' }, '? '), t('event.disputed')) : null,
                read[ev.id] ? el('span', { class: 'read-flag' }, el('span', { 'aria-hidden': 'true' }, '✓ '), t('progress.read')) : null)))));
      }
    }
    append(sec, ol);
    append(root, sec);
  }
  append(container, root);
}

/** #/timeline */
export function renderTimeline(container, ctx) {
  const page = el('div', { class: 'page page-timeline' },
    el('h1', { tabindex: '-1' }, t('timeline.title')),
    el('p', { class: 'lead' }, t('timeline.intro')));
  append(container, page);
  if (getLayout() === 'phone') {
    const sel = el('select', { id: 'tl-jump' },
      el('option', { value: '' }, t('timeline.jumpTo')),
      H.periods().map((p) => el('option', { value: p.id }, localized(p.title))));
    sel.addEventListener('change', () => {
      const target = document.getElementById(`period-${sel.value}`);
      if (target) { target.scrollIntoView({ block: 'start' }); focusNode(target.querySelector('h2')); }
    });
    append(page, el('label', { class: 'field-inline', for: 'tl-jump' }, el('span', {}, t('timeline.jumpLabel')), sel));
    const host = el('div');
    append(page, host);
    const last = getProgress().last;
    renderPath(host, ctx, { currentId: last });
  } else {
    append(page, el('p', { class: 'hint' }, t('timeline.help')));
    const host = el('div', { class: 'tl-host' });
    append(page, host);
    renderTimelineBand(host, ctx, { currentId: getProgress().last, compact: false });
  }
  return null;
}
