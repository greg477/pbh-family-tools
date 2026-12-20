/* ERP Practice service worker.
   Caches the app's own files so it opens with no connection.
   It never stores or sends any family data: that lives only in the
   phone's localStorage, which this file does not touch.
   Bump VERSION whenever a file in erp/ changes. */
const VERSION = 'erp-v10';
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
  './fonts/figtree-latin-400-normal.woff2',
  './fonts/figtree-latin-600-normal.woff2',
  './fonts/figtree-latin-700-normal.woff2'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

// The apps share one site, so caches are shared too: clear only this app's old ones,
// never another tool's (dbt-, sleep-, behavior-).
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('erp-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Cached copy first, so the app opens instantly and offline; a fresh copy
// is fetched in the background and used the next time the app opens.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  // Diary Card (dbt/), Sleep Diary (sleep/) and Behavior Card (behavior/) live on the
  // same site with their own workers. Leave their requests alone, so this one never
  // caches them or answers with ERP's page.
  const path = new URL(req.url).pathname;
  if (['dbt/', 'sleep/', 'behavior/'].some((d) => path.startsWith(new URL(d, self.registration.scope).pathname))) return;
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
