const NATIVE=self.location.hostname==='localhost';
if(NATIVE){self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(x=>caches.delete(x)))).then(()=>self.registration.unregister()).then(()=>self.clients.matchAll({type:'window'})).then(cs=>cs.forEach(c=>{try{c.navigate(c.url)}catch(x){}}))))}else{
const C='wy-v60',F=['data/flags.js','./','icon-192.png','icon-512.png','index.html','style.css','atlas.css','vintage.css','i18n.js','auth.js','game.js','online.js','sound.js','data/questions.js','data/q_batch1.js','data/q_batch2.js','data/q_batch3.js','data/q_batch4.js','data/q_diff.js','data/q_edit.js','data/flags2.js','data/world.js','data/world-relief.webp','data/hondius-1630.webp','data/amiri-bold-ar.woff2','data/amiri-bold-latin.woff2'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C&&x!=='wy-flags').map(x=>caches.delete(x))).then(()=>self.clients.claim()))));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;if(/^https:\/\/flagcdn\.com\//.test(e.request.url)){e.respondWith(caches.open('wy-flags').then(c=>c.match(e.request).then(r=>r||fetch(e.request).then(n=>{try{c.put(e.request,n.clone())}catch(x){}return n}))));return}e.respondWith(caches.match(e.request).then(r=>r||fetch(e.request)))});
}
