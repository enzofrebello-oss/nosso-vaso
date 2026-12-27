// Avisos no celular: liga, desliga e mantém este aparelho inscrito.
window.avisos=(nv,muda)=>{const tem='serviceWorker'in navigator&&'PushManager'in window&&'Notification'in window,K='nosso-vaso-avisos';let on=false;
 const un=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),reg=()=>navigator.serviceWorker.ready;
 const quer=()=>{try{return localStorage.getItem(K)!=='nao'}catch{return true}},poe=v=>{try{localStorage.setItem(K,v)}catch{}};
 const st=()=>!tem?'sem':Notification.permission==='denied'?'negado':on?'ligado':'desligado';
 async function inscreve(){const r=await reg(),{pub}=await nv.avisar('chave');let s=await r.pushManager.getSubscription();const k=s?.options?.applicationServerKey;if(s&&k&&btoa(String.fromCharCode(...new Uint8Array(k)))!==btoa(String.fromCharCode(...un(pub)))){await s.unsubscribe();s=null}
  s=s||await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:un(pub)});const j=s.toJSON();await nv.rpc('guarda_aparelho',{p_endpoint:j.endpoint,p_p256dh:j.keys.p256dh,p_auth:j.keys.auth});on=true;muda()}
 async function liga(){if(!tem)throw new Error('sem');const p=await Notification.requestPermission();if(p!=='granted'){muda();throw new Error('negado')}poe('sim');await inscreve()}
 async function desliga(){poe('nao');on=false;muda();const s=await(await reg()).pushManager.getSubscription();if(s){await nv.rpc('tira_aparelho',{p_endpoint:s.endpoint}).catch(()=>{});await s.unsubscribe()}}
 // toda vez que abre, renova a inscrição: o sistema às vezes troca o endereço
 const confere=()=>{if(tem&&nv.st.ligado&&!nv.st.fora&&Notification.permission==='granted'&&quer())inscreve().catch(()=>{})};
 return{st,liga,desliga,confere,tem}};
