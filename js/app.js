// app.js - bootstrap (ARCHITECTURE §1): config -> i18n -> invite gate -> setup wizard -> router -> shell.
// Modules built by other parts of the project are loaded with dynamic import so that a missing
// or broken file shows a plain-language message instead of a blank page.

import { CONFIG } from '../config.js';
import { getSettings, setSetting, getLastEvent, getKeys } from './state.js';
import { initI18n, t, applyDir } from './i18n.js';
import { el, clear, append, announce } from './dom.js';
import { startRouter, navigate, rerender, parseHash, currentRoute } from './router.js';
import { initShell, applyAppearance, onLayoutChange } from './ui/shell.js';
import { loadHarmony, getEvent, firstEvent } from './harmony.js';
import { loadTextDeps, textDepsMissing } from './texts/index.js';

const main = document.getElementById('main');

function isStrictLocal(host) {
  return host === 'localhost' || host === '127.0.0.1' || host === '[::1]' || host === '::1';
}

function showFatal(messageKey, vars) {
  clear(main);
  append(main, el('div', { class: 'page' },
    el('h1', { tabindex: '-1' }, t('error.fatalTitle')),
    el('p', { class: 'msg msg-error', role: 'alert' }, t(messageKey, vars))));
}

function showLoading() {
  clear(main);
  append(main, el('p', { class: 'boot-loading', role: 'status' }, t('app.loading')));
}

async function optional(path, name, missing) {
  try { return await import(path); } catch (e) { console.error(`${name} could not be loaded`, e); missing.push(name); return null; }
}

async function runGate(ctx) {
  if (!CONFIG.requireInviteCode) return;
  const missing = [];
  const invite = await optional('./invite.js', 'js/invite.js', missing);
  let status = 'none';
  if (invite) {
    try { status = await invite.verifyStored((u, o) => fetch(u, o)); } catch { status = 'offline'; }
  }
  if (status === 'valid' || status === 'offline') return;
  document.documentElement.dataset.gate = 'on';
  const { renderGate } = await import('./ui/gate.js');
  await renderGate(main, ctx, { invite, revoked: status === 'revoked' });
  document.documentElement.dataset.gate = 'off';
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (location.protocol !== 'https:' && !isStrictLocal(location.hostname)) return;
  // A new version that takes over an open tab is mixed with modules already loaded: offer a reload.
  const hadController = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || document.getElementById('update-ready')) return;
    const btn = el('button', { type: 'button', class: 'btn btn-primary' }, t('app.reload'));
    btn.addEventListener('click', () => location.reload());
    document.body.prepend(el('p', { id: 'update-ready', class: 'msg msg-info', role: 'status' }, t('app.updateReady'), ' ', btn));
  });
  navigator.serviceWorker.register('sw.js').catch((e) => console.warn('service worker not registered', e));
}

/** The app does not run inside another site's frame (no frame-ancestors header on GitHub Pages). */
function isFramed() {
  try { return window.top !== window.self; } catch { return true; }
}

// API.Bible: the saved Bibles' copyright metadata is re-read when it is older than 14 days (or was
// never read, e.g. after a key import). One list call; failures (offline, quota) leave it for next time.
async function refreshApiBibleMeta(ctx) {
  try {
    const key = getKeys().apiBible;
    const saved = getSettings().apiBibleBibles;
    if (!key || !saved.length || !navigator.onLine) return;
    const ab = await import('./texts/apibible.js');
    if (!ab.abSelectionsStale(saved)) return;
    const r = await ab.abRefreshSelections(key, saved);
    if (r.ok) {
      setSetting('apiBibleBibles', r.bibles);
      ctx.refreshShell?.();
      if (r.dropped.length) announce(t('apiBible.dropped', { list: r.dropped.join(', ') }));
    }
  } catch (e) { console.warn('API.Bible metadata not refreshed', e); }
}

// A key-transfer link (#/import-keys/<data>) carries the reader's keys. Take them off the address bar
// at once (before the invite gate is shown) and keep them in memory only; the import page reads them
// from ctx.pendingImport. The browser's own history still holds the opened URL (the page says so).
const IMPORT_HASH = /^#\/import-keys\/([A-Za-z0-9_=-]+)$/;
function takePendingImport() {
  const m = IMPORT_HASH.exec(location.hash);
  if (!m || m[1] === 'pending' || m[1] === 'done') return null;
  history.replaceState(history.state, '', `${location.pathname}${location.search}#/import-keys/pending`);
  return m[1];
}

async function boot() {
  const pendingImport = takePendingImport();
  const params = new URLSearchParams(location.search);
  applyAppearance(getSettings());
  let lang = getSettings().lang;
  if (params.get('lang') === 'rtl-test') lang = 'rtl-test'; // i18n.js allows it on local hosts only
  await initI18n(lang);
  applyDir();
  if (isFramed()) {
    clear(main);
    append(main, el('div', { class: 'page' }, el('p', { class: 'msg msg-warn', role: 'alert' }, t('app.framed'), ' ',
      el('a', { href: location.href.split('#')[0], target: '_top', rel: 'noopener' }, t('app.openDirect')))));
    return;
  }
  showLoading();

  const ctx = {
    config: CONFIG,
    missing: [],
    data: { RESOURCES: [], NOTES: [] },
    review: null,
    rerender: () => rerender(),
    navigate,
    refreshShell: () => {},
    setLanguage: async () => {},
    pendingImport,
  };

  await runGate(ctx);
  showLoading();

  // Data and shared modules.
  try {
    await loadHarmony();
  } catch (e) {
    showFatal('error.dataMissing');
    return;
  }
  const [deps, resources, notes, review] = await Promise.all([
    loadTextDeps(),
    optional('../resources.js', 'resources.js', ctx.missing),
    optional('../notes.js', 'notes.js', ctx.missing),
    optional('./review.js', 'js/review.js', ctx.missing),
  ]);
  for (const m of textDepsMissing()) if (!ctx.missing.includes(m)) ctx.missing.push(m);
  ctx.data.TRANSLATIONS = deps.TRANSLATIONS;
  ctx.data.RESOURCES = resources?.RESOURCES || [];
  ctx.data.NOTES = notes?.NOTES || [];

  const preview = Boolean(review && review.reviewPreviewEnabled(location));
  const vis = (k) => { try { return Boolean(review && review.visible(k, location)); } catch { return false; } };
  const pub = (k) => { try { return Boolean(review && review.isPublished(k)); } catch { return false; } };
  ctx.review = {
    preview,
    visible: vis,
    published: pub,
    draftOnly: (k) => vis(k) && !pub(k),
    note: (k) => { try { return (review && review.readerNote(k)) || ''; } catch { return ''; } },
  };

  const shell = initShell(ctx);
  ctx.refreshShell = () => shell.refreshFooter();
  ctx.setLanguage = async (code) => {
    setSetting('lang', code);
    await initI18n(code);
    applyDir();
    shell.refresh();
    rerender();
  };

  // Re-render layout-dependent views when the layout changes.
  onLayoutChange(() => {
    const r = currentRoute();
    if (['event', 'timeline', 'compare', 'home'].includes(r.name)) rerender();
  });

  const views = {
    home: async () => (container) => {
      const last = getLastEvent();
      if (last && getEvent(last)) navigate(`event/${last}`, { replace: true });
      else if (getSettings().studyMode && firstEvent()) navigate(`event/${firstEvent().id}`, { replace: true });
      else navigate('timeline', { replace: true });
      return null;
    },
    event: async () => (await import('./ui/reader.js')).renderReader,
    timeline: async () => (await import('./ui/timeline.js')).renderTimeline,
    list: async () => (await import('./ui/list.js')).renderList,
    map: async () => (await import('./ui/pages.js')).renderMapPage,
    passion: async () => (await import('./ui/pages.js')).renderPassionPage,
    compare: async () => (await import('./ui/compare.js')).renderCompare,
    resources: async () => (await import('./ui/pages.js')).renderResources,
    'view-of-scripture': async () => (await import('./ui/pages.js')).renderViewOfScripture,
    about: async () => (await import('./ui/pages.js')).renderAbout,
    copyright: async () => (await import('./ui/pages.js')).renderCopyright,
    setup: async () => (await import('./ui/setup.js')).renderSetup,
    settings: async () => (await import('./ui/settings.js')).renderSettings,
    'import-keys': async () => (await import('./ui/pages.js')).renderImportKeys,
    'not-found': async () => (await import('./ui/pages.js')).renderNotFound,
    __error: async () => (container) => {
      append(container, el('div', { class: 'page' }, el('h1', { tabindex: '-1' }, t('error.fatalTitle')),
        el('p', { class: 'msg msg-error', role: 'alert' }, t('error.viewFailed'))));
      return null;
    },
  };

  // First launch: the wizard comes right after the gate (a key-import link is handled first).
  const route = parseHash();
  if (!getSettings().setupDone && (!route || !['import-keys', 'setup'].includes(route.name))) {
    history.replaceState(history.state, '', `${location.pathname}${location.search}#/setup`);
  }
  await startRouter(ctx, views, main);
  registerServiceWorker();
  refreshApiBibleMeta(ctx);
}

boot().catch((e) => {
  console.error(e);
  try { showFatal('error.viewFailed'); } catch { /* nothing more we can do */ }
});
