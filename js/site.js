(()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)],rm=matchMedia('(prefers-reduced-motion:reduce)').matches,cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
// menu mobile
const tg=$('.tg')[0],nav=$('.nav')[0];
if(tg)tg.onclick=()=>{const o=nav.classList.toggle('on');tg.setAttribute('aria-expanded',o)};
$('.nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('on');tg&&tg.setAttribute('aria-expanded',false)}));
// reveal
const rv=$('.rv');
if('IntersectionObserver'in window&&!rm){const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});rv.forEach(e=>io.observe(e))}else rv.forEach(e=>e.classList.add('in'));
// mapa só no clique
const mb=$('#mapbtn')[0];
if(mb)mb.onclick=()=>{const m=mb.closest('.map');m.innerHTML='<iframe title="Mapa: Shopping Nova América, Del Castilho, Rio de Janeiro" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Shopping+Nova+Am%C3%A9rica,+Av.+Pastor+Martin+Luther+King+Jr.,+126,+Del+Castilho,+Rio+de+Janeiro&output=embed"></iframe>'};
// scrollytelling
const atos=$('.ato').map(el=>({el,v:$('video',el)[0],txs:$('.tx',el).map(t=>({t,a:+t.dataset.a,b:+t.dataset.b})),bar:$('.prog i',el)[0],p:0,cur:0,dur:0,last:-1,vis:false,loaded:false}));
if(!atos.length||rm)return;
const mob=()=>matchMedia('(max-width:768px)').matches;
const F=.05;
atos.forEach(o=>{
 const v=o.v;v.muted=true;v.playsInline=true;v.preload='auto';
 v.addEventListener('loadedmetadata',()=>{o.dur=v.duration;v.classList.add('ready')});
 v.addEventListener('loadeddata',()=>{v.style.opacity=1});
});
const load=new IntersectionObserver(es=>es.forEach(e=>{const o=atos.find(a=>a.el===e.target);o.vis=e.isIntersecting;
 if(e.isIntersecting&&!o.loaded){o.loaded=true;o.v.src=o.v.dataset[mob()?'mob':'desk'];o.v.load()}
 if(e.isIntersecting)kick()}),{rootMargin:'120% 0px'});
atos.forEach(o=>load.observe(o.el));
// com a abertura 3D por cima, o vídeo fica no 1º quadro até o 3D terminar de se dissolver (~0,8 tela)
const OFF=()=>document.querySelector('.h3d')?innerHeight*.8:0;
const prog=o=>{const r=o.el.getBoundingClientRect(),f=OFF();return cl((-r.top-f)/(r.height-innerHeight-f))};
const tx=o=>{o.txs.forEach(x=>{const p=o.p,op=cl((p-x.a)/F)*cl((x.b-p)/F);x.t.style.opacity=op.toFixed(3);x.t.style.transform=`translateY(${((1-cl((p-x.a)/F))*28-(1-cl((x.b-p)/F))*18).toFixed(1)}px)`;x.t.style.visibility=op>0.01?'visible':'hidden'});
 if(o.bar)o.bar.style.height=(o.p*100)+'%'};
let run=false;
function kick(){if(!run){run=true;requestAnimationFrame(tick)}}
function tick(){let busy=false;const k=mob()?.2:.14;
 atos.forEach(o=>{if(!o.vis)return;o.p=prog(o);tx(o);
  o.cur+=(o.p-o.cur)*k;if(Math.abs(o.p-o.cur)<.0004)o.cur=o.p;else busy=true;
  if(o.dur&&o.v.readyState>=2&&!o.v.seeking){const t=o.cur*(o.dur-.05);if(Math.abs(t-o.last)>.016){o.v.currentTime=t;o.last=t}}});
 run=atos.some(o=>o.vis)||busy;if(run)requestAnimationFrame(tick)}
addEventListener('scroll',kick,{passive:true});addEventListener('resize',kick);
atos.forEach(o=>{o.p=prog(o);tx(o)});
window.__atos=atos;
})();
// iPhones extras do início: convergem para o iPhone do vídeo com a rolagem
(()=>{const ps=[...document.querySelectorAll('.swarm .p3')],ato=document.querySelector('.ato');if(!ps.length||!ato)return;
const cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),ease=t=>1-Math.pow(1-t,3);
const size=()=>{const s=Math.max(innerWidth/1920,innerHeight/1080);ato.style.setProperty('--ph',(716*s)+'px')};
const upd=()=>{const r=ato.getBoundingClientRect(),p=cl(-r.top/(r.height-innerHeight)),k=ease(cl(p/.07));
 ps.forEach(e=>{const d=e.dataset,m=1-k,s=+d.s+(1-+d.s)*k;
  e.style.transform=`translate(-50%,-50%) translate(${d.x*m}vw,${d.y*m}vh) rotateY(${d.ry*m}deg) rotate(${d.r*m}deg) scale(${s})`;
  e.style.opacity=(1-cl((k-.55)/.45)).toFixed(3);e.style.visibility=k>=.999?'hidden':'visible'})};
size();upd();addEventListener('resize',()=>{size();upd()});addEventListener('scroll',upd,{passive:true})})();
