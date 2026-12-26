// Vaso em 3D: cada lembrança é um lírio aberto, e os lugares livres são botões fechados.
import * as T from './three.module.min.js';
// O celular pode derrubar o WebGL quando o app fica em segundo plano. Aí o vaso inteiro é remontado, cada vez mais leve.
export function monta(leve,caiu){
const fim=new AbortController(),palco=document.getElementById('palco'),calmo=matchMedia('(prefers-reduced-motion:reduce)');
const R=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
R.setPixelRatio(Math.min(devicePixelRatio||1,leve?1.5:2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.02;
const cena=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,60),gira=new T.Group();cena.add(gira);
// ---- luz de estúdio
{const s=new T.Scene(),bx=(c,i,x,y,z,w,h)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,1,0);s.add(m)};
 s.background=new T.Color('#4a3a40');bx('#fff4e6',9,-6,6,5,4,5);bx('#ffffff',5,7,3,3,1.6,6);bx('#ffd3dc',3,0,2,-8,9,5);bx('#fff',4,0,9,0,6,6);bx('#6b3a44',1,0,-5,0,14,14);
 const p=new T.PMREMGenerator(R);cena.environment=p.fromScene(s,.03).texture;cena.environmentIntensity=.62;p.dispose()}
const sol=new T.DirectionalLight('#fff1df',2.5);sol.position.set(-3.6,7.5,5);sol.target.position.set(0,1.8,0);sol.castShadow=true;sol.shadow.mapSize.set(leve?1024:1536,leve?1024:1536);
Object.assign(sol.shadow.camera,{left:-3.2,right:3.2,top:3.6,bottom:-3.2,near:1,far:18});sol.shadow.bias=-.0006;sol.shadow.normalBias=.025;sol.shadow.radius=5;cena.add(sol,sol.target);
const contra=new T.DirectionalLight('#ffb8c8',1.3);contra.position.set(3.5,4,-5);cena.add(contra);
// ---- texturas pintadas na hora
let semente=7;const sorte=()=>(semente=semente*16807%2147483647)/2147483647;
function pinta(w,h,f){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
const petala=(borda,meio,risco,pinta_)=>pinta(256,512,(x,w,h)=>{x.fillStyle=borda;x.fillRect(0,0,w,h);
 let g=x.createLinearGradient(0,0,w,0);g.addColorStop(.08,meio+'00');g.addColorStop(.36,meio+'b0');g.addColorStop(.5,meio);g.addColorStop(.64,meio+'b0');g.addColorStop(.92,meio+'00');x.fillStyle=g;x.fillRect(0,0,w,h);
 g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,borda);g.addColorStop(.24,borda+'00');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=-9;i<=9;i++){x.strokeStyle=i?'rgba(150,70,95,.09)':risco;x.lineWidth=i?1.4:7;x.beginPath();x.moveTo(w/2+i*5,h);x.bezierCurveTo(w/2+i*15,h*.7,w/2+i*15,h*.3,w/2+i*3,i?8:h*.12);x.stroke()}
 g=x.createLinearGradient(0,h,0,h*.66);g.addColorStop(0,'#b9cf74');g.addColorStop(.45,'#e6e9b0cc');g.addColorStop(1,'#f3f0d000');x.fillStyle=g;x.fillRect(0,0,w,h);
 for(let i=0;i<70;i++){const v=sorte(),y=h*(.93-v*.52),a=(sorte()-.5)*w*.52*(1-v*.35);x.fillStyle=pinta_;x.globalAlpha=.75-v*.35;x.beginPath();x.ellipse(w/2+a,y,1.6+sorte()*2,2.4+sorte()*3,0,0,7);x.fill()}x.globalAlpha=1});
const TEX=[petala('#fffaf4','#f9c3cf','#ee8fa6','#a83a55'),petala('#fff1f2','#e8567f','#c22e5b','#7c1436'),petala('#fffdf6','#fbead0','#ecd592','#b7803e')];
const mp=(map,o={})=>new T.MeshPhysicalMaterial({map,emissiveMap:map,emissive:'#ffffff',emissiveIntensity:.27,roughness:.52,sheen:.5,sheenRoughness:.45,sheenColor:'#ffffff',side:T.DoubleSide,...o});
const PET=TEX.map(t=>mp(t)),BOTAO=TEX.map(t=>mp(t,{color:'#d8e3b4',emissiveIntensity:.05}));
const FOLHA=new T.MeshPhysicalMaterial({map:pinta(128,512,(x,w,h)=>{const g=x.createLinearGradient(0,h,0,0);g.addColorStop(0,'#3f7a3c');g.addColorStop(1,'#5f9c4a');x.fillStyle=g;x.fillRect(0,0,w,h);for(let i=-7;i<=7;i++){x.strokeStyle=i?'rgba(20,60,25,.2)':'rgba(190,220,140,.6)';x.lineWidth=i?2:4;x.beginPath();x.moveTo(w/2+i*3,h);x.quadraticCurveTo(w/2+i*13,h/2,w/2+i*2,0);x.stroke()}}),roughness:.42,clearcoat:.25,clearcoatRoughness:.4,side:T.DoubleSide});
const CAULE=new T.MeshStandardMaterial({color:'#4f8a42',roughness:.55}),FIO=new T.MeshStandardMaterial({color:'#dfe8b2',roughness:.5}),ANTERA=new T.MeshStandardMaterial({color:'#a3441c',roughness:.95}),ESTIGMA=new T.MeshStandardMaterial({color:'#8fa35a',roughness:.4});
// ---- superfície curva: serve pra pétala e pra folha
const NU=30,NV=12;
function lamina({c,w,th,calha,onda=0,r0=.02,fase=0}){const p=[],uv=[],ix=[];let y=0,r=r0;const d=c/NU;
 for(let i=0;i<=NU;i++){const u=i/NU,a=th(u);if(i){y+=Math.cos(a)*d;r+=Math.sin(a)*d}const W=w*Math.pow(Math.sin(Math.PI*Math.pow(u*.97+.03,.82)),.78)*(1-.12*u)+.012*(1-u);
  for(let j=0;j<=NV;j++){const v=j/NV*2-1,k=calha(u)*v*v*W-.018*Math.exp(-v*v*40)*(1-u)+onda*Math.sin(u*15+fase+v)*v*v*Math.sin(Math.PI*u);p.push(v*W,y+Math.sin(a)*k*1,r-Math.cos(a)*k);uv.push(j/NV,u)}}
 for(let i=0;i<NU;i++)for(let j=0;j<NV;j++){const a=i*(NV+1)+j,b=a+NV+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g}
const abre=(w,f,dobra)=>{const g=lamina({c:.98,w,th:u=>.3+.62*u+dobra*Math.pow(u,2.6),calha:u=>.5*(1-u*.9),onda:.03,r0:.035,fase:f}),b=lamina({c:.86,w:w*.62,th:u=>.23-.42*u,calha:()=>.75,r0:.045});g.morphAttributes.position=[b.attributes.position];g.morphAttributes.normal=[b.attributes.normal];return g};
const DENTRO=[abre(.235,0,1.35),abre(.24,2,1.2),abre(.23,4,1.45)],FORA=[abre(.165,1,1.55),abre(.17,3,1.4),abre(.16,5,1.65)];
const FG=lamina({c:1,w:.105,th:u=>.45+1.15*u*u,calha:u=>-.55*(1-u*.5)}),fio=(a,l)=>new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(0,.05,.02),new T.Vector3(0,l*.62,.05),new T.Vector3(0,l,a)),12,.0085,6);
const FIOS=[.25,.31,.28].map((a,i)=>fio(a,.62+i*.03)),AG=new T.CapsuleGeometry(.021,.1,4,10),PIS=fio(.06,.78),EG=new T.SphereGeometry(.032,12,10);
const M=(g,m)=>{const x=new T.Mesh(g,m);x.castShadow=x.receiveShadow=true;return x};
function lirio(n){const g=new T.Group(),miolo=new T.Group(),pt=[];
 for(let k=0;k<6;k++){const f=k%2,m=M((f?FORA:DENTRO)[k>>1],PET[n%3]);m.rotation.y=k*Math.PI/3+n*.4;m.position.y=f?-.012:0;m.morphTargetInfluences=[0];pt.push(m);g.add(m);
  const h=new T.Group(),i=k%3,l=.62+i*.03,a=[.25,.31,.28][i],c=M(AG,ANTERA);c.position.set(0,l+.004,a);c.rotation.set(.25,0,1.35);h.add(M(FIOS[i],FIO),c);h.rotation.y=k*Math.PI/3+.5+n*.4;miolo.add(h)}
 const e=M(EG,ESTIGMA);e.position.set(0,.78,.06);e.scale.y=.75;miolo.add(M(PIS,FIO),e);g.add(miolo);
 g.userData.abre=v=>{const q=1-v;pt.forEach((m,k)=>{m.morphTargetInfluences[0]=T.MathUtils.clamp(q*(1+(k%2)*.12),0,1);m.material=v<.12?BOTAO[n%3]:PET[n%3]});miolo.visible=v>.25;miolo.scale.setScalar(.35+.65*v);g.scale.setScalar(.74+.26*v)};return g}
// ---- vaso de porcelana
{const pf=[[0,0],[.36,0],[.41,.02],[.43,.06],[.52,.22],[.61,.46],[.63,.68],[.57,.93],[.44,1.14],[.36,1.28],[.345,1.38],[.38,1.49],[.43,1.55],[.445,1.575],[.43,1.59],[.4,1.575],[.35,1.49],[.315,1.38],[.33,1.27],[.4,1.1]].map(([x,y])=>new T.Vector2(x,y));
 const suave=new T.SplineCurve(pf.slice(2)).getPoints(90);const m=M(new T.LatheGeometry([...pf.slice(0,2),...suave],96),new T.MeshPhysicalMaterial({color:'#1f5fae',roughness:.2,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.5,side:T.DoubleSide}));gira.add(m);
 const ouro=new T.MeshStandardMaterial({color:'#e3b565',metalness:1,roughness:.24,envMapIntensity:1.8}),a=M(new T.TorusGeometry(.437,.013,12,90),ouro);a.rotation.x=Math.PI/2;a.position.y=1.582;gira.add(a);const b=M(new T.TorusGeometry(.42,.012,12,90),ouro);b.rotation.x=Math.PI/2;b.position.y=.045;gira.add(b)}
const chao=new T.Mesh(new T.PlaneGeometry(14,14),new T.ShadowMaterial({opacity:.34,color:'#14040a'}));chao.rotation.x=-Math.PI/2;chao.receiveShadow=true;cena.add(chao);
{const m=new T.Mesh(new T.PlaneGeometry(2.6,2.6),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:pinta(128,128,(x,w)=>{const g=x.createRadialGradient(64,64,14,64,64,62);g.addColorStop(0,'rgba(10,2,6,.72)');g.addColorStop(1,'rgba(10,2,6,0)');x.fillStyle=g;x.fillRect(0,0,w,w)})}));m.rotation.x=-Math.PI/2;m.position.y=.004;cena.add(m)}
// ---- lugares das flores
const LUG=[[0,3.3,.12,.04,.5,.86],[-1,2.98,.22,-.62,.36,.7],[1.02,2.92,.2,.62,.36,.7],[-.52,2.2,.74,-.36,.06,.95],[.6,2.14,.72,.42,.02,.95],[-1.3,2.1,-.15,-.88,.3,.4],[1.34,2.04,-.2,.88,.3,.38]];
const hastes=LUG.map(([x,y,z,a,b,c],n)=>{const g=new T.Group(),D=new T.Vector3(a,b,c).normalize(),P=new T.Vector3(x,y,z),S=new T.Vector3(-x*.12,.5,-z*.12),N=new T.Vector3(x*.2,1.58,z*.2),B=P.clone().addScaledVector(D,-.42).add(new T.Vector3(0,-.06,0));
 const cv=new T.CatmullRomCurve3([S,N,N.clone().lerp(B,.55).add(new T.Vector3(x*.04,.14,0)),B,P]);g.add(M(new T.TubeGeometry(cv,48,.027,9),CAULE));
 for(let k=0;k<5;k++){const t=.42+k*.095,f=M(FG,FOLHA),q=cv.getPointAt(t),tg=cv.getTangentAt(t);f.position.copy(q);f.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tg);f.rotateY(k*2.4+n*1.3);f.scale.setScalar(.62-.05*k+.06*Math.sin(n*3+k));g.add(f)}
 const fl=lirio(n);fl.position.copy(P);fl.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),D);g.add(fl);
 const alvo=new T.Mesh(new T.SphereGeometry(.6,10,8),new T.MeshBasicMaterial());alvo.position.copy(P).addScaledVector(D,.4);alvo.layers.set(1);alvo.userData.n=n;g.add(alvo);gira.add(g);return{fl,alvo,v:0,vai:0,ini:0,m:null}});
// ---- estado
let ang=-.12,vel=0,pega=null,visivel=false,rodando=false,ant=0;
function poe({l,nova}){hastes.forEach((h,i)=>{const m=l[i]||null;h.m=m;h.vai=m?1:0;if(m&&m.id===nova&&!calmo.matches){h.v=0;h.ini=performance.now()+450}else h.v=h.vai;h.fl.userData.abre(h.v)});acorda()}
function tam(){const w=palco.clientWidth,h=palco.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;const t=Math.tan(cam.fov*Math.PI/360),d=Math.max(2.3/t,2.24/(t*cam.aspect));cam.position.set(0,2.75,d);cam.lookAt(0,1.98,0);cam.updateProjectionMatrix();acorda()}
function quadro(t){if(morto)return;const dt=Math.min(.05,(t-ant)/1000||.016);ant=t;let mexe=!!pega;if(!pega&&Math.abs(vel)>.001){ang+=vel*dt;vel*=Math.pow(.06,dt);mexe=true}
 hastes.forEach((h,i)=>{if(h.v<h.vai){mexe=true;if(t>h.ini){h.v=Math.min(1,h.v+dt/1.9);const q=h.v;h.fl.userData.abre(q*q*(3-2*q))}}});
 const vento=!calmo.matches;gira.rotation.y=ang+(vento?Math.sin(t/2600)*.05:0);if(vento)hastes.forEach((h,i)=>{h.fl.rotation.z+=(Math.cos(t/1500+i*1.7)*.0004)});
 R.render(cena,cam);if(visivel&&!document.hidden&&(mexe||vento))requestAnimationFrame(quadro);else rodando=false}
function acorda(){if(!rodando&&visivel&&!document.hidden){rodando=true;requestAnimationFrame(quadro)}}
const c=R.domElement;c.style.cssText='width:100%;height:100%;display:block;touch-action:pan-y;cursor:grab';palco.append(c);
c.onpointerdown=e=>{pega={x:e.clientX,y:e.clientY,ux:e.clientX,t:performance.now(),d:0};vel=0;c.setPointerCapture(e.pointerId);acorda()};
c.onpointermove=e=>{if(!pega)return;const n=performance.now(),d=e.clientX-pega.ux;ang+=d*.009;vel=d*.009/Math.max(.008,(n-pega.t)/1000);pega.ux=e.clientX;pega.t=n;pega.d=Math.max(pega.d,Math.hypot(e.clientX-pega.x,e.clientY-pega.y))};
c.onpointercancel=()=>{pega=null};
const raio=new T.Raycaster();raio.layers.set(1);
c.onpointerup=e=>{const p=pega;pega=null;if(!p||p.d>9)return;if(performance.now()-p.t>90)vel=0;const b=c.getBoundingClientRect();raio.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=raio.intersectObjects(hastes.map(x=>x.alvo))[0];if(!h)return;const m=hastes[h.object.userData.n].m;m?window.abreLembranca(m):window.novaLembranca()};
let morto=false;const larga=()=>{if(morto)return;morto=true;visivel=false;fim.abort();ro.disconnect();io.disconnect();window.vaso3d=null;c.remove();R.dispose()};c.addEventListener('webglcontextlost',()=>{if(!morto){larga();caiu()}});
const ro=new ResizeObserver(tam);ro.observe(palco);const io=new IntersectionObserver(x=>{visivel=x[0].isIntersecting;acorda()});io.observe(palco);document.addEventListener('visibilitychange',acorda,{signal:fim.signal});
window.vaso3d=poe;tam();if(window.vasoAgora)poe(window.vasoAgora);window.__v3={R,cena,cam,gira:a=>{ang=a;acorda()}};R.render(cena,cam);if(R.getContext().isContextLost()){larga();throw new Error('contexto perdido')}
}
