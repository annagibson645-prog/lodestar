// Keeps the app opening offline. Only the locked (encrypted) files are ever stored.
const CACHE = 'ls-v1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/plain/')) return;
  const fixed = url.pathname.includes('/assets/') || /\/vault\/[iv]\d+-\w+\.bin$/.test(url.pathname);
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const kept = await cache.match(e.request);
    if (fixed && kept) return kept;
    try {
      const res = await fetch(e.request);
      if (res.ok) {
        cache.put(e.request, res.clone());
      }
      return res;
    } catch (err) {
      if (kept) return kept;
      throw err;
    }
  })());
});
