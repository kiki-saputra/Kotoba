// Service worker Kihongo: ambil versi terbaru dulu, kalau offline pakai salinan
const CACHE = 'kihongo-v1';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const halaman = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    await Promise.all(halaman.map(h => cache.add(h.url.split('#')[0])));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => e.waitUntil(clients.claim()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const res = await fetch(req);
      if (res.status === 200) e.waitUntil(cache.put(req, res.clone()));
      return res;
    } catch (err) {
      const salinan = await cache.match(req, { ignoreSearch: true });
      if (salinan) return salinan;
      throw err;
    }
  })());
});
