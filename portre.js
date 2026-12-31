import * as T from 'three';
import { skinned, agizIci } from './golge.js';

// Merkez, boy, sağa dönüş, öne eğim, yana yatış. Film kadrajı 141 x 79.
const poz={
 '03m':[91.6,21.6,19.4,-19,-6,-3], '05m':[76,27.7,49.5,-4,-4,1],
 '08m':[117,53,34,0,8,-100], '09m':[62.7,20.9,16.6,-15,4],
 '10m':[67.8,20.9,20.6,13,-6,-10], '10mb':[61,35,14,8,-4,-12],
 '13m':[87,73,18,0,8,-122], '14m':[75.4,16.5,13,165], '18m':[80,35,10,180],
 b2m:[60,32,12,82,26,-17],e0m:[80,33,8,150],e1m:[28,21,15,136],
 e2m:[79,17,30,9,1],e4m:[38,27,14,65,22],e5m:[61,16,32,51,2],
 e8m:[44,33,32,159],e9m:[92,63,17,2,10,-100],f0m:[59,46,7,180],
 f1m:[25,18,15,137],f2m:[39,32,12,96,4],f3m:[4,17,15,79],
 f4m:[43,16,14,62,7],f5m:[48,12,16,62,25],f6m:[97,21,17,9,8],
 g0m:[92,37,8,165],h0m:[51,30,9,180],i0m:[66,33,7,140],
 j0m:[88,30,7,170],k11m:[65,18,28,40,5],k12m:[43,21,16,59,11],
 k13m:[51,42,8,180],k1m:[106,29,12,148],k2m:[62,17,28,-12,2],
 k3m:[80,41,7,180],k4m:[49,26,11,74,8],k6m:[72.5,18,19,-8,7],
 k7m:[43,15.5,13,72,18],k8m:[49,36,10,180],l0m:[103,46,7,172],
 l1m:[22,32,14,157], 'm0m-deniz':[90,26,8,90,-15,-75],
 'm0m-duman':[65,24,11,9,14], 'm0m-eskiya':[41,37,12,-40,20],
 'm0m-fener':[78,34,6,170],'m0m-gecit':[54,26,5,64],'m0m-gol':[118,32,10,175],
 'm0m-kacis':[73,35,6,167],'m0m-kurt':[62,25,8,0],n0m:[89,38,9,23],y1m:[27.6,17,19,-16],
 foto:[69,21,35,-15]
};
const renkler=new Map(),varsayilan=new T.Vector3(.84,1.15,1.4);
// Uzak çekimlerde özgün lambalı siluet birkaç piksel. İkinci bir baş çizme.
for(const k of Object.keys(poz))if(/^(b2m|[ghijl]\d|m0m|n0m|f0m)/.test(k))delete poz[k];
let ciz;
export function portreKur(ren,b,actor,u,tB){
 const sahne=new T.Scene(),cam=new T.OrthographicCamera(-.20,.20,.20,-.20,.1,5);
 cam.position.z=2;
 const sun=new T.DirectionalLight(0xfff8f3,2.35);
 sun.position.set(-2,3,4);
 const kok=new T.Group();
 sahne.add(kok,sun,new T.HemisphereLight(0xfff5e8,0xc4d3ed,3.1));
 const g=new T.BufferGeometry(),ix=[],{position:p,tg,tu}=b.g.attributes;
 for(const [k,v] of Object.entries(b.g.attributes))g.setAttribute(k,v);
 const a=b.ix[0].array;
 for(let j=0;j<b.kuyruk;j+=3){
  const i=a[j],y=p.getY(i)/16000,k=tg.getX(i);
  if(y>1.548&&(k===1||k===0&&tu.getX(i)>.5||y>1.69&&(k===6||k===7)))ix.push(i,a[j+1],a[j+2]);
 }
 g.setIndex(ix);
 const U={...u,tB:{value:tB},uL:{value:-2},uKar:{value:0},uKum:{value:0},uAg:{value:new Float32Array(u.uAg.value.length)}};
 const [mat]=skinned(U,true),ton={value:new T.Vector3()},sert={value:0},derle=mat.onBeforeCompile;
 mat.onBeforeCompile=function(s,...args){
  derle.call(this,s,...args);s.uniforms.sert=sert;s.uniforms.filmTon=ton;
  s.fragmentShader='uniform float sert;uniform vec3 filmTon;\n'+s.fragmentShader.replace('ed=rP.y-uL','if(rP.y<1.562-0.013*smoothstep(.04,.10,rP.z))discard;ed=rP.y-uL').replace('vec3 sc=mix','if(ten>.5)co*=mix(filmTon,vec3(1.,1.14,1.32),uYuz*.55)*mix(vec3(1.19,1.08,1.02),vec3(1.),smoothstep(1.55,1.62,rP.y));vec3 sc=mix').replace('float hat=223.', 'float hat=223.+sert*(15.-32.*b)');
 };
 mat.customProgramCacheKey=()=> 'film-portre';
 const m=new T.Mesh(g,mat);m.frustumCulled=false;m.position.set(0,-1.685,-.015);kok.add(m);
 const ic=actor.children[0],ag=ic&&new T.Mesh(ic.geometry,agizIci(U));
 if(ag){ag.frustumCulled=false;m.add(ag)}
 const N=384,rt=new T.WebGLRenderTarget(N,N,{samples:4}),veri=new Uint8Array(N*N*4);
 const tampon=document.createElement('canvas');tampon.width=tampon.height=N;
 const ctx=tampon.getContext('2d'),im=new ImageData(new Uint8ClampedArray(veri.buffer),N,N);
 ciz=(out,key,[x,y,h,yaw,pitch=0,roll=0],konus)=>{
  const w=U.uAg.value;w.fill(0);if(konus){
   w.set(u.uAg.value);
   if(key==='05m')for(let i=0;i<5;i++)w[i]=Math.min(1,w[i]*1.42);
  }
  if(key==='08m'||key==='13m'||key==='e9m')w[8]=1;
  ton.value.copy(renkler.get(key)||varsayilan);
  sert.value=key==='05m'?1:key==='03m' ? .78 : 0;
  if(ag)ag.visible=konus&&ic.visible;
  const d=Math.PI/180;
  kok.rotation.set(pitch*d,yaw*d,roll*d,'ZYX');
  const eski=ren.getRenderTarget(),alpha=ren.getClearAlpha(),col=ren.getClearColor(new T.Color());
  try{ren.setRenderTarget(rt);ren.setClearColor(0,0);ren.clear();ren.render(sahne,cam)}
  finally{ren.setRenderTarget(eski);ren.setClearColor(col,alpha)}
  ren.readRenderTargetPixels(rt,0,0,N,N,veri);ctx.putImageData(im,0,0);
  // Çene altında boynu filmin ışığına yedir.
  ctx.save();ctx.translate(N/2,N/2);ctx.rotate(-roll*d);
  const grad=ctx.createLinearGradient(0,-.35*N,0,-.25*N);
  grad.addColorStop(0,'transparent');grad.addColorStop(1,'black');
  ctx.globalCompositeOperation='destination-in';ctx.fillStyle=grad;ctx.fillRect(-N,-N,2*N,2*N);
  const kenar=ctx.createRadialGradient(0,.07*N,.365*N,0,.07*N,.43*N);kenar.addColorStop(0,"black");kenar.addColorStop(1,"transparent");ctx.fillStyle=kenar;ctx.fillRect(-N,-N,2*N,2*N);ctx.restore();
  const boy=h*1.43;
  out.save();out.translate(x,y);out.scale(key==="foto"?2.26:1,-1);out.drawImage(tampon,-boy/2,-boy/2,boy,boy);out.restore();
 };
}
// Arka plandaki eski saç siluetinin çevresinden sahne rengini sürdür.
// Kadraj koordinatları, başın eğiminden ve kamera yakınlığından bağımsızdır.
const sinir={
 '09m':[61.4,16.9,8.8,7.6],'10m':[68,16.7,10.8,9.8],
 '14m':[75.9,13.8,7.5,6.1],'18m':[79.6,33,6.3,5],
 e0m:[79,32,5.2,4.6],e1m:[29,18,9,7],e4m:[38,25,8.8,7.6],
 f2m:[39,30,7.4,6.6],f4m:[42.6,13.5,8.8,7],f6m:[97,18.6,10.1,8.3],
 k12m:[43,18,9.3,8.2],k13m:[51.5,40,5.1,4.4],k1m:[104,28,7.5,6.5],
 k3m:[79.5,40,4.4,4],k6m:[72.6,15.4,11,9.6],k7m:[43,13.5,7.8,7.4],
 k8m:[49,34,5.8,5.6],y1m:[27.5,14.3,11,9.5],
 '03m':[92,18.6,9.8,8.7], '05m':[76.2,18.5,23,19.6],
 '08m':[124,53,19,19],'10mb':[61.5,32.5,7.6,6.5],'13m':[88,72,10,10],
 e2m:[78.5,13,15.1,13.2],e5m:[59.5,11.5,16.5,15],e8m:[44.5,33,17.9,16.5],
 e9m:[98,65,8,9],k11m:[64,15,14,11.8],k2m:[62,15,13.5,12],
 foto:[70,19,41,16]
};
function fon(r,key,[x,y,h],max=Infinity){
 const [cx,cy,rx,ry]=sinir[key]||[x,y-h*.14,h*.55,h*.49];
 const w=Math.min(max,r.naturalWidth),H=Math.round(w*r.naturalHeight/r.naturalWidth);
 if(!w)return;
 const a=document.createElement('canvas');a.width=w;a.height=H;
 const g=a.getContext('2d');
 g.drawImage(r,0,0,w,H);const X=cx*w/141,Y=cy*H/79,R=rx*w/141,B=ry*H/79;
 const l=Math.max(0,Math.floor(X-R)),t=Math.max(0,Math.floor(Y-B));
 // Aynı kadrajdaki boyun ve yanakların orta tonunu kullan.
 const numune={'03m':[91.5,31.3,3,1.2],'05m':[76,55,7,2]}[key]||[x,y+h*.2,h*.28,h*.22];
 const [nx,ny,nw,nh]=numune;
 const ornek=g.getImageData(Math.round((nx-nw)*w/141),Math.round((ny-nh)*H/79),Math.max(1,Math.round(nw*2*w/141)),Math.max(1,Math.round(nh*2*H/79))).data;
 const ten=[];
 for(let i=0;i<ornek.length;i+=4){
  const [r,b,c]=[ornek[i],ornek[i+1],ornek[i+2]];
  if(r>80&&r>b*1.16&&b>c*1.07&&c>r*.27&&b>r*.49)ten.push([r,b,c]);
 }
 if(ten.length>8){
  ten.sort((a,b)=>a[0]-b[0]);const [r,g,b]=ten[Math.floor(ten.length*.62)];
  const oran=(x,y)=>Math.max(.46,Math.min(1.95,x/y));
  renkler.set(key,new T.Vector3(oran(r,181),oran(g,109),oran(b,83)));
 }
 const im=g.getImageData(l,t,Math.min(w-l,Math.ceil(2*R+2)),Math.min(H-t,Math.ceil(2*B+2)));
 const v=im.data;
 for(let j=0;j<im.height;j++){
  const dy=(j+t-Y)/B;if(Math.abs(dy)>=1)continue;
  const span=R*Math.sqrt(1-dy*dy),row=j*im.width;
  const L=Math.max(0,Math.floor(X-l-span)),D=Math.min(im.width-1,Math.ceil(X-l+span));
  for(let i=L+1;i<D;i++){
   const f=Math.min(1,Math.max(0,((i-L)/(D-L)-.32)/.36));
   for(let k=0;k<3;k++)v[(row+i)*4+k]=v[(row+L)*4+k]*(1-f)+v[(row+D)*4+k]*f;
  }
 }
 // Yatay çizgileri yumuşatırken özgün duvar sınırlarını koru.
 const copy=v.slice(),W=im.width;
 for(let j=1;j<im.height-1;j++)for(let i=1;i<W-1;i++){
  const d=((i+l-X)/R)**2+((j+t-Y)/B)**2;
  if(d>=1)continue;
  const rad=Math.min(12,Math.ceil(B*.18),j,im.height-1-j);
  for(let k=0;k<3;k++){
   const at=(j*W+i)*4+k;let sum=0;
   for(let n=-rad;n<=rad;n++)sum+=copy[at+n*W*4];
   v[at]=sum/(rad*2+1);
  }
 }
 g.putImageData(im,l,t);
 if(key==='05m'){
  // Yakın çekimde eski çene konturunun yerine yakadaki boyun gölgesi.
  g.save();g.scale(w/141,H/79);g.beginPath();g.ellipse(76,47,8.5,4.2,0,0,2*Math.PI);g.clip();
  g.drawImage(r,67.5*w/141,51.2*H/79,17*w/141,1.5*H/79,67.5,42.8,17,8.4);g.restore();
 }
 a.style.cssText='position:absolute;inset:0;width:100%;height:100%';r.replaceWith(a);return a;
}
export function filmKare(ad,r){
 const key=poz[ad]?ad:ad.split('-')[0],p=poz[key];
 if(!p||!ciz)return r;
 const e=document.createElement('div'),kat=document.createElement('canvas');
 e.style.cssText='position:absolute;inset:0';e.append(r,kat);
 const [x,y,h]=p,boy=h*(key==="foto"?3.3:1.5);
 kat.style.cssText='left:'+((x-boy/2)*100/141)+'%;top:'+((y-boy/2)*100/79)+'%;width:'+boy*100/141+'%;height:'+boy*100/79+'%';
 kat.width=kat.height=Math.min(512,Math.ceil(boy*11));
 const g=kat.getContext('2d'),s=kat.width/boy;
 g.scale(s,s);g.translate(boy/2-x,boy/2-y);
 let last=-1;
 e.oynat=(t,konus)=>{
  if(t===last)return;last=t;
  g.clearRect(x-boy/2,y-boy/2,boy,boy);ciz(g,key,p,konus);
 };
 e.hazir=r.hazir.then(()=>{fon(r,key,p);e.oynat(-2,false)});
 return e;
}

export async function kapak(url,max=480){
 const ad=url.split('/').pop().split('.')[0],key=poz[ad]?ad:ad.split('-')[0];
 if(!poz[key]||!ciz)return;
 const r=new Image();r.src=url;await r.decode();
 const a=fon(r,key,poz[key],max),g=a.getContext('2d');
 g.scale(a.width/141,a.height/79);ciz(g,key,poz[key],false);
 return a;
}
export function kapakKur(el,url,stil,max){
 kapak(url,max).then(a=>{
  if(a&&el.isConnected)el.style.setProperty(stil,'url('+a.toDataURL('image/webp',.9)+')');
 }).catch(()=>{}); // Yüklenemezse mevcut görsel kalır.
}
