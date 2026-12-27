// Guarda o app no aparelho pra abrir sem internet. Mudou algum arquivo? Suba o número da versão.
const V='nosso-vaso-12',BASE=['./','index.html','vaso3d.js?v=4','nuvem.js?v=9','perguntas.js?v=9','estilo.css?v=12','three.module.min.js','manifest.webmanifest','icones/192.png','icones/512.png','icones/180.png',
 ...['dm-serif-display-latin-400','patrick-hand-latin-400','figtree-latin-400','figtree-latin-500','figtree-latin-600'].map(f=>`fontes/${f}-normal.woff2`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(BASE.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('nosso-vaso-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 e.respondWith(r.mode==='navigate'?fetch(r.url,{cache:'no-cache'}).catch(()=>caches.match('index.html')):caches.match(r).then(x=>x||fetch(r)))});
