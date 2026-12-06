// sw.js - service worker (ARCHITECTURE §9).
// - Versioned precache of the app shell, i18n, data modules, icons and bundled texts.
// - Same-origin GET: network first (4 s timeout) so readers get updates promptly, cache as the
//   offline fallback; successful same-origin responses refresh the cache.
// - data/invite-codes.json: network only while online (no timeout fallback to a stale copy; an HTTP
//   404 is passed through as a 404); the stored copy answers only when the browser reports offline.
// - The install fails (and is retried by the browser) if any precached file cannot be stored, after
//   one retry per file, so a half-filled cache never goes live.
// - Never touches api.esv.org, rest.api.bible or fums.api.bible (or any other host): those
//   requests go straight to the network and are never cached.
// Registered only on https or localhost (js/app.js). The PRECACHE list is checked against the
// file system by scripts/verify-all.js. Bump VERSION on every release.

const VERSION = 'ghr-v1.0.0-1';
const CACHE = `ghr-cache-${VERSION}`;

const PRECACHE = [
  './',
  'index.html',
  'styles.css',
  'config.js',
  'harmony-data.js',
  'translations.js',
  'resources.js',
  'notes.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'i18n/en.json',
  'i18n/ca.json',
  'i18n/es.json',
  'data/versification.js',
  'data/event-drafts.js',
  'data/review-status.js',
  'js/app.js',
  'js/dom.js',
  'js/state.js',
  'js/i18n.js',
  'js/router.js',
  'js/refs.js',
  'js/harmony.js',
  'js/review.js',
  'js/sha256.js',
  'js/invite.js',
  'js/sanitize.js',
  'js/qr.js',
  'js/texts/index.js',
  'js/texts/bundled.js',
  'js/texts/esv.js',
  'js/texts/apibible.js',
  'js/texts/cache.js',
  'js/ui/shell.js',
  'js/ui/reader.js',
  'js/ui/timeline.js',
  'js/ui/list.js',
  'js/ui/map.js',
  'js/ui/passion.js',
  'js/ui/compare.js',
  'js/ui/study.js',
  'js/ui/usernotes.js',
  'js/ui/setup.js',
  'js/ui/settings.js',
  'js/ui/gate.js',
  'js/ui/pages.js',
  'data/texts/bsb/matt.json',
  'data/texts/bsb/mark.json',
  'data/texts/bsb/luke.json',
  'data/texts/bsb/john.json',
  'data/texts/rv1909/matt.json',
  'data/texts/rv1909/mark.json',
  'data/texts/rv1909/luke.json',
  'data/texts/rv1909/john.json',
];

const NEVER_CACHE_HOSTS = ['api.esv.org', 'rest.api.bible', 'fums.api.bible'];
const NETWORK_TIMEOUT_MS = 4000;

async function precacheOne(cache, url) {
  try {
    await cache.add(new Request(url, { cache: 'reload' }));
  } catch {
    await new Promise((r) => setTimeout(r, 400));
    try {
      await cache.add(new Request(url, { cache: 'reload' }));
    } catch (e) {
      throw new Error(`precache failed: ${url}: ${e && e.message}`);
    }
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    // Each file gets one retry; a file that still fails rejects the install (nothing half-cached goes live).
    await Promise.all(PRECACHE.map((url) => precacheOne(cache, url)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('ghr-cache-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

function withTimeout(promise, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('timeout')), ms);
    promise.then((v) => { clearTimeout(t); resolve(v); }, (e) => { clearTimeout(t); reject(e); });
  });
}

async function networkFirst(request, { timeout = NETWORK_TIMEOUT_MS, store = true } = {}) {
  const cache = await caches.open(CACHE);
  try {
    const res = await withTimeout(fetch(request), timeout);
    if (store && res && res.ok && res.type === 'basic') cache.put(request, res.clone()).catch(() => {});
    return res;
  } catch (e) {
    const hit = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
    if (hit) return hit;
    if (request.mode === 'navigate') {
      const shell = await cache.match('index.html') || await cache.match('./');
      if (shell) return shell;
    }
    throw e;
  }
}

/** Invite list: the network is the only source while online. A slow answer is waited for (a stale
 *  cached list could accept a revoked code); a 404 is returned as a 404. The cached copy is used
 *  only when the browser says it is offline. */
async function inviteList(request) {
  const cache = await caches.open(CACHE);
  if (self.navigator && self.navigator.onLine === false) {
    const hit = await cache.match(request);
    return hit || Response.error();
  }
  const res = await fetch(request);
  if (res && res.ok && res.type === 'basic') cache.put(request, res.clone()).catch(() => {});
  return res;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (NEVER_CACHE_HOSTS.includes(url.hostname)) return; // straight to the network, never cached
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/data/invite-codes.json')) {
    event.respondWith(inviteList(req));
    return;
  }
  event.respondWith(networkFirst(req));
});
