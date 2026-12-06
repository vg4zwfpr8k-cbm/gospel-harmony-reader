// ui/study.js - group study mode (§5): large type, one event per screen, menus hidden.
// ArrowRight / ArrowDown / PageDown / Space = next; ArrowLeft / ArrowUp / PageUp = previous;
// Escape = exit. (Presentation clickers send PageUp/PageDown; TV remotes send arrows.)

import { el, announce, focusNode, append } from '../dom.js';
import { t, localized, fmtNumber } from '../i18n.js';
import { GOSPELS } from '../refs.js';
import * as H from '../harmony.js';
import { setSetting, setLastEvent } from '../state.js';
import { resetPageBudget } from '../texts/index.js';
import { navigate } from '../router.js';
import { getLayout, sectionBadge, messageBox } from './shell.js';
import { buildColumn, readerTranslation, setupSyncScroll, refText } from './reader.js';

const VERTICAL = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ']);

/** True when a scrolling column cannot move further in that direction. */
export function columnAtEdge(body, down) {
  const max = body.scrollHeight - body.clientHeight;
  if (max <= 1) return true;
  return down ? body.scrollTop >= max - 2 : body.scrollTop <= 1;
}

/** The column a vertical key should scroll: the focused one, else the first visible one with room. */
export function columnToScroll(cols, target, down) {
  const bodies = cols.map((c) => c.body).filter(Boolean);
  const focused = target && target.closest ? target.closest('.gcol-body') : null;
  const pool = focused && bodies.includes(focused) ? [focused] : bodies;
  return pool.find((b) => !columnAtEdge(b, down)) || null;
}

function scrollColumn(body, key, down) {
  const page = key === 'PageDown' || key === 'PageUp' || key === ' ';
  const step = page ? Math.max(40, body.clientHeight * 0.9) : 60;
  body.scrollBy({ top: down ? step : -step, behavior: 'auto' });
}

export function renderStudy(container, ctx, { ev }) {
  setLastEvent(ev.id);
  resetPageBudget();
  const tr = readerTranslation();
  const prev = H.prevEvent(ev.id);
  const next = H.nextEvent(ev.id);
  const exit = () => { setSetting('studyMode', false); ctx.rerender(); announce(t('study.exited')); };
  const go = (target) => { if (target) navigate(`event/${target.id}`); };

  const present = GOSPELS.filter((g) => ev.refs?.[g]?.length);
  const absent = GOSPELS.filter((g) => !ev.refs?.[g]?.length);
  const cols = present.map((g) => buildColumn(ev, g, { ctx }));
  const grid = el('div', { class: 'gcols mode-grid study-cols', style: { '--cols': String(Math.max(1, cols.length)) } }, cols.map((c) => c.section));

  const page = el('div', { class: 'study' },
    el('div', { class: 'study-bar' },
      el('p', { class: 'study-kicker' }, sectionBadge(ev), ' ',
        t('event.number', { n: fmtNumber(ev.number), total: fmtNumber(H.eventCount()) })),
      el('div', { class: 'study-actions' },
        el('button', { type: 'button', id: 'study-prev', class: 'btn', disabled: !prev, on: { click: () => go(prev) } }, el('span', { 'aria-hidden': 'true' }, '‹ '), t('reader.prev')),
        el('button', { type: 'button', id: 'study-next', class: 'btn', disabled: !next, on: { click: () => go(next) } }, t('reader.next'), el('span', { 'aria-hidden': 'true' }, ' ›')),
        el('button', { type: 'button', id: 'study-exit', class: 'btn btn-exit', on: { click: exit } }, t('study.exit')))),
    el('h1', { class: 'study-title', tabindex: '-1' }, localized(ev.title)),
    el('p', { class: 'sr-only' }, t('study.keysHelp')),
    !tr ? messageBox('warn', t('reader.noTranslation')) : null,
    grid,
    absent.length ? el('p', { class: 'not-recorded not-recorded-list' },
      t('reader.notRecordedList', { list: absent.map((g) => t(`gospel.${g}`)).join(', ') })) : null,
    el('p', { class: 'study-help', 'aria-hidden': 'true' }, t('study.keysHelp')));
  append(container, page);
  cols.forEach((c) => c.load(tr ? tr.id : null));
  const unsync = getLayout() !== 'phone' ? setupSyncScroll(cols.map((c) => c.body).filter(Boolean)) : () => {};

  const onKey = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    const tag = e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.key === ' ' && (tag === 'BUTTON' || tag === 'A')) return; // let Space press the focused control
    if (VERTICAL.has(e.key)) {
      // A column that still has text in that direction scrolls; the event changes only at its end.
      const down = e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ';
      const tgt = columnToScroll(cols, e.target, down);
      e.preventDefault();
      if (tgt) scrollColumn(tgt, e.key, down);
      else go(down ? next : prev);
    } else if (e.key === 'ArrowRight') { e.preventDefault(); go(next); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(prev); }
    else if (e.key === 'PageUp') { e.preventDefault(); go(prev); }
    else if (e.key === 'Escape') { e.preventDefault(); exit(); }
  };
  document.addEventListener('keydown', onKey);
  requestAnimationFrame(() => focusNode(page.querySelector('h1')));
  return () => { document.removeEventListener('keydown', onKey); unsync(); };
}

export { refText };
