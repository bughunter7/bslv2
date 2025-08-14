/*
  Service worker for the BSL/PP Logger PWA.
  - Precaches app shell & libs for offline
  - Navigation falls back to cached index.html
  - Cache-first for static, stale-while-revalidate for others
*/

const VERSION = 'v37'; // bump this when you change files (updated for removal of external libs)
const CACHE_NAME = `bslpp-cache-${VERSION}`;

// Core assets (same-origin). Add/update as your project changes.
const PRECACHE_FILES = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  // The original project precached a number of external library files
  // from a `lib/` directory (Chart.js, OCRAD, Tesseract).  Those files
  // are no longer referenced by the application and were removed to
  // simplify the bundle and prevent failed network requests.
  // Icons
  './icons/icon-192.png',
  './icons/icon-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    const results = await Promise.allSettled(PRECACHE_FILES.map(url => cache.add(url)));
    results.forEach((r, i) => {
      if (r.status === 'rejected') {
        console.warn('[SW] Precache failed for', PRECACHE_FILES[i], r.reason);
      }
    });

    if (self.registration.navigationPreload) {
      try { await self.registration.navigationPreload.enable(); } catch {}
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(key => {
      if (key !== CACHE_NAME) return caches.delete(key);
    }));
    self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);

  if (req.method !== 'GET') return;
  if (url.protocol === 'chrome-extension:' || url.origin === 'null') return;

  // SPA navigation fallback
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const preload = await event.preloadResponse;
      if (preload) return preload;

      const cachedShell = await cache.match('./index.html');
      if (cachedShell) return cachedShell;

      try {
        const fresh = await fetch('./index.html', { cache: 'no-store' });
        cache.put('./index.html', fresh.clone());
        return fresh;
      } catch (e) {
        const failover = await caches.match('./index.html');
        if (failover) return failover;
        return new Response('Offline and no cached app shell available.', { status: 503 });
      }
    })());
    return;
  }

  // Stream/range requests: bypass cache
  if (req.headers.has('range')) {
    event.respondWith(fetch(req));
    return;
  }

  // Same-origin static: cache-first
  if (url.origin === self.location.origin) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const cached = await cache.match(req);
      if (cached) return cached;

      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok && (fresh.type === 'basic' || fresh.type === 'cors')) {
          cache.put(req, fresh.clone());
        }
        return fresh;
      } catch (e) {
        if (cached) return cached;
        throw e;
      }
    })());
    return;
  }

  // Cross-origin: stale-while-revalidate
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(req);
    const networkPromise = fetch(req).then((res) => {
      if (res && res.ok) cache.put(req, res.clone());
      return res;
    }).catch(() => null);

    if (cached) return cached;

    const net = await networkPromise;
    if (net) return net;

    return new Response('Offline', { status: 503 });
  })());
});
