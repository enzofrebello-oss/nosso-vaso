// Liga os dois celulares. O aparelho continua sendo dono dos dados: tudo abre sem internet e o que mudou sobe depois.
// A chave abaixo é pública de propósito. Quem protege os dados são as regras do banco, que só deixam passar os dois.
(()=>{
const URLB=window.NV_URL||'https://koyweqkklxqqlvkpypwa.supabase.co',CHAVE='sb_publishable_z_L3UVtBVYnywOclYC54qQ_-iKAvl4G',SK='nosso-vaso-sessao';
const espera=ms=>AbortSignal.timeout?AbortSignal.timeout(ms):undefined;
// api: E (dados na memória), poe(s,rec) e some(s,id) gravam sem marcar pra subir, fila() lê o que falta subir,
// solta(q) tira da fila se não mudou, marca(s,id) põe na fila, mudou() redesenha, estado(s) avisa a tela
window.nuvem=api=>{
 const{E}=api,le=()=>{try{return JSON.parse(localStorage.getItem(SK))}catch{return null}},poeS=s=>localStorage.setItem(SK,JSON.stringify(s));
 let rodando=null,denovo=false,ruins=new Set();
 const st={ligado:false,fora:false,lugar:0,uid:null,pend:0,erros:0,ultima:0,rede:true,outro:null};
 const avisa=()=>{const s=le();st.ligado=!!s;st.fora=!!s?.fora;st.lugar=s?.lugar||0;st.uid=s?.uid||null;api.estado(st)};
 class Falha extends Error{constructor(c,t){super(t||'http '+c);this.c=c}}
 async function renova(velho){const f=async()=>{const s=le();if(!s||s.fora)throw new Falha(401);if(s.at!==velho)return s.at;
   const r=await fetch(URLB+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CHAVE,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:s.rt}),signal:espera(20000)});
   if([400,401,403].includes(r.status)){poeS({...s,fora:true});avisa();throw new Falha(401)}if(!r.ok)throw new Falha(r.status);
   const j=await r.json();poeS({...s,at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000});return j.access_token};
  return navigator.locks?navigator.locks.request('nv-token',f):f()}
 async function pede(c,o={}){let s=le();if(!s||s.fora)throw new Falha(401);let t=s.exp-60000<Date.now()?await renova(s.at):s.at;
  for(let i=0;;i++){const r=await fetch(URLB+c,{...o,headers:{apikey:CHAVE,Authorization:'Bearer '+t,...o.headers},signal:espera(o.body instanceof Blob?90000:30000)});
   if(r.status===401&&!i){t=await renova(t);continue}if(!r.ok)throw new Falha(r.status,await r.text().catch(()=>''));return r}}
 const JS={'Content-Type':'application/json'};
 const limpa=({id,foto,fp,dono,...d})=>d,cano=o=>Array.isArray(o)?o.map(cano):o&&typeof o==='object'?Object.fromEntries(Object.keys(o).filter(k=>o[k]!==undefined).sort().map(k=>[k,cano(o[k])])):o,igual=(a,b)=>JSON.stringify(cano(a))===JSON.stringify(cano(b));
 // baixa o que mudou no outro celular
 async function desce(){const m=E.meta.find(x=>x.id==='nuvem'),primeira=!m;let rev=m?.rev||0,de=Math.max(0,rev-20),mexeu=false;const vistos=new Set();
  for(;;){const l=await(await pede(`/rest/v1/itens?select=tipo,id,dono,dados,foto,apagado,rev&order=rev.asc&limit=500&rev=gt.${de}`)).json();
   const fila=new Map((await api.fila()).map(q=>[q.id,q]));
   for(const r of l){const k=r.tipo+'/'+r.id;de=r.rev;rev=Math.max(rev,r.rev);vistos.add(k);if(!E[r.tipo])continue;const q=fila.get(k);if(q){if(!primeira)continue;await api.solta(q)}
    const a=E[r.tipo].find(x=>x.id===r.id);
    if(r.apagado){if(a){await api.some(r.tipo,r.id);mexeu=true}continue}
    const n={...r.dados,id:r.id,dono:r.dono};if(r.foto){n.fp=r.foto;n.foto=a?.fp===r.foto&&a.foto||null}else if(r.tipo==='mem')n.foto=null;
    if(a&&a.fp===n.fp&&a.dono===n.dono&&igual(limpa(a),limpa(n)))continue;await api.poe(r.tipo,n);mexeu=true}
   if(l.length<500)break}
  // na primeira vez, o que só existe aqui sobe também
  if(primeira)for(const s in E)for(const x of E[s])if(api.sobe(s,x.id)&&!vistos.has(s+'/'+x.id))await api.marca(s,x.id);
  if(!m||m.rev!==rev)await api.poe('meta',{id:'nuvem',rev});if(mexeu)api.mudou()}
 const tiraFoto=p=>pede('/storage/v1/object/fotos/'+p,{method:'DELETE'}).catch(()=>{});
 // sobe o que mudou aqui
 async function vaiPraCima(){for(const q of await api.fila()){if(q.erro)continue;
  try{let x=E[q.s].find(y=>y.id===q.k),c={tipo:q.s,id:q.k,dados:{},foto:null,apagado:true};
   if(x){if(x.foto&&!x.fp){const p=`${q.s}/${q.k}-${crypto.randomUUID().slice(0,8)}`;await pede('/storage/v1/object/fotos/'+p,{method:'POST',headers:{'Content-Type':x.foto.type||'image/jpeg'},body:x.foto});
     const y=E[q.s].find(z=>z.id===q.k);if(!y||y.foto!==x.foto){tiraFoto(p);denovo=true;continue}x={...y,fp:p};await api.poe(q.s,x)}
    c={tipo:q.s,id:q.k,dados:limpa(x),foto:x.fp||null,apagado:false}}
   await pede('/rest/v1/itens?on_conflict=tipo,id',{method:'POST',headers:{...JS,Prefer:'resolution=merge-duplicates,return=minimal'},body:JSON.stringify(c)});
   for(const p of q.lixo||[])if(p!==c.foto)await tiraFoto(p);await api.solta(q);if(q.s==='resp')denovo=true;if(!c.apagado&&(['carta','mem','plano'].includes(q.s)||q.s==='sinal'))aAvisar.push([q.s,q.k])}
  catch(e){if([400,403,409,413,415,422].includes(e.c)){console.warn('nao subiu',q.id,e.message);await api.erro(q)}else throw e}}}
 // baixa uma por uma, e só redesenha na primeira, de vez em quando e no fim (com muita foto, redesenhar toda hora trava)
 async function fotos(){let n=0,ult=0;for(const s of['mem','meta'])for(const r of[...E[s]])if(r.fp&&!r.foto&&!ruins.has(r.fp)){let b;try{b=await(await pede('/storage/v1/object/authenticated/fotos/'+r.fp)).blob()}catch(e){if([400,403,404].includes(e.c)){ruins.add(r.fp);continue}throw e}
   const a=E[s].find(x=>x.id===r.id);if(a&&a.fp===r.fp&&!a.foto){await api.poe(s,{...a,foto:b});n++;if(Date.now()-ult>6000){ult=Date.now();api.mudou()}}}if(n>1)api.mudou()}
 const aAvisar=[],avisar=async(tipo,id)=>(await pede('/functions/v1/avisar',{method:'POST',headers:JS,body:JSON.stringify({tipo,id})})).json(),rpc=(n,b)=>pede('/rest/v1/rpc/'+n,{method:'POST',headers:JS,body:JSON.stringify(b)});
 async function mandaAvisos(){for(const[t,i]of aAvisar.splice(0).slice(-6))await avisar(t,i).catch(()=>{})}
 async function conta(){const f=await api.fila();st.erros=f.filter(q=>q.erro).length;st.pend=f.length-st.erros}
 function sincroniza(){if(!le()||le().fora)return Promise.resolve();if(rodando){denovo=true;return rodando}
  return rodando=(async()=>{try{do{denovo=false;await desce();await vaiPraCima();await fotos()}while(denovo);st.rede=true;st.ultima=Date.now();
    if(!st.outro){const l=await(await pede('/rest/v1/membros?select=user_id,lugar')).json();st.outro=l.some(x=>x.user_id!==le().uid)}}
   catch(e){st.rede=false;if(e?.c!==401)console.warn('nuvem',e?.message)}finally{rodando=null;mandaAvisos();await conta().catch(()=>{});avisa()}})()}
 async function entra(codigo){let r;try{r=await fetch(URLB+'/functions/v1/entrar',{method:'POST',headers:{...JS,apikey:CHAVE},body:JSON.stringify({codigo}),signal:espera(30000)})}catch{throw new Error('Sem internet agora. Tenta de novo.')}
  const j=await r.json().catch(()=>({}));if(!r.ok)throw new Error(j.erro==='codigo'?'Esse código não vale. Confere as letras ou pede um novo.':'Deu ruim do lado de lá. Tenta de novo daqui a pouco.');
  const a=le();if(a&&a.uid!==j.uid)await api.some('meta','nuvem');poeS({at:j.access_token,rt:j.refresh_token,exp:Date.now()+j.expires_in*1000,uid:j.uid,lugar:j.lugar});avisa();await sincroniza();return st.rede}
 const convite=async outro=>(await pede('/rest/v1/rpc/criar_convite',{method:'POST',headers:JS,body:JSON.stringify({p_lugar:outro?3-le().lugar:le().lugar})})).json();
 let t;const logo=()=>{clearTimeout(t);t=setTimeout(sincroniza,600)};
 addEventListener('online',logo);document.addEventListener('visibilitychange',()=>{if(!document.hidden)logo()});setInterval(()=>{if(!document.hidden)sincroniza()},6000);
 avisa();return{st,sincroniza,logo,entra,convite,avisar,rpc}}
})();
