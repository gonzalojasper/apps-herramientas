const V='rshr-v2';
const FILES=['./','index.html','styles.css?v=1','lib.js?v=1','render.js?v=2','pdf.js?v=1','sim.js?v=1','content.js?v=3','app.js?v=4','manifest.webmanifest','icon.svg','icon-192.png','fonts/figtree.woff2','fonts/bricolage-grotesque.woff2'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('rshr-')&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;e.respondWith(caches.match(e.request,{ignoreSearch:false}).then(r=>r||fetch(e.request).then(x=>{const c=x.clone();caches.open(V).then(ch=>ch.put(e.request,c));return x}).catch(()=>caches.match('index.html'))))});
