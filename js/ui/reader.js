// ui/reader.js - the event reader (§5): four wide layouts, four phone modes, synced scrolling,
// progress, previous/next, continuous reading, notes panel, report-a-problem.
// Scripture is only ever what getPassage() returns: bundled verse strings are inserted as text
// nodes, API passages arrive as sanitized DocumentFragments (js/sanitize.js).

import { el, clear, $, $$, announce, extLink, focusNode, uid, append, scrollIntoContainer } from '../dom.js';
import { t, localized, fmtNumber, dataLang } from '../i18n.js';
import { CONFIG } from '../../config.js';
import { GOSPELS } from '../refs.js';
import * as H from '../harmony.js';
import { getSettings, setSetting, markRead, isRead, setLastEvent, getUserNote } from '../state.js';
import {
  getPassage, pickTranslation, readyTranslations, getTranslation, resetPageBudget, isDraftOnly,
  translationNote, listTranslations,
} from '../texts/index.js';
import { getLayout, gospelBadge, sectionBadge, draftLabel, messageBox } from './shell.js';
import { navigate } from '../router.js';
import { renderUserNotes } from './usernotes.js';
import { renderTimelineBand, renderPath } from './timeline.js';
import { renderCompactList } from './list.js';

// ---------- small helpers ----------
export function refText(ranges) { return (ranges || []).join('; '); }

export function gospelRefLabel(gospel, ranges) {
  return `${t(`gospel.${gospel}.abbr`)} ${refText(ranges)}`;
}

/** Published (or preview) unique details for an event. */
export function uniqueDetailsOf(ev, ctx) {
  if (!ev.uniqueDetails || !Array.isArray(ev.uniqueDetails.items)) return null;
  const key = `unique:${ev.id}`;
  return ctx.review.visible(key) ? { items: ev.uniqueDetails.items, draft: ctx.review.draftOnly(key) } : null;
}
export function mergedOf(ev, ctx) {
  if (!ev.mergedSequence || !Array.isArray(ev.mergedSequence.segments) || !ev.mergedSequence.segments.length) return null;
  const key = `merged:${ev.id}`;
  return ctx.review.visible(key) ? { segments: ev.mergedSequence.segments, draft: ctx.review.draftOnly(key) } : null;
}
export function disputedNoteOf(ev, ctx) {
  if (!ev.disputed || !ev.disputedNote) return null;
  const key = `disputed:${ev.id}`;
  return ctx.review.visible(key) ? { text: localized(ev.disputedNote), draft: ctx.review.draftOnly(key) } : null;
}

/** Translation used by the reader (null when none is ready). */
export function readerTranslation() {
  const s = getSettings();
  return pickTranslation(s.primaryTranslation, dataLang());
}

function textOptions() {
  const s = getSettings();
  return { verseNumbers: s.verseNumbers, headings: s.headings, footnotes: s.footnotes };
}

// ---------- report a problem ----------
export function reportProblemNode(ev) {
  const { email, githubIssuesUrl } = CONFIG.reportProblem || {};
  const title = localized(ev.title);
  const subject = t('report.subject', { id: ev.id });
  const body = t('report.body', { id: ev.id, title });
  if (email) {
    const href = `mailto:${encodeURIComponent(email).replace(/%40/g, '@')}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return el('a', { class: 'report-link', href }, t('report.link'));
  }
  if (githubIssuesUrl && /^https:\/\/github\.com\//.test(githubIssuesUrl)) {
    const base = githubIssuesUrl.replace(/\/+$/, '').replace(/\/new$/, '');
    const href = `${base}/new?title=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    return extLink(href, t('report.link'));
  }
  return el('span', { class: 'report-off' }, t('report.notSetUp'));
}

// ---------- event header ----------
export function buildEventHeader(ev, ctx, { headingId } = {}) {
  const total = H.eventCount();
  const period = H.getPeriod(ev.period);
  const place = H.getPlace(ev.placeId);
  const day = H.getPassionDay(ev.passionDay);
  const region = H.getRegion(ev.region);
  const meta = [];
  if (period) meta.push(el('span', { class: 'meta-period' }, localized(period.title)));
  if (localized(ev.subPeriod)) meta.push(el('span', { class: 'meta-sub' }, localized(ev.subPeriod)));
  if (place) {
    meta.push(el('a', { class: 'meta-place', href: `#/map/${place.id}`, title: t('event.showOnMap') },
      t('event.place', { place: localized(place.name) })));
  } else if (region && region.id !== 'none') {
    meta.push(el('span', { class: 'meta-region' }, localized(region.name)));
  }
  if (localized(ev.dateLabel)) meta.push(el('span', { class: 'meta-date' }, localized(ev.dateLabel)));
  if (day) meta.push(el('span', { class: 'meta-day' }, t('event.passionDay', { day: localized(day.title) })));

  const dn = disputedNoteOf(ev, ctx);
  const head = el('header', { class: 'event-head' },
    el('p', { class: 'event-kicker' },
      sectionBadge(ev),
      el('span', { class: 'event-number' }, t('event.number', { n: fmtNumber(ev.number), total: fmtNumber(total) })),
      isRead(ev.id) ? el('span', { class: 'read-flag' }, el('span', { 'aria-hidden': 'true' }, '✓ '), t('progress.read')) : null,
      ev.disputed ? el('span', { class: 'disputed-flag' }, el('span', { 'aria-hidden': 'true' }, '? '), t('event.disputed')) : null),
    el('h1', { class: 'event-title', id: headingId || null, tabindex: '-1' }, localized(ev.title)),
    meta.length ? el('p', { class: 'event-meta' }, meta.flatMap((m, i) => (i ? [el('span', { class: 'sep', 'aria-hidden': 'true' }, ' · '), m] : [m]))) : null,
    el('ul', { class: 'event-refs', 'aria-label': t('event.refsLabel') },
      GOSPELS.map((g) => (ev.refs?.[g]?.length
        ? el('li', {}, gospelBadge(g, refText(ev.refs[g])))
        : el('li', { class: 'ref-absent' }, el('span', { class: `gbadge g-${g} gbadge-off` },
          el('span', { 'aria-hidden': 'true' }, t(`gospel.${g}.abbr`)),
          el('span', { class: 'sr-only' }, t('reader.notRecordedIn', { gospel: t(`gospel.${g}`) })),
          el('span', { class: 'gbadge-refs', 'aria-hidden': 'true' }, '—')))))),
    ev.otherRefs?.length ? el('p', { class: 'event-other' }, t('event.otherRefs', { refs: ev.otherRefs.join('; ') })) : null,
    ev.robertsonRefs ? el('p', { class: 'event-robertson-refs' }, t('event.robertsonRefs', {
      refs: GOSPELS.filter((g) => ev.robertsonRefs[g]?.length).map((g) => gospelRefLabel(g, ev.robertsonRefs[g])).join(' · '),
    })) : null,
    ev.disputed ? el('div', { class: 'disputed-box' },
      el('p', {}, el('strong', {}, t('event.disputed')), ' ', t('event.disputedExplain')),
      dn ? el('p', {}, dn.draft ? draftLabel() : null, ' ', dn.text) : null) : null,
  );
  return head;
}

// ---------- passage rendering ----------
function placeholder(n) {
  const lines = Math.min(12, Math.max(2, Math.ceil(n / 2)));
  return el('div', { class: 'loading', 'aria-hidden': 'true' },
    Array.from({ length: lines }, (_, i) => el('span', { class: `skel skel-${i % 3}` })));
}

/** Render bundled verses. unique: Map verseKey -> detail text; highlights: Set of verse keys. */
function renderBundledVerses(res, { unique, highlights } = {}) {
  const s = getSettings();
  const frag = document.createDocumentFragment();
  const notes = [];
  let para = null;
  let prevChapter = null;
  const noteId = uid('fn');
  for (const v of res.verses) {
    const [c, vn] = v.key.split(':');
    if (v.h && s.headings) { append(frag, el('h3', { class: 'p-heading' }, v.h)); para = null; }
    if (!para || v.p) { para = el('p', { class: 'p-para' }); append(frag, para); }
    const span = el('span', { class: 'verse', 'data-verse': v.key });
    if (s.verseNumbers) {
      append(span, el('sup', { class: 'vnum' }, c !== prevChapter ? `${c}:${vn}` : vn), ' ');
    }
    if (unique && unique.has(v.key)) {
      span.classList.add('unique');
      append(span, el('span', { class: 'unique-mark', title: unique.get(v.key) },
        el('span', { 'aria-hidden': 'true' }, '◆'), el('span', { class: 'sr-only' }, t('unique.marker', { detail: unique.get(v.key) }))), ' ');
    }
    if (highlights && highlights.has(v.key)) span.classList.add('user-hl');
    append(span, el('span', { class: 'vtext' }, v.t));
    if (s.footnotes && v.f && v.f.length) {
      for (const f of v.f) {
        notes.push({ key: v.key, f });
        const n = notes.length;
        append(span, el('sup', { class: 'fnref' }, el('button', {
          type: 'button', class: 'fnbtn', id: `${noteId}-r${n}`, 'aria-label': t('reader.footnote', { n }), 'data-fn': `${noteId}-${n}`,
        }, String(n))));
      }
    }
    append(para, span, ' ');
    prevChapter = c;
  }
  if (notes.length) {
    append(frag, el('ol', { class: 'footnotes', 'aria-label': t('reader.footnotes') },
      notes.map((n, i) => el('li', { id: `${noteId}-${i + 1}`, tabindex: '-1' },
        el('span', { class: 'fn-ref' }, n.key), ' ', n.f, ' ',
        el('button', { type: 'button', class: 'fn-back', 'data-back': `${noteId}-r${i + 1}` }, t('reader.footnoteBack'))))));
  }
  return frag;
}

function noticeNode(res, tr) {
  const items = [];
  if (res.abbr) items.push(el('span', { class: 'abbr-mark' }, res.abbr));
  if (res.notice) items.push(el('span', { class: 'notice-text' }, res.notice));
  if (tr && tr.source === 'esv-api') {
    items.push(el('a', { href: CONFIG.esvSiteUrl, target: '_blank', rel: 'noopener noreferrer' }, 'www.esv.org'));
    items.push(el('a', { href: '#/copyright' }, t('footer.copyrightLink')));
  } else if (tr && tr.source === 'api-bible') {
    items.push(el('a', { href: CONFIG.apiBibleSiteUrl, target: '_blank', rel: 'noopener noreferrer' }, t('footer.apiBible')));
    items.push(el('a', { href: '#/copyright' }, t('footer.copyrightLink')));
  } else if (tr) {
    items.push(el('a', { href: '#/copyright' }, t('footer.copyrightLink')));
  }
  const note = tr ? translationNote(tr) : '';
  return el('div', { class: 'passage-notice' },
    tr && isDraftOnly(tr) ? draftLabel() : null,
    items.flatMap((x, i) => (i ? [' · ', x] : [x])),
    note ? el('p', { class: 'reader-note' }, note) : null);
}

const RETRYABLE = new Set(['offline', 'network', 'server', 'rate', 'esv-no-answer']);
// View options stay open across re-renders (a setting change re-renders the page; focus is restored by id).
let viewOptionsOpen = false;

/** Plain-language error block for a failed getPassage result. */
export function passageError(res, retry) {
  const code = res.code || 'network';
  const msg = t(res.messageKey && res.messageKey !== `error.${code}` ? res.messageKey : `error.${code}`);
  const actions = [];
  if (retry && RETRYABLE.has(code)) actions.push(el('button', { type: 'button', class: 'btn btn-small', on: { click: retry } }, t('action.retry')));
  if (['missing-key', 'bad-key', 'quota', 'esv-no-answer'].includes(code) || res.messageKey === 'error.noBibleChosen') {
    actions.push(el('a', { class: 'btn btn-small', href: '#/settings' }, t('nav.settings')));
  }
  if (code === 'missing-key') actions.push(el('a', { class: 'btn btn-small', href: '#/setup' }, t('nav.setup')));
  return messageBox('error', msg, actions.length ? el('p', { class: 'msg-actions' }, actions) : null);
}

/**
 * Fill a passage container with a getPassage result (or error).
 * opts: { ev, gospel, ctx, retry, highlightUnique, highlights:Set }
 */
export function renderPassageResult(container, res, opts = {}) {
  clear(container);
  container.removeAttribute('aria-busy');
  container.classList.remove('is-loading');
  if (!res || !res.ok) {
    append(container, passageError(res || { code: 'network' }, opts.retry));
    return;
  }
  const tr = getTranslation(res.translationId);
  const body = el('div', { class: 'passage-text', lang: tr?.language || null, dir: tr?.dir || null });
  if (res.kind === 'bundled') {
    let unique = null;
    if (opts.highlightUnique && opts.uniqueItems) {
      unique = new Map();
      for (const it of opts.uniqueItems) {
        if (it.gospel !== opts.gospel) continue;
        for (const k of H.versesOf(it.gospel, [it.range])) unique.set(k, localized(it.detail));
      }
    }
    append(body, renderBundledVerses(res, { unique, highlights: opts.highlights }));
    if (res.absent && res.absent.length) {
      append(body, el('div', { class: 'absent-list' },
        el('p', {}, t('reader.absentIntro', { abbr: res.abbr || '' })),
        el('ul', {}, res.absent.map((a) => el('li', {}, a.reason ? t('reader.absentItem', { ref: a.ref, reason: a.reason }) : a.ref)))));
    }
  } else if (res.kind === 'html') {
    for (const f of res.fragments || []) {
      const box = el('div', { class: 'p-html', 'data-range': f.range });
      if ((res.fragments || []).length > 1) append(box, el('p', { class: 'p-range' }, f.range));
      append(box, f.fragment.cloneNode(true));
      append(body, box);
    }
    if (opts.highlights && opts.highlights.size) {
      append(body, el('p', { class: 'hint' }, t('notes.highlightBundledOnly')));
    }
  }
  append(container, body, noticeNode(res, tr));
  // Footnote buttons jump to their note.
  container.addEventListener('click', (e) => {
    const back = e.target.closest('.fn-back');
    if (back) {
      const ref = document.getElementById(back.dataset.back);
      if (ref) { ref.scrollIntoView({ block: 'nearest' }); focusNode(ref); }
      return;
    }
    const b = e.target.closest('.fnbtn');
    if (!b) return;
    const note = document.getElementById(b.dataset.fn);
    if (note) { note.scrollIntoView({ block: 'nearest' }); focusNode(note); }
  });
}

// ---------- columns ----------
/**
 * Build one Gospel column. Returns {section, body, passage, gospel, empty, load(trId)}.
 * opts: { compact (phone stacked one-line empties), ctx, ev, onLoaded }
 */
export function buildColumn(ev, gospel, opts) {
  const { ctx } = opts;
  const ranges = ev.refs?.[gospel] || [];
  const empty = !ranges.length;
  const hid = uid(`h-${gospel}`);
  const gname = t(`gospel.${gospel}`);
  if (empty) {
    const section = el('section', { class: `gcol g-${gospel} is-empty${opts.compact ? ' is-compact' : ''}`, 'data-gospel': gospel, 'aria-labelledby': hid },
      el('h2', { class: 'gcol-head', id: hid }, gospelBadge(gospel), el('span', { class: 'gcol-name' }, gname)),
      el('p', { class: 'not-recorded' }, t('reader.notRecordedIn', { gospel: gname })));
    return { section, gospel, empty: true, load: () => Promise.resolve(), loaded: true };
  }
  const verses = H.verseCount(ev, gospel);
  const passage = el('div', {
    class: 'passage is-loading', 'aria-busy': 'true',
    style: { '--verses': String(verses) },
  }, placeholder(verses));
  const body = el('div', {
    class: 'gcol-body', tabindex: '0', role: 'region',
    'aria-label': t('reader.columnLabel', { gospel: gname, refs: refText(ranges) }),
  }, passage);
  const section = el('section', { class: `gcol g-${gospel}`, 'data-gospel': gospel, 'aria-labelledby': hid },
    el('h2', { class: 'gcol-head', id: hid },
      gospelBadge(gospel), el('span', { class: 'gcol-name' }, gname),
      el('span', { class: 'gcol-refs' }, refText(ranges))),
    body);
  const col = { section, body, passage, gospel, empty: false, loaded: false, loading: null };
  col.load = (trId) => {
    if (col.loading) return col.loading;
    col.loading = (async () => {
      if (!trId) {
        renderPassageResult(passage, { ok: false, code: 'unavailable', messageKey: 'reader.noTranslation' });
        col.loaded = true;
        return;
      }
      const res = await getPassage({ translationId: trId, gospel, ranges, options: textOptions() });
      if (!section.isConnected && !opts.detachedOk) return;
      const highlights = new Set(getUserNote(ev.id).highlights.filter((h) => h.gospel === gospel).map((h) => h.key));
      const uq = uniqueDetailsOf(ev, ctx);
      renderPassageResult(passage, res, {
        ev, gospel, ctx, highlights,
        highlightUnique: getSettings().showUnique && Boolean(uq), uniqueItems: uq?.items,
        retry: () => { col.loading = null; clear(passage); passage.classList.add('is-loading'); passage.setAttribute('aria-busy', 'true'); append(passage, placeholder(verses)); col.load(trId); },
      });
      if (!res.ok) announce(`${gname}: ${t(res.messageKey || `error.${res.code}`)}`, { assertive: true });
      else announce(t('reader.passageLoaded', { gospel: gname })); // one short status, not the whole passage
      col.loaded = true;
      opts.onLoaded?.(col, res);
    })();
    return col.loading;
  };
  return col;
}

// ---------- synced scrolling ----------
export function setupSyncScroll(bodies) {
  if (bodies.length < 2) return () => {};
  let lock = null;
  let raf = 0;
  const handlers = bodies.map((b) => {
    const h = () => {
      if (lock && lock !== b) return;
      lock = b;
      const max = b.scrollHeight - b.clientHeight;
      const ratio = max > 0 ? b.scrollTop / max : 0;
      for (const o of bodies) {
        if (o === b) continue;
        const m = o.scrollHeight - o.clientHeight;
        if (m > 0) o.scrollTop = Math.round(ratio * m);
      }
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => { lock = null; }); });
    };
    b.addEventListener('scroll', h, { passive: true });
    return h;
  });
  return () => bodies.forEach((b, i) => b.removeEventListener('scroll', handlers[i]));
}

// ---------- notes panel ----------
function noteSection(title, ...children) {
  const id = uid('ns');
  return el('section', { class: 'np-section', 'aria-labelledby': id }, el('h2', { id }, title), ...children);
}

function buildNotesPanel(ev, ctx, cleanups = []) {
  const panel = el('aside', { class: 'notes-panel', 'aria-label': t('notes.panelLabel') });
  // Why do the accounts differ?
  const notes = (ctx.data.NOTES || []).filter((n) => n && n.eventId === ev.id && ctx.review.visible(n.id || `note:${ev.id}`));
  const why = notes.length ? notes.map((n) => {
    const key = n.id || `note:${ev.id}`;
    return el('div', { class: 'why-note' },
      ctx.review.draftOnly(key) ? draftLabel() : null,
      n.differenceTypes?.length ? el('ul', { class: 'chips', 'aria-label': t('notes.differenceTypes') },
        n.differenceTypes.map((d) => el('li', { class: 'chip' }, t(`notes.type.${d}`)))) : null,
      localized(n.summary) ? el('div', { class: 'why-summary' },
        el('p', { class: 'label' }, t('notes.summaryLabel')), el('p', {}, localized(n.summary))) : null,
      (n.quotes || []).map((q) => el('figure', { class: 'why-quote' },
        el('blockquote', { cite: q.url || null }, el('p', {}, q.text)),
        el('figcaption', {},
          t(`notes.source.${q.source}`), ', ', q.edition || '', q.locator ? `, ${q.locator}` : '', ' ',
          q.url ? extLink(q.url, t('notes.sourceLink')) : null))),
      ctx.review.note(key) ? el('p', { class: 'reader-note' }, ctx.review.note(key)) : null,
      (n.links || []).length ? el('ul', { class: 'why-links' }, (n.links || []).map((rid) => {
        const r = (ctx.data.RESOURCES || []).find((x) => x.id === rid);
        return r && ctx.review.visible(r.reviewKey) ? el('li', {}, extLink(r.url, r.title)) : null;
      })) : null);
  }) : el('p', { class: 'muted' }, t('notes.noneYet'));
  append(panel, noteSection(t('notes.whyDiffer'), why));

  // Unique details
  const uq = uniqueDetailsOf(ev, ctx);
  if (uq) {
    append(panel, noteSection(t('unique.title'),
      uq.draft ? draftLabel() : null,
      el('ul', { class: 'unique-list' }, uq.items.map((it) => el('li', {},
        gospelBadge(it.gospel, it.range), ' ', localized(it.detail))))));
  }

  // Personal notes and highlights
  const mine = el('div', { class: 'usernotes-host' });
  const disposeNotes = renderUserNotes(mine, ctx, { ev });
  if (typeof disposeNotes === 'function') cleanups.push(disposeNotes);
  append(panel, noteSection(t('notes.mine'), mine));

  // Resources for this event
  const res = (ctx.data.RESOURCES || []).filter((r) => r && Array.isArray(r.eventTags)
    && (r.eventTags.includes(ev.id) || r.eventTags.includes('all')) && ctx.review.visible(r.reviewKey));
  if (res.length) {
    append(panel, noteSection(t('resources.forEvent'),
      el('ul', { class: 'res-list' }, res.map((r) => el('li', {},
        ctx.review.draftOnly(r.reviewKey) ? draftLabel() : null, ' ',
        extLink(r.url, r.title), r.type ? el('span', { class: 'muted' }, ` (${r.type})`) : null)))));
  }
  return panel;
}

// ---------- sidebar / drawer content ----------
function buildSidebarContent(ctx, ev) {
  const s = getSettings();
  const wrap = el('div', { class: 'sidebar-inner' });
  const body = el('div', { class: 'sidebar-body' });
  const mk = (view, key) => el('button', {
    type: 'button', class: 'seg-btn', 'aria-pressed': String(s.sidebarView === view),
    on: { click: () => { setSetting('sidebarView', view); fill(view); $$('.seg-btn', wrap).forEach((b) => b.setAttribute('aria-pressed', String(b === wrapBtns[view]))); } },
  }, t(key));
  const wrapBtns = { list: mk('list', 'nav.list'), timeline: mk('timeline', 'nav.timeline') };
  const fill = (view) => {
    clear(body);
    if (view === 'timeline') renderPath(body, ctx, { currentId: ev.id, compact: true });
    else renderCompactList(body, ctx, { currentId: ev.id });
  };
  append(wrap, el('div', { class: 'seg', role: 'group', 'aria-label': t('reader.sidebarView') }, wrapBtns.list, wrapBtns.timeline), body);
  fill(s.sidebarView);
  return wrap;
}

// ---------- main render ----------
export async function renderReader(container, ctx, { id }) {
  const ev = H.getEvent(id);
  if (!ev) {
    append(container, el('div', { class: 'page' }, el('h1', { tabindex: '-1' }, t('reader.notFoundTitle')),
      messageBox('error', t('reader.notFound', { id })), el('p', {}, el('a', { href: '#/list' }, t('nav.list')))));
    return null;
  }
  const s = getSettings();
  if (s.studyMode) {
    const { renderStudy } = await import('./study.js');
    return renderStudy(container, ctx, { ev });
  }
  setLastEvent(ev.id);
  resetPageBudget();
  const layout = getLayout();
  const phone = layout === 'phone';
  const tr = readerTranslation();
  const trId = tr ? tr.id : null;
  const cleanups = [];

  const page = el('div', { class: `reader-page layout-${layout}` });
  if (layout === 'monitor') {
    const strip = el('div', { class: 'reader-strip' });
    renderTimelineBand(strip, ctx, { currentId: ev.id, compact: true });
    append(page, strip);
  }
  const grid = el('div', { class: 'reader-grid' });
  append(page, grid);

  // Sidebar (tablet landscape: collapsible; monitor: always) / drawer (tablet portrait)
  let sidebar = null;
  if (layout === 'tablet-landscape' || layout === 'monitor') {
    sidebar = el('aside', { class: 'reader-sidebar', id: 'reader-sidebar', 'aria-label': t('reader.sidebarLabel'), hidden: layout === 'tablet-landscape' && !s.sidebarOpen },
      buildSidebarContent(ctx, ev));
    append(grid, sidebar);
    grid.classList.toggle('sidebar-closed', layout === 'tablet-landscape' && !s.sidebarOpen);
  }

  const article = el('article', { class: 'reader-main', 'aria-labelledby': 'event-title' });
  append(grid, article);
  append(article, buildEventHeader(ev, ctx, { headingId: 'event-title' }));

  // ---- toolbar ----
  const prev = H.prevEvent(ev.id);
  const next = H.nextEvent(ev.id);
  const readBox = el('input', { type: 'checkbox', id: 'mark-read', checked: isRead(ev.id) });
  readBox.addEventListener('change', () => {
    markRead(ev.id, readBox.checked);
    announce(readBox.checked ? t('progress.markedRead') : t('progress.markedUnread'));
    const flag = $('.read-flag', article);
    if (readBox.checked && !flag) $('.event-number', article)?.after(el('span', { class: 'read-flag' }, el('span', { 'aria-hidden': 'true' }, '✓ '), t('progress.read')));
    if (!readBox.checked && flag) flag.remove();
  });
  const ready = readyTranslations();
  const trSelect = el('select', { id: 'reader-translation', disabled: !ready.length });
  for (const x of ready) append(trSelect, el('option', { value: x.id, selected: x.id === trId }, `${x.abbr} — ${x.name}`));
  if (!ready.length) append(trSelect, el('option', { value: '' }, t('reader.noTranslationShort')));
  trSelect.addEventListener('change', () => { setSetting('primaryTranslation', trSelect.value); ctx.rerender(); });

  const tools = el('div', { class: 'reader-tools' },
    el('nav', { class: 'event-nav', 'aria-label': t('reader.eventNav') },
      prev ? el('a', { class: 'btn', href: `#/event/${prev.id}`, rel: 'prev', title: localized(prev.title) },
        el('span', { 'aria-hidden': 'true' }, '‹ '), t('reader.prev')) : el('span', { class: 'btn is-disabled', 'aria-disabled': 'true' }, t('reader.prev')),
      next ? el('a', { class: 'btn', href: `#/event/${next.id}`, rel: 'next', title: localized(next.title) },
        t('reader.next'), el('span', { 'aria-hidden': 'true' }, ' ›')) : el('span', { class: 'btn is-disabled', 'aria-disabled': 'true' }, t('reader.next'))),
    el('label', { class: 'check readmark', for: 'mark-read' }, readBox, ' ', t('progress.markRead')),
    el('label', { class: 'field-inline', for: 'reader-translation' }, el('span', {}, t('reader.translation')), trSelect),
    el('a', { class: 'btn', href: `#/compare/${ev.id}` }, t('compare.open')),
    el('button', { type: 'button', class: 'btn', on: { click: () => { setSetting('studyMode', true); ctx.rerender(); } } }, t('study.start')),
  );
  if (layout === 'tablet-landscape') {
    const tog = el('button', { type: 'button', class: 'btn', 'aria-controls': 'reader-sidebar', 'aria-expanded': String(s.sidebarOpen) },
      s.sidebarOpen ? t('reader.hideContents') : t('reader.showContents'));
    tog.addEventListener('click', () => {
      const open = sidebar.hidden;
      sidebar.hidden = !open;
      grid.classList.toggle('sidebar-closed', !open);
      tog.setAttribute('aria-expanded', String(open));
      tog.textContent = open ? t('reader.hideContents') : t('reader.showContents');
      setSetting('sidebarOpen', open);
    });
    tools.prepend(tog);
  }
  if (layout === 'tablet-portrait' || phone) {
    const drawerBtn = el('button', { type: 'button', class: 'btn', 'aria-haspopup': 'dialog' }, t('reader.contents'));
    drawerBtn.addEventListener('click', () => openDrawer(ctx, ev, drawerBtn, cleanups));
    tools.prepend(drawerBtn);
  }
  append(article, tools);

  // View options (disclosure)
  const opt = (name, key) => {
    const idv = `opt-${name}`;
    const box = el('input', { type: 'checkbox', id: idv, checked: Boolean(s[name]) });
    box.addEventListener('change', () => { setSetting(name, box.checked); ctx.rerender(); });
    return el('label', { class: 'check', for: idv }, box, ' ', t(key));
  };
  const uq = uniqueDetailsOf(ev, ctx);
  const sizeDown = el('button', { type: 'button', class: 'btn btn-small', on: { click: () => setSetting('textScale', getSettings().textScale - CONFIG.textScale.step) } }, el('span', { 'aria-hidden': 'true' }, 'A−'), el('span', { class: 'sr-only' }, t('settings.textSmaller')));
  const sizeUp = el('button', { type: 'button', class: 'btn btn-small', on: { click: () => setSetting('textScale', getSettings().textScale + CONFIG.textScale.step) } }, el('span', { 'aria-hidden': 'true' }, 'A+'), el('span', { class: 'sr-only' }, t('settings.textLarger')));
  const options = el('details', { class: 'view-options', open: viewOptionsOpen, on: { toggle: (e) => { viewOptionsOpen = e.currentTarget.open; } } },
    el('summary', {}, t('reader.viewOptions')),
    el('div', { class: 'view-options-body' },
      el('div', { class: 'size-ctl', role: 'group', 'aria-label': t('settings.textSize') }, el('span', {}, t('settings.textSize')), sizeDown, sizeUp),
      opt('hideEmpty', 'settings.hideEmpty'),
      uq ? opt('showUnique', 'settings.showUnique') : null,
      opt('verseNumbers', 'settings.verseNumbers'),
      opt('headings', 'settings.headings'),
      opt('footnotes', 'settings.footnotes'),
      !phone ? opt('syncScroll', 'settings.syncScroll') : null,
      opt('continuous', 'settings.continuous'),
      phone ? phoneModeSelect(ctx) : null));
  append(article, options);

  if (!tr) {
    append(article, messageBox('warn', t('reader.noTranslation'),
      el('p', { class: 'msg-actions' }, el('a', { class: 'btn', href: '#/setup' }, t('nav.setup')))));
  }

  // ---- columns ----
  const colsHost = el('div', { class: 'gcols-host' });
  append(article, colsHost);
  const mode = phone ? (s.phoneMode === 'merged' ? (mergedOf(ev, ctx) ? 'merged' : 'stacked') : s.phoneMode) : 'grid';
  if (phone && s.phoneMode === 'merged' && mode !== 'merged') {
    append(colsHost, messageBox('info', t('reader.mergedUnavailable')));
  }
  const pendingCols = new Set();
  const onLoaded = (col) => pendingCols.delete(col);

  if (mode === 'merged') {
    renderMerged(colsHost, ev, ctx, trId, cleanups);
  } else {
    const gospels = GOSPELS.filter((g) => !(s.hideEmpty && !ev.refs?.[g]?.length));
    const cols = gospels.map((g) => buildColumn(ev, g, { ctx, compact: phone, onLoaded }));
    cols.filter((c) => !c.empty).forEach((c) => pendingCols.add(c));
    const wrap = el('div', { class: `gcols mode-${mode} n-${Math.max(1, cols.length)}`, style: { '--cols': String(Math.max(1, cols.length)) } });
    if (mode === 'tabs') buildTabs(wrap, ev, cols, trId, s);
    else if (mode === 'swipe') buildSwipe(wrap, cols, trId, cleanups);
    else {
      cols.forEach((c) => append(wrap, c.section));
      if (mode === 'stacked') lazyLoad(cols, trId, cleanups);
      else cols.forEach((c) => c.load(trId));
    }
    append(colsHost, wrap);
    if (!phone && s.syncScroll) cleanups.push(setupSyncScroll(cols.filter((c) => !c.empty).map((c) => c.body)));
  }

  // ---- end of event: report, prev/next, continuous ----
  const end = el('div', { class: 'event-end' },
    el('p', { class: 'report' }, reportProblemNode(ev)),
    el('nav', { class: 'event-nav event-nav-end', 'aria-label': t('reader.eventNavEnd') },
      prev ? el('a', { class: 'nav-card prev', href: `#/event/${prev.id}`, rel: 'prev' },
        el('span', { class: 'nav-dir' }, t('reader.prev')), el('span', { class: 'nav-title' }, localized(prev.title))) : null,
      next ? el('a', { class: 'nav-card next', href: `#/event/${next.id}`, rel: 'next' },
        el('span', { class: 'nav-dir' }, s.continuous ? t('reader.continueTo') : t('reader.next')), el('span', { class: 'nav-title' }, localized(next.title))) : null));
  append(article, end);
  if (s.continuous && next) cleanups.push(setupContinuous(ev, next, colsHost, pendingCols));

  append(grid, buildNotesPanel(ev, ctx, cleanups));
  append(container, page);
  return () => cleanups.forEach((fn) => { try { fn(); } catch { /* ignore */ } });
}

function phoneModeSelect(ctx) {
  const s = getSettings();
  const sel = el('select', { id: 'phone-mode' },
    ['stacked', 'tabs', 'swipe', 'merged'].map((m) => el('option', { value: m, selected: s.phoneMode === m }, t(`phoneMode.${m}`))));
  sel.addEventListener('change', () => { setSetting('phoneMode', sel.value); ctx.rerender(); });
  return el('label', { class: 'field-inline', for: 'phone-mode' }, el('span', {}, t('settings.phoneMode')), sel);
}

// Load stacked columns as they approach the viewport (lazy text loading).
function lazyLoad(cols, trId, cleanups) {
  const live = cols.filter((c) => !c.empty);
  if (!('IntersectionObserver' in window)) { live.forEach((c) => c.load(trId)); return; }
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      const c = live.find((x) => x.section === e.target);
      if (c) { c.load(trId); io.unobserve(e.target); }
    }
  }, { rootMargin: '800px 0px' });
  live.forEach((c) => io.observe(c.section));
  cleanups.push(() => io.disconnect());
}

// Phone "tabs": main account first selected, Gospel tabs; ARIA tabs pattern.
function buildTabs(wrap, ev, cols, trId, s) {
  const live = cols.filter((c) => !c.empty);
  const main = H.mainGospel(ev);
  const list = el('div', { class: 'tablist', role: 'tablist', 'aria-label': t('reader.tabsLabel') });
  const panels = el('div', { class: 'tabpanels' });
  const tabs = live.map((c) => {
    const tabId = uid('tab');
    const tab = el('button', {
      type: 'button', role: 'tab', id: tabId, class: `tab g-${c.gospel}`, 'aria-controls': c.section.id || (c.section.id = uid('panel')),
      'aria-selected': 'false', tabindex: '-1',
    }, gospelBadge(c.gospel), ' ', c.gospel === main ? t('reader.mainAccount') : '');
    c.section.setAttribute('role', 'tabpanel');
    c.section.setAttribute('aria-labelledby', tabId);
    c.section.hidden = true;
    append(panels, c.section);
    return tab;
  });
  const select = (i, focus) => {
    tabs.forEach((tb, j) => {
      const on = i === j;
      tb.setAttribute('aria-selected', String(on));
      tb.tabIndex = on ? 0 : -1;
      live[j].section.hidden = !on;
    });
    live[i].load(trId);
    if (focus) tabs[i].focus();
  };
  tabs.forEach((tb, i) => {
    tb.addEventListener('click', () => select(i, false));
    tb.addEventListener('keydown', (e) => {
      const n = tabs.length;
      const map = { ArrowRight: 1, ArrowLeft: -1 };
      const dir = document.documentElement.dir === 'rtl' ? -1 : 1;
      if (map[e.key]) { e.preventDefault(); select((i + map[e.key] * dir + n) % n, true); }
      if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      if (e.key === 'End') { e.preventDefault(); select(n - 1, true); }
    });
    append(list, tb);
  });
  append(wrap, list, panels);
  const empties = cols.filter((c) => c.empty);
  if (empties.length && !s.hideEmpty) {
    append(wrap, el('p', { class: 'not-recorded not-recorded-list' },
      t('reader.notRecordedList', { list: empties.map((c) => t(`gospel.${c.gospel}`)).join(', ') })));
  }
  if (live.length) select(Math.max(0, live.findIndex((c) => c.gospel === main)), false);
}

// Phone "swipe": horizontal scroll-snap cards + dots.
function buildSwipe(wrap, cols, trId, cleanups) {
  const track = el('div', { class: 'swipe-track', tabindex: '0', 'aria-label': t('reader.swipeLabel') });
  cols.forEach((c) => { c.section.classList.add('swipe-card'); append(track, c.section); });
  const dots = el('div', { class: 'swipe-dots', role: 'group', 'aria-label': t('reader.swipeDots') });
  const dotBtns = cols.map((c, i) => el('button', {
    type: 'button', class: `dot g-${c.gospel}`, 'aria-label': t('reader.showGospel', { gospel: t(`gospel.${c.gospel}`) }),
    on: { click: () => c.section.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', inline: 'start', block: 'nearest' }) },
  }, el('span', { 'aria-hidden': 'true' }, t(`gospel.${c.gospel}.abbr`))));
  dotBtns.forEach((d) => append(dots, d));
  append(wrap, track, dots);
  cols.forEach((c) => c.load(trId));
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.intersectionRatio < 0.6) continue;
        const i = cols.findIndex((c) => c.section === e.target);
        dotBtns.forEach((d, j) => { if (i === j) d.setAttribute('aria-current', 'true'); else d.removeAttribute('aria-current'); });
      }
    }, { root: track, threshold: [0.6] });
    cols.forEach((c) => io.observe(c.section));
    cleanups.push(() => io.disconnect());
  }
  if (dotBtns[0]) dotBtns[0].setAttribute('aria-current', 'true');
  track.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const rtl = document.documentElement.dir === 'rtl';
    const dir = (e.key === 'ArrowRight') !== rtl ? 1 : -1;
    track.scrollBy({ left: dir * (rtl ? -1 : 1) * track.clientWidth, behavior: 'auto' });
  });
}

// Phone "merged": approved mergedSequence; each segment tagged by Gospel; tag -> that Gospel's full account.
function renderMerged(host, ev, ctx, trId, cleanups) {
  const m = mergedOf(ev, ctx);
  const box = el('div', { class: 'merged' });
  if (m.draft) append(box, draftLabel());
  append(box, el('p', { class: 'hint' }, t('reader.mergedHint')));
  append(host, box);
  if (!trId) { append(box, messageBox('warn', t('reader.noTranslation'))); return; }
  const byGospel = new Map();
  m.segments.forEach((seg, i) => {
    if (!byGospel.has(seg.gospel)) byGospel.set(seg.gospel, []);
    byGospel.get(seg.gospel).push({ ...seg, i });
  });
  const slots = m.segments.map((seg) => {
    const passage = el('div', { class: 'passage is-loading', 'aria-busy': 'true', style: { '--verses': '3' } }, placeholder(3));
    const tag = el('button', { type: 'button', class: `seg-tag g-${seg.gospel}`, 'aria-label': t('reader.mergedTag', { gospel: t(`gospel.${seg.gospel}`), range: seg.range }) },
      gospelBadge(seg.gospel, seg.range));
    tag.addEventListener('click', () => showFull(seg.gospel));
    const item = el('div', { class: `merged-seg g-${seg.gospel}` }, tag, passage);
    append(box, item);
    return passage;
  });
  // One request per Gospel per event (ranges joined), then each range goes to its slot.
  for (const [gospel, segs] of byGospel) {
    getPassage({ translationId: trId, gospel, ranges: segs.map((s) => s.range), options: textOptions() }).then((res) => {
      if (!box.isConnected) return;
      if (!res.ok) { segs.forEach((s) => renderPassageResult(slots[s.i], res)); return; }
      for (const s of segs) {
        let part;
        if (res.kind === 'bundled') {
          const keys = new Set(H.versesOf(gospel, [s.range]));
          part = { ...res, verses: res.verses.filter((v) => keys.has(v.key)), absent: res.absent.filter((a) => keys.has(a.ref)) };
        } else {
          part = { ...res, fragments: (res.fragments || []).filter((f) => f.range === s.range) };
        }
        renderPassageResult(slots[s.i], part, { ev, gospel, ctx });
      }
    });
  }
  const full = el('div', { class: 'merged-full', hidden: true });
  append(host, full);
  function showFull(gospel) {
    clear(full);
    const back = el('button', { type: 'button', class: 'btn', on: { click: () => { full.hidden = true; box.hidden = false; focusNode($('.seg-tag', box)); } } }, t('reader.backToMerged'));
    const col = buildColumn(ev, gospel, { ctx });
    append(full, back, col.section);
    box.hidden = true;
    full.hidden = false;
    col.load(trId);
    focusNode(col.section.querySelector('h2'));
  }
}

// Continuous reading: at the end of the event, replace the page with the next event.
function setupContinuous(ev, next, colsHost, pendingCols) {
  let done = false;
  const atEnd = () => {
    if (pendingCols.size) return false;
    const bodies = $$('.mode-grid .gcol-body', colsHost);
    const colsAtEnd = bodies.every((b) => b.scrollHeight - b.clientHeight - b.scrollTop < 6);
    const pageAtEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 6;
    return colsAtEnd && pageAtEnd;
  };
  const go = () => {
    if (done || !atEnd()) return;
    done = true;
    markRead(ev.id, true);
    announce(t('reader.continuing', { title: localized(next.title) }));
    navigate(`event/${next.id}`);
  };
  const onWheel = (e) => { if (e.deltaY > 0) go(); };
  const onKey = (e) => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
    // A key that operates a focused control (Space on a button, a link or a footnote) is not a page turn.
    const tg = e.target && e.target.closest ? e.target : null;
    if (tg && tg.closest('input, textarea, select, button, a, summary, [role="tab"]')) return;
    if (['PageDown', 'ArrowDown', 'End', ' '].includes(e.key)) go();
  };
  let touchY = null;
  const onTouchStart = (e) => { touchY = e.touches[0]?.clientY ?? null; };
  const onTouchMove = (e) => { const y = e.touches[0]?.clientY; if (touchY !== null && y !== undefined && touchY - y > 40) go(); };
  window.addEventListener('wheel', onWheel, { passive: true });
  window.addEventListener('keydown', onKey);
  window.addEventListener('touchstart', onTouchStart, { passive: true });
  window.addEventListener('touchmove', onTouchMove, { passive: true });
  return () => {
    window.removeEventListener('wheel', onWheel);
    window.removeEventListener('keydown', onKey);
    window.removeEventListener('touchstart', onTouchStart);
    window.removeEventListener('touchmove', onTouchMove);
  };
}

// Drawer (tablet portrait and phone): contents list / path timeline.
// cleanups: the page's cleanup list, so a route change from outside the drawer closes it too.
const INERT_BEHIND = ['#site-header', '#main', '#site-footer', '#banners'];
function openDrawer(ctx, ev, opener, cleanups = []) {
  const behind = INERT_BEHIND.map((q) => document.querySelector(q)).filter(Boolean);
  const teardown = () => {
    overlay.remove();
    document.removeEventListener('keydown', onKey);
    behind.forEach((n) => n.removeAttribute('inert'));
  };
  const close = () => { teardown(); focusNode(opener); };
  const onKey = (e) => {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab') { // keep focus inside the drawer
      const f = $$('a, button, input, select, summary, [tabindex="0"]', panel).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  };
  const titleId = uid('drawer');
  const panel = el('div', { class: 'drawer', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': titleId },
    el('div', { class: 'drawer-head' },
      el('h2', { id: titleId }, t('reader.contents')),
      el('button', { type: 'button', class: 'btn', on: { click: close } }, t('action.close'))),
    buildSidebarContent(ctx, ev));
  const overlay = el('div', { class: 'drawer-overlay' }, panel);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) close(); });
  panel.addEventListener('click', (e) => { if (e.target.closest('a[href^="#/"]')) close(); });
  append(document.body, overlay);
  behind.forEach((n) => n.setAttribute('inert', ''));
  cleanups.push(teardown); // a route change that did not come from the drawer: no focus return
  document.addEventListener('keydown', onKey);
  const cur = $('[aria-current="true"], [aria-current="page"]', panel);
  if (cur) scrollIntoContainer(cur);
  focusNode($('button', panel));
}

export { listTranslations };
