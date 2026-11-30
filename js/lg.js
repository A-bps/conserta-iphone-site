// Liquid glass: refração nas bordas (lente) + dispersão de cor (RGB deslocados em escalas diferentes).
// Chrome/Edge aplicam o filtro SVG no backdrop-filter; nos outros navegadores fica o blur do CSS.
(()=>{
if(!CSS.supports('backdrop-filter','url(#x)')&&!CSS.supports('-webkit-backdrop-filter','url(#x)'))return;
if(!/Chrome|Edg/.test(navigator.userAgent)||/Firefox/.test(navigator.userAgent))return;
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');
svg.setAttribute('width',0);svg.setAttribute('height',0);svg.style.position='absolute';
document.body.appendChild(svg);const cache={};
// mapa de deslocamento: perto da borda os pixels são "puxados" para dentro, como numa lente
function map(w,h,r){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),d=x.createImageData(w,h),b=Math.min(r,h/2,w/2),E=Math.max(14,b*1.3);
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const cx=Math.min(Math.max(i,b),w-b),cy=Math.min(Math.max(j,b),h-b);let dx=i-cx,dy=j-cy;const dc=Math.hypot(dx,dy);
  let dist=b-dc;if(dc===0){const m=Math.min(i,w-i,j,h-j);dist=m;const l=[i,w-i,j,h-j].indexOf(m);dx=[-1,1,0,0][l];dy=[0,0,-1,1][l]}
  const t=Math.max(0,1-dist/E),k=Math.pow(t,1.6),n=Math.hypot(dx,dy)||1,p=(j*w+i)*4;
  d.data[p]=128+(-dx/n)*k*127;d.data[p+1]=128+(-dy/n)*k*127;d.data[p+2]=128;d.data[p+3]=255}
 x.putImageData(d,0,0);return c.toDataURL()}
function filt(w,h,r){const id=`lg${w}x${h}`;if(cache[id])return id;cache[id]=1;const s=Math.min(w,h)*.7;
 const f=document.createElementNS(NS,'filter');f.id=id;['x','y'].forEach(a=>f.setAttribute(a,0));f.setAttribute('width',w);f.setAttribute('height',h);f.setAttribute('filterUnits','userSpaceOnUse');f.setAttribute('color-interpolation-filters','sRGB');
 f.innerHTML=`<feImage href="${map(w,h,r)}" x="0" y="0" width="${w}" height="${h}" result="m"/>
 ${[['r',1.0,'1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0'],['g',.92,'0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0'],['b',.84,'0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0']].map(([c,k,mx])=>
 `<feDisplacementMap in="SourceGraphic" in2="m" scale="${-s*k}" xChannelSelector="R" yChannelSelector="G" result="d${c}"/><feColorMatrix in="d${c}" values="${mx}" result="${c}"/>`).join('')}
 <feBlend in="r" in2="g" mode="screen" result="rg"/><feBlend in="rg" in2="b" mode="screen"/>`;
 svg.appendChild(f);return id}
function apply(el){const r=el.getBoundingClientRect(),w=Math.round(r.width),h=Math.round(r.height);if(!w||!h)return;
 const rad=parseFloat(getComputedStyle(el).borderTopLeftRadius)||h/2,id=filt(w,h,rad),bl=el.dataset.blur||"1.2";
 el.style.backdropFilter=el.style.webkitBackdropFilter=`url(#${id}) blur(${bl}px) saturate(160%)`;el.classList.add('lg-on')}
// só 2 elementos pequenos do início (somem quando o vídeo começa): o filtro em muitos elementos derrubou a GPU
const els=[...document.querySelectorAll('.tx.hero .btn-g,.tx.hero .badge')];
const run=()=>els.forEach(apply);run();let t;addEventListener('resize',()=>{clearTimeout(t);t=setTimeout(run,200)});
document.fonts&&document.fonts.ready.then(run);
})();
