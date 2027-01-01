// Erzeugt von build.py. Alles liegt nach dem ersten Besuch auf dem Gerät, die App läuft ohne Netz.
const V='pitch-271cb1e1b8',FILES=["./", "app.css", "app.js", "fonts/geist.woff2", "icons/180.png", "icons/192.png", "icons/32.png", "icons/512.png", "manifest.json", "sound/abend.mp3", "sound/fahrt.mp3", "sound/p48.mp3", "sound/p51.mp3", "sound/p54.mp3", "sound/p57.mp3", "sound/p60.mp3", "sound/p63.mp3", "sound/p66.mp3", "sound/p69.mp3", "sound/p72.mp3", "sound/p75.mp3", "sound/p78.mp3", "sound/p81.mp3", "sound/p84.mp3", "sound/p87.mp3"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pitch-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
