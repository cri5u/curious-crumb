const CACHE='curious-crumb-local-shell-v0.1.9-egg-'+self.registration.scope;
const base=self.registration.scope;
const files=['./','./index.html','./style.css','./app.js','./catalogue.js','./model.js','./allergens.js','./companion.js','./icon.svg','./icon-192.png','./icon-512.png','./manifest.webmanifest'].map(p=>new URL(p,base).href);
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(files)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('curious-crumb-local-shell-')&&k.endsWith(base)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);if(e.request.method!=='GET'||!u.href.startsWith(base))return;
 if(e.request.mode==='navigate'||files.includes(u.href))e.respondWith(caches.open(CACHE).then(async c=>{const cached=await c.match(e.request.mode==='navigate'?base:u.href);return cached??fetch(e.request)}));
});
