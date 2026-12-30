// Simpan HTML dan dependensi saat instalasi. Audio masuk cache saat pertama digunakan.
const ROOT = self.registration.scope;
const CACHE = 'kihongo-shell-v2-' + ROOT;
const INDEX = new URL('index.html', ROOT).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const response = await fetch(INDEX, {cache: 'reload'});
    if (!response.ok) throw Error('Gagal memuat index.html');
    const html = await response.clone().text();
    const assets = [...html.matchAll(/(?:href|src)="((?:css|js|latihan)\/[^"]+\.(?:css|js))"/g)]
      .map(m => new Request(new URL(m[1], ROOT), {cache:'reload'}));
    const cache = await caches.open(CACHE);
    await cache.addAll(assets);
    await cache.put(INDEX, response);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => event.waitUntil(clients.claim()));
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(ROOT)) return;
  const file = req.url.slice(ROOT.length).split('?')[0];
  if (!/^(?:index\.html|(?:js|css|latihan|audio)\/[^/]+\.(?:js|css))?$/.test(file)) return;
  const key = file === '' || file === 'index.html' ? INDEX : req;
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(req);
      if (response.ok) {
        try { await cache.put(key, response.clone()); } catch {}
      }
      if (response.ok || response.status < 500) return response;
      return (await cache.match(key)) || response;
    } catch (e) {
      const saved = await cache.match(key);
      if (!saved) throw e;
      return saved;
    }
  })());
});
