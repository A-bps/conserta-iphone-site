// Abertura 3D: o iPhone gira com a rolagem; os botões de serviço levam a câmera até a peça.
// Desempenho: só desenha quando algo muda e quando a seção está na tela (a GPU fica parada no resto do tempo).
import * as THREE from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
const sec=document.querySelector('.h3d'),cv=sec.querySelector('canvas'),cl=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),sm=t=>t*t*(3-2*t);
const mob=matchMedia('(max-width:768px)').matches;
const r=new THREE.WebGLRenderer({canvas:cv,antialias:!mob,alpha:true,powerPreference:'low-power'});
r.setPixelRatio(Math.min(devicePixelRatio,mob?1.5:1.25));r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.1;
const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(28,1,.1,200);
sc.environment=new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
const key=new THREE.DirectionalLight(0xffffff,1.2);key.position.set(-6,10,12);sc.add(key);
const piv=new THREE.Group();sc.add(piv);
// alvos: ry/rx = giro do aparelho, z = distância da câmera, y = altura do foco
const SV={tela:{ry:-.25,rx:.05,z:30,y:0},bateria:{ry:Math.PI+.35,rx:.08,z:34,y:-1},camera:{ry:Math.PI-.45,rx:-.15,z:17,y:4.6},faceid:{ry:.2,rx:.12,z:16,y:5.6}};
for(const k in SV)Object.assign(SV[k],{x:0,e:1.1});
// pose final = exatamente onde o iPhone está no 1º quadro do vídeo (caixa medida no vídeo, em pixels do arquivo)
const VID=mob?{w:1080,h:1350,cx:541,cy:676,ph:895,py:.3}:{w:1920,h:1080,cx:961,cy:541,ph:716,py:.5},PH=14.996,TAN=Math.tan(THREE.MathUtils.degToRad(14));
function endPose(){const W=cv.clientWidth,H=cv.clientHeight,s=Math.max(W/VID.w,H/VID.h),px=VID.ph*s,z=PH*H/(2*TAN*px),wpp=2*z*TAN/H;
 const sx=(W-VID.w*s)/2+VID.cx*s,sy=(H-VID.h*s)*VID.py+VID.cy*s;return{ry:Math.PI,rx:0,z,x:-(sx-W/2)*wpp,y:(sy-H/2)*wpp*-1*-1,e:END_E}}
let END_E=.8;
let cur={ry:-.55,rx:.12,z:innerWidth/innerHeight>1.2?44:78,y:innerWidth/innerHeight>1.2?.4:5.4,x:0,e:1.1},tgt={...cur},pick=null,dirty=true,vis=true,ok=false;
const size=()=>{const w=cv.clientWidth,h=cv.clientHeight;r.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true};
new GLTFLoader().load(sec.dataset.model,g=>{const m=g.scene,b=new THREE.Box3().setFromObject(m);m.position.sub(b.getCenter(new THREE.Vector3()));piv.add(m);ok=true;sec.classList.add('ready');dirty=true;loop()});
// telas estreitas: o iPhone ocupa exatamente a faixa livre entre o texto de cima e os números de baixo
function bandPose(){const H=cv.clientHeight,t=sec.querySelector('.h3d-top').getBoundingClientRect(),b=sec.querySelector('.h3d-r').getBoundingClientRect(),top=t.bottom+16,bot=b.top-16,hp=Math.max(120,(bot-top)*.96),z=PH*H/(2*TAN*hp),wpp=2*z*TAN/H;return{z,y:((top+bot)/2-H/2)*wpp}}
let BP=null;
function fromScroll(){const b=sec.getBoundingClientRect(),p=cl(-b.top/(b.height-innerHeight));sec.style.setProperty('--p',p.toFixed(3));
 sec.classList.toggle('svc-on',p>.2&&p<.62);sec.classList.toggle('done',p>.9);document.body.classList.toggle('in-h3d',p<.25);if((p<=.2||p>=.62)&&pick)setPick(null);
 if(pick)return;const a=sm(cl(p/.7));
 const u=sm(cl(p/.25)),f=cam.aspect<.8?1.3:1,base={ry:-.55+a*(Math.PI+.55),rx:.12*(1-a),z:(cam.aspect>1.2?44-8*u:(BP||(BP=bandPose())).z+(36*f-BP.z)*u),y:(cam.aspect>1.2?.4:BP.y)*(1-u),x:0,e:1.1},E=endPose(),w=sm(cl((p-.45)/.22));sec.style.setProperty('--w',w.toFixed(3));
 tgt={};for(const k in base)tgt[k]=base[k]+(E[k]-base[k])*w}
function setPick(k){pick=k;sec.querySelectorAll('.h3d-svc button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===k));
 sec.querySelectorAll('.h3d-cap').forEach(c=>c.classList.toggle('on',c.dataset.k===k));if(k)tgt={...SV[k],z:SV[k].z*(cam.aspect<.8?1.3:1)};else fromScroll();dirty=true}
sec.querySelectorAll('.h3d-svc button').forEach(b=>b.onclick=()=>setPick(pick===b.dataset.k?null:b.dataset.k));
function loop(){if(!vis||!ok)return;let moving=false;
 for(const k in cur){const d=tgt[k]-cur[k];if(Math.abs(d)>1e-4){cur[k]+=d*.09;moving=true}else cur[k]=tgt[k]}
 if(moving||dirty){piv.rotation.set(cur.rx,cur.ry,0);r.toneMappingExposure=cur.e;cam.position.set(cur.x,cur.y,cur.z);cam.lookAt(cur.x,cur.y,0);r.render(sc,cam);dirty=false}
 if(moving)requestAnimationFrame(loop);else running=false}
let running=false;const kick=()=>{if(!running&&vis&&ok){running=true;requestAnimationFrame(loop)}};
new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis)kick()}).observe(sec);
addEventListener('scroll',()=>{fromScroll();dirty=true;kick()},{passive:true});
addEventListener('resize',()=>{BP=null;size();fromScroll();Object.assign(cur,tgt);kick()});
size();fromScroll();
window.__h3={cur,endPose,THREE,piv,cam,r,sc,sample(x0,y0,x1,y1){Object.assign(cur,tgt);piv.rotation.set(cur.rx,cur.ry,0);r.toneMappingExposure=cur.e;cam.position.set(cur.x,cur.y,cur.z);cam.lookAt(cur.x,cur.y,0);cam.updateMatrixWorld();r.render(sc,cam);const g=r.getContext(),d=r.getPixelRatio(),W=Math.round((x1-x0)*d),H=Math.round((y1-y0)*d),b=new Uint8Array(W*H*4);g.readPixels(Math.round(x0*d),g.drawingBufferHeight-Math.round(y1*d),W,H,g.RGBA,g.UNSIGNED_BYTE,b);let s=[0,0,0],n=0;for(let i=0;i<b.length;i+=4)if(b[i+3]>200){s[0]+=b[i];s[1]+=b[i+1];s[2]+=b[i+2];n++}return s.map(v=>Math.round(v/n))},snap(){Object.assign(cur,tgt);dirty=true;running=false;kick()},set e(v){END_E=v;fromScroll();dirty=true;kick()}};
