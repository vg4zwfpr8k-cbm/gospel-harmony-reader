// ui/pages.js - Our view of Scripture, Resources, About / credits / copyright, key import,
// map and Passion Week pages (wrappers around js/ui/map.js and js/ui/passion.js), not found.

import { el, clear, focusNode, announce, extLink, append } from '../dom.js';
import { t, localized, dataLang } from '../i18n.js';
import { CONFIG } from '../../config.js';
import * as H from '../harmony.js';
import { getSettings, setSetting, getKeys, setKey, getProgress } from '../state.js';
import { listTranslations, isVisible, isDraftOnly, translationNote } from '../texts/index.js';
import { messageBox, draftLabel, gospelBadge, sectionBadge } from './shell.js';
import { navigate } from '../router.js';
import { GOSPELS } from '../refs.js';

const BIBLEPROJECT_CREDIT_KEY = 'resources.bibleProjectCredit';

// ---------- Our view of Scripture ----------
// The paragraph is reader prose awaiting the owner's approval: it is shown only when the review
// key 'page:view-of-scripture' is published (data/notes-review.csv), or in review preview.
export function renderViewOfScripture(container, ctx) {
  const key = 'page:view-of-scripture';
  const show = ctx.review.visible(key);
  append(container, el('div', { class: 'page page-prose' },
    el('h1', { tabindex: '-1' }, t('scripture.title')),
    show ? [ctx.review.draftOnly(key) ? draftLabel() : null, el('p', {}, t('scripture.paragraph'))]
      : el('p', { class: 'muted' }, t('scripture.awaitingApproval')),
    el('p', {}, extLink(CONFIG.chicagoStatementUrl, t('scripture.chicagoLink')))));
  return null;
}

// ---------- Resources ----------
function isBibleProject(r) {
  return /(^|\.)bibleproject\.com$/i.test((() => { try { return new URL(r.url).hostname; } catch { return ''; } })())
    || /bibleproject/i.test(`${r.id} ${r.title}`);
}

export function bibleProjectCredit() {
  // Exact credit line BibleProject asks for, with bibleproject.com linked.
  const text = t(BIBLEPROJECT_CREDIT_KEY);
  const parts = text.split('bibleproject.com');
  const out = el('p', { class: 'credit' });
  parts.forEach((p, i) => {
    if (i) append(out, extLink(CONFIG.bibleProjectUrl, 'bibleproject.com'));
    append(out, p);
  });
  return out;
}

export function renderResources(container, ctx) {
  const list = (ctx.data.RESOURCES || []).filter((r) => r && ctx.review.visible(r.reviewKey));
  const page = el('div', { class: 'page page-resources' }, el('h1', { tabindex: '-1' }, t('resources.title')));
  if (!list.length) append(page, el('p', { class: 'muted' }, t('resources.none')));
  else {
    append(page, el('ul', { class: 'res-cards' }, list.map((r) => {
      const note = ctx.review.note(r.reviewKey);
      const events = (r.eventTags || []).filter((x) => x !== 'all').map((id) => H.getEvent(id)).filter(Boolean);
      return el('li', { class: 'res-card' },
        ctx.review.draftOnly(r.reviewKey) ? draftLabel() : null,
        el('h2', { class: 'h-small' }, extLink(r.url, r.title)),
        el('p', { class: 'muted' }, [r.type, r.language].filter(Boolean).join(' · ')),
        note ? el('p', { class: 'reader-note' }, note) : null,
        events.length ? el('p', { class: 'res-events' }, t('resources.relatedEvents'), ' ',
          events.map((ev, i) => [i ? ', ' : '', el('a', { href: `#/event/${ev.id}` }, localized(ev.title))])) : null,
        isBibleProject(r) ? bibleProjectCredit() : null);
    })));
  }
  append(page, el('p', { class: 'page-foot' }, t('resources.footer')));
  append(container, page);
  return null;
}

// ---------- About / credits / copyright ----------
export function renderAbout(container, ctx, params, { focusCopyright = false } = {}) {
  const src = H.harmonySource() || CONFIG.credits.robertson;
  const c = CONFIG.credits;
  const settings = getSettings();
  const trs = listTranslations().filter((x) => x.notice && isVisible(x)); // reviewed translations only
  const abBibles = settings.apiBibleBibles;
  const page = el('div', { class: 'page page-prose page-about' },
    el('h1', { tabindex: '-1' }, t('about.title')),
    el('p', {}, t('about.intro')),
    el('p', {}, t('about.nonCommercial')),

    el('h2', {}, t('about.orderTitle')),
    el('p', {}, t('about.orderText')),
    el('p', { class: 'citation' },
      `${src.author}, `, el('cite', {}, src.title), ` (${src.publisher || ''}${src.year ? `, ${src.year}` : ''}). `,
      src.url ? extLink(src.url, src.url) : null),
    el('p', {}, t('about.sectionNumbers')),

    el('h2', {}, t('about.notesTitle')),
    el('p', {}, t('about.notesText')),
    el('ul', { class: 'citations' },
      el('li', {}, `${c.augustine.author}, `, el('cite', {}, c.augustine.title), `, ${c.augustine.edition}. `, extLink(c.augustine.url, c.augustine.url)),
      el('li', {}, `${c.calvin.author}, `, el('cite', {}, c.calvin.title), `, ${c.calvin.edition}. `, extLink(c.calvin.url, c.calvin.url))),

    el('h2', { id: 'copyright', tabindex: '-1' }, t('about.copyrightTitle')),
    el('p', {}, t('about.copyrightIntro')),
    trs.map((tr) => el('section', { class: 'notice-block' },
      el('h3', {}, `${tr.name} (${tr.abbr})`, isDraftOnly(tr) ? [' ', draftLabel()] : null),
      el('p', { class: 'notice-text' }, tr.notice),
      tr.noticeUrl ? el('p', {}, extLink(tr.noticeUrl, tr.noticeUrl)) : null,
      tr.source === 'esv-api' ? el('p', {}, extLink(CONFIG.esvSiteUrl, 'www.esv.org')) : null,
      translationNote(tr) ? el('p', { class: 'reader-note' }, translationNote(tr)) : null,
      tr.noticeRetrieved ? el('p', { class: 'muted' }, t('about.noticeRetrieved', { date: tr.noticeRetrieved })) : null)),
    el('section', { class: 'notice-block' },
      el('h3', {}, 'API.Bible'),
      el('p', {}, t('about.apiBibleCitation'), ' ', extLink(CONFIG.apiBibleSiteUrl, 'api.bible')),
      abBibles.length
        ? el('ul', {}, abBibles.map((b) => {
          const tr = listTranslations().find((x) => x.id === b.translationId);
          const title = [b.name || tr?.name, b.abbr ? `(${b.abbr})` : ''].filter(Boolean).join(' ') || b.bibleId;
          return el('li', {}, el('strong', {}, `${title}: `), b.copyright || t('about.apiBibleCopyrightWithText'),
            tr?.ipHolder?.url ? [' ', t('about.apiBibleRightsHolder'), ' ', extLink(tr.ipHolder.url, tr.ipHolder.name || tr.ipHolder.url)] : null);
        }))
        : el('p', { class: 'muted' }, t('about.apiBibleNone'))),

    el('h2', {}, t('about.mapTitle')),
    el('p', {}, t('about.mapText')),

    el('h2', { id: 'privacy' }, t('about.privacyTitle')),
    el('ul', {},
      el('li', {}, t('about.privacy1')),
      el('li', {}, t('about.privacy2')),
      el('li', {}, t('about.privacy3')),
      el('li', {}, t('about.privacy4'))),

    el('h2', {}, t('about.viewTitle')),
    el('p', {}, el('a', { href: '#/view-of-scripture' }, t('scripture.title'))),
    el('p', { class: 'muted' }, t('footer.version', { version: CONFIG.version })));
  append(container, page);
  if (focusCopyright) {
    requestAnimationFrame(() => { const h = page.querySelector('#copyright'); h.scrollIntoView({ block: 'start' }); focusNode(h); });
  }
  return null;
}
export function renderCopyright(container, ctx, params) { return renderAbout(container, ctx, params, { focusCopyright: true }); }

// ---------- key import (#/import-keys/<base64url JSON>) ----------
function fromB64url(s) {
  const b64 = s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4);
  const bin = atob(b64);
  const bytes = Uint8Array.from(bin, (ch) => ch.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}
// The keys never stay in the address bar: app.js moves them to ctx.pendingImport and the hash to
// #/import-keys/pending; once used or refused, the hash becomes #/import-keys/done (so that links to
// #/settings still change the route).
function clearFragment(ctx) {
  if (ctx) ctx.pendingImport = null;
  history.replaceState(history.state, '', `${location.pathname}${location.search}#/import-keys/done`);
}
const tail = (k) => `…${String(k).slice(-4)}`;

export function renderImportKeys(container, ctx, { data }) {
  const raw = data === 'pending' || data === 'done' ? ctx.pendingImport : data;
  const page = el('div', { class: 'page page-import' }, el('h1', { tabindex: '-1' }, t('import.title')));
  append(container, page);
  if (!raw) {
    clearFragment(ctx);
    append(page, el('p', {}, t('import.nothing')), el('p', {}, el('a', { href: '#/settings' }, t('nav.settings'))));
    return null;
  }
  let payload = null;
  try {
    payload = JSON.parse(fromB64url(raw));
    if (!payload || payload.v !== 1 || (typeof payload.e !== 'string' && typeof payload.a !== 'string')) payload = null;
  } catch { payload = null; }
  if (!payload) {
    clearFragment(ctx);
    append(page, messageBox('error', t('import.bad')), el('p', {}, el('a', { href: '#/settings' }, t('nav.settings'))));
    return null;
  }
  if (data !== 'pending' && data !== 'done') {
    // Opened by a route change in a running app (app.js did not see it): take the keys off the address bar now.
    ctx.pendingImport = raw;
    history.replaceState(history.state, '', `${location.pathname}${location.search}#/import-keys/pending`);
  }
  const items = [];
  if (payload.e) items.push(el('li', {}, t('import.esvKey', { tail: tail(payload.e) })));
  if (payload.a) items.push(el('li', {}, t('import.apiBibleKey', { tail: tail(payload.a) })));
  const bibles = Array.isArray(payload.b) ? payload.b.filter((x) => Array.isArray(x) && typeof x[0] === 'string' && typeof x[1] === 'string') : [];
  if (bibles.length) items.push(el('li', {}, t('import.bibles', { list: bibles.map((x) => x[2] || x[0]).join(', ') })));
  const done = el('div', { 'aria-live': 'polite' });
  const yes = el('button', { type: 'button', class: 'btn btn-primary' }, t('import.confirm'));
  const no = el('button', { type: 'button', class: 'btn' }, t('action.cancel'));
  yes.addEventListener('click', () => {
    let ok = true;
    if (payload.e) ok = setKey('esv', payload.e) && ok;
    if (payload.a) ok = setKey('apiBible', payload.a) && ok;
    if (bibles.length) {
      setSetting('apiBibleBibles', bibles.map(([bibleId, translationId, abbr]) => ({ bibleId, translationId, abbr: abbr || '', name: '', copyright: '' })));
    }
    clearFragment(ctx);
    clear(done);
    yes.disabled = true; no.disabled = true;
    append(done, ok ? messageBox('ok', t('import.done')) : messageBox('error', t('error.storageFull')),
      el('p', {}, el('a', { class: 'btn', href: '#/settings' }, t('nav.settings')), ' ', el('a', { class: 'btn', href: '#/' }, t('nav.read'))));
    ctx.refreshShell?.();
    announce(ok ? t('import.done') : t('error.storageFull'));
    // The transfer carries Bible ids only: read each Bible's name and copyright from API.Bible now
    // (if this fails, app start retries because the entries have no fetchedAt).
    const abKey = getKeys().apiBible;
    if (ok && abKey && bibles.length) {
      import('../texts/apibible.js')
        .then((ab) => ab.abRefreshSelections(abKey, getSettings().apiBibleBibles))
        .then((r) => { if (r.ok) { setSetting('apiBibleBibles', r.bibles); ctx.refreshShell?.(); } })
        .catch((e) => console.warn('API.Bible metadata not read after import', e));
    }
  });
  no.addEventListener('click', () => { clearFragment(ctx); navigate('settings', { replace: true }); });
  append(page,
    el('p', { class: 'msg msg-warn' }, el('strong', {}, t('import.warningTitle')), ' ', t('import.warning')),
    el('p', { class: 'hint' }, t('import.historyNote')),
    el('p', {}, t('import.willImport')),
    el('ul', {}, items),
    el('p', {}, yes, ' ', no),
    done);
  return null;
}

// ---------- Map (js/ui/map.js) ----------
export async function renderMapPage(container, ctx, { placeId } = {}) {
  const page = el('div', { class: 'page page-map' },
    el('h1', { tabindex: '-1' }, t('map.title')),
    el('p', { class: 'lead' }, t('map.intro')));
  append(container, page);
  let mod;
  try { mod = await import('./map.js'); } catch (e) {
    console.error(e);
    append(page, messageBox('error', t('error.moduleMissingNamed', { name: 'js/ui/map.js' })));
    return null;
  }
  const mapHost = el('div', { class: 'map-host' });
  const panel = el('section', { class: 'map-panel', 'aria-live': 'polite', 'aria-label': t('map.eventsAtPlace') });
  append(page, el('div', { class: 'map-layout' }, mapHost, panel));
  const showPlace = (id) => {
    clear(panel);
    const place = H.getPlace(id);
    if (!place) { append(panel, el('p', { class: 'muted' }, t('map.choosePlace'))); return; }
    const evs = H.eventsAtPlace(id);
    append(panel, el('h2', {}, localized(place.name)),
      evs.length ? el('ol', { class: 'map-events' }, evs.map((ev) => el('li', {},
        el('a', { href: `#/event/${ev.id}` }, `${ev.number}. ${localized(ev.title)}`), ' ', sectionBadge(ev), ' ',
        GOSPELS.filter((g) => ev.refs?.[g]?.length).map((g) => gospelBadge(g)))))
        : el('p', { class: 'muted' }, t('map.noEvents')));
  };
  try {
    mod.renderMap(mapHost, {
      places: H.places(), regions: H.regions(), selectedPlaceId: placeId || null, lang: dataLang(),
      labels: { map: t('map.label'), selected: t('map.selected') },
      waterNames: { sea: t('map.waterSea'), dead: t('map.waterDead'), med: t('map.waterMed'), jordan: t('map.waterJordan') },
      onSelectPlace: (id) => {
        history.replaceState(history.state, '', `${location.pathname}${location.search}#/map/${encodeURIComponent(id)}`);
        showPlace(id);
      },
    });
  } catch (e) {
    console.error(e);
    append(mapHost, messageBox('error', t('error.viewFailed')));
  }
  showPlace(placeId);
  return null;
}

// ---------- Passion Week (js/ui/passion.js) ----------
export async function renderPassionPage(container, ctx) {
  const page = el('div', { class: 'page page-passion' },
    el('h1', { tabindex: '-1' }, t('passion.title')),
    el('p', { class: 'lead' }, t('passion.intro')));
  append(container, page);
  let mod;
  try { mod = await import('./passion.js'); } catch (e) {
    console.error(e);
    append(page, messageBox('error', t('error.moduleMissingNamed', { name: 'js/ui/passion.js' })));
    return null;
  }
  const host = el('div', { class: 'passion-host' });
  append(page, host);
  try {
    mod.renderPassionGrid(host, {
      events: H.allEvents().filter((e) => e.passionDay), days: H.passionDays(),
      currentEventId: getProgress().last, lang: dataLang(),
      labels: { heading: t('passion.title'), approximate: t('passion.approximate'), note: t('passion.note'), none: t('passion.none'), events: t('passion.events') },
      onOpenEvent: (id) => navigate(`event/${id}`),
    });
  } catch (e) {
    console.error(e);
    append(host, messageBox('error', t('error.viewFailed')));
  }
  return null;
}

// ---------- not found ----------
export function renderNotFound(container) {
  append(container, el('div', { class: 'page' },
    el('h1', { tabindex: '-1' }, t('notFound.title')),
    el('p', {}, t('notFound.text')),
    el('p', {}, el('a', { href: '#/timeline' }, t('nav.timeline')), ' · ', el('a', { href: '#/list' }, t('nav.list')))));
  return null;
}

export { isVisible, getKeys };
