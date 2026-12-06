// router.js - hash routes (ARCHITECTURE §6).
// #/ · #/event/<id> · #/timeline · #/list · #/map[/<placeId>] · #/passion · #/compare/<id> ·
// #/resources · #/view-of-scripture · #/about · #/copyright · #/setup · #/settings ·
// #/import-keys/<base64url JSON>. Hashes that do not start with "#/" are in-page anchors and
// are left alone. View modules are loaded on demand (small initial payload).

import { clear, focusNode, announce, append } from './dom.js';
import { t } from './i18n.js';

const ROUTES = [
  { re: /^$/, name: 'home' },
  { re: /^event\/([A-Za-z0-9_-]+)$/, name: 'event', keys: ['id'] },
  { re: /^timeline$/, name: 'timeline' },
  { re: /^list$/, name: 'list' },
  { re: /^map(?:\/([A-Za-z0-9_-]+))?$/, name: 'map', keys: ['placeId'] },
  { re: /^passion$/, name: 'passion' },
  { re: /^compare\/([A-Za-z0-9_-]+)$/, name: 'compare', keys: ['id'] },
  { re: /^resources$/, name: 'resources' },
  { re: /^view-of-scripture$/, name: 'view-of-scripture' },
  { re: /^about$/, name: 'about' },
  { re: /^copyright$/, name: 'copyright' },
  { re: /^setup$/, name: 'setup' },
  { re: /^settings$/, name: 'settings' },
  { re: /^import-keys\/([A-Za-z0-9_=-]+)$/, name: 'import-keys', keys: ['data'] },
];

let views = {};
let ctxRef = null;
let mainEl = null;
let cleanup = null;
let current = { name: null, params: {}, path: '' };
let renderSeq = 0;
let firstRender = true;
const listeners = new Set();

/** Parse a hash ("#/event/e001") into {name, params, path}. null for in-page anchors. */
export function parseHash(hash = location.hash) {
  const h = String(hash || '');
  if (h && !h.startsWith('#/') && h !== '#') return null;
  const path = h.replace(/^#\/?/, '').replace(/\/+$/, '');
  for (const r of ROUTES) {
    const m = r.re.exec(path);
    if (m) {
      const params = {};
      (r.keys || []).forEach((k, i) => { if (m[i + 1] !== undefined) params[k] = decodeURIComponent(m[i + 1]); });
      return { name: r.name, params, path };
    }
  }
  return { name: 'not-found', params: {}, path };
}

export function currentRoute() { return { ...current, params: { ...current.params } }; }

/** fn(route) after each render. */
export function onRoute(fn) { listeners.add(fn); return () => listeners.delete(fn); }

/** Go to a route path ("event/e001"). replace: true replaces the history entry. */
export function navigate(path, { replace = false } = {}) {
  const h = `#/${String(path || '').replace(/^#?\/?/, '')}`;
  if (replace) {
    history.replaceState(history.state, '', `${location.pathname}${location.search}${h}`);
    render();
  } else if (location.hash === h) {
    render();
  } else {
    location.hash = h;
  }
}

/** Re-render the current route in place (layout change, settings change). Keeps focus where sensible. */
export function rerender() { return render({ keepScroll: true, keepFocus: true }); }

async function render({ keepScroll = false, keepFocus = false } = {}) {
  const route = parseHash();
  if (!route) return; // in-page anchor
  const seq = ++renderSeq;
  const loader = views[route.name] || views['not-found'];
  let fn;
  try {
    fn = await loader();
  } catch (e) {
    console.error('view failed to load', route.name, e);
    fn = views.__error ? await views.__error() : null;
  }
  if (seq !== renderSeq) return; // a newer navigation won
  if (typeof cleanup === 'function') { try { cleanup(); } catch (e) { console.error(e); } }
  cleanup = null;
  const prevName = current.name;
  current = route;
  const sameView = keepScroll && prevName === route.name;
  const active = document.activeElement;
  const activeId = active && active.id;
  clear(mainEl);
  mainEl.dataset.route = route.name;
  document.documentElement.dataset.route = route.name;
  // The view renders into an off-screen container (attached, so isConnected checks and layout
  // work) that is swapped into <main> only if this navigation is still the newest one when the view
  // finishes; a stale view never leaves DOM behind.
  const host = document.createElement('div');
  host.inert = true;
  host.style.cssText = `position:fixed;top:0;left:-100000px;visibility:hidden;pointer-events:none;width:${mainEl.clientWidth}px`;
  document.body.appendChild(host);
  try {
    const result = await fn(host, ctxRef, route.params);
    if (seq !== renderSeq) { host.remove(); if (typeof result === 'function') { try { result(); } catch (e) { console.error(e); } } return; }
    cleanup = typeof result === 'function' ? result : null;
    mainEl.replaceChildren(...host.childNodes);
    host.remove();
  } catch (e) {
    console.error('view failed', route.name, e);
    host.remove();
    if (seq !== renderSeq) return;
    clear(mainEl);
    const p = document.createElement('p');
    p.className = 'msg msg-error';
    p.setAttribute('role', 'alert');
    p.textContent = t('error.viewFailed');
    append(mainEl, p);
  }
  if (!sameView) window.scrollTo(0, 0);
  // Focus: the new page heading, so keyboard and screen-reader users land on the content.
  const kept = keepFocus && activeId ? document.getElementById(activeId) : null;
  if (kept) {
    focusNode(kept);
  } else if (!firstRender && (!sameView || (keepFocus && active && active !== document.body))) {
    // A new page, or a re-render that lost the focused control (no id, or gone: e.g. leaving study mode).
    const h1 = mainEl.querySelector('h1');
    if (h1) focusNode(h1);
    else focusNode(mainEl);
  }
  const h1 = mainEl.querySelector('h1');
  const title = h1 ? h1.textContent.trim() : '';
  document.title = title ? t('app.titleWithPage', { page: title }) : t('app.name');
  if (!firstRender && !sameView && title) announce(t('nav.pageLoaded', { page: title }));
  firstRender = false;
  listeners.forEach((l) => l(currentRoute()));
}

/**
 * Start routing. viewLoaders: { routeName: () => Promise<render(container, ctx, params)> },
 * plus 'not-found' and optional '__error'.
 */
export function startRouter(ctx, viewLoaders, main) {
  ctxRef = ctx;
  views = viewLoaders;
  mainEl = main;
  window.addEventListener('hashchange', () => render());
  return render();
}
