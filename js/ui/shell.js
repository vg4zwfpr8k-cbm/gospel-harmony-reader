// ui/shell.js - header, menus, footer (copyright / links), banners, layout switching (§5).
// Layout names: 'phone' (<700px), 'tablet-portrait' / 'tablet-landscape' (700-1399px),
// 'monitor' (>=1400px). <html data-layout> carries the current one.

import { el, clear, $, $$, announce, focusNode, append } from '../dom.js';
import { t, fmtNumber } from '../i18n.js';
import { CONFIG } from '../../config.js';
import {
  getSettings, onSettingsChange, getProgress, onProgressChange, onStorageError, storageAvailable, getKeys,
} from '../state.js';
import { onRoute, currentRoute } from '../router.js';
import { eventCount, harmonyLoaded } from '../harmony.js';
import { listTranslations, getTranslation, readiness, isVisible } from '../texts/index.js';

const mqPhone = matchMedia(`(max-width: ${CONFIG.breakpoints.phoneMax}px)`);
const mqMonitor = matchMedia(`(min-width: ${CONFIG.breakpoints.monitorMin}px)`);
const mqPortrait = matchMedia('(orientation: portrait)');
const mqDark = matchMedia('(prefers-color-scheme: dark)');

let layout = computeLayout();
const layoutListeners = new Set();
let pendingLayout = false;

function computeLayout() {
  if (mqPhone.matches) return 'phone';
  if (mqMonitor.matches) return 'monitor';
  return mqPortrait.matches ? 'tablet-portrait' : 'tablet-landscape';
}
export function getLayout() { return layout; }
export function isWide() { return layout !== 'phone'; }
/** fn(newLayout) when the layout changes. */
export function onLayoutChange(fn) { layoutListeners.add(fn); return () => layoutListeners.delete(fn); }

function typingNow() {
  const a = document.activeElement;
  return a && (a.tagName === 'TEXTAREA' || (a.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(a.type)) || a.isContentEditable);
}
function checkLayout() {
  const next = computeLayout();
  if (next === layout) return;
  // A soft keyboard can flip a tablet's orientation; never rebuild the page under the reader's typing.
  if (typingNow()) {
    if (!pendingLayout) {
      pendingLayout = true;
      document.activeElement.addEventListener('blur', () => { pendingLayout = false; checkLayout(); }, { once: true });
    }
    return;
  }
  layout = next;
  document.documentElement.dataset.layout = layout;
  layoutListeners.forEach((fn) => fn(layout));
}
[mqPhone, mqMonitor, mqPortrait].forEach((mq) => mq.addEventListener('change', checkLayout));

/** Apply theme, dark mode, text size and study mode to <html>. */
export function applyAppearance(s = getSettings()) {
  const html = document.documentElement;
  html.dataset.theme = s.theme;
  html.dataset.dark = s.dark;
  html.dataset.layout = layout;
  html.dataset.study = s.studyMode ? 'on' : 'off';
  html.style.setProperty('--text-scale', String(s.textScale));
  const dark = s.dark === 'dark' || (s.dark === 'auto' && mqDark.matches);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', dark ? '#1c1b19' : (s.theme === 'modern' ? '#ffffff' : '#f7f1e3'));
}
mqDark.addEventListener('change', () => applyAppearance());

// ---------- header ----------
const NAV = [
  { route: 'event', href: '#/', key: 'nav.read' },
  { route: 'timeline', href: '#/timeline', key: 'nav.timeline' },
  { route: 'list', href: '#/list', key: 'nav.list' },
  { route: 'map', href: '#/map', key: 'nav.map' },
  { route: 'passion', href: '#/passion', key: 'nav.passion' },
  { route: 'resources', href: '#/resources', key: 'nav.resources' },
  { route: 'settings', href: '#/settings', key: 'nav.settings' },
];
const MORE = [
  { route: 'view-of-scripture', href: '#/view-of-scripture', key: 'nav.viewOfScripture' },
  { route: 'about', href: '#/about', key: 'nav.about' },
  { route: 'setup', href: '#/setup', key: 'nav.setup' },
];

let progressEls = null;

// One document-level listener for the whole session (buildHeader runs on every language change):
// a click outside the "More" menu closes whatever menu is currently built.
document.addEventListener('click', (e) => {
  if (e.target.closest('.more')) return;
  const btn = document.querySelector('.more-toggle');
  const list = document.getElementById('more-menu');
  if (btn) btn.setAttribute('aria-expanded', 'false');
  if (list) list.hidden = true;
});

function buildHeader(header, ctx) {
  clear(header);
  const menuBtn = el('button', {
    type: 'button', class: 'menu-toggle', 'aria-expanded': 'false', 'aria-controls': 'primary-nav',
  }, el('span', { class: 'menu-icon', 'aria-hidden': 'true' }), el('span', {}, t('nav.menu')));
  const moreBtn = el('button', { type: 'button', class: 'more-toggle', 'aria-expanded': 'false', 'aria-controls': 'more-menu' }, t('nav.more'));
  const moreList = el('ul', { id: 'more-menu', class: 'more-menu', hidden: true },
    MORE.map((n) => el('li', {}, el('a', { href: n.href, 'data-nav': n.route }, t(n.key)))));
  const nav = el('nav', { id: 'primary-nav', class: 'primary-nav', 'aria-label': t('nav.label') },
    el('ul', { class: 'nav-list' },
      NAV.map((n) => el('li', {}, el('a', { href: n.href, 'data-nav': n.route }, t(n.key)))),
      el('li', { class: 'more' }, moreBtn, moreList)));

  const total = harmonyLoaded() ? eventCount() : 0;
  const bar = el('progress', { class: 'progress-bar', max: String(Math.max(1, total)), value: '0', 'aria-labelledby': 'progress-label' });
  const label = el('span', { id: 'progress-label', class: 'progress-label' });
  progressEls = { bar, label, total };
  const progress = el('div', { class: 'progress', hidden: !total }, label, bar);

  append(header, 
    el('div', { class: 'bar' },
      el('a', { class: 'brand', href: '#/', 'aria-label': t('nav.homeLabel') },
        el('img', { src: 'icons/icon.svg', alt: '', width: '28', height: '28', class: 'brand-icon' }),
        el('span', { class: 'brand-name' }, t('app.name'))),
      menuBtn, nav, progress),
  );

  // Phone menu
  menuBtn.addEventListener('click', () => {
    const open = menuBtn.getAttribute('aria-expanded') !== 'true';
    menuBtn.setAttribute('aria-expanded', String(open));
    header.classList.toggle('nav-open', open);
    if (open) focusNode($('a', nav));
  });
  // "More" disclosure
  const setMore = (open) => { moreBtn.setAttribute('aria-expanded', String(open)); moreList.hidden = !open; };
  moreBtn.addEventListener('click', () => setMore(moreBtn.getAttribute('aria-expanded') !== 'true'));
  header.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (moreBtn.getAttribute('aria-expanded') === 'true') { setMore(false); moreBtn.focus(); }
    else if (header.classList.contains('nav-open')) { menuBtn.click(); menuBtn.focus(); }
  });
  nav.addEventListener('click', (e) => {
    if (e.target.closest('a')) { setMore(false); header.classList.remove('nav-open'); menuBtn.setAttribute('aria-expanded', 'false'); }
  });
  updateProgress();
}

function updateProgress() {
  if (!progressEls) return;
  const read = Object.keys(getProgress().read).length;
  const { bar, label, total } = progressEls;
  bar.value = Math.min(read, total);
  label.textContent = t('progress.summary', { read: fmtNumber(Math.min(read, total)), total: fmtNumber(total) });
}

function markActive(route) {
  $$('#primary-nav a[data-nav]').forEach((a) => {
    const on = a.dataset.nav === route.name || (route.name === 'copyright' && a.dataset.nav === 'about')
      || (route.name === 'compare' && a.dataset.nav === 'event');
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}

// ---------- banners ----------
function buildBanners(container, ctx) {
  clear(container);
  if (ctx.review.preview) {
    append(container, el('div', { class: 'banner banner-review', role: 'status' },
      el('strong', {}, t('review.banner')), ' ', t('review.bannerDetail')));
  }
  if (ctx.missing.length) {
    append(container, el('div', { class: 'banner banner-error', role: 'alert' },
      t('error.modulesMissing', { names: ctx.missing.join(', ') })));
  }
  if (!storageAvailable()) {
    append(container, el('div', { class: 'banner banner-warn', role: 'status' }, t('error.storageUnavailable')));
  }
}

// ---------- footer ----------
/** Translations whose text this device may show (primary + compare set + chosen), ready only. */
export function translationsInUse() {
  const s = getSettings();
  const ids = new Set([s.primaryTranslation, ...s.compareTranslations, ...s.chosenTranslations]);
  return [...ids].map(getTranslation).filter((tr) => tr && isVisible(tr) && readiness(tr) === 'ready');
}

function buildFooter(footer) {
  clear(footer);
  const inUse = translationsInUse();
  const usesEsv = inUse.some((tr) => tr.source === 'esv-api');
  const usesApiBible = Boolean(getKeys().apiBible) || inUse.some((tr) => tr.source === 'api-bible');
  const items = [];
  if (inUse.length) {
    items.push(el('li', {}, t('footer.scripture', { list: inUse.map((tr) => tr.abbr).join(' · ') }), ' ',
      el('a', { href: '#/copyright' }, t('footer.copyrightLink'))));
  }
  if (usesEsv) items.push(el('li', {}, el('a', { href: CONFIG.esvSiteUrl, rel: 'noopener noreferrer', target: '_blank' }, 'www.esv.org')));
  if (usesApiBible) items.push(el('li', {}, el('a', { href: CONFIG.apiBibleSiteUrl, rel: 'noopener noreferrer', target: '_blank' }, t('footer.apiBible'))));
  append(footer, 
    el('ul', { class: 'footer-scripture' }, items),
    el('nav', { 'aria-label': t('footer.navLabel') },
      el('ul', { class: 'footer-links' },
        el('li', {}, el('a', { href: '#/about' }, t('nav.about'))),
        el('li', {}, el('a', { href: '#/copyright' }, t('nav.copyright'))),
        el('li', {}, el('a', { href: '#/view-of-scripture' }, t('nav.viewOfScripture'))),
        el('li', {}, el('a', { href: '#/resources' }, t('nav.resources'))),
        el('li', {}, el('a', { href: '#/setup' }, t('nav.setup'))))),
    el('p', { class: 'footer-version' }, t('footer.version', { version: CONFIG.version })),
  );
}

/** Build the shell once. Returns {refresh()} to rebuild header/footer after language changes. */
export function initShell(ctx) {
  const header = document.getElementById('site-header');
  const footer = document.getElementById('site-footer');
  const banners = document.getElementById('banners');
  applyAppearance();
  buildHeader(header, ctx);
  buildBanners(banners, ctx);
  buildFooter(footer);

  // Skip link: focus <main> without changing the hash (the hash is the router's).
  const skip = document.querySelector('.skip-link');
  if (skip) {
    skip.textContent = t('nav.skip');
    skip.addEventListener('click', (e) => { e.preventDefault(); focusNode(document.getElementById('main')); });
  }
  const main = document.getElementById('main');
  if (main) main.setAttribute('aria-label', t('nav.mainLabel'));

  onRoute((r) => { markActive(r); buildFooter(footer); });
  onProgressChange(updateProgress);
  onSettingsChange((name) => {
    if (['theme', 'dark', 'textScale', 'studyMode'].includes(name)) applyAppearance();
    if (['primaryTranslation', 'compareTranslations', 'chosenTranslations', 'apiBibleBibles'].includes(name)) buildFooter(footer);
  });
  let storageWarned = false;
  onStorageError((kind) => {
    if (storageWarned) return;
    storageWarned = true;
    const msg = kind === 'full' ? t('error.storageFull') : t('error.storageUnavailable');
    append(banners, el('div', { class: 'banner banner-warn', role: 'alert' }, msg));
    announce(msg, { assertive: true });
  });
  markActive(currentRoute());
  return {
    refresh() { buildHeader(header, ctx); buildBanners(banners, ctx); buildFooter(footer); markActive(currentRoute()); },
    refreshFooter() { buildFooter(footer); },
  };
}

/** Plain-language message block (role=alert for errors). */
export function messageBox(kind, text, ...extra) {
  return el('div', { class: `msg msg-${kind}`, role: kind === 'error' ? 'alert' : 'status' }, el('p', {}, text), ...extra);
}

/** Gospel badge: coloured, and always carries its abbreviation text (colour is never the only signal). */
export function gospelBadge(gospel, extraText) {
  return el('span', { class: `gbadge g-${gospel}`, title: t(`gospel.${gospel}`) },
    el('span', { 'aria-hidden': 'true' }, t(`gospel.${gospel}.abbr`)),
    el('span', { class: 'sr-only' }, t(`gospel.${gospel}`)),
    extraText ? el('span', { class: 'gbadge-refs' }, extraText) : null);
}

/** Robertson section badge. */
export function sectionBadge(ev) {
  return el('span', { class: 'sbadge', title: t('event.robertsonSectionTitle', { section: ev.robertsonSection }) },
    el('span', { 'aria-hidden': 'true' }, `§${ev.robertsonSection}`),
    el('span', { class: 'sr-only' }, t('event.robertsonSection', { section: ev.robertsonSection })));
}

/** "Awaiting review — draft" label for items shown only through review preview. */
export function draftLabel() {
  return el('span', { class: 'draft-label' }, t('review.draftLabel'));
}

export { listTranslations };
