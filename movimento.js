// Abas de baixo: sobem deslizando, puxam pra baixo inteiras pra fechar. E as transições entre as telas.
(()=>{const calmo=()=>matchMedia('(prefers-reduced-motion:reduce)').matches,P=HTMLDialogElement.prototype,abre=P.showModal,fecha=P.close,CURVA='cubic-bezier(.22,.9,.3,1)';
const folha=d=>!d.classList.contains('cheio')&&!d.classList.contains('pola')&&d.id!=='dhum'&&d.id!=='chuva',saindo=new WeakMap();
const termina=d=>{const a=saindo.get(d);if(!a)return;saindo.delete(d);a.cancel();d.classList.remove('sai');d.style.translate='';d.style.removeProperty('--fundo');if(d.open)fecha.call(d)};
P.showModal=function(){termina(this);this.style.translate='';this.style.removeProperty('--fundo');abre.call(this);window.Cena?.porCima();if(calmo())return;if(this.dataset.quieto){delete this.dataset.quieto;this.animate([{opacity:0},{opacity:1}],{duration:200});return}if(this.classList.contains('pola'))return;
 if(folha(this))this.animate([{translate:'0 100%'},{translate:'0 -10px',offset:.72},{translate:'0 0'}],{duration:460,easing:CURVA});else if(this.id!=='dhum'){const p=this.querySelector('.papel:not([hidden]),.fala2:not([hidden])');p?.animate([{opacity:0,transform:'translateY(46px) rotate(-2.5deg) scale(.94)'},{opacity:1,transform:'none'}],{duration:380,easing:CURVA})}};
P.close=function(v){if(!this.open||saindo.has(this))return;if(calmo()||document.hidden)return fecha.call(this,v);
 const f=folha(this),de=this.style.translate||'0 0',a=this.animate(f?[{translate:de},{translate:'0 105%'}]:[{opacity:1},{opacity:0}],{duration:f?260:180,easing:f?'cubic-bezier(.5,0,.8,.5)':'ease-in',fill:'forwards'});saindo.set(this,a);this.classList.add('sai');a.finished.then(()=>saindo.get(this)===a&&termina(this)).catch(()=>{});setTimeout(()=>saindo.get(this)===a&&termina(this),420)};
window.saindoAba=d=>saindo.has(d);
document.querySelectorAll('dialog').forEach(d=>{if(!folha(d))return;
 const h=document.createElement('button');h.type='button';h.className='puxa';h.setAttribute('aria-label','Fechar');h.tabIndex=-1;d.prepend(h);
 // fecha pela mesma porta do botão: se a aba não pode fechar ou tem texto escrito, ela volta
 const pode=()=>{const e=new Event('cancel',{cancelable:true});return d.dispatchEvent(e)};
 const sujo=()=>[...d.querySelectorAll('textarea')].some(x=>x.offsetParent&&x.value.trim()&&x.value!==x.defaultValue&&x.value!==x.dataset.antes);
 const tenta=()=>{if(!pode())return false;if(sujo()){window.avisaApp?.('Tem coisa escrita aí. Guarda ou cancela primeiro.');return false}d.close();return true};
 h.onclick=tenta;
 let y0=null,x0,t0,y=0,vai=false,ult=0,vel=0,naAlca=false;
 d.addEventListener('touchstart',e=>{if(e.touches.length>1||saindo.has(d)){y0=null;return}const t=e.touches[0];naAlca=!!e.target.closest('.puxa');const r=e.target.closest('textarea,input[type=range]');if(!naAlca&&(d.scrollTop>0||r&&(r.type==='range'||r.scrollTop>0))){y0=null;return}y0=t.clientY;x0=t.clientX;t0=ult=e.timeStamp;y=0;vel=0;vai=false},{passive:true});
 d.addEventListener('touchmove',e=>{if(y0===null)return;const t=e.touches[0],dy=t.clientY-y0,dx=Math.abs(t.clientX-x0);if(!vai){if(dy<=0&&!naAlca||dx>Math.abs(dy)+4){if(dy<-3||dx>8)y0=null;return}if(dy<4){if(naAlca)e.preventDefault();return}vai=true;d.classList.add('puxando')}
  e.preventDefault();const n=Math.max(0,dy);vel=.6*vel+.4*(n-y)/Math.max(1,e.timeStamp-ult);ult=e.timeStamp;y=n;d.style.translate=`0 ${y}px`;d.style.setProperty('--fundo',Math.max(0,1-y/d.offsetHeight))},{passive:false});
 const solta=()=>{if(y0===null)return;y0=null;if(!vai)return;vai=false;d.classList.remove('puxando');if((y>Math.min(150,d.offsetHeight*.28)||vel>.55&&y>24)&&tenta())return;const de=`0 ${y}px`;d.style.translate='';d.style.removeProperty('--fundo');if(!calmo())d.animate([{translate:de},{translate:'0 0'}],{duration:260,easing:CURVA})};
 d.addEventListener('touchend',solta);d.addEventListener('touchcancel',solta);
 // toque fora da aba também fecha
 d.addEventListener('click',e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientY<r.top)tenta()}})});
// ---- troca de tela
let antes=-1;window.transita=(t,i)=>{const s=document.getElementById(t),d=i-antes;document.querySelector('nav').style.setProperty('--i',i);if(antes<0||d===0||calmo()){antes=i;return}antes=i;
 s.animate([{opacity:0,transform:`translateX(${d>0?34:-34}px)`},{opacity:1,transform:'none'}],{duration:300,easing:CURVA});
 s.dataset.t=t;document.querySelector(`nav [data-t=${t}] img`)?.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-11px) scale(1.30) rotate(-9deg)',offset:.4},{transform:'translateY(-1px) scale(1.10) rotate(5deg)',offset:.7},{transform:'translateY(-3px) scale(1.18)'}],{duration:480,easing:'ease-out'});const l=t==='memorias'?s.querySelectorAll('.it'):t==='cartinhas'?s.querySelectorAll('#cartas>*'):t==='nos'?s.querySelectorAll('#datas>*,#planos>*'):[];
 [...l].slice(0,10).forEach((x,k)=>x.animate(t==='memorias'?[{opacity:0,scale:1.28,translate:'0 -26px'},{opacity:1,scale:.96,translate:'0 0',offset:.7},{opacity:1,scale:1,translate:'0 0'}]:[{opacity:0,translate:'0 22px'},{opacity:1,translate:'0 0'}],{duration:t==='memorias'?420:360,delay:60+k*45,easing:t==='memorias'?'cubic-bezier(.2,1.5,.4,1)':CURVA,fill:'backwards'}))};
window.entraBloco=x=>{if(!calmo())x.animate([{opacity:0,translate:'0 14px'},{opacity:1,translate:'0 0'}],{duration:280,easing:CURVA})};
// número de dias sobe contando uma vez, quando o app abre
let contou=false;window.contaDias=(x,n)=>{if(contou||calmo()||n<5||document.querySelector('dialog[open]')){contou=true;x.textContent=n;return}contou=true;const t0=performance.now(),D=1100;const f=t=>{const k=Math.min(1,(t-t0)/D),v=Math.round(n*(1-Math.pow(1-k,4)));x.textContent=v;if(k<1)requestAnimationFrame(f)};x.textContent=0;requestAnimationFrame(f);setTimeout(()=>x.textContent=n,D+300)};
})();
