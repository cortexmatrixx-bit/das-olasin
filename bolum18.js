// Fener · 66–71. Deniz fiziği, Karabaş ve kulenin ölçüleri 17'den gelir.
import * as T from 'three';
import { Deniz } from './bolum17.js';
import { ESIK17, fenerKulesi } from './bolum17b.js';
import { sahneEkle, GOREV } from './bolum3.js';
import { kalpGeo } from './bolum8.js';
import { Ana } from './ana.js';
import { V, gecici } from './yapi9.js';
import { us, rasgele, tahtaGeo } from './orman.js';
import { dalga, yuzYukle } from './yuzme.js';
import { karabasYukle, SES_KARABAS } from './karabas.js';
import { dizCok, uzan, yetis, egil, kavra } from './insan.js';
import * as snd from './ses.js';

const {sin,cos,PI,hypot,abs}=Math, cap=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const [X,Z]=ESIK17.fener, H=3, top=H+15.25;
const lines=['','Kayalara gidiyor! Feneri yakmam lazım!',
 'Karabaş! Hayır! Hayır!','Oğlum, niye atladın önüme? Niye yaptın bunu?',
 'Geçecek. Bak, ben buradayım. Geçecek oğlum.',
 'Patilerin buz gibi oldu. Ne olur bırakma beni.',
 'Sen beni hiç bırakmadın ki. Trende de, denizde de hep yanımdaydın.',
 'Ben anamı ağlattım. Sen yine de sevdin beni.',
 'Affet beni oğlum. Kalbini almak zorundayım.',
 'Kalbin bende atacak. Söz, seni anama götüreceğim.',
 'Kapat gözlerini. Korkma oğlum, ben buradayım.','Uyu Karabaş’ım, uyu.'];
const voice=(who,i)=>'b19_'+(who==='m'?'m':'w')+i;
export async function yukle18(o,k){
 const ids=k===71?[2,3,4,5,6,7,8,9,10,11]:k===69?[1]:[];
 await Promise.all([karabasYukle(),yuzYukle(),snd.sozPaket(ids.map(i=>voice(o.me.who,i)))]);
 snd.paket([...SES_KARABAS,'su_dalga','su_alti','su_kulac','su_kabar','o_makara','o_gicirti','o_kir','k_zincir','tr_kanca','mz_vefa','mz_dost','mz_sakin',...snd.AKS_MUZ]);
}
const tasks=[
 ['Kırık dümen','Salı kayalardan uzak tut. Köpük yaklaşırken tutun.'],
 ['Batık zincirler','Sarı şamandıraların altındaki üç zinciri çöz.'],
 ['Karşı ağırlık','İskeledeki frenleri boşalt. Karabaş’ı yukarı çek.'],
 ['Fırtına merdiveni','Kulenin dışından tırman. Rüzgârda korkuluğa tutun.'],
 ['Bir avuç ışık','Merceği çevir. Açık suyu aydınlatıp kayığı geçir.'],
 ['Son nöbet','Karabaş’ın yanında kal.']
];
const ledge=i=>{const a=i*.124;return V(X+4.15*sin(a),H+i*15.25/76,Z-4.15*cos(a))};
const gaps=[[-5,10],[1,19],[-10,28],[-6,37],[-20,46]];
const hooks=[[X+7,57],[X-6,61],[X+2,70]];
const route=[[-12,23],[7,30],[-6,38],[15,46]];
const quay=Z-12;
class Fener extends Deniz {
 mesh(g,m,x,y,z,parent=this.g){
  const e=new T.Mesh(g,m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;parent.add(e);return e;
 }
 bar(p,q,r,m=this.iron,parent=this.g){
  const d=q.clone().sub(p),e=this.mesh(new T.CylinderGeometry(r,r,d.length(),7),m,0,0,0,parent);
  e.position.lerpVectors(p,q,.5);e.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return e;
 }
 board(x,y,z,w,d,parent=this.g){
  return this.mesh(tahtaGeo(w,.14,d,this.rng,.012),this.wood,x,y-.07,z,parent);
 }
 rock(x,z,r,y=0){
  const e=this.mesh(new T.DodecahedronGeometry(1,1),this.stone,x,y-.65,z);
  e.scale.set(r,r*this.rng(.86,1.5),r*.87);e.rotation.set(.34,this.rng(0,6),.2);return e;
 }
 ring(x,y,z,r,parent=this.g){
  const g=new T.Group();g.position.set(x,y,z);parent.add(g);
  this.mesh(new T.TorusGeometry(r,.054,7,32),this.brass,0,0,0,g);
  for(let i=0;i<3;i++)this.bar(V(r*cos(i*PI/3),r*sin(i*PI/3),0),V(-r*cos(i*PI/3),-r*sin(i*PI/3),0),.027,this.iron,g);
  this.mesh(new T.SphereGeometry(.096,10,7),this.gold,0,r,0,g);return g;
 }
 kur(){
  const k=this.id=this.B.k;
  this.denizKur(1866,(x,z)=>-9+12*us(10,5,hypot(x-X,z-Z)),ESIK17.hava);
  this.rad9=125;this.tutar=true;this.salda=k!==67;this.salQ=new T.Quaternion();
  this.o.env.kilit=1;this.rng=rasgele(1818);this.dalK=k>=69?.66:1.04;
  this.wood=this.M(0xb68c62,{map:this.B.T.tahta});this.stone=this.M(0x666575,{map:this.B.T.kaya});
  this.iron=this.M(0x3f4248,{metalness:.6});this.brass=this.M(0xc58939,{metalness:.48,roughness:.38});
  this.gold=gecici(new T.MeshBasicMaterial({color:0xffcf67}));
  this.red=this.M(0xad3c27);this.foam=gecici(new T.MeshBasicMaterial({color:0xc2e8ec,transparent:true,opacity:.65}));
  this.n=0;this.u=0;this.wait=0;this.note='';this.btn=this.o.touch?'El':'E';this.turn=this.o.touch?'Çubuk':'A/D';
  this.aks=k===71?null:'aksiyon';this.muzS=k===71?'mz_vefa':'mz_sakin';
  // Yağmur tek çizim çağrısıdır. Vedada yavaşça kesilir.
  const drops=new T.BufferGeometry(),pts=new Float32Array(6*360);
  for(let i=0;i<pts.length;i+=6){
   const x=this.rng(-12,12),y=this.rng(0,17),z=this.rng(-12,12);
   pts.set([x,y,z,x+.054,y-.27,z+.02],i);
  }
  drops.setAttribute('position',new T.BufferAttribute(pts,3));
  this.rain=new T.LineSegments(drops,gecici(new T.LineBasicMaterial({color:0xabc4dc,opacity:.35,transparent:true,depthWrite:false})));
  this.rain.frustumCulled=false;this.g.add(this.rain);
  this.tower=fenerKulesi(this,X,H,Z);
  for(let i=0;i<26;i++){const a=i*2.4;this.rock(X+cos(a)*8,Z+sin(a)*7,1.3+this.rng(0,1.3))}
  this.K.koy(X,quay,0);this.kY=H;this.K.nesH=.1;
  if(k<=67)this.raft();
  if(k===67)this.dive();
  if(k===68)this.pier();
  if(k>=69)this.lamp();
  if(k===69||k===70)this.boat();
  if(k===71)this.goodbye();
  this.place(0);this.guv=[this.o.me.x,this.o.me.z,this.o.me.y,0];
 }
 basla(){
  this.o.bak(this.id===67?.75:0);this.place(0);
  if(this.id===67){this.yz.koy(X,-.45,50,.75);this.yz.nefes=1}
  if(this.id===71){this.o.tasGeri(.45);this.o.beddua()}
 }
 sonra(){
  if(this.id===67){this.heykel(X-3,55,'siper',0);this.heykel(X+6,65,'uzanan',2.6)}
 }
 raft(){
  this.raftG=new T.Group();this.g.add(this.raftG);
  for(let i=-5;i<=5;i++)this.board(.224*i,0,0,.22,3.1+this.rng(-.16,.16),this.raftG).material=i%3?this.red:this.wood;
  for(const z of [-1,1])this.bar(V(-1.25,-.1,z),V(1.25,-.1,z),.11,this.wood,this.raftG);
  this.rx=ESIK17.sal[0];this.rz=ESIK17.sal[1];
  if(this.id===66){
   for(const [x,z] of gaps)for(const d of [-1,1])for(let j=0;j<5;j++)this.rock(x+d*(6+4*j),z,2.65);
   // Geçidin köpüğünü dalga yüzeyine oturt. Tek ağ, farklı köpük boyları.
   this.crest=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),this.foam,96);
   this.crest.frustumCulled=false;this.g.add(this.crest);
   this.froth=Array.from({length:96},()=>[this.rng(-3.1,3.1),this.rng(-.65,.65),this.rng(.035,.13),this.rng(0,6.28)]);
   this.fleck=new T.Object3D();
  }
 }
 dive(){
  this.pierEnd=this.board(X+2,1,quay+2,3,2);
  this.rings=hooks.map(([x,z],i)=>{
   const y=-2.3-i*1.25;
   this.bar(V(x,-9,z),V(x,y,z),.29);
   const g=this.ring(x,y,z,.49);this.bar(V(x,y,z),V(x,0,z),.034,this.brass);
   this.mesh(new T.SphereGeometry(.38,12,8),this.gold,x,0,z);
   for(let j=0;j<6;j++)this.rock(x+cos(j)*3,z+sin(j)*3,1.3,-7);
   return g;
  });
 }
 pier(){
  this.pos=0;this.wheels=[];this.level=0;
  for(let i=-19;i<=19;i++){
   this.board(X+i*.46,H,quay,.45,3);
   if(i%5===0)for(const z of [-1.25,1.25])this.bar(V(X+i*.46,-8,quay+z),V(X+i*.46,H+.26,quay+z),.15,this.wood);
  }
  for(const d of [-6,6,0]){
   this.bar(V(X+d,H,quay+.7),V(X+d,H+1.4,quay+.7),.11);
   this.wheels.push(this.ring(X+d,H+1,quay+.5,.42));
  }
  this.lift=new T.Group();this.g.add(this.lift);
  for(let i=-3;i<=3;i++)this.board(i*.33,0,0,.32,2.1,this.lift);
  for(const x of [2,4])this.bar(V(X+x,-9,quay+2.7),V(X+x,H+2.4,quay+2.7),.1);
  this.bar(V(X+2,H+2.4,quay+2.7),V(X+4,H+2.4,quay+2.7),.13);
  this.cables=[2,4].map(x=>this.bar(V(X+x,0,quay+2.7),V(X+x,1,quay+2.7),.04,this.brass));
 }
 lamp(){
  // Kulenin dışındaki ahşap galeri.
  for(let i=0;i<48;i++){
   const a=i*PI/24;this.board(X+sin(a)*3.65,top,Z-cos(a)*3.65,.61,2.05).rotation.y=-a;
  }
  if(this.id===69){
   this.steps=[];
   for(let i=0;i<=76;i++){
    const p=ledge(i),q=ledge(i+1),a=i*.124;
    const e=this.board(p.x,p.y,p.z,.57,1.68);e.rotation.y=-a;this.steps.push(e);
    const up=(p,a,y)=>p.clone().add(V(.78*sin(a),y,-.78*cos(a)));
    this.bar(up(p,a,-.19),up(q,a+.124,-.19),.09,this.wood);
    this.bar(up(p,a,.92),up(q,a+.124,.92),.034,this.brass);
    if(i%3===0)this.bar(up(p,a,-.28),up(p,a,.92),.046);
   }
   this.step=0;
  }
  this.angle=0;this.lit=this.id===71;
  this.glass=gecici(new T.MeshBasicMaterial({color:0xffcf72,transparent:true,opacity:.12}));
  this.mesh(new T.CylinderGeometry(1.39,1.39,2.1,24,1,true),this.glass,X,top+1.13,Z);
  this.beam=this.mesh(new T.ConeGeometry(3.8,66,36,1,true),gecici(new T.MeshBasicMaterial({
   color:0xffdb89,transparent:true,opacity:.16,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide
  })),X,top+1,Z);this.beam.castShadow=false;this.beam.visible=false;
  this.light=new T.PointLight(0xffbd64,0,13);this.g.add(this.light);this.light.position.set(X,top+1.6,Z+1.8);
  this.dial=this.ring(X,top+1,Z+4.16,.38);
  this.bar(V(X,top,Z+4.33),V(X,top+1,Z+4.33),.08);
 }
 boat(){
  this.ship=new T.Group();this.g.add(this.ship);this.bp=V(X-16,0,Z+20);
  const hull=new T.LatheGeometry([[0,0],[.45,.08],[.86,.52],[.98,.86],[.91,.92],[.8,.53],[.4,.16],[0,.15]].map(v=>new T.Vector2(...v)),24);
  this.mesh(hull,this.wood,0,-.33,0,this.ship).scale.z=2.72;
  for(let i=-3;i<=3;i++)this.board(0,.03,i*.45,1.35-.065*i*i,.44,this.ship);
  this.mother=new Ana(this.g,this.o.U,this.o.ana18.govde,this.o.ana18.doku);
  this.mother.e.material.gecici=this.mother.e.customDepthMaterial.gecici=1;this.mother.goster(true);
  this.pool=this.mesh(new T.RingGeometry(2,2.35,48),this.gold,0,0,0);this.pool.rotation.x=-PI/2;
  this.pool.visible=false;
  this.spot=this.mesh(new T.CircleGeometry(1.18,32),gecici(new T.MeshBasicMaterial({color:0xfff5ce,transparent:true,opacity:.68,depthWrite:false})),0,0,0);
  this.spot.rotation.x=-PI/2;this.spot.visible=false;
  for(const [x,z] of route)for(const sign of [-1,1])this.rock(X+x+sign*5,Z+z,2.3);
 }
 goodbye(){
  this.dial.visible=false;
  this.heart=this.mesh(kalpGeo(),this.gold,X,top+1,Z+3.6);this.heart.visible=false;
  this.pulse=new T.PointLight(0xffa840,0,2.8);this.g.add(this.pulse);
  this.wave=this.mesh(new T.TorusGeometry(1,.025,9,80),this.foam,X,top+.6,Z+4);
  this.wave.rotation.x=PI/2;this.talk=2;this.nextWord=4.1;
 }

 place(v){
  const m=this.o.me,k=this.id,K=this.K;
  const set=(x,y,z,yaw=0)=>Object.assign(m,{x,y,z,yaw,air:0,fly:false});
  if(k<=67){
   const x=k===67?X:this.rx,z=k===67?49:this.rz,y=dalga(x,z)+.19;
   const tilt=this.raftG.rotation;tilt.x=(dalga(x,z-1)-dalga(x,z+1))*.43;
   tilt.z=(dalga(x+1,z)-dalga(x-1,z))*.43;this.raftG.position.set(x,y,z);
   this.salQ.copy(this.raftG.quaternion);
   const p=this.raftG.localToWorld(V(-.39,.02,-.34)),q=this.raftG.localToWorld(V(.43,.01,.35));
   if(k===66)set(p.x,p.y,p.z);else if(!this.t)this.yz.koy(X,-.45,50,.75);
   K.koy(q.x,q.z,0);this.kY=q.y;
  }else if(k===68){
   set(X+this.pos,H,quay,v===0?0:Math.sign(v)*PI/2);
   const y=.55+this.level*(H-.55);this.lift.position.set(X+3,y,quay+2.7);
   for(const e of this.cables){e.scale.y=H+2.4-y;e.position.y=y+e.scale.y/2}
   K.koy(X+3,quay+2.7,PI);this.kY=y;
  }else if(k===69){
   const p=ledge(this.step),q=ledge(Math.max(0,this.step-3.4));
   set(p.x,p.y,p.z,PI/2-this.step*.124);
   if(this.step<3.4)q.x-=1.72*(1-this.step/3.4);
   K.koy(q.x,q.z,PI/2-Math.max(0,this.step-3.4)*.124);this.kY=q.y;K.v=abs(v);if(K.v>.1){K.h.oyna('kos',.25);K.h.hiz=.56}else K.otur('dur');
  }else{
   set(X,top,Z+3.45,k===71?PI/2:0);
   K.koy(X+1.18,Z+3.49,-PI/2);this.kY=top;
  }
  if(k<=67)K.otur('otur');if(k!==67)this.o.yurudu(0,abs(v));
 }
 hiz(still){return this.id===71?0:super.hiz(still)}
 say(i){
  const f=voice(this.o.me.who,i);this.o.konus('evlat',lines[i]);snd.anlat(f);
  this.speech=snd.kayitBoyu(f)||Math.max(2.6,lines[i].length*.079);
 }
 finish18(dt){
  if(this.done){this.done-=dt;if(this.done<=0)this.B.sonraki();return true}
  return this.bitti;
 }
 pass(msg,delay=2.6){this.o.hint(msg,delay);this.done=delay;this.work=false;this.cbk9=null}
 tutAdim(dt,ix,iy,zip,E){
  if(this.bitti)return;
  if(this.speech>0&&(this.speech-=dt)<=0)this.o.konus(null);
  if(this.finish18(dt))return;
  if(this.id===67){super.tutAdim(dt,ix,iy,zip,E);this.place(0);return}
  this.o.env.adim(dt);
  const press=E&&!this.lastE;this.lastE=E;
  this.wait=Math.max(0,this.wait-dt);const slow=1-this.o.stone()*.35;
  if(this.id===66)this.row(dt,ix,iy,E,slow);
  if(this.id===68)this.crane(dt,ix,E,slow);
  if(this.id===69)this.climb(dt,iy,E,slow);
  if(this.id===70)this.guide(dt,ix,E);
  if(this.id===71)this.farewell(dt,press);
 }
 row(dt,ix,iy,E,slow){
  const g=gaps[this.n],z=g?g[1]:49;
  const dist=z-this.rz,brace=dist<3.9&&g;
  this.braced=E;
  this.rx=cap(this.rx+(-ix*4.6*slow+sin(this.t*1.3)*(E?.04:.47))*dt,-32,11);
  if(this.n>0&&this.rz<gaps[this.n-1][1]+1.5){const cx=gaps[this.n-1][0];this.rx=cap(this.rx,cx-1.85,cx+1.85)}
  if(!this.wait)this.rz+=dt*(E?1.05:cap(iy,0,1)*2.85*slow);
  if(g&&this.rz>=z-2.1){
   if(abs(this.rx-g[0])>1.92||!E){
    this.o.hint(abs(this.rx-g[0])>1.92?'Kayaların arasındaki açıklığa dön.':'Dalga gelmeden '+this.btn+' basılı tut.',2);
    this.rz-=2.3;this.wait=1;this.o.sars(.27);this.o.tasla(.035);snd.play('o_kir',.4);
   }else{this.n++;this.o.ferahla(.04);this.suSic(this.rx,this.rz);this.o.sars(.16)}
  }
  if(!g&&this.rz>=49)this.pass('Karabaş, sen burada kal. Zincirleri ben çözerim.');
  this.note=g?(brace?this.btn+' basılı tut · '+(abs(this.rx-g[0])<1.93?'Ortadasın':this.rx>g[0]?'Sağa':'Sola'):'İleri kürek çek · '+this.turn+' ile yön ver'):'İleri · iskeleye yanaş';
  this.place(0);
 }
 is(dt,E){
  const r=this.rings[this.n];if(!r)return;
  const p=this.yz.m(),d=p.distanceTo(r.position);
  this.u=cap(this.u+(E&&d<1.95?dt*.72:-dt*.4));
  r.rotation.z=this.u*PI*2;
  const dir=Math.atan2(r.position.x-p.x,r.position.z-p.z)-this.o.bakis();
  const side=cos(dir)<-.35?'Arkanda':abs(sin(dir))<.16?'Önde':sin(dir)>0?'Solda':'Sağda';
  this.note=d<1.95?this.btn+' basılı tut · '+Math.round(this.u*100)+'%':side+' '+Math.ceil(d)+' m · '+(this.o.touch?'Aşağı bakıp yüz':'C ile dal, boşlukla yüksel');
  if(this.u>=1){
   snd.play('k_zincir',.65);r.visible=false;this.u=0;this.n++;this.o.ferahla(.09);
   if(this.n===3)this.pass('İskele serbest. Şimdi Karabaş’ı çek!');
   else this.o.hint('Zincir çözüldü. Nefes alıp sıradakine dal.',3);
  }
 }
 crane(dt,ix,E,slow){
  const w=this.wheels[this.n];if(!w)return;
  const dx=w.position.x-X-this.pos,near=abs(dx)<.64;
  const v=near&&E?0:-ix*3.05*slow;
  this.pos=cap(this.pos+dt*v,-8.3,8.3);
  this.work=near&&E&&!this.wait;this.note=near?this.btn+' basılı tut':(dx<0?'Sağa':'Sola')+' git · '+Math.ceil(abs(dx))+' m';
  if(this.n<2){
   const pressure=.5+.5*sin(this.t*2.1+this.n);
   this.cbk9=['Dalga gücü',pressure];this.lightOn=pressure<.65;
   if(near)this.note=this.lightOn?this.btn+' · freni çevir '+Math.round(this.u*100)+'%':'Dalga vuruyor! Bırak, su çekilsin';
   if(this.work)this.u=cap(this.u+dt*(this.lightOn?.34:-.32));
   w.rotation.z=this.u*PI*4;
   if(this.u>=1){this.n++;this.u=0;snd.play('tr_kanca',.7);this.o.hint(this.n===1?'Öbür freni de aç.':'Ortadaki çıkrığa dön.',2)}
  }else{
   this.cbk9=['Halat gerilimi',this.u];
   this.u=cap(this.u+dt*(this.work?.33:-.52));
   if(this.work&&this.u<.9)this.level=cap(this.level+dt*.14);
   if(near)this.note=this.wait?'Halat soğuyor':this.u>.72?'Bırak! Halat kopacak':this.btn+' ile çek · '+Math.floor(this.level*100)+'%';
   if(this.u===1&&!this.wait){this.level=cap(this.level-.36);this.wait=1.6;this.o.sars(.2);snd.play('o_gicirti');this.u=.36}
   w.rotation.z=this.level*PI*8;
   if(this.level===1){this.K.havla();snd.play('kp_hav1');this.pass('Başardık oğlum! Şimdi yukarı.')}
  }
  if(this.work)this.pos+=cap(dx,-dt*1.8,dt*1.8);this.place(v);this.o.yurudu(dt,abs(v));
 }
 climb(dt,iy,E,slow){
  const cycle=this.t%7.6,wind=cycle>5.65;
  if(cycle>4.15&&!this.warn18){this.warn18=true;this.o.simsek();this.K.havla()}
  if(cycle<1)this.warn18=false;
  this.braced=E;this.cbk9=['Rüzgâr',cycle/7.6];
  this.note=cycle>4.1?this.btn+' basılı tut · '+(wind?'Sıkı tutun!':'Fırtına geliyor'):'İleri · sahanlığa tırman';
  let speed=E?0:cap(iy,-1,1)*3.35*slow;
  if(wind&&!E){
   speed=-4.1;if(!this.wait){this.wait=2;this.o.sars(.17);snd.play('o_gicirti',.65)}
  }
  this.step=cap(this.step+speed*dt,19*this.n,76);
  if(this.step>=19*(this.n+1)){this.n++;this.o.ferahla(.055);if(this.n<4)this.o.hint('Sahanlık '+this.n+' · burada güvendesin.',2)}
  this.place(speed*.54);this.o.yurudu(dt,abs(speed)*.54);
  if(this.step>=76){this.o.simsek();this.say(1);this.pass('Kayıkta biri var!',this.speech+1.5)}
 }
 guide(dt,ix,E){
  this.angle=cap(this.angle+((E?0:sin(this.t*2.1)*.11)-ix*.73)*dt,-.92,.92);
  this.dial.rotation.z=this.angle*3;
  const [x,z]=route[this.n],aim=Math.atan2(x,z),err=aim-this.angle;
  this.lit=!!E;this.work=E||abs(ix)>.05;
  this.u=cap(this.u+dt*(E&&abs(err)<.079?.23:-.12));
  this.note=abs(err)<.079?this.btn+' basılı tut · yolu aydınlat':this.turn+' · '+(err>0?'sola':'sağa')+' çevir';
  this.cbk9=['Geçit '+(this.n+1),this.u];
  const [a,b]=route[this.n-1]||[-16,20];
  const glide=us(0,.82,this.u);this.bp.set(X+a+(x-a)*glide,0,Z+b+(z-b)*this.u);this.ship.rotation.y=Math.atan2(x-a,z-b);
  if(this.u===1){
   this.n++;this.u=0;this.o.ferahla(.07);snd.play('tr_kanca',.4);
   if(this.n===4)this.pass('Kayık kurtuldu. Anan ışığa bakıyor… Seni göremiyor.',6);
  }
 }
 farewell(dt,press){
  const t=this.t,K=this.K;
  const j=us(1.6,3.1,t);K.x=X+1.18-.65*j;K.z=Z+3.49-.22*sin(j*PI);
  this.kY=top+.54*sin(j*PI);K.kis=us(10,42,t);K.nesH=1-j;
  if(t>1.6&&!this.leap){this.leap=true;K.havla();snd.play('kp_hav2');this.o.simsek()}
  if(t>3.1){K.otur('yat',.8);if(!this.hit){this.hit=1;this.o.sars(.32);snd.play('kp_ince2',.77)}}
  this.sad=us(3.1,5.5,t);this.gray=us(4,43,t);
  const u=K.h.u;u.uGr.value=this.gray;u.uTo.value.setRGB(1-.36*this.gray,1-.29*this.gray,1-.21*this.gray);
  this.wave.visible=t<3.4;this.wave.scale.setScalar(.5+12*us(3.4,0,t));
  if(!this.taken)this.o.tasla(Math.max(0,.95*us(0,9,t)-this.o.stone()));
  if(this.talk<=11&&t>=this.nextWord&&(this.talk!==9||this.taken)){
   this.say(this.talk++);this.nextWord=t+this.speech+3.3;
  }
  if(this.talk===9&&t>=this.nextWord&&!this.taken){
   this.note=this.btn+' · Karabaş’ın kalbini al';
   if(press){this.taken=t;this.note='';this.o.env.var.karabasKalbi=1;this.o.env.kaydet();this.o.tasGeri(.1);snd.play('kalp_al');this.nextWord=t+2.3}
  }
  if(this.talk>11&&t>this.nextWord+4)this.pass('Kalbi artık seninle. Kıyıda tek bir iz var…',5);
 }

 hud(){
  const labels=['Kaya geçidi '+Math.min(5,this.n+1)+'/5','Zincir '+this.n+'/3',this.n<2?'Fren '+this.n+'/2':'Karabaş’ı çek','Basamak '+Math.floor(this.step||0)+'/76','Geçit '+this.n+'/4',this.taken?'Kalbi seninle':'Karabaş'];
  return {a:tasks[this.id-66][0],b:labels[this.id-66],c:this.done?'':this.note,y:!!this.work};
 }
 isYeri(){
  if(this.done)return null;
  if(this.id===67){const p=this.rings[this.n]?.position;return p?[[p.x,p.z,p.y,.72]]:null}
  if(this.id===68){const p=this.wheels[this.n]?.position;return p?[[p.x,quay,H,.6]]:null}
  return null;
 }
 kam(a,b,dik,mode){
  const m=this.o.me,t=this.t;
  switch(this.id){
   case 66:a.set(m.x,m.y+5,m.z-7.8);b.set(m.x,1.55,m.z+5);break;
   case 67:return super.kam(a,b,dik,mode);
   case 68:a.set(m.x*.6+X*.4,H+3.6,quay-6);b.set(m.x*.75+X*.25,H+.6,quay+.3);break;
   case 69:{
    const r=this.step*.124;
    a.set(X+sin(r)*8.8,m.y+2.9,Z-cos(r)*8.8);
    b.copy(ledge(this.step+1)).y+=.9;
    if(this.done){a.set(X-5,top+3,Z+7);b.copy(this.bp)}
    break;
   }
   case 70:
    a.set(X,top+10,Z+3.9);b.set(X,0,Z+28);
    if(this.done){a.copy(this.bp).add(V(-4,2.2,4));b.copy(this.bp).y+=.96}
    break;
   case 71:{
    const u=us(3,10,t),d=sin(t*.11)*.3;
    a.set(X+.4+d,top+1.95-u*.83,Z+7.6-u*1.87);
    b.set(X+.42,top+1-u*.46,Z+3.48);break;
   }
  }
  return [this.id===70&&!this.done?74:55,6];
 }
 poz9(J){
  if(this.id===67)return;
  this.K9=1;
  if(this.id===66){
   dizCok(J,1,.24);egil(J,this.braced?.59:.18+.09*sin(this.t*4));
   for(const d of [-1,1])uzan(J,d===1?7:11,V(d*.31,this.braced?.09:.28+.14*sin(this.t*4+d),.39),V(d,-1,0),1);
  }
  if(this.id===69&&this.braced){
   egil(J,.28);uzan(J,11,V(-.75,.91,.03),V(-1,-1,0),1);
  }
  if(this.work){
   const w=this.id===68?this.wheels[this.n]:this.dial;if(!w)return;
   const h=[7,11].map((i,j)=>[i,this.yerel9(w.localToWorld(V((j?-1:1)*(this.id===68?.42:.38),0,0)))]);
   h.sort((a,b)=>b[1].x-a[1].x);yetis(J,[[7,h[0][1]],[11,h[1][1]]],1);
   for(const j of [0,1])kavra(J,j?11:7,h[j][1],V(-sin(w.rotation.z),cos(w.rotation.z),0),1);
  }
  if(this.id===71&&this.sad){
   const u=this.sad;dizCok(J,u,.3);egil(J,u*(.28+.046*sin(this.t*2)),0,.18);
   this.oksa(J,u,0,true);
  }
 }
 ciz9(dt){
  const t=this.t,m=this.o.me;
  const rain=this.rain,pts=rain.geometry.attributes.position;
  rain.position.set(m.x,Math.max(0,m.y)-3,m.z);
  rain.material.opacity=this.id===71?.33*(1-us(2,20,t)):this.id===67&&m.y<-1 ? 0 : .35;
  for(let i=0;i<pts.count;i+=2){
   const y=(pts.getY(i)+17-dt*12)%17,x=(pts.getX(i)+12+dt*(this.braced?6:2.4))%24-12;
   pts.setXY(i,x,y);pts.setXY(i+1,x+.07,y-.27);
  }
  pts.needsUpdate=true;
  if(this.crest){
   const p=gaps[this.n];this.crest.visible=!!p;
   if(p){
    const f=this.fleck;
    this.froth.forEach(([dx,dz,r,phase],i)=>{
     const x=p[0]+dx+.12*sin(phase+t*2),z=p[1]+dz+.49*sin(t*2+dx*.35);
     const h=Math.max(0,sin(t*4+phase));
     f.position.set(x,dalga(x,z)+.04+h*h*r,z);
     f.scale.set(r*(1.2+h),r*(.31+h*.4),r*.87);f.updateMatrix();
     this.crest.setMatrixAt(i,f.matrix);
    });
    this.crest.instanceMatrix.needsUpdate=true;
   }
  }
  if(this.ship){
   this.bp.y=dalga(this.bp.x,this.bp.z);this.ship.position.copy(this.bp);
   this.ship.rotation.z=.06*sin(t*2);
   this.mother.adim(dt,t,this.bp.clone().add(V(0,.03,0)),V(X,top,Z));
  }
  if(this.beam){
   const r=route[Math.min(this.n,3)],d=this.id===71?38:hypot(...r);
   const a=this.id===71?this.t*.27:this.angle;
   const dest=V(X+sin(a)*d,.35,Z+cos(a)*d),p=V(X,top+1.14,Z);
   if(this.pool){this.pool.visible=this.id===70&&!this.done;this.pool.position.set(X+r[0],dalga(X+r[0],Z+r[1])+.25,Z+r[1])}
   if(this.spot){this.spot.visible=this.pool.visible;this.spot.position.copy(dest);this.spot.position.y=dalga(dest.x,dest.z)+.26}
   this.beam.visible=this.lit;this.light.intensity=this.lit?24:0;this.glass.opacity=this.lit?.95:.11;
   this.beam.position.lerpVectors(p,dest,.5);this.beam.scale.y=p.distanceTo(dest)/66;
   this.beam.quaternion.setFromUnitVectors(V(0,1,0),p.sub(dest).normalize());
  }
  if(this.heart){
   const f=this.taken?us(0,1.7,t-this.taken):0;
   this.heart.visible=t>22&&f<1;
   this.heart.position.set(X+.56-.39*f,top+.68+.23*f+.03*sin(2*t),Z+3.6);
   this.heart.scale.setScalar((.43+.04*sin(5*t))*(1-f)*us(22,27,t));
   this.pulse.position.copy(this.heart.position);this.pulse.intensity=this.heart.visible?1.6+.4*sin(5*t):0;
  }
 }
 kapat(){if(this.speech>0){snd.anlatKes();this.o.konus(null)}this.o.env.kilit=0;this.mother?.dt.dispose();super.kapat()}
}
tasks.forEach((task,i)=>{GOREV[66+i]=task;sahneEkle(66+i,Fener)});
