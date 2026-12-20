/* Behavior Card service worker.
   Caches the app's own files so it opens with no connection.
   It never stores or sends any family's data: that lives only in the
   phone's localStorage, which this file does not touch.
   Bump VERSION whenever a file in behavior/ changes. */
const VERSION = 'behavior-v3';
const ASSETS = [
  './',
  './index.html',
  './ios.css',
  './ios-ui.css',
  './guide.html',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './apple-touch-icon.png',
  './fonts/atkinson-hyperlegible-next-latin-400-normal.woff2',
  './fonts/atkinson-hyperlegible-next-latin-700-normal.woff2',
  './fonts/atkinson-hyperlegible-next-latin-800-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

// The therapy tools share one site, so caches are shared too: clear only this
// app's old ones, never another tool's (erp-, dbt-, sleep-, behavior-).
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('behavior-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cached copy first, so the app opens instantly and offline; a fresh copy
// is fetched in the background and used the next time the app opens.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  const fresh = fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') {
      const copy = res.clone();
      caches.open(VERSION).then((c) => c.put(req, copy));
    }
    return res;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => {
      if (hit) return hit;
      return fresh.catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()));
    })
  );
});
