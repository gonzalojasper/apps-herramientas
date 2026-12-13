const V = 'elst.hu-v2';
const FILES = ['./','index.html','styles.css?v=1','lib.js?v=3','render.js?v=4','pdf.js?v=2','sim.js?v=3','content.js?v=5','app.js?v=6','manifest.webmanifest','icon.svg','icon-192.png','icon-512.png','fonts/figtree.woff2','fonts/bricolage-grotesque.woff2'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(V).then(cache => cache.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('elst.hu-') && key !== V).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  event.respondWith(caches.open(V).then(async cache => {
    const hit = await cache.match(event.request);
    if (hit) return hit;
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(event.request, response.clone());
      return response;
    } catch (error) {
      if (event.request.mode === 'navigate') return cache.match('index.html');
      throw error;
    }
  }));
});
