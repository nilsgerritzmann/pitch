# Nach jeder Änderung an docs/ ausführen: schreibt sw.js mit neuer Version und vollständiger Dateiliste
import hashlib,json,pathlib
A=pathlib.Path(__file__).parent/'docs';F=sorted(p.relative_to(A).as_posix() for p in A.rglob('*') if p.is_file() and p.name not in('.nojekyll','sw.js','LICENSE.txt'))
h=hashlib.sha256()
for f in F:h.update(f.encode()+(A/f).read_bytes())
(A/'sw.js').write_text("""// Erzeugt von build.py. Alles liegt nach dem ersten Besuch auf dem Gerät, die App läuft ohne Netz.
const V='pitch-%s',FILES=%s;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'}))))));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pitch-')&&n!==V).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(V).then(c=>c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
"""%(h.hexdigest()[:10],json.dumps(['./']+[f for f in F if f!='index.html'])))
print(len(F),'Dateien',h.hexdigest()[:10])
