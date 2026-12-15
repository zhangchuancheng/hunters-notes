'use strict';
// Keep this site's visited images only. Pages, scripts and guide data stay on HTTP caching.
const prefix = 'hunters-notes-art:' + self.registration.scope + ':';
const current = prefix + '1';
const assets = new URL('assets/', self.registration.scope).href;

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names.filter(n => n.startsWith(prefix) && n !== current).map(n => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || req.destination !== 'image' || !req.url.startsWith(assets)) return;
  if (!/^(web\/[\w/-]+\.(webp|avif)|doodles\/moves-\d+\.webp)$/.test(req.url.slice(assets.length))) return;
  event.respondWith((async () => {
    const cache = await caches.open(current).catch(() => null);
    if (!cache) return fetch(req);
    if (req.cache !== 'reload') {
      const hit = await cache.match(req).catch(() => null);
      if (hit) return hit;
    }
    const response = await fetch(req);
    if (response.status === 200 && response.headers.get('Content-Type')?.startsWith('image/')) {
      event.waitUntil(cache.put(req, response.clone()).catch(() => {}));
    }
    return response;
  })());
});
