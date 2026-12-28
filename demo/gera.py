# refaz a versão de mostrar a partir do app: python3 demo/gera.py
import os,re
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));t=open(R+'/index.html',encoding='utf8').read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a);t=t.replace(a,b)
r('<head>','<head>\n<base href="../">')
r('<title>Nosso vaso</title>','<title>Nosso vaso, versão de mostrar</title>')
r('href="manifest.webmanifest"','href="demo/manifest.webmanifest"');r('content="Nosso vaso"','content="Vaso demo"')
t=re.sub(r'<script src="nuvem\.js[^"]*"></script>','<script src="demo/demo.js?v=2"></script>',t);t=re.sub(r'<script src="avisos\.js[^"]*"></script>','',t)
r('<nav aria-label="Principal">','<link rel="stylesheet" href="demo/demo.css?v=1">\n<nav aria-label="Principal">')
# banco separado do app de verdade, que mora no mesmo endereço
r("indexedDB.open('nosso-vaso',4)","indexedDB.open('vaso-de-mostrar',4)");r('/ultimo-aviso','/aviso-de-mostrar');t=t.replace("'nosso-vaso-avisos'","'mostrar-avisos'")
r('db=await abrir();','db=await abrir();await window.semeia(db);');r("register('sw.js')","register('demo/sw.js')")
a="})();\n}\n</script>\n<script>\n{ // cuida do vaso 3D"
r(a,"})();\nwindow.DEMO({$,E,el,grava,tira,tudo,vai,recebe,boasVindas,pergunta,usa:usaCasal,db:()=>db,le:async()=>{for(const s in E)E[s]=await op(s,'readonly',x=>x.getAll())},esquece:async i=>{await op('meta','readwrite',x=>x.delete(i));E.meta=E.meta.filter(x=>x.id!==i)},floresce:i=>{nova=i;vaso=Math.floor(porData().findIndex(x=>x.id===i)/CAB);tudo()}});\n}\n</script>\n<script>\n{ // cuida do vaso 3D")
t=t.replace("'nosso-vaso'","'mostrar'")
assert 'supabase' not in t and "'nosso-vaso'" not in t
open(R+'/demo/index.html','w',encoding='utf8').write(t)
s=open(R+'/sw.js',encoding='utf8').read();i=s.index('const V=');j=s.index("self.addEventListener('install'")
l=s[i:j];l=re.sub(r"V='nosso-vaso-(\d+)'",r"V='vaso-demo-\1-2'",l);l=l.replace("'./','index.html',","").replace("'manifest.webmanifest',","");l=re.sub(r"'(nuvem|avisos)\.js[^']*',","",l)
open(R+'/demo/sw.js','w',encoding='utf8').write("// Guarda a versão de mostrar pra abrir sem internet. Feito por gera.py.\n"+l+"""const TUDO=['./','demo.js?v=2','demo.css?v=1','manifest.webmanifest',...['praia','parque','noite','cafe'].map(f=>`fotos/${f}.jpg`),...[...BASE,...ARTE].map(u=>'../'+u)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(TUDO.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('vaso-demo-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;const c=caches.open(V);
 e.respondWith(r.mode==='navigate'?fetch(r.url,{cache:'no-cache'}).catch(()=>c.then(x=>x.match('./'))):c.then(x=>x.match(r.url.split('?de=')[0])).then(x=>x||fetch(r)))});
""")
print('ok')
