const V='tbespana-v2';
const FILES=['./','index.html','styles.css?v=2','lib.js?v=3','render.js?v=4','pdf.js?v=2','sim.js?v=2','content.js?v=5','app.js?v=6','manifest.webmanifest','icon.svg','icon-192.png','fonts/figtree.woff2','fonts/bricolage-grotesque.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('tbespana-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:false}).then(r=>r||fetch(e.request).then(x=>{const c=x.clone();caches.open(V).then(ch=>ch.put(e.request,c));return x}).catch(()=>caches.match('index.html'))))});
