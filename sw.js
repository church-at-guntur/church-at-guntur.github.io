const VERSION = 'v2.0.1';
const CACHE_PREFIX = 'church-guntur-';
const CACHE_NAME = `${CACHE_PREFIX}${VERSION}`;
const SCOPE_PATH = '/';
const OFFLINE_FALLBACK = '/church/';

// Core app shell. Missing files are skipped, so one 404 will not break install.
const APP_SHELL = [
  '/church/',
  '/church/install-app',
  '/church/assets/manifest.json',

  '/church/assets/css/fonts-local.css',
  '/church/assets/css/all.min.css',
  '/church/assets/styles/app.css',
  '/church/assets/styles/install.css',

  '/church/assets/scripts/app.js',
  '/church/assets/scripts/install.js',

  '/church/assets/fonts/poppins-400.woff2',

  '/church/assets/icons/main/Icon192.png',
  '/church/assets/icons/main/Icon512.jpg',
  '/church/assets/icons/main/church.png',

  '/church/assets/icons/body/church-home.png',
  '/church/assets/icons/body/bible-open.png',
  '/church/assets/icons/body/sisters.png',
  '/church/assets/icons/body/youth.png',

  '/church/assets/icons/touch/share.png',
  '/church/assets/icons/touch/join.png',

  '/church/assets/icons/top/back.png',
  '/church/assets/icons/top/rotate.png',

  '/church/assets/icons/nav/home.png',
  '/church/assets/icons/nav/bible-open.png',
  '/church/assets/icons/nav/songs.png',
  '/church/assets/icons/nav/programs.png',

  '/church/assets/icons/other/point.png',
  '/church/assets/icons/other/refresh.png',

  '/church/assets/icons/nav/bible.png',

  '/church/assets/icons/meet/bible-study.jpg',
  '/church/assets/icons/meet/church-meeting.png',
  '/church/assets/icons/meet/sisters-meet.png',
  '/church/assets/icons/meet/youth-meeting.png',

  '/church/assets/icons/shorts/shot1.jpg',
  '/church/assets/icons/shorts/shot2.jpg',
  '/church/assets/icons/shorts/shot3.jpg',
  '/church/assets/icons/shorts/shot4.jpg',
  '/church/assets/icons/shorts/shot5.jpg',

  '/church/assets/fonts/poppins-500.woff2',
  '/church/assets/fonts/poppins-600.woff2',

  '/church/assets/webfonts/fa-solid-900.woff2',

  '/online/CM',
  '/online/BS',
  '/online/SM',
  '/online/YM',
];

/* ---------- Install: precache the app shell ---------- */
self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      await Promise.allSettled(
        APP_SHELL.map(async (path) => {
          try {
            const res = await fetch(path, { cache: 'reload' });
            if (res.ok) await cache.put(path, res);
          } catch (err) {
            console.warn('[SW] Could not precache', path, err);
          }
        })
      );
      // Activate the new worker as soon as install finishes
      await self.skipWaiting();
    })()
  );
});

/* ---------- Activate: remove old versions of this app's cache ---------- */
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

/* ---------- Fetch ---------- */
self.addEventListener('fetch', (event) => {
  const request = event.request;

  // Only cache GET requests
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Ignore cross-origin requests (iframes, Google Meet, WhatsApp, etc.)
  if (url.origin !== self.location.origin) return;

  // Only handle URLs inside the app's scope
  if (!url.pathname.startsWith(SCOPE_PATH)) return;

  // Never intercept the service worker itself
  if (url.pathname === '/sw.js') return;

  if (request.mode === 'navigate') {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request, event));
  }
});

/* ---------- Strategies ---------- */

// Pages: try the network for fresh content, fall back to the cache offline.
async function networkFirst(request) {
  const key = new URL(request.url).pathname;
  const cache = await caches.open(CACHE_NAME);

  try {
    const response = await fetch(request);
    if (response && response.ok) {
      cache.put(key, response.clone());
    }
    return response;
  } catch (err) {
    const cached =
      (await cache.match(key)) || (await cache.match(OFFLINE_FALLBACK));
    if (cached) return cached;
    return new Response(
      '<h1>Offline</h1><p>Please check your internet connection and try again.</p>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } }
    );
  }
}

// Assets: serve from cache immediately, refresh the cache in the background.
async function staleWhileRevalidate(request, event) {
  const key = new URL(request.url).pathname;
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(key);

  const networkFetch = fetch(request)
    .then((response) => {
      if (response && response.ok && response.type === 'basic') {
        cache.put(key, response.clone());
      }
      return response;
    })
    .catch(() => null);

  // Keep the background update alive even after the response is returned
  event.waitUntil(networkFetch);

  if (cached) return cached;

  const fresh = await networkFetch;
  return fresh || Response.error();
}

/* ---------- Messages from the page ---------- */
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});