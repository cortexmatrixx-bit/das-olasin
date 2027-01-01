// Fener. Kıyı, merdiven ve lamba odası aynı dünyada kalır.
import { korsanGemisi } from './gemi.js';
import * as THREE from 'three';
import { alevMat } from './kar.js';
import { gulumse } from './agiz.js';
import { HAFIF, birlestir } from './telefon.js';
import { clamp } from './dunya.js';
import { us, rasgele, tahtaGeo, Egrelti, zeminMat } from './orman.js';
import { sahneEkle } from './bolum3.js';
import { V, mix, rnd, wrap, son, YA, PI, gecici } from './yapi9.js';
import { eldivenKur } from './bolum15.js';
import { klip, joints, yaz, LEN, uzan, tutus, kavra, on, yetis, egil } from './insan.js';
import { SU, dalga, suAlti } from './yuzme.js';
import { Deniz, HAVA17 } from './bolum17.js';
import * as snd from './ses.js';
import { ESIK17, fenerKulesi } from './bolum17b.js';
import { hazir, hazirCok, hazirYukle } from './hazir.js';
import {korsanYukle} from './korsan.js';
export const yukle18 = (o,U) => Promise.all([korsanYukle(o,U),snd.sozPaket([...snd.SES18,'f18_ag','f18_k7','f18_k8','f18_m6','mz_sakin','mz_savas','f18_kiyi','f18_kurek2','f18_kurek3','f18_tayfa','mz_gizli','mz_vefa','o_can']),
  hazirYukle(['dutch_ship_medium','rock_07','rock_09','wooden_lantern_01','dead_tree_trunk',
    'wine_barrel_01','Barrel_01','wooden_crate_01','wooden_crate_02','wooden_bucket_01','cannon_01'])]);
const [X,Z] = ESIK17.fener, [SX,SZ] = ESIK17.sal, Y = 2, KIYI = Z-12, A = Math.atan2(X-SX,KIYI-SZ);
const KUREK18=['f18_kurek','f18_kurek2','f18_kurek3'];
const BX=X+4.76,BZ=Z-20.13;
export const KUM=BZ-710, boy70=d=>.105*d+.09;

// Batıştan sonra kameradan çıksalar da beş yüzücünün rotası sürer.
// Kayığa yaklaşırken üçü soldan, ikisi sağdan geçer.
const SIGLIK=[-2,1,2,-1,0].map(i=>[BX+i*2.4,KUM+12+Math.abs(i)*1.5])
export const ESIK18={
  oyuncu:[BX,boy70(8),KUM-8,PI],karabas:[BX+1.85,boy70(6),KUM-6,0],
  kayik:[BX,boy70(4)+.25,KUM-4,0],ay:[BX+8,18,KUM+76],isik:1.4,dalga:.12,
  yuzenler:SIGLIK
};
const sozler = {
 k4:'Elimden kurtulamazsın ufaklık!',k5:'Kayalık! Dümeni kır, dümeni kır!',
 k6:'Allah kahretsin!',p1:'Gemi su alıyor! Batıyoruz!',m5:'Battılar... Kurtulduk oğlum.',
 k3:'Kaçıyorlar! Kayıkla kaçıyorlar, yakalayın!',
 m1:'Hadi Karabaş, az kaldı. Fenere gidiyoruz.', m2:'Yapma oğlum, gıdıklanıyorum!',
 kiyi:'Bu gece burada uyuruz.', m3:'İyi geceler Karabaş.', m4:'Karabaş, kalk! Fener yıkılıyor, kaçmamız lazım!',
 k1:'Işık var! Fenerde biri var! Topları hazırlayın!', k2:'Ateş!', gul:'Dur Karabaş, dur! Yalama yüzümü!'
};
const {sin,cos,hypot} = Math;
export class Fener extends Deniz {
  kur() {
    snd.fenerCikis(true);
    const zemin=(x,z)=>{
      const r=hypot((x-X)*1.16,z-Z);
      return mix(-9, Y-1.4*us(6,12,r),us(16,11.8,r)) + us(4,8,Math.abs(x-X))*us(14,8,r)*(1.6+sin(x)*cos(z));
    };
    this.denizKur(1866,zemin,'aksam');
    // Deniz opak. Kaçışta yalnız fenerin etrafındaki kara su üstünde.
    const taban=new THREE.PlaneGeometry(34,34,54,54).rotateX(-PI/2),p=taban.attributes.position;
    for(let i=0;i<p.count;i++)p.setY(i,zemin(X+p.getX(i),Z+p.getZ(i)));
    taban.computeVertexNormals();
    this.siga=new THREE.Mesh(taban,gecici(this.kum.clone()));this.siga.material.onBeforeCompile=this.kum.onBeforeCompile;
    this.siga.position.set(X,0,Z);this.siga.visible=false;this.siga.receiveShadow=true;this.g.add(this.siga);
    this.dalK = SU.uGu.value = .41;
    SU.uBd.value.set(999,0,.14);
    this.hvA=JSON.parse(JSON.stringify(HAVA17.aksam));
    const M=this.M,R=rasgele(18);
    /* tahta: vagonun kopan duvarı */ const G = this.sal = new THREE.Group(), kir = suAlti(M(0xc9584a, { map: this.B.T.tahta, roughness: .75 })), kr2 = suAlti(M(0xa98458, { map: this.B.T.tahta })), ek = (g, m, x, y, z) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; G.add(e); return e }; for (let i = 0; i < 11; i++) ek(tahtaGeo(.225, .07, 3.1 + R(-.22, .22), rasgele(i + 3), .012), i % 4 === 2 ? kr2 : kir, (i - 5) * .23, 0, R(-.08, .08)); for (const z of [-1.1, 0, 1.1]) ek(new THREE.BoxGeometry(2.5, .08, .14), this.koyM, 0, -.075, z); for (const x of [-1.05, 1.05]) ek(new THREE.BoxGeometry(.05, .02, 2.6), this.dmM, x, .045, 0); this.g.add(G); this.salQ = new THREE.Quaternion(); this.salda = 0;
    this.eld=eldivenKur(M); this.g.add(this.eld);
    this.fok=[this.canliEk('fok',1,-8,-4,35),this.canliEk('yavru',.52,-12,-4,35)];
    this.kule=fenerKulesi(this,X,Y,Z);
    this.kule.scale.set(1.68,1.6,1.68);
    this.kuleKur();this.sessizKur();this.disliKur();
    // Ortak derle() yalnız perde arkasında gizli nesneleri bir kez çizer.
    const ornek=new THREE.PlaneGeometry(.01,.01);
    this.golgeOrnek18=new THREE.Group();
    this.g.add(this.golgeOrnek18);
    for(const side of [THREE.DoubleSide,THREE.BackSide]){
      const m=gecici(new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,side}));
      const e=new THREE.Mesh(ornek,m);e.visible=false;this.golgeOrnek18.add(e)
    }
    // Perde arkasında derlenen ışık sayısını koru. Kaynaklar hareketli
    // gövdede kalır, sahnedeki eşleri grup saklanınca yalnızca söner.
    this.isikCiftleri=[];
    // Sabit ışık sayısı. Telefonda görünmeyen fenerler için ayrı bir
    // aydınlatma hesabı yapma. En güçlü üç kaynağı her karede güncelle.
    if(HAFIF && this.B.k<71){
      this.yakinIsik=Array.from({length:3},()=>{
        const l=new THREE.PointLight(0xffffff,0);this.g.add(l);return l
      })
    }
    document.getElementById('hud').classList.add('fenerHud');

    this.dil18=new THREE.Mesh(new THREE.SphereGeometry(1,10,7),M(0xe88083,{roughness:.36}));
    this.dil18.visible=false;this.g.add(this.dil18);
    this.detay.traverse(k=>{
      if(!k.isPointLight)return;
      const l=k.clone();l.intensity=0;
      k.layers.disableAll();if(!HAFIF)this.g.add(l);
      this.isikCiftleri.push({k,l})
    });
    this.tutar=true; this.nefesiz=true; this.muzS='mz_dost'; this.duy='mz_dost';
    this.o.env.fener=false; this.o.env.kilit=0;
    this.p=0; this.yan=0; this.ac=A; this.inis=0; this.yala=0; this.yol=0; this.tur=0;
    this.salda=true; this.konu='sal'; this.suYer(0);
  }
  sonra(){
    const f=klip('m_dur',0,new Float32Array(LEN));
    f[89]-=.42;
    const J=joints(f,'m');
    for(const s of [-1,1]){
      uzan(J,s>0?14:18,V(.15*s,.1,.42),V(.05*s,.4,1));
      uzan(J,s>0?7:11,V(.12*s,.61,.31),V(.7*s,-.5,-.2))
    }
    on(J,[5],new THREE.Quaternion().setFromAxisAngle(V(1,0,0),.32));
    this.bekci=this.o.W.add({x:X+.86,z:Z-4.19,y:Y+6.16,yaw:-.36,k:.96,
      p:yaz(J,f),who:'m',seed:1,heart:true,sabit:true});
    this.balikciPoz=yaz(J,f);
    this.adaTas=this.o.W.add({x:BX-3.6,z:KUM-5,y:boy70(5),yaw:.75,k:1,p:yaz(J,f),who:'m',seed:70,heart:true,sabit:true});
    this.heykel(X-3,Z-8,'siper',PI);
    this.heykel(X+3,Z-8,'uzanan',2.6);
    // Yolcu.kur, sonra() ile basla() arasında sabit engel ızgarasını çıkarır.
    // Karabaş hareketli gövde olarak koru() içinde zaten sınanıyor. Derleme
    // sırasında gövde ve kürk sahnede kalsın, sabit engellere eklenmesin.
    const h=this.K.h;
    this.o.scene.add(h.e,...h.kat)
  }
  basla(){
    const h=this.K.h;
    this.g.add(h.e,...h.kat);
    if(this.B.k>=67){
    const inis=this.B.k>=68;
    this.p=1;this.inis=2;this.suYer(0);this.gir(inis);
    if(inis){
      this.ay.position.x=-13;this.gemi.visible=this.yik.visible=true;
      this.gemi.position.set(0,-.8,36);this.parla.intensity=12;
      this.kopacak.forEach(e=>e.visible=false);this.camlar.forEach(([e])=>e.visible=false);
      this.bekci.heart=false;this.o.W.dirty=true;this.los.color.setHex(0xff6123);
      this.kacBasla();if(inis&&this.B.k>=69)this.kacYer(0);
      if(this.B.k>=69){
        const sonKayit=this.B.k>=70;
        this.tur=0;this.disT=10;this.yol=20.13;this.coktu=true;
        this.mercek.visible=this.kapi.visible=false;this.disari(0,false,false);
        this.sessizBasla();
        if(sonKayit){
          this.sure69=52;this.mesafe=96;this.ayT=7.64;
          this.emir=this.t-4.52;this.can69=true;this.kurekAdim(0,0,0);this.disliBasla()
        }
      }
    }
  }else this.suYer(0) }
  de(n){
    const ad=n==='gul'?'b16_m3':'f18_'+n;
    this.o.konus(n.startsWith('k')&&n!=='kiyi'?'kaptan':n==='p1'?'korsan':'evlat',sozler[n]);
    snd.anlat(ad); this.sus=this.t+(snd.kayitBoyu(ad)||3);
  }
  yuru(yon){
    const m=this.o.me
    this.tutar=false;this.rad=1000;this.bakis18=null;this.yavas=1
    Object.assign(m,{vx:0,vy:0,vz:0,v:0,fly:false,air:0})
    if(yon!=null){this.o.bak(yon);this.o.snap()}
  }
  atlamaYeri(){
    const i=this.tur
    return !this.disT&&(i<=66.65&&!this.av||this.bosluk.some(([a])=>i>=a+.39&&i<a+3.5))
  }
  adim(dt,E){
    const zip=this.sicra68;this.sicra68=false
    this.tutAdim(dt,0,0,zip,E)
  }
  iskelede(x,z){return Math.abs(x-X-2.45)<1.08&&z<=Z-8&&z>Z-21.24}
  // Sarmalın hangi katında olduğumuzu önceki basamak belirler.
  // X ve Z ortak yürüyüşten gelir, yalnız döşeme yüksekliğini örnekle.
  kat(x,z){
    const a=Math.atan2(x-X,Z-z)*18/PI
    const n=clamp(a+36*Math.round((this.sira(this.tur)-a)/36),0,144)
    return n<=108?n:n<=135?108+(n-108)/1.5:126+2*(n-135)
  }
  kuleCarp(m){
    const x=m.x-X,z=m.z-Z,r=hypot(x,z)||.001
    const oda=this.tur===144
    const d=clamp(r,oda?1.28:2.43,oda?4.29:4.41)
    m.x=X+x*d/r;m.z=Z+z*d/r
    const kutu=(a,b,w,l)=>{
      const u=m.x-X-a,v=m.z-Z-b
      if(Math.abs(u)<w&&Math.abs(v)<l){
        if(w-Math.abs(u)<l-Math.abs(v))m.x=X+a+Math.sign(u||1)*w
        else m.z=Z+b+Math.sign(v||1)*l
      }
    }
    if(oda){
      kutu(-2.85,.6,.97,1.36)
      if(!this.kacis)kutu(1.67,-1.55,.55,.62)
      if(x<0&&z<0&&r>1.86){
        if(z< -2.44&&x>-.65)this.tur=this.kat(m.x,m.z)
        else if(z>-.42)m.z=Z
        else{m.x=X+x*1.86/r;m.z=Z+z*1.86/r}
      }
    }else{
      if(this.tur<2&&x<-.28&&z<0)m.x=X-.28
      if(Math.abs(this.tur-36)<4)kutu(.34,-4.19,1.11,.76)
      if(Math.abs(this.tur-72)<3)kutu(.04,-4.2,.63,.62)
      this.tur=this.kat(m.x,m.z)
      if(this.kacis){
        const alt=this.kaldir<1?82:this.av?0:66
        if(this.tur<alt){
          this.tur=alt
          const p=this.basamak(alt,d);m.x=p.x;m.z=p.z
        }
      }
    }
  }
  zemin(x,z){
    if(this.c70?.in)return this.kumY(x,z)
    if(this.ic&&!this.disT)return Y+Math.round(this.tur)/6
    if(this.iskelede(x,z))return Math.max(this.rihtim(Z-z),this.o.W.h(x,z))
    return null
  }
  carp(m){
    if(this.c70?.in){
      // Gol.sinir eski geçidin sınırını uygular. Kumda yalnız ağaç ızgarası ortak.
      this.B.ag.carp(m)
      if(this.adaBoy)this.adaSinir(m);else {m.x=clamp(m.x,BX-39,BX+39);m.z=clamp(m.z,KUM-37,KUM-.28)}
      const p=this.kayik.position
      const it=(x,z,w,l)=>{
        const u=(m.x-x)/w,v=(m.z-z)/l,r=hypot(u,v)
        if(r<1&&r){m.x=x+w*u/r;m.z=z+l*v/r}
      }
      it(p.x,p.z,1.52,3.08)
      if(!this.adaBoy)it(BX+1.85,KUM-6,.55,.83)
      it(BX-3.6,KUM-5,.58,.58)
      for(const q of this.kumEngel)it(q.x,q.z,q.w,q.l)
      for(const q of this.adaBoy?this.yakinAgac(m.x,m.z):this.agac){
        const r=.54*q.k+.41;
        if(Math.abs(m.x-q.x)<r&&Math.abs(m.z-q.z)<r)it(q.x,q.z,r,r)
      }
      for(const q of this.yakinKaya)it(q.x,q.z,q.w+.26,q.l+.26)
      return
    }
    if(this.ic&&!this.disT)return this.kuleCarp(m)
    const dx=m.x-X,dz=m.z-Z,r=hypot(dx,dz)||.01
    if(r<5.52){m.x=X+dx*5.52/r;m.z=Z+dz*5.52/r}
    const d=hypot(dx*1.16,dz)
    if(d>11.8){
      const x=clamp(dx,1.51,3.39),z=clamp(dz,-21.1,-8)
      if(hypot(x-dx,z-dz)<hypot(dx,dz)*(1-11.8/d)){m.x=X+x;m.z=Z+z}
      else{m.x=X+dx*11.8/d;m.z=Z+dz*11.8/d}
    }
  }
  el(metin,tut=false){
    const tus=this.o.touch?'El düğmesine':"E’ye";
    const basili=this.o.touch?'El düğmesini':"E’yi";
    return (tut?basili+' basılı tut, ':tus+' bas, ')+metin[0].toLocaleLowerCase('tr-TR')+metin.slice(1)
  }
  tutAdim(dt,ix,iy,zip,E){
    const bas=E&&!this.eE;this.eE=E;
    this.o.env.adim(dt);
    if(this.sus && this.t>=this.sus){this.o.konus(null);this.sus=0}
    this.hareket=false;

    const env=this.o.env;
    if(this.sessiz&&this.kilic18!==!!env.kilicta){
      if(env.kilicta||this.kilic18)this.haber18(env.kilicta?
        (this.o.touch?'Kılıç elinde. Vur ile savur':'Kılıç elinde. Sol tık ya da E ile savur'):'Kılıcını kınına koydun',2);
      this.kilic18=!!env.kilicta
    }
    // Kürek toplama ve kıyıya inme komutu kılıçtan önce gelir.
    if(bas&&this.sessiz&&env.kilicta&&!this.filmde()){
      const c=this.c70;
      if(!c||!c.in&&!(c.d>566&&!c.kilit||c.oh&&c.d>709))env.vur()
    }
    if(this.c70)this.disliAdim(dt,ix,iy,zip,E);
    else if(this.sessiz)this.kurekAdim(dt,ix,iy);
    else if(this.kacis)this.kacAdim(dt,ix,iy,zip,E,bas);
    else if(this.ic) this.kuleAdim(dt,ix,iy,bas,E);
    else this.denizAdim(dt,ix,iy,bas,zip);

    // Yeni bir işe yaklaşınca bir kez göster. Defter yazısını ve sözleri kesme.
    if(!this.dus&&!this.sus&&!this.uyku&&!this.filmde()){
      const c=this.c70,m=this.o.me
      let yazi=null
      if(c){
        if(c.in?c.ipte:!c.bat&&c.d>566&&!c.kilit||c.oh&&c.d>709)yazi=this.disliHud().b
      }else if(this.kacis){
        if(this.disT?this.binYer:this.atlamaYeri()||this.tur<=82.8&&this.kaldir<1)yazi=this.kacHud().b
      }else if(!this.sessiz){
        if(this.ic&&this.kapida()&&this.islem!=='fener')yazi=this.el('Dışarı çık')
        else if(!this.ic&&this.konu==='sal')yazi=this.el('Suya in')
        else if(!this.ic&&this.konu==='it')yazi=this.el(this.kalan<1.5?'Kayaya çık':'Bırak')
        else if(!this.ic||this.islem!=='al'||this.tur>68){
          const h=this.isYeri()?.[0]
          if(this.ic&&this.tur===144){
            if(this.islem==='yat'?this.yatYer:this.yakin&&['yag','fitil','kol'].includes(this.islem))yazi=this.hud().b
          }else if(h&&hypot(m.x-h[0],m.z-h[1])<1.6&&Math.abs(m.y-h[2])<1.8)yazi=this.hud().b
        }
      }
      const baslik=yazi?.includes('%')?null:yazi
      if(baslik&&baslik!==this.ipucu18&&this.t>=(this.yaziSon||0)&&!yazi.includes('%'))this.o.ipucu18(yazi,2.6)
      this.ipucu18=baslik
    }
    if(!this.hareket && !this.sus && this.o.stone()>.55 && this.t>(this.fisil||0)){
      this.fisil=this.t+25;this.o.beddua()
    }
  }
  haber18(yazi,sure=2.4){
    this.yaziSon=this.t+sure;this.o.ipucu18(yazi,sure)
  }
  hiz(){return super.hiz(0)}
  denizAdim(dt,ix,iy,bas,zip){
    const m=this.o.me,g=this.sal.position
    if(this.konu==='kapi'){
      if(bas){
        if(hypot(m.x-X,m.z-Z+5.5)<1.45)this.gir()
        else this.o.hint('Aralık kapıya yaklaş',2)
      }
      return
    }
    if(this.konu==='yuz'){
      this.suYer(dt);
      const a=this.bakis18?.yon??this.ac,u=sin(a)*iy-cos(a)*ix,w=cos(a)*iy+sin(a)*ix
      const x=m.x+u*dt*2,z=m.z+w*dt*2
      if(hypot((x-X)*1.16,z-Z)>12.4&&hypot(x-g.x,z-g.z)>2&&!this.iskelede(x,z)){m.x=x;m.z=z}
      m.y=dalga(m.x,m.z)-1.09;this.yz.git=hypot(ix,iy);this.yz.ph+=dt*(1+4*this.yz.git)
      if(this.yz.git>.05)m.yaw=Math.atan2(u,w)
      if(bas){
        const p=this.sp(0,0,-2.37)
        if(hypot(m.x-p.x,m.z-p.z)<1.35)this.konu='it'
        else this.o.hint('Tahtanın arka ucuna yaklaş',2)
      }
      return
    }
    if(this.t>5.8&&!this.selam){this.selam=1;this.de('m1')}
    if(this.konu==='sal'&&bas)this.konu='in';
    if(this.konu==='in'){
      this.inis+=dt;this.hareket=true;
      if(this.inis>1.23){this.konu='it';this.suSic(this.o.me.x,this.o.me.z);snd.play('o_su',.6)}
    }
    if(this.konu==='it'){
      this.ac=wrap(this.ac-ix*dt*1.16)
      this.hareket=hypot(ix,iy)>.06
      const v=(1.13+.64*us(.49,.53,this.p)*us(.61,.55,this.p))*iy
      const x=g.x+sin(this.ac)*v*dt,z=g.z+cos(this.ac)*v*dt
      if(hypot((x-X)*1.16,z-Z)>13.68&&(Math.abs(x-X-2.45)>2.15||z<Z-22.75))g.set(x,g.y,z)
      this.kalan=hypot(g.x-X,g.z-KIYI+1.8)
      this.p=clamp(1-this.kalan/73)
      if(v && this.t>(this.kulac||0)){
        this.kulac=this.t+1.38;snd.play('su_kulac',.27);
        this.suSic(this.o.me.x,this.o.me.z,.48);
        if(this.t>(this.soluk||8)){this.soluk=this.t+6;snd.play('o_nefes_ver',.26)}
      }
      if(this.p>.32&&!this.ilk){this.ilk=this.t;this.de('gul')}
      if(this.p>.64&&!this.iki){this.iki=this.t;this.de('m2')}
      if(this.p>.48&&!this.sesFok){this.sesFok=1;snd.play('fk_yavru',.62)}
      if(this.kalan<4&&!this.atla){this.atla=this.t;this.K.havla(.6)}
      if(this.kalan<1.5&&(bas||zip)){this.konu='cik';this.cikT=0}
      else if(bas){this.konu='yuz';this.birakYala=this.iki||this.ilk}
    }
    if(this.konu==='cik'){
      this.cikT+=dt;this.hareket=true;
      if(this.cikT>=1.08&&!this.kiyiSoz){this.kiyiSoz=true;this.de('kiyi')}
      if(this.cikT>=3.2){this.konu='kapi';snd.play('o_gicirti',.75)}
    }
    this.suYer(dt)
    if(this.konu==='kapi')this.yuru(0)
  }
  sp(x,y,z){return V(x,y,z).applyQuaternion(this.salQ).add(this.sal.position)}
  suYer(dt){
    const {me,W}=this.o,p=this.p,u=us(.8,1,p),v=us(0,1.25,this.inis),K=this.K;
    const serbest=this.konu!=='sal'&&this.konu!=='in'
    const x=serbest?this.sal.position.x:mix(SX,X,p),z=serbest?this.sal.position.z:mix(SZ,KIYI-1.8,p),a=serbest?this.ac:mix(this.ac,0,u)
    const G=this.sal; G.position.set(x,dalga(x,z)+.105,z);
    G.rotation.set(.018*sin(this.t*1.7),a,.024*sin(2*this.t),'YXZ'); this.salQ.copy(G.quaternion);
    const t=this.cikT||0,c=us(0,2.08,t),k=us(1.74,2.92,t),P=this.sp(-.42*(1-v),.055-1.25*us(.66,1,v),.15-2.52*v);
    // Salın solundan yüzerek kayaya yanaşır.
    P.x=mix(P.x,X,c);P.x-=2.05*us(0,.7,t)*us(2.25,1.1,t);
    P.z=mix(P.z,KIYI-.86,c)+1.36*us(2.33,3.1,t)+this.yol;
    P.y=mix(P.y,W.h(P.x,Math.max(P.z,KIYI+.5)),k);
    if(this.konu!=='yuz'){
    Object.assign(me,{x:P.x,y:P.y,z:P.z,yaw:a,air:0,fly:false});
    this.salda=v<.8||t>2.7; this.yz.yat=.51*us(.8,1,v)*us(2.2,1.6,t);
    this.yz.git=this.hareket?1:0; this.yz.ph+=dt*(this.hareket?5:1);
    this.o.yurudu(dt,this.konu==='kapi'&&this.hareket?1.55:0);
    }
    const an=this.iki||this.ilk,y=this.t-(an||-10);
    const l=this.yala=an&&an===this.birakYala?Math.max(0,this.yala-3*dt):us(0,.75,y)*us(this.iki?4:3,2.3,y);
    const j=this.atla?this.t-this.atla:0,h=us(0,4,j),b=us(3.4,4.4,j);
    const q=this.sp(.32*(1-l),.06,.30-1.65*l);
    const giris=us(5,7.25,this.yol);
    q.x=mix(q.x,X-.95+1.57*giris,h);q.z=mix(q.z,KIYI+1.35,h)+this.yol*.9+.49*giris;
    this.kY=mix(q.y,dalga(q.x,q.z)-.64,us(.5,1,j))+.6*sin(PI*clamp(j));
    const ky=W.h(q.x,q.z),egim=W.h(q.x,q.z+.48)-W.h(q.x,q.z-.48);
    this.kY=mix(this.kY,ky+Math.abs(egim)*.12,us(3.1,4,j));
    K.eg=-Math.atan(egim)*cos(a)*b;
    if(j>4.1&&!this.silkelendi){this.silkelendi=true;snd.play('o_su',.53,1.28)}
    K.koy(q.x,q.z,a+l*PI+us(3.8,4.5,j)*us(7,6,j)*PI+.23*sin(j*27)*us(4,4.4,j)*us(5.8,5,j));
    K.otur(j>0&&j<4||this.yol&&this.hareket?'kos':l>.1?'dur':'otur',.26);
    K.poz9=l>.01;
    if(K.poz9){K.h.u.uBo.value.set((.41+.08*sin(y*9))*l,.1*sin(y*4),0,1);K.h.u.uBa.value.set(.18*l,0,.2*sin(y*4),.09*l*(1+sin(y*9)))}
    if(j>1&&j<4&&Math.random()<dt*5)this.suSic(q.x,q.z,.4);
    if(j>4.2&&j<5.7){
      this.o.puff(q.clone().setY(this.kY+.75),3,3,0xd5efff,6,.8);
      if(Math.random()<dt*7)this.o.puff(P.clone().add(V(0,1.6,.14)),3,.93,0xdfedff,4,.4)
    }
    this.fok.forEach((F,i)=>{
      const w=us(.43,.49,p)*us(.62,.55,p),r=us(.47,.51,p)*us(.54,.51,p);
      const f=this.sp((i?-1:1)*(2.52-.96*r),0,-.42+sin(p*40+i)*.64);
      F.goster(w>0);f.y=dalga(f.x,f.z)+.16-(1-w)*3+.08*sin(4*this.t+i);
      F.pos.copy(f);F.yaw=a+(i?1:-1)*r*.37;F.hiz=1.6
    });
    if(this.t>(this.marti||6)&&p<.9){this.marti=this.t+24;snd.play('f18_marti',.2)}
  }
  govde(q){
    if(this.takla){
      q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),2*PI*this.takla));
      return V(0,.66,0).sub(V(0,.66,0).applyQuaternion(q))
    }
    if(this.yatis){
      // Yatakta ve kumda kalça etrafında geriye yaslan, sonra omuza dön.
      q.multiply(new THREE.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2*this.yatis));
      q.multiply(new THREE.Quaternion().setFromAxisAngle(YA,(this.ic?.09:.22)*this.yatis))
      return V(0,1,0).sub(V(0,1,0).applyQuaternion(q))
    }
    if(this.ic||this.konu==='kapi')return null;
    if(this.salda)return V();
    return super.govde(q)
  }
  poz9(J){
    if(this.c70?.in)return this.kumPoz(J);
    if(this.konu==='yuz'||!this.tutar&&!this.ic)return
    if(this.sessiz)return this.kurekPoz(J);
    if(this.kacis)return this.kacPoz(J);
    if(this.ic)return this.kulePoz(J);
    const t=this.cikT||0;
    if(this.salda){this.dizCok(J,us(.8,.1,this.inis)+us(2.7,2.8,t)*us(3.2,2.8,t),.32);return}
    const w=us(1.45,1.05,t),l=this.yala;
    for(const [a,s] of [[7,1],[11,-1]]){
      const p=this.yp(this.sp(s*.32,.083,-1.53)),n=V(0,-1,0).applyQuaternion(this.yz.sonQ.clone().invert());
      this.yasla(J,a,p,n,V(0,0,1),w);
      if(t>1.5)this.yasla(J,a,this.yp(V(X+s*.29,this.o.W.h(X,KIYI-.12),KIYI-.12)),n,V(0,0,1),us(1.5,2,t)*us(2.7,2.4,t))
    }
    gulumse(this.o.me.who,1.6*l);
    on(J,[5],new THREE.Quaternion().setFromEuler(new THREE.Euler(-.42*l,l*sin(this.t*6)*.5,.22*l)));
  }
  // Hazır çekimler ve serbest bakış aynı konum yumuşatmasından ve korumadan geçer.
  filmde(){
    return !!(this.uyku&&!this.bekleMetin || this.c70?.son || this.c70?.bat&&this.c70.oh<3.4 ||
      !this.c70&&this.sessiz&&this.ayT || !this.sessiz&&this.binis)
  }
  serbestBak(dx,dy){
    if(!this.tutar||this.kacis&&!this.disT||this.filmde())return;
    // Dönüşü yarıda kesen parmak eski hedeften değil, görünen açıdan sürdürür.
    if(!this.bakis18){
      const p=this.sonEgim??.22;
      this.bakis18={yon:this.o.ekranYonu(),egim:p}
    }
    const b=this.bakis18;
    b.yon=wrap(b.yon+dx);b.egim=clamp(b.egim+dy,-.75,1.15);b.an=this.t
  }
  yolYonu(){
    if(this.sessiz||this.disT)return PI;
    if(!this.ic)return this.konu==='kapi'?0:A;
    const i=this.tur;
    if(!this.kacis&&i>=144)return this.oda>=2&&this.oda<3.7&&this.islem==='yat'?-PI/2:0;
    if(this.kacis&&i>140)return PI;
    if(!this.kacis&&i<2)return .98;
    return (this.kacis?-1:1)*PI/2-this.sira(i)*PI/18-(this.kacis?1.57*us(3,0,i):0)
  }
  kam(a,b,dik){
    if(!this.tutar||this.kacis&&!this.disT){
      const m=this.o.me,y=this.o.bakis(),e=this.o.egik(),l=this.ic&&!this.disT?2.68:5
      this.yakinKamera=true;(this.kamMerkez??=V()).set(m.x,m.y+1.28,m.z)
      b.copy(this.kamMerkez);a.set(b.x-l*cos(e)*sin(y),b.y+l*sin(e),b.z-l*cos(e)*cos(y))
      if(this.c70?.in)a.y=Math.max(a.y,this.kumY(a.x,a.z)+.6,1.45)
      if(this.ic&&!this.disT&&this.tur>140)a.y=Math.max(a.y,m.y+1.65)
      // Alttan bakarken sahanlık zincirdeki gövdeyi örtmesin. Yatay bakış serbest.
      if(this.zAdim){
        // Kenardaki basamağın arkasından bakmak yerine taşıyıcı boşluğun içine yaklaş.
        const c=this.zAdim,w=us(0,.36,c.t)*(c.birak==null?1:us(.76,.34,c.t-c.birak));
        a.x=mix(a.x,X+1.12-.68*sin(y),w);
        a.z=mix(a.z,Z-.55-.75*cos(y),w);
        a.y=mix(a.y,m.y+1.67+.74*sin(e),w)
      }
      return [68,15]
    }
    const lens=this.hazirKam(a,b,dik),m=this.o.me,c=this.c70;

    if(this.filmde()){
      this.bakis18=null;this.yakinKamera=false;return lens
    }
    const ic=this.ic&&!this.disT,tekne=this.sessiz,su=!this.ic&&!tekne&&!this.salda;
    // Sarmalda ileri tuşu basamak boyunca, denizde kayığın burnuna doğru gider.
    const merdiven=ic&&!this.uyku&&(this.kacis||this.tur<144);
    const kosu=c&&!c.bat&&c.d<610;
    const iskele=this.kacis&&this.disT>=1.48;
    const hedef=kosu?PI+c.don:this.yolYonu();
    const h=tekne?1.22:su?1.55:1.21;
    const merkez=this.kamMerkez??=V();merkez.set(m.x,m.y+h,m.z);
    // Ay çekiminden ve batışa yaklaşırken mevcut kamera güzergâhına yumuşak bağlan.
    const payK=kosu?us(0,3,c.t)*us(610,592,c.d):1
    if(kosu&&payK<1){
      (this.gecisA??=V()).copy(a)
      ;(this.gecisB??=V()).copy(b)
    }
    if(merdiven||kosu||iskele){
      const r=kosu?9:iskele?4.2:2.65;
      a.set(m.x-r*sin(hedef),m.y+(kosu?5.7:this.kacis?2.53:1.72),m.z-r*cos(hedef));
      b.copy(merkez);if(kosu){b.x-=3*sin(c.don);b.z-=3*cos(c.don)}
    }
    const u=this.bakis18;
    if(u)u.pay=1
    this.yakinKamera=!!(!ic&&!tekne||this.bakis18||merdiven||kosu||iskele||tekne&&(!this.ayT||c?.oh));
    if(this.bakis18){
      // Açıları sararak dön. Karşı taraftaki hazır konuma düz çizgide geçme.
      // İskele başında tam boya açılınca kamera tekrar kule kapısına sıkışır.
      const r=ic?2.65:tekne?7.6:iskele?clamp(this.yol-5.65,1.4,5.5):5.5, pay=u.pay;
      const y=Math.atan2(merkez.x-a.x,merkez.z-a.z),yon=y+wrap(u.yon-y)*pay;
      const l=mix(a.distanceTo(merkez),r,pay);
      const e=mix(Math.atan2(a.y-merkez.y,hypot(a.x-merkez.x,a.z-merkez.z)),u.egim,pay);
      a.set(merkez.x-l*cos(e)*sin(yon),merkez.y+l*sin(e),merkez.z-l*cos(e)*cos(yon));
      b.lerp(merkez,pay);lens[1]=15;
      if(c&&c.bat&&!c.oh)lens[0]=mix(lens[0],dik?84:63,pay)
    }
    if(kosu&&payK<1&&!this.bakis18){
      a.lerp(this.gecisA,1-payK);b.lerp(this.gecisB,1-payK)
      this.yakinKamera=payK>.98
    }
    // Boşluktan düşerken öndeki köpek ile oyuncu arasına bakma.
    // Kuyunun açık tarafından düşüşü izle, geri dönüşte eski bakış saklı.
    if(this.dus&&this.alcal>0){
      const w=us(0,.37,this.t-this.dus.t);
      a.lerp(this.basamak(this.tur,.42).setY(m.y+2.58),w);
      b.lerp(merkez,w)
    }
    if(this.yakinKamera&&!ic)a.y=Math.max(a.y,dalga(a.x,a.z)+.64);
    this.sonEgim=Math.atan2(a.y-b.y,hypot(a.x-b.x,a.z-b.z));
    return lens
  }
  hazirKam(a,b,dik){
    if(this.c70)return this.disliKam(a,b,dik);
    if(this.sessiz)return this.sessizKam(a,b,dik);
    if(this.kacis)return this.kacKam(a,b,dik);
    if(this.ic)return this.kuleKam(a,b,dik);
    const l=this.yala,t=this.cikT||0,m=this.o.me;
    a.copy(this.sp(1.2+1.45*l,1.59-.87*l,-5.9+4.35*l));
    b.copy(this.sp(0,.54-.32*l,1.4-3.28*l));
    const w=us(0,2,t);a.lerp(V(m.x+1.05,m.y+2.15,m.z-3.6),w);a.x-=2.8*us(.955,1,this.p)*us(3.2,1.7,t);a.y+=1.23*us(.955,1,this.p)*us(3.2,1.7,t);b.lerp(V(m.x,m.y+1.24,m.z+.9),w);
    a.y=Math.max(a.y,dalga(a.x,a.z)+.42);
    return [dik?72:56,5]
  }
  ciz9(dt,saat,mode,J,root){
    if(this.yik.visible&&!this.sessiz){
      this.alevler.forEach((e,i)=>{
        e.scale.y=.93+.22*sin(this.t*14+i*5)+.17*cos(this.t*8+i);
        e.material.uniforms.eg.value=.25+.32*sin(this.t*9+i)
      });
      this.duman.forEach(([e,x,z],i)=>{
        const a=(i/8+this.t*.54)%1;
        e.position.set(x-.74*a+.17*sin(i+a*5),.4+a*3.65,z-.3*a);
        e.scale.setScalar(.24+a*.88);e.material.uniforms.k.value=.27*sin(a*PI)
      });
    }
    this.dil18.visible=false;
    const l=this.c70?this.sevinc18:this.konu==='it'?this.yala:0;
    if(l>.35&&J&&root){
      const agiz=this.K.agiz(),yanak=J.P[5].clone().applyMatrix4(root);
      const boy=agiz.distanceTo(yanak);
      if(boy>.105&&boy<.295&&l>.78){
        const dil=this.dil18,uzun=Math.min(.068,boy-.095)*us(.78,.96,l)*(.7+.3*sin(this.t*14));
        dil.visible=true;dil.position.copy(agiz).lerp(yanak,uzun*.5/boy);
        dil.lookAt(yanak);dil.scale.set(.022,.009,.5*uzun)
      }
    }
    if(this.gozKapak)this.gozKapak.hidden=mode!=='oyun';
    this.eld.visible=!!J&&(this.konu==='sal'||this.eldiven19);
    this.detay.visible=this.p>.315; this.kule.visible=!this.detay.visible;
    this.kapi.rotation.y=this.kacis?PI/2:.37+1.04*us(.95,1,this.p)+.05*sin(this.t);
    this.mG=this.yanma ? .45 : this.ic ? .22 : .16;
    if(this.c70){
      const c=this.c70;
      this.muz=c.oh>3?'mz_vefa':c.bat?null:'mz_aksiyon';
      this.mG=c.oh?.38*us(9,2,c.son):.59
    }else if(this.sessiz){this.muz=this.emir?'mz_aksiyon':'mz_gizli';this.mG=this.emir?.59:.095}
    else if(this.kacis){this.muz=this.kosBas?'mz_aksiyon':null;this.mG=this.disT?.31:this.av?.53:.43}
    else if(this.uyku>3.2)this.muz=null;
    if(this.yanma){
      if(this.islem!=='bak')this.mercek.rotation.y+=dt*.86;this.toz.rotation.z+=dt*.8;
      this.toz.material.opacity=.53*(1-us(0,1,this.uyku||0));
      this.kol.rotation.z=-PI*1.7*us(0,.8,this.t-this.yanma)
    }

    if(this.eld.visible)this.eld.position.copy(tutus(J,11).p.applyMatrix4(root));
    if(this.ic)this.kuleCiz(dt,J,root);
    for(const {k,l} of this.isikCiftleri){
      let e=k;
      while(e&&e!==this.g&&e.visible)e=e.parent;
      l.intensity=e===this.g?k.intensity:0;
      if(!l.intensity)continue;
      l.color.copy(k.color);
      this.g.worldToLocal(k.getWorldPosition(l.position))
    }
    if(this.yakinIsik){
      const m=this.o.me
      for(const q of this.isikCiftleri){
        const l=q.l,p=l.position
        q.guc=l.intensity/(1+(p.x-m.x)**2+(p.y-m.y-1)**2+(p.z-m.z)**2)
      }
      this.isikCiftleri.sort((a,b)=>b.guc-a.guc)
      this.yakinIsik.forEach((l,i)=>{
        const ornek=this.isikCiftleri[i]?.l
        l.intensity=ornek?.intensity||0
        if(!l.intensity)return
        l.color.copy(ornek.color);l.position.copy(ornek.position)
        l.distance=ornek.distance;l.decay=ornek.decay
      })
    }
  }
  isikGuncel(dt){
    const w=us(.1,.98,this.p);
    for(const [k,v] of Object.entries(HAVA17.aksam.ust)){
      const q=HAVA17.firtina.ust[k];
      this.hvA.ust[k]=Array.isArray(v)?v.map((e,i)=>mix(e,q[i],w)):mix(v,q,w)
    }
    const gece=us(.42,1,this.p);
    for(const [k,n] of [['uUf','uf'],['uTe','te'],['uKo','ko'],['uAc','ac'],['uGn','gn']]){
      const q=HAVA17.firtina.su[n];
      this.yuz.u[k].value.set(...HAVA17.aksam.su[n].map((e,i)=>mix(e,q[i]*.35,w)))
    }
    for(const k of ['sis','te','br'])this.hvA.ust[k]=this.hvA.ust[k].map(v=>v*(1-.82*gece));
    if(this.gumus){
      for(const k of ['uUf','uTe','uKo','uAc','uGn'])this.yuz.u[k].value.lerp(
        k==='uGn'?V(.61,.78,1):k==='uKo'?V(.006,.018,.047):k==='uAc'?V(.014,.047,.095):k==='uUf'?V(.083,.14,.22):V(.018,.047,.10),this.gumus);
      const geri=us(0,2,this.c70?.son||0);
      this.yuz.u.uYo.value.set(.11+.98*sin(PI*geri),.17-.04*geri,2*geri-1).normalize();
      this.hvA.ust.sis=this.hvA.ust.sis.map((v,i)=>mix(v,[.041,.073,.135][i],this.gumus))
    }
    super.isikGuncel(dt)
  }
  hud(){return this.c70?this.disliHud():this.sessiz?this.sessizHud():this.kacis?this.kacHud():this.ic?this.kuleHud():{a:this.B.k===67?'Fenerin Işığı':'Az Kaldı',b:({sal:this.el('Suya in'),in:'Tahtaya tutun',it:this.kalan<1.5?this.el('Kayaya çık'):this.el('Bırak')+' · İleri/geri, sağ/sol dön',yuz:this.el('Tahtaya tutun'),cik:'Kayaya tutun',kapi:this.el('Aralık kapıdan gir')})[this.konu],c:this.konu==='it'?Math.ceil(this.kalan??73)+' m':''}}
  isYeri(){
    if(this.c70)return this.hedef70();
    if(this.sessiz){
      const z=this.kayik.position.z,a=this.siperler.find(e=>e.z<z-2);
      return this.ayT?null:[a?[a.x-4.4,a.z,.25,1.1]:[BX,BZ-96,.25,2]]
    }
    return this.kacis?this.kacHedef():this.ic?this.kuleHedef():this.konu==='kapi'?[[X,Z-5,Y,.85]]:this.denizHedef()}
  denizHedef(){
    if(this.konu==='sal'||this.konu==='yuz'){const q=this.sp(0,0,-2.37);return [[q.x,q.z,.21,.8],[X,KIYI+.6,.6,1]]}
    return [[X,KIYI+.6,.6,1]]
  }
  kapat(){
    if(this.eskiKar70!==undefined)this.B.UO.uKy.value=this.eskiKar70;
    document.getElementById('hud').classList.remove('fenerHud');this.o.env.kilit=0;this.gozKapak?.remove();this.o.konus(null);snd.anlatKes();snd.fenerSes(1);snd.fenerCikis(false);super.kapat()}
  // 36 sökülebilir basamak / tur. Açılar ve yükseklikler inişte de aynı.
  // Son yarım turda basamaklar sıklaşır. Sahanlığın altından baş mesafesiyle çıkarız.
  sira(i){return i+Math.max(0,Math.min(i-108,144-i))*.5}
  basamak(i,r=3.48){
    const a=PI-this.sira(i)*PI/18;
    return V(X+sin(a)*r,Y+i/6,Z+cos(a)*r)
  }
  kuleKur(){
    const D=this.detay=new THREE.Group();this.g.add(D);D.position.set(X,Y,Z);
    const M=this.M, T=this.B.T;
    const tas=M(0xbeb8aa,{map:T.duvar||T.kaya}),kirmizi=M(0x9b3828,{map:T.kaya}),tahta=this.kesM,demir=this.demirM;
    const pirinc=M(0xc99047,{metalness:.38,roughness:.38}),cam=M(0x95dbed,{transparent:true,opacity:.034,depthWrite:false,side:THREE.DoubleSide});
    const ek=(g,m,x,y,z,P=D)=>{
      const e=new THREE.Mesh(g,m);P.add(e);e.position.set(x,y,z);
      e.castShadow=e.receiveShadow=!m.transparent;return e
    };
    const kutu=(w,h,d,m,...a)=>ek(new THREE.BoxGeometry(w,h,d),m,...a);
    const sil=(r,h,m,...a)=>ek(new THREE.CylinderGeometry(r,r,h,24),m,...a);
    const grup=(x,y,z,P=D)=>{const q=new THREE.Group();P.add(q);q.position.set(x,y,z);return q};
    // Kapı boşluğu ve her katta denize açılan pencere.
    const dilim=(a,b,h,y,m)=>{
      const g=new THREE.CylinderGeometry(4.95,4.95,h,Math.ceil((b-a)*7),1,true,a,b-a),u=g.attributes.uv;
      for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*(b-a)*1.6,u.getY(i)*h/3);
      m.side=THREE.DoubleSide;ek(g,m,0,y+h/2,0)
    };
    dilim(PI+.25,3*PI-.25,3,0,tas);
    this.gedik=[];const damar=rasgele(68);
    // İki gerçek duvar parçası. İçteki ince damarlar darbeye kadar büyür.
    const vur=(i,y)=>{
      const a=PI-this.sira(i)*PI/18,b=a-.235,c=a+.235;
      dilim(c,b+2*PI,2,y,tas);dilim(b,c,2,y,tas);
      const duvar=D.children.at(-1),cat=grup(4.83*sin(a),y+1,4.83*cos(a));
      cat.rotation.y=a;cat.visible=false;
      for(let j=0;j<8;j++){
        const dal=grup(0,0,0,cat);dal.rotation.z=j*.785+damar(-.22,.22);
        for(let k=0;k<4;k++)kutu(.043-k*.007,.275,.023,demir,k%2*.045,.12+k*.224,-.025,dal).rotation.z=(k%2?1:-1)*.26
      }
      const ay=new THREE.PointLight(0x9dddff,0,5);ay.position.copy(cat.position).multiply(V(.87,1,.87));D.add(ay);
      const kenar=grup(0,0,0);kenar.visible=false;
      // Dış kenar duvar dilimine, iç kenar kırılmış taşlara oturur.
      const pos=[],uv=[],ix=[];
      for(let j=0;j<40;j++){
        const t=j*PI/20,u=Math.max(Math.abs(cos(t)),Math.abs(sin(t)));
        const r=damar(.73,.96),k=a+.205*r*cos(t),h=y+1+r*sin(t);
        for(const [ac,v,d] of [[a+.235*cos(t)/u,y+1+sin(t)/u,4.94],[k,h,4.79],[k,h,5.18]]){
          pos.push(d*sin(ac),v,d*cos(ac));uv.push((ac-a)*2+(d-4.8)*.2,v/3)
        }
        for(let l=0;l<2;l++){
          const n=j*3+l,b=(n+3)%120;ix.push(n,b,n+1,b,b+1,n+1)
        }
        const e=ek(new THREE.DodecahedronGeometry(damar(.075,.18)),tas,4.81*sin(k),h,4.81*cos(k),kenar);
        e.rotation.set(j,j*.4,j*.78)
      }
      const bord=new THREE.BufferGeometry();
      bord.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
      bord.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));bord.setIndex(ix);bord.computeVertexNormals();
      ek(bord,tas,0,0,0,kenar);
      const mermi=ek(new THREE.SphereGeometry(.258,16,12),M(0x241e1b,{metalness:.62,roughness:.33,emissive:0x491100}),0,0,0);
      const sicak=M(0xc7470d,{emissive:0xff570b});
      const iz=grup(0,0,0,mermi);iz.rotation.y=a;
      for(let j=0;j<7;j++){
        const k=j*2.4;
        const tel=kutu(.018,.018,.19+.075*(j%4),sicak,.19*cos(k),.19*sin(k),.29+.12*j,iz);
        tel.rotation.x=-.13*sin(k);tel.rotation.y=.13*cos(k)
      }
      mermi.visible=false;
      this.gedik.push({i,duvar,cat,ay,kenar,mermi})
    };
    for(const [i,y] of [3,9,15,21].entries()){
      const mt=i===1?M(0xa06757,{map:T.duvar||T.kaya}):tas;
      if(i===3){vur(124,21);dilim(0,2*PI,1,23,mt);break}
      dilim(0,2*PI,2,y,mt);dilim(.16,2*PI-.16,2,y+2,mt);if(i===2)vur(116,19);else dilim(0,2*PI,2,y+4,mt);
      kutu(1.7,.16,.48,tahta,0,y+1.94,4.85);kutu(.065,2,.1,demir,0,y+3,4.91);
      kutu(1.6,.08,.1,demir,0,y+3,4.91)
    }
    for(const s of [-1,1])kutu(.22,3.2,.4,tahta,s*1.25,1.5,-4.8);
    kutu(2.9,.25,.42,tahta,0,3,-4.8);
    this.kapi=grup(-1.22,0,-4.9);
    for(let i=0;i<8;i++)kutu(.289,2.95,.12,tahta,.15+i*.30,1.48,0,this.kapi);
    for(const h of [.37,2.5])kutu(2.4,.16,.18,demir,1.2,h,0,this.kapi);
    sil(.08,.19,pirinc,2.17,1.16,-.16,this.kapi);
    const kenarM=M(0x987556,{map:T.tahta,emissive:0x080c13,roughness:.96});
    const rayM=kenarM;
    for(const y of [6,12,18,23]){
      const l=new THREE.PointLight(0x9bcaff,12,6);
      l.position.set(0,y,4.24);D.add(l)
    }
    this.korkuluk=[];this.bas=[];this.dikme=[];
    for(let i=0;i<=144;i++){
      const p=this.basamak(i).sub(D.position),a=PI-this.sira(i)*PI/18;
      const ara=i>108&&i<126?1.5:i>126&&i<144?.5:1;
      const e=kutu(.866*ara,.16,2.72,i%5?tahta:this.koyM,p.x,p.y-.08,p.z);e.rotation.y=a;this.bas.push(e);
      ek(tahtaGeo(.116*ara,.042,2.68,rasgele(580+i),.007),kenarM,.374*ara,.064,0,e);
      if(i%3===0){
        const r=this.basamak(i,2.16).sub(D.position);
        this.dikme.push(kutu(.09,1.06,.09,demir,r.x,p.y+.4,r.z));
        if(i<144){const q=this.basamak(i+1.5,2.09).sub(D.position);const ac=(this.sira(i+3)-this.sira(i))*PI/18; const ray=kutu(hypot(2.18*ac,.5),.09,.11,rayM,q.x,q.y+.91,q.z);this.korkuluk.push(ray);ray.rotation.set(0,a-ac/2,-Math.atan2(.5,2.18*ac),'YXZ')}
      }
    }
    // Ayrı düşen basamaklar ve kopan korkuluklar kendi eksenlerini korur.
    // Küçük kümeler kamera dışında kalan yarım katların elenmesine izin verir.
    const sabit=new Map();
    for(let i=0;i<=144;i++){
      if(i===24||i===25||i>=56&&i<=65||i>=78&&i<=115)continue;
      const e=this.bas[i],ust=e.position.y>=9;
      const anahtar=Math.floor(i/12)*2+Number(ust);
      if(!sabit.has(anahtar))sabit.set(anahtar,grup(0,ust?9:0,0));
      const bolge=sabit.get(anahtar);
      bolge.attach(e);
      if(i%3===0&&i<129)for(const ray of [this.dikme[i/3],this.korkuluk[i/3]]){
        if((ray.position.y>=9)===ust)bolge.attach(ray)
      }
    }
    for(const bolge of sabit.values())birlestir(bolge);
    this.kiris=kutu(2.83,.24,.3,tahta,3.46,17.31,0);
    this.kiris.visible=false;
    // Merdiven boyunca uzanan demir yok. Üst halkalar sahanlığın
    // altından iner, alttakiler tutuş noktasıyla birlikte sallanır.
    this.aski=grup(-.91,17.97,.77);
    this.zincir=grup(-.91,17.97,.77);
    const halkaGeo=new THREE.TorusGeometry(.09,.022,5,9);
    const halkalar=(ebeveyn,n,yon)=>{
      const dizi=new THREE.InstancedMesh(halkaGeo,pirinc,n);
      const mat=new THREE.Matrix4();
      for(let i=0;i<n;i++){
        const j=yon>0?i+1:i;
        mat.makeRotationY(j%2?PI/2:0).scale(V(1,1.6,1)).setPosition(0,yon*j*.22,0);
        dizi.setMatrixAt(i,mat)
      }
      dizi.castShadow=dizi.receiveShadow=true;ebeveyn.add(dizi)
    };
    halkalar(this.aski,26,1);halkalar(this.zincir,27,-1);
    this.aski.visible=this.zincir.visible=false;
    // Fenercinin köşesi ve defteri.
    kutu(.92,.5,.59,tahta,.86,6.39,-4.19);
    kutu(.66,.45,.5,tahta,-.18,6.2,-3.96);
    kutu(.55,.07,.4,M(0xe7d29a),-.18,6.47,-3.96);
    for(let i=0;i<5;i++)kutu(.4,.01,.015,demir,-.18,6.51,-4.1+.05*i);
    kutu(.45,.025,.1,M(0x526236),-.18,6.52,-3.86);
    this.teneke=grup(.04,12.48,-4.2);
    const bakir=M(0xb65b2e,{metalness:.48,roughness:.33}),kap=this.teneke;
    const profil=[[.002,-.226],[.145,-.226],[.181,-.20],[.19,-.14],[.19,.055],[.17,.11],[.088,.17],[.082,.205],[.001,.205]];
    ek(new THREE.LatheGeometry(profil.map(([r,y])=>new THREE.Vector2(r,y)),24),bakir,0,0,0,kap);
    for(const [r,y] of [[.174,-.2],[.19,.05],[.084,.18]])ek(new THREE.TorusGeometry(r,.012,6,24),pirinc,0,y,0,kap).rotation.x=PI/2;
    sil(.074,.043,demir,0,.226,0,kap);
    const sap=new THREE.CatmullRomCurve3([V(-.154,.075,0),V(-.14,.323,0),V(0,.35,0),V(.14,.323,0),V(.154,.075,0)]);
    ek(new THREE.TubeGeometry(sap,18,.016,7),pirinc,0,0,0,kap);
    sil(.026,.18,tahta,0,.35,0,kap).rotation.z=PI/2;
    const emzik=new THREE.CatmullRomCurve3([V(.16,-.06,0),V(.246,-.015,0),V(.33,.16,0),V(.42,.2,0)]);
    ek(new THREE.TubeGeometry(emzik,12,.033,8),bakir,0,0,0,kap);
    ek(new THREE.TorusGeometry(.032,.008,6,12),pirinc,.42,.2,0,kap).rotation.y=PI/2;
    kutu(.7,.22,.65,tahta,.04,12.11,-4.2);
    // Sahanlığın güneybatı çeyreği merdiven boşluğu.
    this.tabla=sil(2.09,.21,tahta,0,23.89,0);
    for(let i=0;i<28;i++){
      const a=PI-i*PI/18;
      kutu(.91,.18,2.95,tahta,3.48*sin(a),23.91,3.48*cos(a)).rotation.y=a
    }
    this.kopacak=[];
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      const g=grup(4.72*sin(a),24,4.72*cos(a));g.rotation.y=a;
      kutu(1.9,.77,.24,kirmizi,0,.38,0,g);
      kutu(1.88,2.93,.04,cam,0,2.22,0,g);
      kutu(.11,3.9,.18,demir,.93,1.94,0,g);
      kutu(1.91,.22,.35,tahta,0,3.78,0,g);
      const dam=ek(new THREE.CylinderGeometry(.16,5.15,2,3,1,false,a-PI/16,PI/8),kirmizi,0,28.9,0);
      if(cos(a)>.01)this.kopacak.push(g,dam)
    }
    // Kırık eşik, çatıdan sarkan mertekler ve savrulan cam.
    const yik=this.yik=grup(0,24,0),R=rasgele(6767);
    yik.visible=false;
    const kirik=new THREE.DodecahedronGeometry(1),ates=M(0xff8624,{emissive:0xff5505});
    this.alevler=[];this.camlar=[];this.duman=[];
    const parca=(x,y,z,r,m=tas)=>{
      const e=ek(kirik,m,x,y,z,yik);e.scale.set(r,R(.52,1.65)*r,.76*r);
      e.rotation.set(R(-2,2),R(-2,2),R(-2,2));return e
    };
    for(const s of [-1,1]){
      for(let i=0;i<16;i++)parca(s*4.55,i*.23,1+R(-.25,.36),R(.21,.52),i%3?tas:kirmizi);
      for(let i=0;i<9;i++){
        const x=s*(.56+i*.46),z=Math.sqrt(22-x*x),d=R(.74,2.52);
        kutu(.14,d,.21,tahta,x,3.9-d*.32,z*.59,yik).rotation.set(R(-1,.2),0,s*R(-.55,1.1));
        kutu(.22,.21,z*.74,tahta,x,3.8,z*.32,yik).rotation.x=R(0,.46)
      }
    }
    for(let i=0;i<100;i++){
      const a=R(-1.35,1.35),r=i<56?4.55:R(2.35,4.5);
      parca(r*sin(a),.04,r*cos(a),R(.06,i<56?.47:.24),i%3?tas:kirmizi)
    }
    for(let i=0;i<22;i++){
      const x=R(-3.45,3.45);
      kutu(.14,.11,R(.44,1.44),tahta,x,.14,R(1.94,3.37),yik).rotation.set(R(-.53,.55),R(-2,2),0)
    }
    // Taş ve kirişler enkazla birlikte hareket eder. Uçan camları ayrı bırak.
    birlestir(yik);
    const camIsigi=gecici(new THREE.MeshBasicMaterial({color:0xd1efff,side:THREE.DoubleSide,transparent:true,opacity:.7}));
    const camKirigi=new THREE.TetrahedronGeometry(.14);
    for(let i=0;i<96;i++){
      const x=R(-4,4),e=ek(camKirigi,camIsigi,x,R(.9,3.7),Math.sqrt(21-x*x),yik);
      e.scale.set(R(.3,1),R(.5,2),.055);
      this.camlar.push([e,e.position.clone(),V(R(-3,3),R(1,6),R(-6,-1))])
    }
    const is=new THREE.SphereGeometry(1,8,6),perde=new THREE.PlaneGeometry(1,1);
    const alev=(p,x,y,z,w)=>{
      const e=ek(perde,gecici(alevMat(this.o.U)),x,y,z,p);
      e.scale.set(w,w,1);e.frustumCulled=false;return e
    };
    for(const [x,z] of [[-3.48,2.38],[-.64,4.38],[2.14,2.42],[3.63,2.2]]){
      for(let j=0;j<6;j++){
        const e=alev(yik,x+R(-.31,.31),.13,z+R(-.22,.22),.74);
        this.alevler.push(e)
      }
      const l=new THREE.PointLight(0xff6621,3,3);l.position.set(x,.63,z);yik.add(l);
      for(let j=0;j<8;j++){
        const m=gecici(new THREE.ShaderMaterial({
          transparent:true,depthWrite:false,uniforms:{k:{value:0}},
          vertexShader:`varying float d;
            void main(){vec4 p=modelViewMatrix*vec4(position,1.);
              d=max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
              gl_Position=projectionMatrix*p;}`,
          fragmentShader:`uniform float k;varying float d;
            void main(){gl_FragColor=vec4(.46,.4,.39,d*d*k);}`
        }));
        this.duman.push([ek(is,m,x,0,z,yik),x,z])
      }
    }
    sil(.14,1.3,pirinc,0,30.44,0);
    this.camM=M(0x89adb1,{emissive:0xffbd53,emissiveIntensity:0,roughness:.15});
    sil(.76,.88,demir,0,24.44,0);
    for(const y of [.15,.79,.94,2.56,2.68])sil(.89,.09,pirinc,0,24+y,0);
    this.mercek=grup(0,25.75,0);
    for(let i=-8;i<=8;i++)sil(.86-.004*i*i,.086,this.camM,0,i*.09,0,this.mercek);
    for(let i=0;i<6;i++)kutu(.06,1.64,.06,pirinc,.86*sin(i*PI/3),0,.86*cos(i*PI/3),this.mercek);
    this.akim=sil(.019,1,M(0xe69223,{emissive:0x703800}),0,0,0);
    this.akim.visible=false;
    this.kol=grup(-.4,25.11,-.82);
    kutu(.07,.26,.07,pirinc,0,.13,0,this.kol);kutu(.085,.085,.25,tahta,0,.26,-.09,this.kol);
    // İç içe ışık katmanları. Teğet bakışta ve menzilin sonunda yoğunluk sıfıra iner.
    this.huzme=grup(0,0,0,this.mercek);
    const isik=gecici(new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`
        varying float yogun;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          float d=position.z;
          float kenar=max(0.,dot(normalMatrix*normal,normalize(-p.xyz)));
          yogun=smoothstep(.58,2.,length(p.xyz))*kenar*kenar*smoothstep(.72,1.25,d)*(1.-smoothstep(2.,66.,d));
          gl_Position=projectionMatrix*p;
        }`,
      fragmentShader:`
        varying float yogun;
        void main(){gl_FragColor=vec4(1.,.68,.3,.098*yogun);}`
    }));
    for(let i=1;i<=8;i++){
      const r=i/8,g=new THREE.CylinderGeometry(8*r,.69*r,66,24,14,true);
      g.rotateX(PI/2).translate(0,0,33);
      ek(g,isik,0,0,0,this.huzme)
    }
    const toz=new THREE.BufferGeometry(),P=[];
    for(let i=0;i<(HAFIF?80:230);i++)P.push(rnd(-.6,.6),rnd(-.6,.6),rnd(.9,6));
    toz.setAttribute('position',new THREE.Float32BufferAttribute(P,3));
    this.toz=new THREE.Points(toz,gecici(new THREE.PointsMaterial({color:0xffdd90,size:.012,transparent:true,opacity:.53,depthWrite:false})));this.huzme.add(this.toz);
    this.huzme.visible=false;
    this.los=new THREE.PointLight(0xffac58,0,10,1.5);D.add(this.los);this.los.position.set(0,26,0);
    const bez=M(0xe9debe,{roughness:1}),yorgan=M(0x346475,{roughness:.97});
    // Ahşap karyola, çıtalı başlık ve köşeleri yuvarlatılmış şilte.
    for(const x of [-3.36,-1.82]){
      kutu(.095,.22,2.38,tahta,x,24.31,.64);
      for(const z of [-.54,1.82])kutu(.115,z<0?1:.5,.115,tahta,x,z<0?24.5:24.25,z)
    }
    for(const z of [-.54,1.82])kutu(1.55,.18,.09,tahta,-2.59,24.32,z);
    for(const y of [24.69,24.87])kutu(1.56,.145,.07,tahta,-2.59,y,-.55);
    const minder=(x,y,z,w,h,d)=>{
      const g=new THREE.BoxGeometry(w,h,d,12,4,12),p=g.attributes.position;
      const r=h*.44,u=V(),v=V(),kenar=V(w/2-r,h/2-r,d/2-r),alt=kenar.clone().negate();
      for(let i=0;i<p.count;i++){
        u.fromBufferAttribute(p,i);v.copy(u).clamp(alt,kenar);
        u.sub(v).setLength(r).add(v);p.setXYZ(i,u.x,u.y,u.z)
      }
      g.computeVertexNormals();return ek(g,bez,x,y,z)
    };
    minder(-2.59,24.49,.64,1.56,.21,2.33);
    minder(-2.85,24.68,-.17,.95,.18,.62).rotation.y=-.06;
    minder(-2.07,24.63,1.06,.42,.09,1.27);
    this.ortu=grup(-2.85,24.61,1.82);
    const dokuma=new THREE.PlaneGeometry(1,1,40,52),v=dokuma.attributes.position;
    for(let j=0;j<=52;j++)for(let i=0;i<=40;i++){
      const x=(i-20)*.032,z=j/52,u=us(.61,.29,Math.abs(x)),buk=us(.65,.56,Math.abs(x));
      v.setXYZ(j*41+i,x,(.49+.045*z+.064*cos(7*z))*u*us(0,.11,z)+.016*cos(37*x+9*z)
        +.019*sin(34*z+7*x)+.022*sin(18*z-14*x)-.23*(1-buk)*(x<0?1:0)+.045,
        -1.42*z+.032*sin(10*x)*z);
    }
    dokuma.computeVertexNormals();dokuma.clearGroups();
    // Aynı kumaşın ardışık sıraları tek çizim.
    const sinir=[0,4,5,46,48,49,50,52];
    for(let j=0;j<sinir.length-1;j++)dokuma.addGroup(sinir[j]*240,(sinir[j+1]-sinir[j])*240,j%2);
    bez.side=yorgan.side=THREE.DoubleSide;
    ek(dokuma,[yorgan,bez],0,0,0,this.ortu);
    this.ortu.scale.set(1,.27,.32);
    kutu(1.8,.12,.86,tahta,2.65,24.85,1.6);
    for(const x of [2,3.3])for(const z of [1.31,1.89])kutu(.1,.79,.1,tahta,x,24.4,z);
    sil(.19,.26,pirinc,2.75,25.04,1.6);
    this.gemi=grup(0,-1,42);
    const G=this.gemi;
    this.korsan=korsanGemisi(G,M,T.tahta);
    this.gulle=ek(new THREE.SphereGeometry(.24,12,8),demir,0,0,0);
    this.gulle.visible=false;
    this.parla=new THREE.PointLight(0xff9528,0,17);G.add(this.parla);this.parla.position.set(0,4,-6);
    this.ay=ek(new THREE.SphereGeometry(3,24,14),gecici(new THREE.MeshBasicMaterial({color:0xffebc8,fog:false})),15,38,64);
    const ayHale=gecici(new THREE.ShaderMaterial({
      transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,
      vertexShader:`varying vec2 q;
        void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec2 q;
        void main(){gl_FragColor=vec4(.52,.71,1.,.42*pow(max(0.,1.-2.*length(q)),3.));}`,
      side:THREE.DoubleSide
    }));
    this.ayHale=ek(new THREE.PlaneGeometry(47,47),ayHale,0,0,1,this.ay);this.ayHale.visible=false;
    this.gedik.reverse();
    this.kor=grup(0,0,0);this.kor.visible=false;
    this.kivil=[];
    for(let i=0;i<23;i++){
      const e=kutu(R(.06,.14),R(.026,.07),R(.15,.54),i%4?demir:ates,R(-.11,.1),.126,R(-1.25,1.25),this.kor);
      e.rotation.y=R(-.2,.2)
    }
    for(let i=0;i<19;i++){
      const e=alev(this.kor,.086*cos(i*8),.11,R(-1.32,1.32),.58);
      this.kivil.push(e)
    }
    this.is68=Array.from({length:10},(_,i)=>ek(is,gecici(this.duman[0][0].material.clone()),0,0,1.24*sin(i*8),this.kor));
    this.kor.add(new THREE.PointLight(0xff6116,4.6,4));
    // Koparken camı bir arada tutan kararmış tunç bilezikler.
    this.cember=grup(0,0,0,this.mercek);this.cember.visible=false;
    const tunc=M(0x593021,{metalness:.58,roughness:.48});
    for(const h of [-.7,-.42,0,.42,.7]){
      const e=ek(new THREE.TorusGeometry(.9,h===0?.066:.042,6,32),tunc,0,h,0,this.cember);
      e.rotation.x=PI/2
    }
    for(let j=0;j<10;j++){
      const t=j*PI/5;
      kutu(.104,1.53,.105,tunc,.895*sin(t),0,.895*cos(t),this.cember).rotation.y=t;
      sil(.084,.14,pirinc,.895*sin(t),0,.895*cos(t),this.cember)
    }
    // İskele, eğimli kalaslar ve iki kürekli, bindirme kaplamalı sandal.
    const iskele=grup(0,0,0,this.g);iskele.position.set(X,0,Z);
    const mt=M(0x955531,{map:T.tahta}),lacivert=M(0x255260,{map:T.tahta});
    for(let j=0;j<43;j++){
      const z=-8-j*.315,y=this.rihtim(-z);
      kutu(2.12,.14,.31,j%3?mt:tahta,2.45,y-.07,z,iskele).rotation.z=.01*sin(j);
      for(const s of [-1,1]){
        if(j%7===2)sil(.115,y+2,tahta,2.45+s*1.05,(y-1)*.5,z,iskele);
        sil(.024,.02,demir,2.45+s*.88,y,z,iskele)
      }
    }
    this.iskele=birlestir(iskele);
    const kay=this.kayik=grup(X+4.76,0,Z-20.13,this.g);
    this.kurekler=[];
    for(const s of [-1,1]){
      for(let j=0;j<6;j++)for(let i=-6;i<6;i++){
        const gen=n=>(.65+.086*j)*(1-.96*(n/6)**2),dx=gen(i+1)-gen(i);
        const e=kutu(.081,.153,hypot(.44,dx)+.027,j===4?lacivert:j===5?tahta:mt,s*(gen(i)+dx/2),-.21+j*.129+.006*(i+.5)**2,(i+.5)*.44,kay);
        e.rotation.set(-.027*(i+.5),s*Math.atan2(dx,.44),-s*.34,'YXZ')
      }
      for(const z of [-1,0])kutu(.14,.17,.18,demir,s*1.01,.48,z,kay);
      kutu(.14,.17,.18,demir,s*1.01,.48,.79,kay);
      const k=grup(s*1.06,.59,.79,kay);this.kurekler.push(k);
      k.rotation.set(0,s*.33,-s*.14,'YZX');
      sil(.052,3.28,tahta,s*.62,0,0,k).rotation.z=PI/2;
      kutu(.82,.074,.26,lacivert,s*2.38,0,0,k);
      kutu(.08,.082,.27,pirinc,s*2.17,0,0,k)
    }
    const omurga=new THREE.PlaneGeometry(1,5.28,1,12).rotateX(-PI/2),op=omurga.attributes.position;
    for(let i=0;i<op.count;i++){
      const t=op.getZ(i)/2.64;
      op.setXYZ(i,op.getX(i)*1.53*(1-.95*t*t),-.119+.216*t*t,op.getZ(i))
    }
    omurga.computeVertexNormals();
    const ic=gecici(tahta.clone());ic.side=THREE.DoubleSide;
    ek(omurga,ic,0,0,0,kay);
    for(let i=-5;i<=5;i++)kutu(1.39*(1-.95*(i/6)**2),.09,.45,tahta,0,-.145+.006*i*i,i*.44,kay).rotation.x=-.027*i;
    for(const z of [-1.62,.51,1.65])kutu(1.92*(1-.88*(z/2.64)**2),.12,z<0?1.14:.39,tahta,0,.29,z,kay);
    for(const z of [-2.61,2.61])kutu(.18,1,.16,tahta,0,.29,z,kay);
    birlestir(kay,e=>this.kurekler.includes(e));
    this.bulut=[];
    for(let i=0;i<(HAFIF?24:47);i++){
      const m=gecici(this.duman[0][0].material.clone()),e=ek(is,m,0,0,0,this.g);
      e.visible=false;this.bulut.push([e,R(-9,11),R(0,5),R(0,17),R(.65,1.45)])
    }
    this.gemi.visible=false;D.visible=false
  }
  gir(inis=false){
    this.ayHale.visible=true;this.ay.scale.setScalar(8/3);this.ay.position.set(15,35,104);
    this.ic=true;this.K.eg=undefined;this.salda=true;this.konu='kule';if(!inis)this.o.asama(67);this.o.env.kilit=0;
    this.yan=0;this.islem??="fener";this.tur=0;this.uyku=0
    Object.assign(this.o.me,{x:X,y:Y,z:Z-3.98,yaw:PI/2})
    if(!inis){this.yuru(PI/2);this.yavas=.68}
    this.adimYeri(0)
    if(!inis)this.haber18(this.islem==='fener'?this.el('El fenerini yak'):this.el('Dışarı çık'))
  }
  adimYeri(dt){
    const {me}=this.o,i=this.tur,k=us(0,2,i)
    const p=this.basamak(Math.min(147,i+2.9),3.44);
    // Ön pati rıhta varırken göğsü kaldır, arka patileri alt katta tut.
    const j=i+2.9,eg=k*us(144,141,j),aralik=(this.sira(j+.5)-this.sira(j-.5))*.60;
    this.K.eg=-Math.atan2(1/6,aralik)*eg;
    const onAdim=j+.46/aralik;
    p.y=Math.min(p.y+eg*(.055+.086*us(.04,.40,onAdim%1)*us(.96,.53,onAdim%1)),Y+24);
    p.lerp(V(X+.62,Y,Z-3.64),1-k);
    this.K.koy(p.x,p.z,me.yaw-.45);this.kY=p.y;this.K.otur(this.hareket?'kos':'dur',.25)
  }
  kuleAdim(dt,ix,iy,bas,E){
    const {env,me,hint}=this.o;
    if(this.uyku){this.gece(dt,ix,iy,bas);return}
    const i=this.tur
    this.hareket=me.v>.12
    if(i<144)this.adimYeri(dt)
    if(this.islem==='fener'&&env.fener)this.islem='kalp'
    if(this.islem==='fener'&&bas){env.kullan(0);if(env.fener)this.islem='kalp'}
    else if(bas&&this.kapida()){
      this.ic=false;this.konu='kapi';this.yuru(PI);this.haber18(this.el('Aralık kapıdan gir'))
      Object.assign(me,{x:X,y:Y,z:Z-5.65,yaw:PI})
      this.K.koy(X-.94,Z-6,PI);this.kY=Y;return
    }else if(bas&&this.yaninda(.86,-4.19,36,1.65)&&this.islem==='kalp'){
      this.bekci.heart=false;this.o.W.dirty=true;this.o.kalpTas();snd.play('kalp_al',.8)
      this.islem='defter';this.dokun=this.t
    }else if(bas&&this.islem!=='kalp'&&this.yaninda(-.18,-3.96,36,1.47)){
      this.haber18('Işığı yakma. Işığı görürlerse gelirler.',6)
      if(this.islem==='defter')this.islem='al'
    }else if(bas&&this.yaninda(.04,-4.2,72,1.47)&&this.islem==='al'){
      this.islem='yag';this.dokun=this.t;snd.play('o_canta',.7)
    }else if(i===144)this.odaAdim(dt,ix,iy,bas,E)
    else if(bas)hint('Halkadaki işe yaklaş',2)

  }
  kuleKam(a,b,dik){
    const m=this.o.me,i=this.tur;
    if(i>=144)return this.odaKam(a,b,dik);
    const w=us(0,4,i);
    const dar=us(121,128,i)*us(142,138,i);
    a.copy(this.basamak(i-4.3+1.7*dar,2.85+1.48*dar));a.y=m.y+1.78-.15*dar;
    const durak=us(4,0,Math.min(Math.abs(i-35),Math.abs(i-71)));
    a.lerp(V(X-2.87,m.y+1.75,Z-2.46),durak);
    a.lerp(V(X+.85,Y+2.12,Z-7.8),1-w);
    b.copy(this.basamak(i+1));b.y=m.y+1.1;
    b.lerp(V(X,Y+1.22,Z-3),1-w);
    const bak=us(31,35,i)*us(39,35,i);
    a.lerp(V(X-.86,Y+7.56,Z-1.86),bak);
    b.lerp(V(X+.21,Y+6.87,Z-3.98),bak);
    return [dik?81:68,7]
  }
  acikAci18(p){
    const m=this.o.me,h=m.y+1.24,dx=p.x-m.x,dz=p.z-m.z;
    if(hypot(dx,dz)>1.55&&!this.dolu(p.x,p.y,p.z))return;
    const ana=Math.atan2(dx,dz);
    for(let j=0;j<13;j++){
      const a=ana+Math.ceil(j/2)*(j%2?1:-1)*.51,x=sin(a),z=cos(a);
      let r=.6;
      while(r<3.6&&!this.dolu(m.x+x*r,h+.53*r,m.z+z*r))r+=.21;
      if(r>2.05){r-=.31;p.set(m.x+x*r,h+.53*r,m.z+z*r);return}
    }
    // Dar bir kovukta yüksekliği artırıp açık bir omuz açısı ara.
    for(let j=0;j<12;j++){
      const a=ana+j*PI/6,x=sin(a),z=cos(a);
      let r=.45;
      while(r<1.9&&!this.dolu(m.x+r*x,h+1.22*r,m.z+r*z))r+=.2;
      if(r>=1.9){p.set(m.x+1.75*x,h+2.14,m.z+1.75*z);return}
    }
    p.set(m.x,h+3.6,m.z+.32)
  }
  kamSinir(p){
    super.kamSinir(p);
    if(!this.ic&&!this.sessiz&&!this.kacis&&Math.abs(p.x-X-2.45)<1.52&&p.z<Z-7.5&&p.z>Z-21.9){
      p.y=Math.max(p.y,this.rihtim(Z-p.z)+.38)
    }
    if(this.ic&&!this.kacis&&this.tur<1&&p.z<Z-4.36)p.z=Z-4.36;
    if(!this.ic&&!this.sessiz&&!this.kacis&&this.konu==='kapi'&&this.o.me.z<Z-5.2&&p.z>Z-5.18){
      p.z=Z-5.18;
      if(Math.abs(p.x-this.o.me.x)<1.2)p.x=this.o.me.x+(p.x<this.o.me.x?-1.28:1.28)
    }
    if(this.c70?.in||this.c70&&!this.c70.bat&&this.yakinKamera)this.acikAci18(p);
    if(this.kareAn18!==this.t){
      this.kareZamani18=this.kareAn18;this.kareAn18=this.t;
      this.sonKare18=(this.sonKare18??=V()).copy(this.gecen18||p)
    }
    if(this.kacis&&this.tur>44&&this.tur<110&&!this.disT||this.c70&&!this.c70.in){
      const sonK=this.sonKare18;
      if(sonK&&this.t-this.kareZamani18<.15){
        const boy=p.distanceTo(sonK),izin=.14+(this.c70?38:14)*Math.max(.005,this.t-this.kareZamani18);
        if(boy>izin){
          const q=(this.araKare18??=V()).copy(sonK).lerp(p,izin/boy);
          if(!this.dolu(q.x,q.y,q.z)&&hypot(q.x-this.o.me.x,q.z-this.o.me.z)>.88)p.copy(q)
        }
      }
    }
    ;(this.gecen18??=V()).copy(p)
    if(this.kacis){
      // koru iki kez sınar. Aynı karede iki defa ilerleme.
      if(!this.yakinKamera&&this.tur<73&&this.tur>46&&this.oncekiKam){
        if(this.kamAn!==this.t){
          this.kamPay=.025+7*Math.min(.05,this.t-(this.kamAn??this.t));this.kamAn=this.t
        }
        const d=p.distanceTo(this.oncekiKam);
        if(d>this.kamPay)p.lerp(this.oncekiKam,1-this.kamPay/d)
      }
      // Döşeme düzlemini yalnız açık çeyrekte geç.
      if(!this.yakinKamera&&this.tur>130&&this.tur<144&&p.y>Y+23.48&&p.y<Y+24.25){
        p.x=clamp(p.x,X-3.25,X-2.55);p.z=clamp(p.z,Z-1.48,Z-.82)
      }
      if(this.tur<3&&p.z<Z-4.5&&p.z>Z-5.5)p.x=clamp(p.x,X-.84,X+.84);
      return
    }
    if(!this.yakinKamera&&this.ic&&this.tur<144){
      const i=this.tur,u=us(124,130,i)*us(143,139,i);
      p.lerp(this.basamak(i-2.6,4.33).setY(this.o.me.y+1.63),u)
    }
    // Yatakta omuz hizasından ileri bakılırken yorgan bakış noktasını geri itmesin.
    if(this.uyku&&this.pencere)p.copy(this.pencere);
  }
  icte(){return this.ic&&!this.uyku}
  dolu(x,y,z){
    if(this.ic&&!this.disT&&y>Y+24&&y<Y+25.18&&Math.abs(x-X+2.59)<.98&&Math.abs(z-Z-.64)<1.4)return true
    if(Math.abs(x-X-2.45)<1.3&&z<Z-7.7&&z>Z-21.65&&y<this.rihtim(Z-z)+.26)return true
    if(this.c70?.in){
      if(y<this.kumY(x,z)+.32)return true;
      for(const e of this.agac)if(Math.abs(x-e.x)<.9&&Math.abs(z-e.z)<.9&&hypot(x-e.x,z-e.z)<.54*e.k+.12&&y>e.y&&y<e.y+6)return true;
      for(const e of this.kumEngel)if(hypot((x-e.x)/e.w,(z-e.z)/e.l)<1&&y<this.kumY(x,z)+2)return true
    }
    if(!this.ic&&!this.sessiz){
      const p=this.sal.position,dx=x-p.x,dz=z-p.z,t=this.sal.rotation.y;
      if(Math.abs(y-p.y)<.21&&Math.abs(dx*cos(t)-dz*sin(t))<1.43&&Math.abs(dx*sin(t)+dz*cos(t))<1.82)return true
    }
    if(this.kacis&&this.mercek.visible){
      const p=this.mercek.position;
      if(Math.abs(y-Y-p.y)<1.26&&hypot(x-X-p.x,z-Z-p.z)<1.06)return true
    }
    if(this.sessiz||this.disT){
      const p=this.kayik.position,dx=x-p.x,dz=z-p.z,t=this.kayik.rotation.y;
      if(y<p.y+.81&&Math.abs(dx*cos(t)-dz*sin(t))<1.24&&Math.abs(dx*sin(t)+dz*cos(t))<2.91)return true;
      const g=this.gemi.position,a=this.gemi.rotation.y,u=x-X-g.x,v=z-Z-g.z;
      if(y<Y+g.y+9&&Math.abs(u*cos(a)-v*sin(a))<18&&Math.abs(u*sin(a)+v*cos(a))<4.6)return true;
      if(this.c70){
        if(this.ezik.visible&&Math.abs(z-BZ+335)<5.6&&Math.abs(x-this.ezik.position.x)<3.1&&y<this.ezik.position.y+5.8)return true;
        for(const q of this.yakinKaya)if(y<q.h&&Math.abs(z-q.z)<q.l&&Math.abs(x-q.x)<q.w&&(!this.c70.in||hypot((x-q.x)/q.w,(z-q.z)/q.l)<1))return true
      }
    }
    const r=hypot(x-X,z-Z),h=y-Y;
    if(h<0||r>5.3)return false;
    if(this.kacis){
      if(this.zincir.visible&&h>this.zincir.position.y-5.95&&h<this.zincir.position.y+5.89){
        const q=this.zincir.position,el=this.elZincir;
        const d=el?clamp((q.y-h)/Math.max(.1,Y+q.y-el.y)):0;
        const a=X+q.x,b=Z+q.z;
        if(hypot(x-(el?mix(a,el.x,d):a),z-(el?mix(b,el.z,d):b))<.2)return true
      }
      if(r>4.68)return !(h<2.86&&z<Z&&Math.abs(x-X)<1.1);
      if(h>23.72&&h<24.17)return !(r>2.12&&x<X-.24&&z<Z+.32);
      if(h>=24.17)return r<.99||h>27.67;
      // Basamaklar sökülünce boşlukta görünmez engel kalmasın.
      if(r<1.98)return false;
      const ac=Math.atan2(x-X,z-Z),j=Math.round(h*6);
      for(let i=Math.max(0,j-1);i<=Math.min(144,j+2);i++){
        if(this.dusen.has(i)||Math.abs(h-i/6+.08)>.19)continue;
        if(Math.abs(wrap(ac-PI+this.sira(i)*PI/18))<.48/r)return true
      }
      return false
    }
    if(h<24){
      if(r>4.7&&!(h<2.9&&z<Z&&Math.abs(x-X)<1.13))return true;
      const i=(PI-Math.atan2(x-X,z-Z))*18/PI;
      const j=this.sira(h*6);
      if(r>2&&Math.abs(j-i-36*Math.round((j-i)/36))<1.18)return true;
      return this.kiris.visible&&this.kaldir<1&&Math.abs(z-Z)<.24&&Math.abs(h-this.kiris.position.y)<.24&&Math.abs(x-X-3.46)<1.45
    }
    return r>4.46||r<1&&h<27||h>27.65||h<24.18
  }
  yaninda(x,z,i,d){
    const m=this.o.me
    return Math.abs(this.tur-i)<3.5&&hypot(m.x-X-x,m.z-Z-z)<d
  }
  kapida(){return this.yaninda(0,-4.75,0,1.28)}
  kuleHedef(){
    if(this.islem==='fener')return [[X,Z-3.7,Y+.06,.54]]
    if(this.islem==='kalp')return [[X+.86,Z-4.19,Y+6.22,.47]]
    if(this.islem==='defter')return [[X-.18,Z-3.96,Y+6.53,.39]]
    if(this.islem==='al')return [[X+.04,Z-4.2,Y+12.28,.5]]
    return this.odaHedef()
  }
  kuleHud(){
    const i=this.tur
    const b=({fener:this.el('El fenerini yak'),kalp:this.el('Fenercinin kalbine dokun'),defter:this.el('Defteri oku'),al:this.el('Yağı al')})[this.islem]||
      (i<144?'Lamba odasına çık':this.odaYazi())
    return {a:'Fenerin Işığı',b,c:this.kapida()&&this.islem!=='fener'?this.el('Dışarı çık'):i<144?Math.floor(i)+' / 144':''}
  }
  kulePoz(J){
    if(this.tur>=144)this.odaPoz(J);
    else if(this.dokun&&this.t-this.dokun<.8){
      const p=this.yerel9(this.islem==='defter'?this.bekci.heartP.clone():this.basamak(72,4.14).add(V(0,.74,0))),w=sin((this.t-this.dokun)*PI/.8);
      yetis(J,[[11,p]],w);uzan(J,11,p,V(-1,-.3,0),w,true)
    }
  }
  kuleCiz(dt,J,root){
    if(this.islem==='yag'&&J){
      const p=tutus(J,11).p.applyMatrix4(root).sub(this.detay.position);
      const e=this.teneke,u=us(0,.42,this.dol||0);
      e.rotation.set(0,this.o.me.yaw-1.57,-1.42*u,'YXZ');
      const tut=p.sub(V(0,.35,0).applyQuaternion(e.quaternion));
      e.position.lerp(tut,us(0,.46,this.t-this.dokun));
      this.akim.visible=u>.72&&this.dokuyor;
      if(this.akim.visible){
        const a=V(.42,.2,0).applyQuaternion(e.quaternion).add(e.position),b=V(-.12,24.95,-.74);
        this.akim.position.lerpVectors(a,b,.5);this.akim.scale.y=a.distanceTo(b);
        this.akim.quaternion.setFromUnitVectors(YA,b.sub(a).normalize())
      }
    }
  }
  odaHedef(){
    if(this.uyku)return null;
    return this.islem==='yat'?[[X-1.52,Z+.45,Y+24.06,.53]]:[[X+.12,Z-1.48,Y+24.06,.52]]
  }
  odaYazi(){
    return ({yag:this.yakin?this.el('Yağı doldur',true)+' %'+Math.round(100*(this.dol||0)):'Merceğin yanına git',
      fitil:this.el('Fenerinle fitili yak'),kol:this.el('Kolu çevir'),bak:'Sağ ve sol · Işığı çevir',
      yat:this.yatYer?this.el('Uyu'):'Yatağa git',uyku:this.bekleMetin?this.el(this.bekleMetin):'',kalk:'Karabaş’la kaç!'})[this.islem]
  }
  odaAdim(dt,ix,iy,bas,E){
    const {me,env}=this.o,h=Y+24,K=this.K;
    if(this.uyku){this.gece(dt,ix,iy,bas);return}
    this.yakin=this.yaninda(.12,-1.48,144,.98)
    this.yatYer=this.yaninda(-1.52,.45,144,.86)
    K.koy(X+1.67,Z-1.55,me.yaw);this.kY=h;K.otur('otur')
    if(this.yakin&&['kalp','defter','al'].includes(this.islem)){
      if(bas)this.haber18('Yağ yok. '+({kalp:'Önce 36. basamaktaki kalbe dokun.',defter:'36. basamaktaki defteri oku.',al:'72. basamaktaki yağı al.'})[this.islem],4);
      return
    }
    this.dokuyor=E&&this.yakin
    if(this.islem==='yat'?!this.yatYer:!this.yakin){
      if(bas)this.o.hint('İşaretli yere yaklaş',2)
      return
    }
    if(this.islem==='yag'&&E){
      if(!this.dol)snd.play('o_su',.48);
      this.dol=clamp((this.dol||0)+dt/3);
      if(this.dol===1){this.islem='fitil';this.teneke.visible=this.akim.visible=false}
    }else if(this.islem==='fitil'&&bas){
      if(!env.fener)env.kullan(0);
      this.islem='kol';this.yak=this.t;snd.play('o_cakmak',1);this.camM.emissiveIntensity=.63;this.los.intensity=7
    }else if(this.islem==='kol'&&bas){
      this.tutar=true;this.o.yurudu(dt,0);this.islem='bak';this.yanma=this.t;this.mercek.rotation.y=-1.64;this.huzme.visible=true;this.camM.emissiveIntensity=1.35;
      snd.play('o_makara',.65);this.los.intensity=13
    }else if(this.islem==='bak'){
      this.mercek.rotation.y+=ix*dt*2.4;
      this.cevir=(this.cevir||0)+Math.abs(ix)*dt
      if(this.cevir>1.65){this.islem='yat';this.yuru(this.bakis18?.yon);this.yavas=.68}
    }else if(this.islem==='yat'&&this.yatYer&&bas){
      this.tutar=true;this.o.yurudu(dt,0);this.o.env.fener=false;env.ciz()
      this.yatYon18=me.yaw;this.yatX=me.x;this.yatZ=me.z;this.islem='uyku';this.uyku=.001;this.o.env.kilit=1;
      this.gozKapak=document.createElement('div');
      this.gozKapak.style.cssText='position:fixed;inset:0;background:black;pointer-events:none;z-index:2;opacity:0';
      document.body.append(this.gozKapak);this.o.ipucu18(null);this.de('m3')
    }
  }
  dinlenPoz(J,u,otur,t){
    // Bir diz daha açık, diğer ayak kalçaya yakın. Eller farklı yükseklikte.
    const nefes=.012*sin(t*1.85)
    if(otur>0){
      egil(J,.22*otur,0,.45)
      for(const [a,y] of [[14,1],[18,-1]])uzan(J,a,V(.16*y,.32,.51),V(.15*y,.5,1),otur)
    }
    if(!u)return
    uzan(J,14,V(.22,this.ic?.13:.33,-.056),V(.82,0,1),u,true)
    uzan(J,18,V(-.13,.067,-.046),V(-.55,0,1),u,true)
    egil(J,-.035*u,.035*u,.4)
    uzan(J,7,V(.025,1.13,.235+nefes),V(1,-.52,-.31),u,true)
    uzan(J,11,V(-.32,.88,.035),V(-1,-.38,-.41),u,true)
    on(J,[5],new THREE.Quaternion().setFromEuler(new THREE.Euler(.105*u,(-.48+nefes)*u,-.065*u)))
  }
  kopekDinlen(k,w,t){
    k.poz9=w>.001
    if(!k.poz9)return
    const soluk=.019*sin(t*2.32)
    k.h.u.uBo.value.set((.32+soluk)*w,.43*w,0,1)
    k.h.u.uBa.value.set((.23+soluk)*w,.28*w,.23*w,.02)
  }
  odaPoz(J){
    if(this.uyku){
      this.dinlenPoz(J,this.yatis||0,this.oturus18||0,this.uyku)
      return
    }
    if(!this.yakin)return;
    const w=this.islem==='yag'?us(0,.6,this.dol||0):this.islem==='kol'?us(1,.45,this.t-this.yak):this.yanma?us(1.22,.7,this.t-this.yanma):0;
    if(w){
      if(this.yanma){
        const p=this.yerel9(this.kol.localToWorld(V(0,.26,-.13)));
        yetis(J,[[11,p]],w);kavra(J,11,p,V(0,0,1),w);return
      }
      const a=this.islem==='kol'?7:11,p=this.yerel9(V(X+(a===7?.18:-.3),Y+25.27,Z-.86));
      yetis(J,[[a,p]],w);uzan(J,a,p,V(a===7?1:-1,-.3,0),w,true);this.yum9=[.65,.9]
    }
  }
  odaKam(a,b,dik){
    const m=this.o.me,t=this.uyku,h=Y+24;
    a.set(m.x-1.32,h+2.18,Math.max(Z-4,m.z-2.26));
    b.set(m.x+.2,h+1.22,m.z+.75);
    if(this.islem==='bak'){
      const w=us(0,1,this.t-this.yanma)*us(6,5,this.t-this.yanma);
      a.lerp(V(X-3.15,h+1.97,Z-1.7),w);b.lerp(V(X+.34,h+1.49,Z+1.2),w)
    }
    if(t){
      // Kurgu kesmeleri göz kapanırken ve patlamanın beyaz karesinde.
      if(t>=7&&t<17){
        const u=us(7,16,t);
        a.set(X+8-11*u,h+1.9-7*u,Z+6.3+5*u);
        b.set(X,Y+9-3*u,Z+this.gemi.position.z);
        if(t>16.15)b.lerp(this.gulle.position.clone().add(this.detay.position),us(16.15,16.85,t));
      }else{
        const u=us(18,22.6,t);
        a.set(X-3.81+.63*u,h+2.27,Z+1.84+.24*u);
        b.set(X-2.39+.94*u,h+.92+.26*u,Z+.3-.63*u)
      }
      this.pencere=(this.pencere??=V()).copy(a);
    }
    return [dik?80:66+4*us(9,11,t||0),5]
  }
  gece(dt,ix,iy,bas){

    this.uyku+=dt;
    const t=this.uyku,h=Y+24,{me,env}=this.o,K=this.K;
    this.hareket=true;this.o.yurudu(dt,0);
    const bir=(n,z,f)=>{if(t>=z&&!this[n]){this[n]=true;f()}};
    const yat=us(.49,1.94,t),uc=us(17.2,18.85,t),kalk=us(18.25,20.5,t);
    const otur=us(0,.84,t)*(1-us(20,21.48,t)),adim=us(21.15,22.65,t);
    this.oturus18=otur*(1-yat*(1-kalk));
    this.yatis=yat*(1-kalk);
    const oturYer=us(0,.8,t),u=this.yatis
    const onceX=me.x,onceZ=me.z
    me.yaw=this.yatYon18+wrap(PI/2-this.yatYon18)*oturYer
    me.yaw+=wrap(0-me.yaw)*u
    me.x=mix(this.yatX,X-2.03,oturYer)-.82*u+.66*adim
    me.z=mix(this.yatZ,Z+.635,oturYer)-.92*adim
    me.y=h-.17*u-.31*this.oturus18
    if(adim>0||t<.5)this.o.yurudu(dt,Math.min(1.7,hypot(me.x-onceX,me.z-onceZ)/(dt||1)))
    this.ortu.scale.z=.32+.68*us(1.55,2.83,t)*(1-uc)
    this.ortu.scale.y=.27+(.73+.019*sin(t*1.85))*yat*(1-uc)
    this.ortu.position.z=1.82+.14*uc
    this.ortu.rotation.z=.06*uc
    // Merceğin çevresinden dolaşır, son adımda yatağa sıçrar.
    const dolas=us(0,1.48,t),yan=us(1.18,2.76,t),eve=us(2.45,3.16,t)
    const uyar=us(10.4,11.4,t),cek=us(17.1,18.6,t)
    const x=X+1.67-2.83*yan-.88*eve+1.39*cek,z=Z-1.55+3.14*dolas-.48*eve-2.02*cek
    const dx=x-K.x,dz=z-K.z,v=hypot(dx,dz)/(dt||1)
    const bak=v>.11?Math.atan2(dx,dz):PI+.06-PI*uyar
    K.koy(x,z,K.yaw+wrap(bak-K.yaw)*son(9,dt))
    this.kY=h+.672*eve*(1-cek)+.25*sin(PI*eve)+.22*sin(PI*cek)
    const kr=us(3.13,3.86,t)*(1-uyar)
    this.kopekDinlen(K,kr,t)
    K.otur(v>.11?(v>2?'kos':'yuru'):t<3?'dur':t<10.65?'yat':t<17?'dur':t<22?'kokla':'hazir',.27)
    K.v=Math.min(v,3.7);K.hedef=V(X,h+1,Z+18);K.kis=kr
    bir('sondur',1.42,()=>{env.fener=false;env.ciz()});
    bir('solukGece',3.8,()=>{snd.fenerSes(.28);snd.play('k_soluk',.55)});
    bir('denizeKes',7,()=>this.o.snap());
    bir('odayaKes',17,()=>this.o.snap());
    bir('dinle',9.8,()=>snd.fenerSes(.63));
    const kap=us(3.2,4.5,t)*us(5.6,4.8,t)+us(6.2,6.98,t)*us(8.2,7.45,t)+us(8.9,9.6,t)*us(10.75,10.12,t);
    const fla=us(16.92,17,t)*us(17.61,17.04,t);
    this.gozKapak.style.background=fla?'white':'black';this.gozKapak.style.opacity=Math.max(kap,fla);
    this.ay.position.x=19-32*us(3,11,t);
    this.gulle.visible=t>16.15&&t<17;
    const vol=clamp((t-16.15)/.85);
    this.parla.intensity=12+320*us(16.06,16.13,t)*us(16.6,16.2,t);
    this.gulle.position.set(0,mix(3.31,25.25,vol)+3*sin(PI*vol),mix(30,4,vol));
    this.gemi.visible=t>7;this.gemi.position.z=66-30*us(7,16.05,t);
    this.gemi.position.y=-.8+.5*sin(this.t*1.5);this.gemi.rotation.z=.035*sin(this.t);
    if(this.gemi.visible)this.korsan.adim(this.t,us(10.45,11.75,t));
    bir('hirla',10.56,()=>snd.play('kp_hir',.64));
    bir('geceEmri',11,()=>{this.de('k1');this.atesAn=11+(snd.kayitBoyu('f18_k1')||3.24)+1});
    if(this.atesAn){
      bir('fenerSustu',this.atesAn-1,()=>snd.fenerSes(0));
      bir('atesEmri',this.atesAn,()=>{this.de('k2');snd.fenerSes(.7)})
    }
    bir('top',16.1,()=>{snd.play('f18_top',.42);snd.play('f18_islik',.48,1.18)});
    bir('geceVurus',17,()=>{
      snd.fenerSes(.43);this.huzme.visible=false;this.camM.emissiveIntensity=.1;this.los.intensity=0;
      snd.play('f18_yaril',1);snd.play('f18_cin',.52);this.o.sars(.22);
      this.o.puff(V(X,h+1.5,Z+2.6),94,7,0xb7a691,5,2.4);this.los.color.setHex(0xff6123)
    });
    if(t>=17){
      const d=t-17;this.los.intensity=30*us(.98,.16,d);
      this.yik.visible=true;
      this.camlar.forEach(([e,p,v],i)=>{
        e.position.copy(p).addScaledVector(v,d);e.position.y-=5*d*d;
        e.visible=e.position.y>0;e.rotation.set(i+d*7,i*3+d*8,d*5)
      });
      for(const [i,e] of this.kopacak.entries()){
        e.position.x+=dt*(i%2?1:-1)*(i+2);e.position.z+=dt*(3+i*.56);
        e.position.y+=dt*(4+i*.4-12*(t-17));e.rotation.x+=dt*(i%3+1)
      }
    }
    bir('duyuldu',18.92,()=>snd.fenerSes(1));
    bir('kac',19.38,()=>this.de('m4'));
    if(t>22.65)this.kacBasla()
  }
  rihtim(d){return 2-1.37*us(7,13,d)}
  kacBasla(){
    this.gozKapak?.remove();this.gozKapak=null;this.uyku=this.yatis=this.yanma=0;
    this.o.env.kilit=0;this.o.env.fener=false;this.kacis=true;this.kum.visible=false;this.siga.visible=true;this.islem='kac';
    this.tur=144;this.yan=0;this.kaldir=this.binis=this.disT=this.yol=this.hata=0;
    this.aski.visible=this.zincir.visible=true;
    this.bosluk=[[104,103],[95,93],[25,24]];this.dusen=new Map();
    this.kopacak.forEach(e=>e.visible=false);
    this.K.poz9=false;this.K.kis=0;
    for(let j=43;j<=48;j++){this.dikme[j].visible=false;if(j<48)this.korkuluk[j].visible=false}
    if(this.B.k<69){
      this.o.asama(68)
      Object.assign(this.o.me,{x:X-1.37,y:Y+24,z:Z-.32})
      this.kos68(2.47)
    }
  }
  kos68(yon){
    this.yuru(yon);this.yavas=.66;this.sicra68=false
  }
  kopar(i){
    if(i<0||i>144||this.dusen.has(i))return;
    this.dusen.set(i,this.t);
    if(i%3===0){this.dikme[i/3].visible=false;if(i<144)this.korkuluk[i/3].visible=false}
  }
  gurle(p){
    snd.play('f18_yaril',.78);snd.tasSesi('kaya',3);this.o.sars(.14);
    this.o.puff(p,54,4,0xd2b99d,4,1.6)
  }
  tehlike(dt,i){
    for(const g of this.gedik){
      if(g.bitti){
        const u=(this.t-g.an-.9)/.94,e=g.mermi;
        e.visible=u>=0&&u<1;
        if(e.visible){
          const p=g.cat.position;
          e.position.set(p.x*(1-1.78*u),p.y+.56*u-2.45*u*u,p.z*(1-1.78*u));
          g.ay.position.copy(e.position);g.ay.intensity=16*(1-u)+4;g.ay.color.setHex(0xff994f)
        }
        continue
      }
      if(i>g.i+3.12)continue;
      if(!g.an){
        g.an=this.t;snd.play('f18_islik',.88,1.17);snd.play('o_catla',.62);
        g.cat.visible=true;this.K.havla()
      }
      const t=this.t-g.an,p=g.cat.position.clone().add(this.detay.position);
      g.cat.scale.setScalar(.13+.87*us(0,.83,t));
      if(t<.9){
        g.mermi.visible=true;
        g.mermi.position.copy(g.cat.position);
        g.mermi.position.x*=1+2*(.9-t);g.mermi.position.z*=1+2*(.9-t);
        if(Math.random()<dt*19)this.o.puff(p,4,1.4,0xdad0bb,2,.72);
        continue
      }
      g.mermi.position.copy(g.cat.position);
      g.bitti=g.kenar.visible=true;g.duvar.visible=false;g.ay.intensity=19;
      for(const dal of g.cat.children)for(const [j,e] of dal.children.entries()){
        e.position.y=.97+j*.21;e.position.z=-.08-.046*j;e.scale.x=.83
      }
      snd.play('f18_top',.47);this.gurle(p);
      if(Math.abs(i-g.i)<.88&&this.yan>-.62)this.yanil(g.i+3,'Islıkta koş ya da geride bekle')
    }
    for(const [a,b] of this.bosluk){
      if(i<a+6&&!this.dusen.has(a)){
        this.gurle(this.basamak(a));for(let j=b;j<=a;j++)this.kopar(j)
      }
    }
    if(i<109&&i>71){
      const j=Math.ceil(i)+6;
      if(!this.dusen.has(j)){this.kopar(j);if(j%3===0)snd.play('o_dal',.49,1.12)}
    }
    if(i<87||this.kirisAn!=null){
      if(this.kirisAn==null){
        this.kirisAn=this.t;this.kiris.visible=this.kor.visible=true;
        snd.play('o_agacdus',.68);snd.play('ates',.47)
      }
      const t=this.t-this.kirisAn,w=clamp(t/.68),e=this.kiris;
      const it=us(0,1,this.kaldir),devril=us(.72,1,this.kaldir);
      e.position.set(3.46-1.48*devril,17.31-2.63*w*w+.34*it+.04*sin(29*t)*us(1,.68,t),-.27*it);
      e.rotation.set(.02,0,.35*(1-w)+.06*w+1.38*devril,'YXZ');
      this.kor.position.copy(e.position);
      if(i<85&&i>78&&Math.random()<dt*9)this.o.puff(this.kor.position.clone().add(this.detay.position),3,1.6,0xff8c38,1,.56);this.kor.scale.setScalar(w*(1-devril));
      this.kor.visible=devril<1;
      this.kivil.forEach((f,j)=>{
        f.scale.y=.79+.24*sin(17*this.t+j)+.13*cos(11*this.t+j*7);
        f.material.uniforms.eg.value=.31*sin(j+this.t*8)
      });
      this.is68.forEach((f,j)=>{
        const a=(j*.31+this.t*.67)%1;
        f.position.y=.42+1.86*a;f.position.x=-.45*a;
        f.scale.setScalar(.18+.54*a);f.material.uniforms.k.value=.29*sin(a*PI)
      })
    }
    if(i<71&&!this.dusen.has(65)){
      if(this.catAn==null){
        this.catAn=this.t;snd.play('o_catla',.89);
        this.o.puff(this.basamak(63),33,3,0xe6cead,3,1)
      }
      if(this.t-this.catAn>.55){
        for(let j=65;j>55;j--)this.kopar(j);
        this.gurle(this.basamak(61));snd.play('kp_hav1',.66)
      }
    }
    for(const [j,t] of this.dusen){
      const e=this.bas[j],d=this.t-t;
      if(!e.visible)continue;
      e.rotation.z=d*(j%2?3:-3);e.position.y=j/6-.08-6*d*d;e.visible=d<.84
    }
  }
  yanil(yer,metin){
    if(this.dus)return;
    if(!this.gozKapak){
      this.gozKapak=document.createElement('div');
      this.gozKapak.style.cssText='position:fixed;inset:0;background:black;pointer-events:none;z-index:2;opacity:0';
      document.body.append(this.gozKapak)
    }
    this.o.ipucu18(null);this.yuk=0;this.dus={t:this.t,i:this.tur,yer};this.hata++;this.uc=null;
    this.o.hint(metin,2.2);snd.play('o_nefes_al',.7);this.o.sars(.09);
    if(this.av)this.av.i=yer+8
  }
  // Zincirin son halkası küresel bir yay çizer. İkinci basış bırakır.
  halka(u){
    // Tutuşta basamağın altına sarkma. Yayın ilk ucu kuyunun içinde kalır.
    const d=V(.4*u-.045,-1,1.54*u+.105).normalize();
    d.y=-Math.sqrt(Math.max(.01,1-d.x*d.x-d.z*d.z));
    return d.multiplyScalar(5.72).add(this.zincir.position).add(this.detay.position)
  }
  sallan(dt,bas){
    const c=this.zAdim;
    c.t+=dt;
    if(c.birak!=null){
      const u=clamp((c.t-c.birak)/.76);
      this.tur=mix(c.i,55,u);
      this.asili=c.p.clone().lerp(this.basamak(55),u);this.asili.y+=.6*sin(PI*u);
      this.zAc=c.ac*cos(u*2);
      if(u>=1){
        this.zAdim=this.asili=null;this.hata=0;snd.fenerSes(1);this.gurle(this.basamak(56));
        snd.play('o_makara',.86);this.av={t:this.t,i:61};this.tabla.visible=false;
        this.cember.visible=this.huzme.visible=true;this.camM.emissiveIntensity=.47;this.los.intensity=16
      }
      return
    }
    const t=c.t,w=clamp(t/.52),a=this.zAc=-.225*cos(Math.max(0,t-.52)*2.05);
    const p=this.halka(a);this.tur=mix(66,57.5,(a+.225)/.45);
    this.asili=this.basamak(66).lerp(p.add(V(0,-1.85,0)),w);
    this.asili.y+=.51*sin(w*PI);
    if(t>.52&&!c.tut){c.tut=true;snd.play('o_anahtar',.87);snd.fenerSes(.23)}
    if(c.tut&&bas){
      if(a>.114){Object.assign(c,{birak:t,p:this.asili.clone(),i:this.tur,ac:a});snd.fenerSes(.65)}
      else{this.zAdim=null;this.asili=null;snd.fenerSes(1);this.yanil(68,'Karşıya yaklaşınca bırak')}
    }
  }
  kovala(dt){
    const a=this.av,t=this.t-a.t;
    if(this.disT)return;
    const hiz=this.hata>=3?2.28:3.38;
    if(t>1.8&&!this.dus)a.i-=dt*(hiz+clamp(a.i-this.tur-6)*1.45);
    const p=this.basamak(a.i,3.32).sub(this.detay.position);
    p.y+=.94+.075*Math.abs(sin(10*t));
    this.mercek.position.copy(p).multiplyScalar(us(.95,1.86,t));
    this.mercek.position.y=mix(25.75,p.y,us(0,1.83,t));
    this.mercek.rotation.set(t*2.8,t*5.7,t*2,'YXZ');
    this.los.position.copy(this.mercek.position);
    this.los.position.x*=.67;this.los.position.z*=.67;
    this.los.intensity=5+2*sin(16*t);
    if(t>(a.ses||0)){
      a.ses=t+.71;snd.tasSesi('kaya',4,0,.73,1.18);snd.play('o_kir',.36,1.22);this.o.sars(.052)
    }
    if(a.i-this.tur<2.46){
      const b=this.tur>20&&this.tur<26?28:Math.min(55,this.tur+1.9);
      this.yanil(b,'Mercek yaklaşıyor · İleri koş!')
    }
  }
  kacAdim(dt,ix,iy,zip,E,bas){
    const i=this.tur,at=zip||bas,m=this.o.me
    if(!this.tutar&&!this.disT){
      this.yan=hypot(m.x-X,m.z-Z)-3.48
      this.yavas=i>108?.51:i>55?.58:.8
      this.hareket=m.v>.1
      if(this.hareket)this.kosBas=true
    }
    this.korsan.adim(this.t,1);this.gemi.rotation.z=.035*sin(this.t);
    this.gemi.position.y=-.8+.5*sin(this.t*1.5);
    this.kayik.position.y=dalga(X+4.76,Z-20.13);this.kayik.rotation.z=.028*sin(2*this.t);
    if(this.disT){this.disari(dt,iy,bas,ix);return}
    this.tehlike(dt,i);
    if(this.dus){
      const d=this.dus,t=this.t-d.t;
      this.gozKapak.style.opacity=us(.53,.87,t)*us(1.38,1.03,t);
      if(t<.93){
        this.tur=d.i;this.alcal=4.9*t*t
      }else{
        this.tur=d.yer;this.alcal=0;
        if(!d.dondu){d.dondu=true;this.o.snap()}
      }
      if(t>=1.38){
        this.dus=null;this.patiAn=this.patiBas=null;
        Object.assign(m,{vx:0,vy:0,vz:0,v:0,air:0,fly:false})
      }
    }else if(this.zAdim)this.sallan(dt,at);
    else if(i<=66.65&&!this.av){
      if(at){this.zAdim={t:0};this.kenarda18=0;snd.play('o_gicirti',.81)}
      else{
        this.kenarda18=i<66.1&&m.v>.42?(this.kenarda18||0)+dt:0;
        if(this.kenarda18>.36){this.kenarda18=0;this.yanil(68.5,'Zincire zıpla')}
      }
    }else if(i<=82.8&&this.kaldir<1){
      if(E&&this.t-this.kirisAn>=.68){
        if(!this.itiyor)snd.play('o_gicirti',.83);
        this.kaldir=clamp(this.kaldir+dt/2.65);
        if(this.kaldir===1)snd.play('o_kir',.69)
      }else this.kaldir=Math.max(0,this.kaldir-dt*.22);
      this.itiyor=E;this.hareket=E
    }else{

      const ara=this.bosluk.find(([a])=>i>=a+.39&&i<a+3.5);
      if(!this.uc&&ara&&at){
        this.uc={t:this.t,i,son:ara[1]-1.08,sure:1.02};
        snd.play('o_nefes_ver',.54,1.21)
      }
      const sinir=this.kaldir<1?82:!this.av?66:0;
      if(this.uc){
        const c=this.uc,u=clamp((this.t-c.t)/c.sure);
        this.tur=Math.max(sinir,mix(c.i,c.son,u));this.yuk=.87*4*u*(1-u);
        if(u===1||this.tur===sinir){this.uc=null;this.yuk=0;snd.play('adim_tah2',.69,.85)}
      }
      if(!this.uc&&this.dusen.has(Math.round(i))&&!this.bosluk.some(([a,b])=>i<=a+.5&&i>=b-.5)){
        let j=Math.floor(i)
        while(j>0&&this.dusen.has(j))j--
        this.yanil(j,'Basamak çöktü')
      }
      for(const [a,b] of this.bosluk)if(!this.uc&&this.tur<a+.4&&this.tur>b-.5)
        this.yanil(a+3.4,'Boşluğun kenarında zıpla');
      // Kapı açıklığının içinde son yarım adımı da kabul et.
      if(!this.dus&&(!this.tur||i<1.4&&Math.abs(m.x-X)<.78&&m.z<Z-3.4)){
        this.disT=.001;this.yol=Z-m.z;this.esikX=m.x
      }
    }
    if(this.av&&!this.dus)this.kovala(dt);
    const once=this.tutar
    this.tutar=!!(this.dus||this.uc||this.zAdim||this.disT)
    if(this.tutar)this.o.yurudu(dt,0)
    if(!this.disT)this.kacYer(dt,once||this.tutar)
    if(once&&!this.tutar)this.kos68(this.bakis18?.yon??this.o.bakis())
  }
  kacYer(dt,tasi=true){
    const i=this.tur,m=this.o.me,u=us(144,140,i);
    if(!this.zAdim)this.zAc=-.225*us(74,66,i)*us(54,63,i)+.027*sin(this.t*3);
    // Mercek sahanlıktan kopunca zincir de kuyuya düşer.
    if(this.av&&this.aski.visible){
      const t=this.t-this.av.t;
      this.aski.position.y=this.zincir.position.y=17.97-4.9*t*t;
      if(t>2.21)this.aski.visible=this.zincir.visible=false
    }
    const el=this.elZincir=this.halka(this.zAc);
    this.zincir.quaternion.setFromUnitVectors(V(0,-1,0),el.clone().sub(this.detay.position).sub(this.zincir.position).normalize());
    const p=this.asili||this.basamak(i,3.48+this.yan);
    if(!this.asili){
      p.y=Y+(Math.floor(i)+us(.31,.69,i%1))/6+(this.yuk||0)-(this.alcal||0);

    }
    const ac=-PI/2-this.sira(i)*PI/18-1.57*us(3,0,i);
    if(tasi)Object.assign(m,{x:p.x,y:p.y,z:p.z,yaw:ac+wrap(-ac)*(1-us(144,142,i))});
    let j=Math.max(0,i-3.3);
    // Her boşlukta kalkış ve iniş zamanla belirlenir. Oyuncu beklerse pati zeminde kalır.
    if(i<=71&&i>55)j=mix(67,54,us(69,66,i))-2.3*us(57,55,i);
    if(i<=69&&i>55&&this.patiBas!==67){
      this.patiBas=67;this.patiSon=54;this.patiAn=this.t;this.patiSure=1.24
    }
    for(const [a,b] of this.bosluk){
      if(j<a+1.3&&j>b-1.3&&this.patiBas!==a+1.3){
        this.patiBas=a+1.3;this.patiSon=b-1.3;this.patiAn=this.t;this.patiSure=.65
      }
    }
    let atla=0;
    if(this.patiAn!=null){
      const u=clamp((this.t-this.patiAn)/this.patiSure);
      if(u<1||j>this.patiSon){
        j=mix(this.patiBas,this.patiSon,u);
        atla=(this.patiBas===67?1.42:.93)*sin(PI*u)
      }
    }
    const q=this.basamak(j,3.21);q.y+=atla;
    q.lerp(V(X-.65,Y+24,Z-.91),1-us(144,141,i));
    q.z-=2.62*us(3.3,0,i);q.x+=.43*us(3.3,0,i);
    const bek=i===82||i===66||this.zAdim;
    this.K.hedef=bek?p.clone().add(V(0,1.3,0)):this.basamak(j-2);
    const yon=-PI/2-this.sira(j)*PI/18+(bek?PI:0)-1.57*us(4,0,i);
    this.K.koy(q.x,q.z,this.K.yaw+wrap(yon-this.K.yaw)*son(10,dt));
    this.kY=q.y;this.K.otur(bek?'hazir':this.hareket?'kos':'dur',.16);
    if(bek&&this.t>(this.hav||0)){this.hav=this.t+3;snd.play('kp_hav0',.58)}
  }
  yikil(t){
    const D=this.detay;
    if(!this.bel){
      const g=this.bel=new THREE.Group();g.position.y=9;D.add(g);
      for(const e of [...D.children]){
        if(e===g||e===this.ay||e===this.gemi||e===this.mercek||e===this.los||e.position.y<9)continue;
        g.add(e);e.position.y-=9
      }
      snd.play('gok_deep_roll_a',.8);snd.play('o_agacdus',.84,.72)
    }
    const w=us(.2,5.6,t),g=this.bel;
    g.rotation.z=-1.73*w*w;g.rotation.x=.33*w;g.position.y=9-6.7*w*w;
    if(t>3.82&&!this.coktu){
      this.coktu=true;this.gurle(V(X+8,Y+3,Z));snd.play('f18_bat',.74);snd.play('gok_crack_tail_b',.74)
    }
    if(t<5.5&&Math.random()<.38){
      this.o.puff(V(X+9*w,Y+8-5*w,Z-4),14,5,0xb49b81,4,2);
      if(Math.random()<.2)snd.tasSesi('kaya',7)
    }
    this.bulut.forEach(([e,x,y,z,v],j)=>{
      const u=clamp((t-.1-j%5*.19)*v/5.35);
      e.visible=u>0;e.position.set(X+x*u+sin(t*v),Y+y*u-1.5,Z-3-z*u*1.16);
      e.scale.set(5*u,3.6*u,4.5*u);
      e.material.uniforms.k.value=.115*us(0,.54,u)*(1-.67*us(5,9,t))
    })
  }
  disari(dt,iy,bas,ix=0){
    const ileri=iy>.1;
    this.acikDeniz.visible=true;
    const t=this.disT+=dt,m=this.o.me,K=this.K;
    this.gemi.position.x=33*us(0,9,t);
    const d=this.yol=t<1.48?Math.min(8.3,this.yol+3.28*dt):this.tutar?this.yol:Z-m.z
    this.takla=t<1.45?us(.58,1.45,t):0;
    if(t<1.23){
      this.mercek.position.lerp(V(0,1,-4.79),son(3,dt));this.los.position.copy(this.mercek.position);
      this.mercek.rotation.y+=dt*9
    }else{
      if(this.mercek.visible){
        this.mercek.visible=false;this.kapi.visible=false;this.gurle(V(X,Y+1,Z-5));
        snd.play('f18_top',.59);snd.play('f18_cin',.7);
        this.camlar.forEach(([e],j)=>{this.detay.add(e);e.visible=true;e.position.set(0,1,-5);e.rotation.x=j})
      }
      const u=t-1.23;this.los.intensity=110*us(.84,0,u);
      this.camlar.forEach(([e,,v],j)=>{
        e.position.set(v.x*u,1+(3+j%6)*u-6*u*u,-5-Math.abs(v.z)*u);
        e.rotation.y=j+u*8;e.visible=e.position.y>0
      });
      this.yikil(u)
    }
    this.binYer=hypot(m.x-X-2.95,m.z-Z+20.13)<1.35
    if(!this.binis&&t>=1.48&&this.binYer&&bas){
      this.binNokta=V(m.x,m.y,m.z);this.tutar=true
    }else if(bas&&!this.binYer)this.o.hint('İskelenin ucuna yaklaş',2)
    if(this.binNokta){
      if(!this.binis)snd.play('f18_kurek',.56);
      this.binis+=dt
    }
    const yol=k=>V(X+2.45*us(5,9,k),this.rihtim(k),Z-k);
    // Köpek iskelede adımla ilerler. Sıçrama başladıktan sonra oyuncu
    // geri dönse de havada asılı kalmadan kayığa iner.
    this.kopekYol??=Math.min(20.13,d+2.62);
    const adim=clamp(Math.min(20.13,d+2.62)-this.kopekYol,-3.7*dt,3.7*dt);
    if(this.atlayis==null)this.kopekYol+=adim;
    if(this.kopekYol>=20.1&&this.atlayis==null)this.atlayis=t;
    const p=yol(d),q=yol(this.kopekYol);
    const b=clamp(this.binis/1.24),k=this.atlayis==null?0:clamp((t-this.atlayis-.13)/.76),y=this.kayik.position.y;
    if(this.binNokta)p.copy(this.binNokta)
    else if(this.esikX!=null)p.x+=(this.esikX-X)*us(1,0,t)
    p.lerp(V(X+4.76,y-.09,Z-19.62),b);p.y+=.75*sin(PI*b);
    const yon=us(18.9,20.1,this.kopekYol);
    q.x+=.55*yon;
    q.lerp(V(X+4.76,y+.35,Z-21.75),k);q.y+=2.68*k*(1-k);
    if(this.tutar)Object.assign(m,{x:p.x,y:p.y,z:p.z,yaw:PI-1.57*us(18.68,20.13,d)-1.57*b});
    K.koy(q.x,q.z,PI-.84*yon*(1-us(.72,1,k)));K.otur(k===1?'yat':this.atlayis!=null?'hazir':Math.abs(adim)>.001?'kos':'dur',.16);this.kY=q.y;
    this.hareket=t<1.5||ileri&&d<20.13||!!this.binis;
    if(this.tutar)this.o.yurudu(dt,this.hareket&&!this.binis?2.6:0);
    if(this.tutar&&!this.binis&&t>=1.48&&dt)this.yuru(PI)
    if(this.binis>1.95)this.sessizBasla()
  }
  // Mesafeler iskelenin ucundan, kuzeye (-Z) doğru.
  sessizKur(){
    const g=this.acikDeniz=new THREE.Group();this.g.add(g);g.visible=false;
    const R=rasgele(1869),mat=[[],[]];
    this.kayaM=a=>{
      const m=gecici(a.clone());m.color.setHex(0xc6c3b9);m.roughness=.96;m.metalness=0;
      m.onBeforeCompile=s=>{
        s.vertexShader='varying float yuk;\n'+s.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nyuk=(modelMatrix*instanceMatrix*vec4(position,1.)).y;');
        s.fragmentShader='varying float yuk;\n'+s.fragmentShader.replace('#include <roughnessmap_fragment>',
          '#include <roughnessmap_fragment>\nroughnessFactor=mix(.29,.96,smoothstep(.03,.52,yuk));')
      };return m
    };
    this.siperler=[];this.yuzenler=[];
    const kaya=(x,d,w,h,l,j,a)=>{
      const e=new THREE.Object3D();
      e.position.set(BX+x,-.53,BZ-d);e.rotation.y=a;
      e.scale.set(w/(j?.07:.17),(h+.53)/(j?.03:.14),l/(j?.14:.32));e.updateMatrix();mat[j].push(e.matrix)
    };
    for(let i=0;i<18;i++)kaya(-R(10,24),7+6*i,R(4,9),R(1,6),R(5,11),i%2,R(-1,1));
    for(const [x,d,tip] of [[1.45,15,'dam'],[4.7,27,'fıçı'],[5.3,40,'kaya'],[5,53,'dam'],[4.6,66,'fıçı'],[5,78,'kaya']]){
      this.siperler.push({x:BX+x,z:BZ-d,tip});
      if(tip==='kaya'){kaya(x,d,4,2.35,6,0,.23);kaya(x-1,d+2,2,1,4,1,-.43);continue}
      const a=new THREE.Group();g.add(a);a.position.set(BX+x,0,BZ-d);this.yuzenler.push(a);
      if(tip==='dam'){
        for(let j=0;j<10;j++){
          const f=new THREE.Mesh(tahtaGeo(2.7,.13,.47,R,.024),j%3?this.kesM:this.koyM);
          f.position.set(0,.44,(j-4.5)*.45);a.add(f)
        }
        a.rotation.z=.49;
        const k=hazir('dead_tree_trunk');k.position.set(0,.52,.76);a.add(k)
      }else for(let j=-2;j<=2;j++){
        const b=hazir(j?'wine_barrel_01':'wooden_crate_02');a.add(b);
        b.position.set(.65*sin(7*j),-.14,j*.97);b.rotation.z=.63*j;b.scale.setScalar(1.39)
      }
    }
    kaya(-4,46,3.8,.93,5,1,.18);
    mat.forEach((ms,j)=>{
      const f=hazirCok(j?'rock_09':'rock_07',ms);
      f.material=f.material.map(this.kayaM);f.castShadow=false;g.add(f)
    });
    // Değen ışık ve denizdeki altın leke aynı merkezden hesaplanır.
    const m=this.yuz.e.material;
    this.tarama=[0,1].map(i=>{
      const hedef=new THREE.Vector4(999,999,0,0);
      m.uniforms['ara'+i]={value:hedef};
      const f=new THREE.Mesh(new THREE.CylinderGeometry(.08,1.81,1,24,1,true).translate(0,-.5,0),
        gecici(new THREE.ShaderMaterial({
          transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{ac:{value:0}},
          vertexShader:`varying vec3 v,n;varying float h;
            void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;
              n=normalMatrix*normal;h=uv.y;gl_Position=projectionMatrix*p;}`,
          fragmentShader:`varying vec3 v,n;varying float h;uniform float ac;
            void main(){float k=max(0.,dot(normalize(n),normalize(v)));
              gl_FragColor=vec4(1.,.73,.36,.165*ac*k*k*smoothstep(0.,.55,h)*smoothstep(.6,3.,length(v)));}`
        })));
      g.add(f);f.visible=false;return {f,hedef}
    });
    // Pruvadan iki yana açılan iz doğrudan dalgalı suya çizilir.
    this.izGemi=m.uniforms.izGemi={value:new THREE.Vector4(999,999,1,0)};
    m.uniforms.kayik69={value:new THREE.Vector4(BX,BZ,0,1)};
    m.fragmentShader='uniform vec4 ara0,ara1,kayik69,izGemi;\n'+m.fragmentShader.replace('vec3 E=cameraPosition-w;',`
       vec2 k=w.xz-kayik69.xy;
       float kz=dot(k,kayik69.zw);
       if(abs(kz)<2.61&&abs(dot(k,vec2(kayik69.w,-kayik69.z)))<.75*(1.-.96*kz*kz/6.97))discard;
       vec3 E=cameraPosition-w;`).replace('gl_FragColor=vec4(c,1.);',
      `float isik=ara0.z*(1.-smoothstep(.0,2.8,length(w.xz-ara0.xy)))+ara1.z*(1.-smoothstep(.0,2.8,length(w.xz-ara1.xy)));
       c+=vec3(1.,.63,.23)*isik*(.39+.36*H/W+.25*N.x);
       float kiyi=w.z-(${KUM.toFixed(3)})-.86+dy*9.52+.18*sin(2.*w.x+uT);
       c=mix(c,vec3(.56,.77,.89),smoothstep(-.56,.15,kiyi)*(1.-smoothstep(.38,1.65,kiyi))*(.55+.31*sin(19.*H/W)));
       vec2 gv=w.xz-izGemi.xy;
       float ger=14.-dot(gv,izGemi.zw);
       if(ger>0.&&ger<42.){
         float yan=abs(dot(gv,vec2(-izGemi.w,izGemi.z)));
         float iz=yan-1.56*sqrt(ger)+.42*sin(ger*1.7-uT*3.)+.32*N.x;
         float kop=(1.-smoothstep(.0,1.1+.069*ger,abs(iz)))*smoothstep(0.,3.,ger)*(1.-smoothstep(13.,42.,ger));
         c=mix(c,vec3(.68,.88,.96),kop*clamp(.61+.28*N.z+.15*sin(21.*H/W),.18,.9));
       }
       gl_FragColor=vec4(c,1.);`);
    this.ayIsik=new THREE.DirectionalLight(0xb4dfff,0);this.ayIsik.position.set(-3,6,-5);this.g.add(this.ayIsik);
    // Ayın önünden geçen bulut şeridi.
    const per=gecici(new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{ac:{value:0}},
      vertexShader:'varying vec2 q;void main(){q=uv-.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 q;uniform float ac;void main(){
        float y=q.y+.065*sin(13.*q.x)+.026*sin(39.*q.x)+.012*sin(92.*q.x);
        float a=(1.-smoothstep(.13,.47,length(vec2(q.x,y-ac*.73))));
        gl_FragColor=vec4(.053,.077,.12,a*(1.-ac));}`}));
    this.ayBulutu=new THREE.Mesh(new THREE.PlaneGeometry(57,43),per);g.add(this.ayBulutu);this.ayBulutu.visible=false
  }
  sessizBasla(){
    this.balikci??=this.o.W.add({x:BX-4,z:BZ-46,y:.86,yaw:1.48,k:1.06,p:this.balikciPoz,who:'m',seed:69,heart:true,sabit:true});
    this.o.W.dirty=true;
    if(this.B.k<70)this.o.asama(69);
    this.tutar=true;this.bakis18=null;this.kacis=this.ic=false;this.sessiz=true;this.islem=null;
    this.emir=0;this.can69=false;this.o.env.kilit=0;
    this.vurus=0;this.sure69=this.mesafe=this.hiz69=this.don69=this.yan69=this.faz=this.ayT=this.gumus=0;
    this.cek=[0,0];this.o.yurudu(0,0);this.K.hedef=null;
    for(const [e] of this.bulut)e.userData.ilk=e.material.uniforms.k.value;
    this.ay.visible=false;this.parla.intensity=0;this.kayik.updateMatrixWorld(true);
    this.kurekAdim(0,0,0)
  }
  gemiIzi(){
    const g=this.gemi,a=g.rotation.y;
    this.izGemi.value.set(X+g.position.x,Z+g.position.z,cos(a),-sin(a))
  }
  tekneYer(x,y,z){return V(x,y,z).applyQuaternion(this.kayik.quaternion).add(this.kayik.position)}
  kurekSesi(guc){
    this.vurusNo=((this.vurusNo||0)+1)%3;
    snd.play(KUREK18[this.vurusNo],guc,.97+.025*this.vurusNo)
  }
  kurekAdim(dt,ix,iy){
    const t=this.sure69+=dt,ileri=Math.abs(iy)>.1,tek=Math.abs(ix)>.23,k=this.kayik;
    this.hareket=!this.ayT&&(ileri||tek);
    const hiz=this.ayT?0:iy*(tek?1.41:1.94)
    this.hiz69+=(hiz-this.hiz69)*son(hiz?2:3,dt)
    if(!this.ayT){
      this.don69=wrap(this.don69-ix*dt*1.12)
      const x=this.yan69-this.hiz69*sin(this.don69)*dt,d=this.mesafe+this.hiz69*cos(this.don69)*dt
      const engel=this.siperler.some(a=>hypot((x+BX-a.x)/(a.tip==='kaya'?3.35:2.35),(BZ-d-a.z)/(a.tip==='kaya'?5.8:4.1))<1)||
        hypot((x+4)/3.26,(d-46)/4.75)<1||d<0&&x<-.74||d< -5||x< -7.5||x>9.8
      if(!engel){this.yan69=x;this.mesafe=d}
      else{
        if(Math.abs(this.hiz69)>.35&&this.t>(this.uyar69||0)){this.uyar69=this.t+3;this.haber18(this.hiz69<0?'İleri çek, sonra yön değiştir':'Geri çek, sonra yön değiştir')}
        this.hiz69=0
      }
    }
    const d=this.mesafe
    const x=BX+this.yan69,z=BZ-d;
    k.position.set(x,dalga(x,z),z);
    this.yuz.e.material.uniforms.kayik69.value.set(x,z,sin(this.don69),cos(this.don69));
    k.rotation.set(.024*sin(1.78*t),this.don69,.028*sin(2*this.t),'YXZ');
    const p=this.tekneYer(0,-.09,.51),q=this.tekneYer(0,.35,-1.62);
    Object.assign(this.o.me,{x:p.x,y:p.y,z:p.z,yaw:this.don69});
    this.K.koy(q.x,q.z,PI+this.don69);this.kY=q.y;this.K.otur('yat');
    const h=this.siperler.find(a=>a.z<z-1.6);
    this.K.hedef=V(h?h.x-4:BX,.65,h?h.z:z-9);
    if(this.balikci.heart&&hypot(x-this.balikci.x,z-this.balikci.z)<4.65){
      this.balikci.heart=false;this.o.W.dirty=true;this.o.kalpTas();snd.play('kalp_al',.83)
    }
    this.faz+=dt*(3.7+this.hiz69);
    this.kurekler.forEach((e,i)=>{
      const s=i?1:-1,u=this.cek[i]+=((this.hareket&&(!tek||s*ix<0)?1:0)-this.cek[i])*son(6,dt);
      e.rotation.set(0,s*mix(.33,-.41*sin(this.faz),u),-s*(.14+.19*u*cos(this.faz)),'YZX');
    });
    if(this.hareket&&this.faz>(this.vurus||0)){
      this.vurus=(Math.floor(this.faz/(2*PI))+1)*2*PI;
      const guc=Math.abs(this.hiz69);
      this.kurekSesi(Math.min(.73,.34+.15*guc));
      this.cek.forEach((u,i)=>{if(u>.33){const v=this.tekneYer(i?3.24:-3.24,0,.84);this.suSic(v.x,v.z)}})
    }
    if(t>(this.damla||0)){this.damla=t+2.81;snd.play('su_kulac',.088,1.57)}
    if(t>(this.adim69||0)&&!this.ayT){this.adim69=t+.65;snd.play('adim_tah'+Math.floor(t)%4,.12*us(5,16,t))}
    for(const [e] of this.bulut)e.material.uniforms.k.value=e.userData.ilk*us(4,0,t);
    this.yuzenler.forEach((a,i)=>{a.position.y=dalga(a.position.x,a.position.z);a.rotation.x=.095*sin(t+i)});
    if(hypot(d-96,this.yan69)<2.2||this.ayT)this.ayT+=dt;
    const f=this.ayT,r=us(0,1.87,f);this.gumus=r;
    if(f>3.12&&!this.emir){
      this.emir=this.t;this.de('k3');snd.play('o_can',.82);snd.play('o_makara',.64)
    }
    const bagir=this.emir?this.t-this.emir:0;
    if(bagir>2.72&&!this.can69){this.can69=true;snd.play('f18_tayfa',.65);snd.play('o_can',.85,.88);snd.play('kp_hav1',.52)}
    if(t>2){
      this.ay.visible=this.ayBulutu.visible=true;this.ay.position.set(x-X+8,16,z-Z-76);
      this.ay.scale.setScalar(.001+2.65*us(0,1.18,f));this.ayBulutu.position.set(x+8,18,z-74);
      this.ayBulutu.material.uniforms.ac.value=r;this.ayIsik.intensity=1.4*r
    }
    const a=us(0,14,t),fin=us(66,this.goruldu?84:96,d),tour=us(5.27,7.46,f);
    const G=this.gemi;
    G.position.set(mix(33,21,a)-3*tour,-.8+(.5-.36*a)*sin(this.t*1.5),mix(36,z-Z+1+fin*(this.goruldu?20:30),a));
    G.rotation.set(0,PI/2*us(0,5,t)+.54*tour,.035*sin(this.t),'YXZ');
    this.korsan.adim(this.t,1,us(2.14,3.15,f)*us(6.28,5.73,f),bagir,1-.71*us(0,9,t)+.71*us(3.19,5.66,f));
    this.gemiIzi();
    let yakin=99;
    this.tarama.forEach(({f:e,hedef},i)=>{
      const u=us(7,11,t)*us(1,0,f),b=V(BX+5.7*sin(t*.89+i*PI),.04,z-5+8*sin(.61*t+i*PI+.43));
      const o=this.korsan.tayfa[i?3:2].luz.getWorldPosition(V());
      const dr=b.clone().sub(o);e.visible=u>0;e.material.uniforms.ac.value=u;
      e.position.copy(o);e.scale.y=dr.length();e.quaternion.setFromUnitVectors(V(0,-1,0),dr.normalize());
      hedef.set(b.x,b.z,u,0);if(u>.62)yakin=Math.min(yakin,hypot(b.x-x,b.z-z))
    });
    this.golge=!this.hareket&&this.siperler.some(a=>a.x>x&&a.x-x<5.65&&Math.abs(this.hiz69)<.35&&Math.abs(z-a.z)<3.46);
    if(this.golge)for(const {hedef} of this.tarama)hedef.z*=.18;
    this.uyari=yakin<5.8;
    if(yakin<2.68&&!this.golge&&!this.goruldu){
      this.goruldu=t;snd.play('o_can',.35);this.o.hint('Işık seni buldu! Gemi yaklaşıyor.',3)
    }
    if(f>7.65)this.disliBasla()
  }
  kurekPoz(J){
    const w=us(0,.66,this.sure69);
    this.dizCok(J,1,.34);
    const y=.54-(J.P[14].y+J.P[18].y)/2;
    for(const p of J.P){p.y+=y*w;p.z+=.14*w}
    const hedef=[];
    for(const [s,a] of [[1,7],[-1,11]]){
      uzan(J,s>0?14:18,V(.16*s,.103,.54-.35*(this.c70?.tamir||0)),V(.28*s,1,.41),w);
      const e=this.kurekler[s>0?1:0],n=V(s,0,0).applyQuaternion(e.quaternion);
      // Kayığın yalpa ve baş-kıç hareketi sapı da taşır. Hedefi oyuncunun eksenine döndür.
      const p=e.position.clone().addScaledVector(n,-.79).sub(V(0,-.09,.51));
      p.applyQuaternion(this.kayik.quaternion).applyAxisAngle(YA,-this.o.me.yaw);
      n.applyQuaternion(this.kayik.quaternion).applyAxisAngle(YA,-this.o.me.yaw);
      hedef.push([a,p,n])
    }
    if(this.sevinc18)egil(J,-.14*this.sevinc18,0,.3);
    const uzama=yetis(J,hedef,w);
    if(uzama>0)egil(J,Math.min(.14,uzama*.66)*w,0,.8);
    for(const [a,p,n] of hedef){
      kavra(J,a,p,n,w,V(0,-1,0));
      if(w<.98)continue;
      // Kısa kolun erişemediği son birkaç santimde kürek ıskarmozda döner.
      // Avuç sap boyunca kayabilir. Sabit dayanak ve kol boyu değişmez.
      const e=this.kurekler[a===7?1:0];
      const el=tutus(J,a).p.applyAxisAngle(YA,this.o.me.yaw)
        .applyQuaternion((this.tersKayik??=new THREE.Quaternion()).copy(this.kayik.quaternion).invert())
        .add(V(0,-.09,.51));
      const eksen=V(a===7?1:-1,0,0).applyQuaternion(e.quaternion);
      const yon=el.sub(e.position).normalize().negate();
      if(eksen.dot(yon)>.92)e.quaternion.premultiply((this.sapDon??=new THREE.Quaternion()).setFromUnitVectors(eksen,yon))
    }
  }
  sessizHud(){
    const b=this.emir?'Yakalayın!':this.ayT?'Ay buluttan çıkıyor…':this.golge?'Gölgede kal · Işık geçince çek':this.uyari&&!this.goruldu?'Küreği bırak · Enkazın gölgesine süzül':this.goruldu?'Halkaya kürek çek · Geriyle dur':'İleri / Geri · Çek   Sağ / Sol · Yön ver';
    return {a:'Sessiz Kürekler',b,c:this.ayT?'':Math.ceil(hypot(96-this.mesafe,this.yan69))+' m'}
  }
  sessizKam(a,b,dik){
    const t=this.sure69,f=this.ayT,p=this.kayik.position,w=us(0,2.5,t);
    this.kacKam(a,b,dik);
    const u=us(1.18,3.04,f),v=us(5.33,7.39,f),y=us(0,1.33,f);
    a.lerp(V(p.x+6.12*sin(this.don69),4.32-2.21*y,p.z+6.12*cos(this.don69)),w);a.y+=2.2*sin(w*PI);
    b.lerp(V(p.x-3.7*sin(this.don69),1.04+1.6*y,p.z-3.7*cos(this.don69)),w);
    const cap=this.korsan.tayfa[0].g;
    a.lerp(cap.localToWorld(V(.28,1.64,1.69)),u);
    b.lerp(cap.localToWorld(V(-.065,1.55,.12)),us(.98,2.74,f));
    a.lerp(V(p.x-2.44,3.72,p.z-6.4),v);
    b.lerp(V(p.x+2,2.15,p.z+4.51),v);
    return [mix(dik?85:65,dik?54:39,u*(1-v)),12]
  }
  // Geçit merkezleri iskeleden ölçülür. Yakındaki kaya kümelerini çiz.
  disliKur(){
    const R=rasgele(1870),g=this.deniz70=new THREE.Group();this.g.add(g);g.visible=false;
    this.kapilar=[4,-5,3,6,-4,2,-6,5,-3,4,-6,2,0].map((x,i)=>({x,d:133+i*35}));
    this.kayaSinir=[];this.kumeler=[];
    const mat=new Map(),kaya=(x,d,w,h,l,j,a=0,y=-.68)=>{
      this.kayaSinir.push({x:BX+x,z:BZ-d,w:w*.53+.22,h:h+.3,l:l*.53+.22});
      const k=Math.floor(d/30)*2+j;
      if(!mat.has(k))mat.set(k,[]);
      const e=new THREE.Object3D();e.position.set(BX+x,y,BZ-d);e.rotation.y=a;
      e.scale.set(w/(j?.07:.17),(h-y)/(j?.03:.14),l/(j?.14:.32));e.updateMatrix();
      mat.get(k).push(e.matrix)
    };
    for(const {x,d} of this.kapilar)for(const s of [-1,1]){
      kaya(x+s*9,d,9,s<0?4.1:2.2,11,0,.08*s);
      for(let i=0;i<(HAFIF?1:3);i++)kaya(s*(R(17,26)+(s>0?25:0)),d+R(-16,16),R(6,12),R(1,s<0?10:4),R(9,18),i%2,R(-1,1))
    }
    for(let d=590;d<=606;d+=4)for(const s of [-1,1]){
      kaya(this.yarikX(d)+s*R(5.55,6.14),d+R(-.7,.7),R(6.9,7.8),R(1.65,5.65),R(6,9),0,R(-.54,.54));
      kaya(s*R(11,14),d+R(-2,2),R(8,12),R(3,8),R(9,15),1,R(-1,1))
    }
    for(const s of [-1,1])for(let j=0;j<(HAFIF?4:9);j++)kaya(s*R(8,32),R(703,728),R(5,11),R(2,8),R(6,14),j%2,R(-1,1));
    for(const [k,l] of mat){
      const f=hazirCok(k%2?'rock_09':'rock_07',l);
      f.material=f.material.map(this.kayaM);
      f.castShadow=false;g.add(f);this.kumeler.push([f,Math.floor(k/2)*30+15])
    }
    this.ezik=hazirCok('rock_09',[new THREE.Matrix4().makeScale(57,78,33)]);
    this.ezik.material=this.kumeler.find(([f])=>f.name==='rock_09')[0].material;
    g.add(this.ezik);this.ezik.position.set(BX+29,-.6,BZ-335);
    const kirik=new THREE.DodecahedronGeometry(1),tas=this.M(0x82776c,{map:this.B.T.kaya});
    this.ezikParca=Array.from({length:8},(_,i)=>{
      const p=new THREE.Mesh(kirik,tas);p.visible=false;
      p.scale.set(1.3+i%3*.33,.9+i%2*.5,1.7);g.add(p);return p
    });
    const ada=!!this.adaBoy,orta=ada?98:15
    const yukseklik=(x,d)=>{
      const y=boy70(d)+us(4,20,Math.abs(x))*(.68*sin(x*.5)+.31*cos(d))+us(9,33,d)*(3+2*cos(x*.32))
      return ada?this.adaBoy(x,d,y):y
    }
    const kum=ada?new THREE.PlaneGeometry(190,217,HAFIF?114:158,HAFIF?130:180):new THREE.PlaneGeometry(88,51,62,42),p=kum.attributes.position;
    kum.rotateX(-PI/2);
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),d=orta-p.getZ(i);
      p.setY(i,yukseklik(x,d))
    }
    kum.computeVertexNormals();
    const ao=[],bz=[];
    for(let i=0;i<p.count;i++){
      ao.push(R(.72,1)*(.32+.68*us(.01,.59,p.getY(i))));
      bz.push(us(6,-2,p.getZ(i)+15-orta)*.64)
    }
    kum.setAttribute('ao',new THREE.Float32BufferAttribute(ao,1));
    kum.setAttribute('bz',new THREE.Float32BufferAttribute(bz,1));
    const B=this.B,yer=gecici(zeminMat(B.T,B.UO)),derle=yer.onBeforeCompile;
    yer.onBeforeCompile=s=>{
      derle(s);
      s.fragmentShader=s.fragmentShader.replace('diffuseColor.rgb=co*',
        'co=mix(vec3(.58,.36,.16)*(.41+lf+cc.r*2.+zz.g),co,smoothstep(.64,1.65,wP.y+cc.r)); diffuseColor.rgb=co*')
    };
    const sahil=new THREE.Mesh(kum,yer);
    sahil.position.set(BX,0,KUM-orta);sahil.receiveShadow=true;g.add(sahil);
    const h=this.kumY=(x,z)=>yukseklik(x-BX,KUM-z),bitki=rasgele(1871);
    for(let j=0;j<4;j++)for(let i=-6;i<=6;i++){
      const x=BX+i*3.7+bitki(-1.5,1.5),z=KUM-bitki(10,13)-j*4;
      if(Math.abs(x-BX)<7&&(z>KUM-20||this.B.k>70))continue;
      this.agac.push({x,z,y:h(x,z)-.28,tip:j?i&1:2,k:bitki(.62,1.12),yaw:bitki(6.28),ez:bitki(-.12,.12)})
    }
    if(ada)this.adaOrman(sahil)
    const ot=new Egrelti(g,B.T,this.o.U,this.o.uWi,B.UO);
    gecici(ot.e.material);ot.kur((x,z)=>us(6,11,KUM-z)*us(3,7,Math.abs(x-BX)+.51*(KUM-z-10))*.87,17);
    ot.ciz(V(BX,0,KUM-13),{h,grad:(x,z)=>[h(x+.5,z)-h(x-.5,z),h(x,z+.5)-h(x,z-.5)]});
    this.ot70=ot;
    this.kumEngel=[]
    for(const [ad,x,d,boy,a] of [['dead_tree_trunk',-6,6,3.5,.39],['dead_tree_trunk',8,8,4,-.64],['rock_07',-8,7,4,.24],['rock_09',6,5,2.6,1.3]]){
      const e=hazir(ad),kutu=new THREE.Box3().setFromObject(e),v=kutu.getSize(V());
      e.scale.setScalar(boy/Math.max(v.x,v.y,v.z));e.rotation.y=a;
      e.position.set(BX+x,yukseklik(x,d)-kutu.min.y*e.scale.y-.14,KUM-d);g.add(e)
      kutu.setFromObject(e).getSize(v)
      const orta=kutu.getCenter(V())
      this.kumEngel.push({x:orta.x,z:orta.z,w:v.x/2+.25,l:v.z/2+.25})
    }
    const ek=(geo,color,opacity=1,parent=g)=>{
      const m=gecici(new THREE.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,side:THREE.DoubleSide}));
      const f=new THREE.Mesh(geo,m);parent.add(f);f.visible=false;return f
    };
    this.nisan70=ek(new THREE.RingGeometry(.64,1,48),0x120f20,.85);
    this.nisan70.rotation.x=-PI/2;
    // Sıçrama tek çizimde. Her damla kendi hızına göre uzar, suya
    // dönerken incelir. Kenardaki ay ışığı ve içteki su yarı saydam.
    const sayi=HAFIF?74:144,damla=new THREE.InstancedBufferGeometry();
    const levha=new THREE.PlaneGeometry(1,1);
    damla.setIndex(levha.index);damla.setAttribute('position',levha.attributes.position);
    const veri=new Float32Array(sayi*4);
    for(let j=0;j<sayi;j++)veri.set([R(6.28),R(1,6),R(2,15),j%3?R(.014,.048):R(.04,.084)],j*4);
    damla.setAttribute('hiz',new THREE.InstancedBufferAttribute(veri,4));
    damla.instanceCount=sayi;
    const suM=gecici(new THREE.ShaderMaterial({
      uniforms:{an:{value:0}},transparent:true,depthWrite:false,
      vertexShader:`
        uniform float an;attribute vec4 hiz;varying vec2 uvD;varying float sil;
        void main(){
          float t=an,h=hiz.z,y=t*(h-16.*t),d=(.12+hiz.y*t)*(1.-h*.038);
          vec3 p=vec3(d*sin(hiz.x),y,d*cos(hiz.x));
          vec4 bak=modelViewMatrix*vec4(p,1.);
          vec2 hiz2=(mat3(modelViewMatrix)*vec3(hiz.y*sin(hiz.x),h-32.*t,hiz.y*cos(hiz.x))).xy;
          vec2 yon=normalize(hiz2.xy+vec2(.0001));
          uvD=position.xy*2.;
          bak.xy+=hiz.w*(vec2(yon.y,-yon.x)*uvD.x+yon*uvD.y*(1.+.12*length(hiz2)));
          gl_Position=projectionMatrix*bak;
          sil=(1.-smoothstep(.36,.93,t))*smoothstep(-.05,.09,y);
        }`,
      fragmentShader:`
        varying vec2 uvD;varying float sil;
        void main(){
          float r=length(uvD);
          float par=1.-smoothstep(.02,.5,length(uvD-vec2(-.27,.33)));
          vec3 renk=mix(vec3(.27,.56,.82),vec3(.96,.99,1.),par+.3*r);
          gl_FragColor=vec4(renk,sil*(.32+.43*par+.24*r)*(1.-smoothstep(.57,1.,r)));
        }`
    }));
    this.sutun70=new THREE.Mesh(damla,suM);
    this.sutun70.visible=this.sutun70.frustumCulled=false;g.add(this.sutun70);
    const halka=new THREE.RingGeometry(.78,1,96),kenar=halka.attributes.position;
    for(let j=0;j<kenar.count;j++){
      const a=(j%97)*PI/48;
      const r=.91+.05*sin(7*a)+.034*cos(11*a)+.027*sin(23*a)
        +(j<97?-1:1)*(.038+.027*cos(13*a)+.02*sin(17*a));
      kenar.setXYZ(j,r*cos(a),r*sin(a),.014*sin(9*a))
    }
    // Su yüzünde ışığı kesik kesik yakalayan, incelerek dağılan köpük.
    const ton=new Float32Array(kenar.count*4);
    for(let j=0;j<kenar.count;j++){
      const a=(j%97)*PI/48;
      const yogun=clamp(.48+.35*sin(5*a)+.21*cos(13*a)+.25*sin(27*a));
      ton.set([.77+.23*yogun,.94,1,yogun*(j<97?.23:1)],4*j)
    }
    halka.setAttribute('color',new THREE.BufferAttribute(ton,4));
    this.kopuk70=ek(halka,0xcdeafa,.56);
    this.kopuk70.material.vertexColors=true;
    this.kopuk70.rotation.x=-PI/2;
    const birikinti=new THREE.CircleGeometry(1,36).rotateX(-PI/2);
    this.sizinti=ek(birikinti,0x315269,.48,this.kayik);
    this.sizinti.scale.set(.61,1,1.55);
    this.iz70=Array.from({length:58},(_,i)=>ek(new THREE.RingGeometry(.946,1,8,1,0,.23+.37*sin(i)**2),i%3?0xb2e8f7:0x122038,.68));
    this.kalas70=new THREE.Mesh(tahtaGeo(1.94,.15,.29,R,.017),this.tahM);g.add(this.kalas70);this.kalas70.visible=false
  }
  yarikX(d){return 1.33*sin(PI*clamp((d-585)/23))}
  // Küreğin verdiği açı korunur. Kayaya yaslanınca teğet hareket ve geri kürek serbest.
  cek70(dt,ix,min,max){
    const c=this.c70
    c.don=wrap(c.don-ix*dt*(c.kilit&&!c.oh?.78:1.22))
    c.yan*=Math.exp(-5*dt)
    const x=c.x+dt*(c.yan-c.v*sin(c.don)),d=clamp(c.d+c.v*dt*cos(c.don),min,max)
    const dolu=(x,d)=>{
      if(d>580&&d<611&&Math.abs(x-this.yarikX(d))>1.05&&d>=586)return true
      if(d<581&&Math.abs(x)>15||d>699&&Math.abs(x)>4.8)return true
      if(this.ezik.visible&&Math.abs(x+BX-this.ezik.position.x)<3&&Math.abs(d-335)<5.4)return true
      for(const q of this.yakinKaya){
        const pay=d>581&&d<613?.19:.92
        if(hypot((BX+x-q.x)/(q.w+pay),(BZ-d-q.z)/(q.l+pay*1.65))<1)return true
      }
      return false
    }
    const vur=dolu(x,d)
    if(!vur||!dolu(x,c.d))c.x=x
    if(!vur||!dolu(c.x,d))c.d=d
    if(vur&&Math.abs(c.v)>.5&&c.hasar<=0){
      c.hata++;c.hasar=4.3;c.v*=.29
      this.o.sars(.18);snd.play('f18_yaril',.77);this.suSic(BX+c.x,BZ-c.d,1.5)
      this.haber18(c.v<0?'Kaya! İleri çek ve yön değiştir':'Kaya! Geri çek ve yön değiştir')
    }
  }
  disliBasla(){
    this.eskiKar70=this.B.UO.uKy.value;
    this.B.UO.uKy.value=1000;
    this.yakinKaya=[];if(this.B.k<=70)this.o.asama(70);this.deniz70.visible=true;this.o.env.kilit=0;
    this.siga.visible=this.iskele.visible=false;
    for(const e of this.detay.children)if(![this.gemi,this.gulle,this.ay].includes(e))e.visible=false;
    for(const e of this.acikDeniz.children)if(e!==this.ayIsik)e.visible=false;
    for(const [e] of this.bulut)e.visible=false;
    this.c70={t:0,d:this.mesafe,x:this.yan69,v:this.hiz69,yan:0,don:this.don69,
      ilk:this.gemi.position.clone(),aci:this.gemi.rotation.y,atis:5,hamle:-8,hasar:0,hata:0,
      topla:0,bat:0,diren:0,oh:0,in:0,cek:0,son:0,olay:new Set()};
    this.bakis18=null;this.dalK=.65;this.ayBulutu.visible=false;this.hareket=true
  }
  bir70(ad,kosul,f){
    const l=this.c70.olay;if(kosul&&!l.has(ad)){l.add(ad);f()}
  }
  hedef70(){
    const c=this.c70;
    if(c.in)return c.son?null:[[BX+c.x,KUM-4-4*c.cek,boy70(4+4*c.cek),.73]];
    if(c.bat&&!c.oh)return null;
    const h=this.kapilar.find(k=>k.d>=c.d-1);
    const d=h?h.d:c.d<609?Math.min(609,c.d+9):710;
    return [[BX+(h?h.x:this.yarikX(d)),BZ-d,.36,h?1.65:1.1]]
  }
  disliHud(){
    const c=this.c70,z=this.o.touch?'Zıpla':'Boşluk';
    const b=c.son?'':c.in?(c.in<2?'Kuma in':this.el('Kayığı kıyıya çek',true)):
      c.oh?(c.oh<4?'Karabaş…':c.d>709?this.el('Kuma in'):'Kumsala kürek çek'):
      c.bat?'Gemi kayalara çarpıyor':c.d>566?(c.kilit?'İleri · Yarıktan sıyrıl':this.el('Kürekleri içeri al')):
      c.mermi?.u<1.1?'Gülle! Halkadan uzaklaş':c.hasar?'Su alıyoruz! Kayalardan uzak dur':
      'İleri · Kürek çek   Sağ / Sol · Yön ver   '+z+' · Güçlü çek';
    return {a:'Dişli Kayalar',b,c:c.son?'':c.in?Math.floor(100*c.cek)+'%':c.bat&&!c.oh?'':Math.ceil((c.oh?710:610)-c.d)+' m'}
  }
  disliAdim(dt,ix,iy,zip,E){
    const c=this.c70,t=c.t+=dt,ileri=iy>.1&&(!c.bat||c.oh>4.6),k=this.kayik;
    // Ada yolunda da çarpışma sonrası su çekilir ve yeni darbeler algılanır.
    c.hasar=Math.max(0,c.hasar-dt);
    this.hareket=Math.abs(iy)>.1||Math.abs(ix)>.2||(c.bat>0&&c.bat<18);
    if(!c.bat){
      if(zip&&t-c.hamle>4.3&&c.d<575){c.hamle=t;snd.play('f18_kurek',.97,.84)}
      if(E&&c.d>566&&!c.kilit){c.kilit=true;snd.play('o_gicirti',.76)}
      c.topla+=((c.kilit?1:0)-c.topla)*son(7,dt);
      const hiz=(5.25+Math.max(0,k.position.y)*2.5+3.7*us(1.35,.65,t-c.hamle)-1.25*us(1.22,1.45,t-c.hamle)*us(3,1.6,t-c.hamle))*(c.hasar?.58:1);
      c.v+=((ileri?hiz:iy<-.1?-hiz*.5:0)-c.v)*son(3,dt);
      this.cek70(dt,ix,80,c.topla<.9?584:610)
      if(c.d>=584&&!c.kilit)c.v=0
      this.bir70('k4',c.d>339,()=>{c.soz=t;this.de('k4')});
      this.bir70('sur',c.d>590,()=>{snd.play('o_gicirti',1,.66);this.o.sars(.09)});
      this.bir70('k5',c.d>599,()=>{c.pan=t;this.de('k5')});
      this.top70(dt);
      if(c.d>=610&&t-c.pan>2.25){c.bat=.001;c.v=0;this.bakis18=null;this.carp70();this.o.snap()}
    }else if(!c.oh){
      c.bat+=dt;
      this.bir70('kaptanaKes',c.bat>=9.4,()=>this.o.snap());
      c.topla*=1-son(3,dt);
      c.diren=us(0,18,c.bat);
      c.d=610+6*us(0,2,c.bat)-5*us(3,12,c.bat)+6*c.diren;
      c.x=2.2*sin(c.bat*1.2)*us(2,6,c.bat);
      if(c.bat>18&&c.diren>=1){c.oh=.001;this.o.snap();this.de('m5');this.dalK=.12;SU.uGu.value=.12}
    }else{
      c.oh+=dt;this.hareket=c.oh<5||(!c.in&&Math.abs(iy)>.1)||!!c.son||E;
      this.bir70('hav',c.oh>2.6,()=>this.K.havla());
      c.v+=((!c.in&&c.oh>4.6?iy*5.2:0)-c.v)*son(3,dt);
      if(!c.in)this.cek70(dt,ix,617,710)
      if(c.in||c.d>709&&E){
        c.in+=dt;c.v=0;
        this.bir70('kum',true,()=>{snd.play('o_su',.62);snd.play('o_gicirti',.54)});
        if(c.in>2&&!c.son){
          const m=this.o.me
          if(this.tutar)this.yuru(PI)
          c.ipte=hypot(m.x-BX-c.x,m.z-KUM+4+4*c.cek)<1.12
          if(E&&c.ipte){
            const once=c.cek
            c.cek=clamp(once+dt/4)
            // İp geriliyken yüz kayığa, adımlar kıyıya doğru.
            const ds=4*(c.cek-once);
            m.z-=ds;m.y=boy70(KUM-m.z);m.yaw=wrap(m.yaw+wrap(-m.yaw)*son(8,dt));
            this.o.yurudu(dt,dt?ds/dt:0);this.hareket=true
            if(c.cek===1){c.sonX=m.x;c.sonZ=m.z}
          }else if(E&&t>(c.ipUyari||0)){this.o.hint('İpin ucundaki halkaya yaklaş',2);c.ipUyari=t+2}
        }
        if(c.cek===1){this.tutar=true;c.son+=dt;this.bir70('nefes',true,()=>snd.play('o_nefes_al',.7));
          this.bir70('hir',c.son>5,()=>snd.play('kp_hir',.45));
          if(c.son>9&&!this.bitti){
            ESIK18.son={x:c.x,sonX:c.sonX,sonZ:c.sonZ,t:c.t,d:c.d,don:c.don}
            ESIK18.yuzenler=this.korsan.tayfa.slice(0,5).map(({g})=>[g.position.x,g.position.z])
            this.B.sonraki()
          }
        }
      }
    }
    const d=c.d,x=BX+c.x,z=BZ-d-4*c.cek;
    if(this.kayaD!==Math.floor(d/8)){
      this.kayaD=Math.floor(d/8);this.yakinKaya=this.kayaSinir.filter(q=>Math.abs(q.z-z)<q.l+22)
    }
    this.ot70.goster(d>648);
    // Batışta bakış kayıktan gemiye döner. İki tarafın kayalarını da koru.
    for(const [e,m] of this.kumeler)e.visible=Math.abs(m-d)<(HAFIF?44:59)||
      (d>545&&c.oh<4&&m>=495&&m<=615);
    if(c.bat&&c.oh<3)c.don+=((c.bat?.21*sin(c.bat)*us(2,6,c.bat)*us(2,0,c.oh):-.13*c.yan*us(583,566,d))-c.don)*son(5,dt);
    const su70=Math.max(us(4.3,2,c.hasar)*us(0,.62,c.hasar),us(684,710,d)),sec=us(705,710,d);
    this.sizinti.visible=true;this.sizinti.position.y=-.061+.10*su70;this.sizinti.material.opacity=.39+.1*su70+.037*sin(t*4);
    k.position.set(x,mix(dalga(x,z)-.14*su70,boy70(4*c.cek)+.25,sec),z);
    k.rotation.set(mix(.048*sin(t*2),-.105,sec),c.don,(.055*sin(3*t)+.12*su70+.014*c.yan*us(0,2,2-c.bat))*(1-sec),'YXZ');
    this.yuz.e.material.uniforms.kayik69.value.set(x,z,sin(c.don),cos(c.don));
    this.tekne70(dt,ileri,E);
    this.gemi70(dt);
    const geri=us(0,2,c.son);
    this.ay.position.set(x-X+8+75*sin(PI*geri),mix(13,10,geri),z-Z+mix(-76,80,geri));
    if(this.goz)this.ayHale.lookAt(this.goz)
  }
  top70(dt){
    const c=this.c70,p=this.kayik.position;
    if(c.t>c.atis&&c.d<558&&c.v>1){
      c.atis=c.t+5.8+Math.min(3,c.hata);c.mermi={x:p.x,z:p.z-c.v*1.1,u:0,a:this.gemi.localToWorld(V(9,3,2))};
      snd.play('f18_top',.46);snd.play('f18_islik',.66);this.o.puff(c.mermi.a,27,4,0xc2babc,3,1)
    }
    const q=c.mermi;if(!q)return;
    const u=q.u+=dt,b=V(q.x,dalga(q.x,q.z)+.14,q.z),r=clamp(u/1.1);
    this.nisan70.visible=this.gulle.visible=r<1;this.nisan70.position.copy(b);this.nisan70.scale.setScalar(.43+2.15*r);
    this.gulle.position.copy(q.a).lerp(b,r).sub(this.detay.position);this.gulle.position.y+=5*sin(PI*r);

    if(r===1&&!q.vurdu){
      q.vurdu=true;snd.play('o_su',1.2,.73);this.suSic(q.x,q.z,2.7);
      if(b.distanceTo(p)<2.42){c.yan=(p.x>q.x?1:-1)*4.5;this.o.sars(.16)}
    }
    this.sutun70.visible=u>=1.1;this.sutun70.position.copy(b);
    const tSu=u-1.1;
    this.sutun70.material.uniforms.an.value=tSu;
    const kop=this.kopuk70;
    kop.visible=tSu>=0;
    if(kop.visible){
      kop.position.copy(b);kop.scale.setScalar(.38+2.46*Math.sqrt(tSu));
      kop.material.opacity=.56*us(.93,.05,tSu)
    }
    if(u>2.03){c.mermi=null;this.sutun70.visible=kop.visible=false}
  }
  tekne70(dt,ileri,E){
    const c=this.c70,K=this.K,m=this.o.me,t=c.t;
    const yala=us(3,4,c.oh)*us(5.6,4.7,c.oh),tamir=us(2.2,1.3,c.hasar)*us(0,.6,c.hasar);
    c.tamir=tamir;this.sevinc18=yala;
    const p=this.tekneYer(0,-.09,.51),q=this.tekneYer(.18*tamir+.30*yala,.35+.157*yala,-1.62+1.88*yala+.66*tamir);
    const u=us(.14,1.94,c.in),v=us(.15,1.31,c.in);
    p.x+=1.34*sin(PI*u);p.lerp(V(c.sonX??(BX+c.x+2.06),boy70(4+4*c.cek),c.sonZ??(KUM-4-4*c.cek)),u);
    p.y+=.68*sin(PI*u);
    q.lerp(V(BX+1.85,boy70(6),KUM-6),v);q.y+=.98*sin(PI*v);
    if(c.son)p.y=this.kumY(p.x,p.z)+.03;
    if(this.tutar)Object.assign(m,{x:p.x,y:p.y,z:p.z,yaw:c.don+PI*us(.05,.68,c.in)});
    if(this.tutar)this.o.yurudu(dt,c.in&&c.in<1.89?2.2:c.in>2&&E&&!c.son?1:0);
    const silkin=us(1.3,1.65,c.in)*us(3,2.5,c.in);
    K.koy(q.x,q.z,PI+c.don-PI*us(0,1.5,c.oh)-.55*yala+PI*v*us(4,1,c.son)+.24*silkin*sin(t*29));
    K.eg=-.32*yala;this.kY=q.y;K.otur(c.in?(v<1?'kos':'dur'):yala||tamir?'dur':'yat',.24);
    K.hedef=yala?V(m.x,m.y+1.3,m.z):c.bat&&!c.oh||c.son?V(BX,1,p.z+16):V(BX+(this.hedef70()?.[0][0]-BX||0),.42,p.z-9);
    K.poz9=!!yala;
    if(yala){K.h.u.uBo.value.set((.31+.13*sin(t*9))*yala,.1*sin(t*4),0,1);K.h.u.uBa.value.set(.2*yala,0,.2*sin(t*4),.12*yala*(1+sin(t*9)))}
    if(silkin&&Math.random()<dt*10)this.o.puff(q.clone().add(V(0,.63,0)),6,1.5,0xc8dfed,4,.46);
    this.faz+=dt*(4.6+.34*c.v);
    const repli=Math.max(c.topla,us(706,710,c.d));
    this.kurekler.forEach((e,i)=>{
      const s=i?1:-1,a=this.cek[i]+=(((ileri||c.v<-.15)&&!c.in&&(!c.oh||c.oh>4.6)?1:0)-this.cek[i])*son(7,dt);
      e.rotation.set(0,s*mix(.33*(1-a)-.41*sin(this.faz)*a,1.69,repli),-s*(.14+.22*a*cos(this.faz))*(1-repli),'YZX');
      e.position.set(s*(1.06-.49*repli),.59,.79-.97*repli)
    });
    if(this.faz>(this.vurus||0)){
      this.vurus=(Math.floor(this.faz/(2*PI))+1)*2*PI;
      if(this.cek[0]>.4&&repli<.2){this.kurekSesi(.64);for(const s of [-1,1]){const a=this.tekneYer(3.2*s,0,.84);this.suSic(a.x,a.z,.8)}}
      if(E&&c.ipte&&c.in>2&&!c.son)snd.play('o_gicirti',.48,.7)
    }
  }
  kumPoz(J){
    const c=this.c70,w=(c.ipte?1:0)*us(1.44,2,c.in)*us(1,0,c.son);
    this.dizCok(J,us(.54,0,c.in),.36);
    if(w){
      // Her yarım metrede yük öbür ayağa geçer. Basan ayağın
      // yerel konumu, gövdenin geriye gittiği mesafeyi karşılar.
      const agirlik=us(0,.06,c.cek)*us(1,.94,c.cek);
      const cek=sin(8*PI*c.cek)*agirlik;
      for(const j of [14,18]){
        const faz=(4*c.cek+(j===14?0:.5))%1;
        const yukari=Math.max(0,-sin(2*PI*faz));
        const z=(faz<.5?faz:1-faz)-.25;
        uzan(J,j,V(j===14?.14:-.14,.095+.11*yukari-.105*z,z),V(0,.2,1),agirlik)
      }
      const a=V(.18,.88+.045*cek,.48-.12*cek);
      kavra(J,11,V(.015,a.y-.06,a.z+.09),V(0,.25,1),w,V(0,-1,0));
      kavra(J,7,a,V(0,.25,1),w,V(0,-1,0));
      this.tut70=tutus(J,7).p.applyAxisAngle(YA,this.o.me.yaw).add(V(this.o.me.x,this.o.me.y,this.o.me.z))
    }else this.tut70=null
  }
  ipYaz(){
    if(!this.c70?.in)return;
    const a=this.tekneYer(0,.64,-2.61);
    this.ip.sark(a,this.tut70||V(BX+this.c70.x,boy70(4+4*this.c70.cek)+.08,KUM-4-4*this.c70.cek),.026,this.tut70?.07:.22,8)
  }
  carp70(){
    snd.muzik(null);snd.play('f18_yaril',1.3,.83);snd.play('o_gicirti',1,.65);
    this.o.sars(.36);this.o.puff(V(BX,1,BZ-589),97,9,0xc19e7d,6,2);
    const c=this.c70,S=this.korsan;
    c.dokulen=[...S.tayfa.map(a=>a.g),...S.yuk].map(g=>({g,a:g.getWorldPosition(V()),q:g.getWorldQuaternion(new THREE.Quaternion())}));
    this.izGemi.value.set(999,999,1,0)
  }
  gemi70(dt){
    const c=this.c70,S=this.korsan,G=this.gemi,t=c.t,d=c.d,b=c.bat;
    if(!b){
      const r=us(0,4,t),s=us(580,610,d),mes=27+4*sin(t*.61)+.94*c.v;
      const x=mix(29+.45*sin(t*.42),0,s),z=BZ-mix(Math.min(d-24,d-mes),573,us(565,600,d));
      G.position.copy(c.ilk).lerp(V(BX-X+x,-.83+.29*sin(t*2),z-Z),r);
      G.rotation.set(.038*sin(t),mix(c.aci,PI/2+.98*sin(PI*s),r),.04*sin(t*1.45),'YXZ');
      const ses=t-(c.pan??c.soz??-20);
      S.adim(this.t,1,this.sus?1:0,ses);
      this.gemiIzi();
      const a=BZ-z+16-335;
      this.bir70('ez',a>0,()=>{
        this.kirmaAn=t;this.ezik.visible=false;snd.play('o_catla',1,.67);
        this.o.puff(V(BX+29,.8,BZ-335),52,6,0x768391,5,1.3)
      });
      if(this.kirmaAn!=null){
        const u=t-this.kirmaAn;
        for(const [i,p] of this.ezikParca.entries()){
          const h=i%2?1:-1;
          p.position.set(BX+29+h*(1+u*(3+i%3)),1+u*(4+i%4-8*u),BZ-335+Math.floor(i/2)*2-3-u*3);
          p.rotation.set(u*i,h*u,2*u);p.visible=p.position.y>-2
        }
        if(u>2)this.kirmaAn=null
      }
      return
    }
    // Kamera kıyıya döndüğünde batığın son görünür parçalarını bir kez kapat.
    if(c.oh>=3.4){
      if(!c.batikGizli){
        G.visible=this.kalas70.visible=false;
        for(const {g} of c.dokulen)g.visible=false;
        for(const e of this.iz70)e.visible=false;
        c.batikGizli=true
      }
      const pay=us(0,36,c.oh)
      for(let i=0;i<5;i++){
        const [x,z]=SIGLIK[i],p=S.tayfa[i].g.position
        p.x=mix(BX+(i%2?-1:1)*(8+i*.76),x,pay)+.16*sin(t*1.2+i)
        p.z=mix(BZ-581-1.35*i,z,pay)
      }
      return
    }
    const {burun,kic,govde,direkler}=S;
    this.bir70('p1',b>2.1,()=>this.de('p1'));
    this.bir70('direk',b>1.4,()=>snd.play('o_agacdus',1,.83));
    this.bir70('yar',b>3.2,()=>snd.play('f18_yaril',1,.63));
    this.bir70('bat',b>5,()=>snd.play('f18_bat',1));
    this.bir70('k6',b>14.3,()=>this.de('k6'));
    const kalk=us(0,1.3,b)*us(4,1.3,b),ayir=us(1,6,b),yat=us(3,10,b),dip=us(7,15,b);
    G.rotation.set(.04+.31*yat,PI/2+.34*ayir,.19*kalk,'YXZ');
    G.position.y=-.86-1.8*kalk-1.5*ayir-33*dip;
    burun.position.set(10+1.3*ayir,5+1.7*kalk-9*yat,-3*ayir);
    burun.rotation.set(-1.31*yat,.42*ayir,.17*kalk-.6*yat);
    kic.position.set(-10-4*ayir,5+7*yat,3*ayir);
    kic.rotation.set(1.1*yat,-.41*ayir,-1.22*us(4,12,b),'YXZ');
    govde.position.y=5-12*yat;govde.rotation.x=1.42*yat;
    direkler[2].rotation.x=-1.73*us(.9,4.2,b);
    direkler[1].rotation.z=.91*us(2,6,b);direkler[0].rotation.x=.85*yat;
    S.isiklar.forEach((e,i)=>{if(b>3+i*.63||e.getWorldPosition(V()).y<0)e.visible=false});
    this.parla.intensity=0;G.visible=b<15;
    if(b<13&&Math.random()<dt*16)this.suSic(BX+sin(17*t)*8,BZ-577+12*cos(11*t),1.9);
    c.dokulen.forEach(({g,a,q},i)=>{
      const dusAn=i===1?3.65:1.12+i*.35,u=clamp((b-dusAn)/1.9);
      if(!u){
        if(i===1)S.tayfa[1].adim(t,b>2.1?1:0,b-2.1);
        return
      }
      if(g.parent!==this.deniz70){this.deniz70.add(g);if(i>0&&i<5)S.tayfa[i].luz.parent.visible=false}
      let x=BX+(i%2?-1:1)*(8+i*.76),z=BZ-581-1.35*i;
      if(i<5){
        const r=us(0,36,c.oh)
        x=mix(x,SIGLIK[i][0],r)+.16*sin(t*1.2+i)
        z=mix(z,SIGLIK[i][1],r)
      }
      const y=dalga(x,z);
      g.position.copy(a).lerp(V(x,y-(i<5?1.32*g.scale.y:.33)+.07*sin(i+4*t),z),u);
      g.position.y+=2.8*sin(PI*u);
      const yakin=!i&&!c.oh&&b>12;
      g.rotation.set(yakin?-.115+.035*sin(4*t):.15*sin(4*t+i),PI+.12*cos(i+t)*us(2,0,c.son),yakin?.025*sin(t*3):i<5?.12*sin(t*3+i):1.47+.12*cos(t),'YXZ');
      g.quaternion.slerp(q,1-u);
      if(u<1)g.rotateX(2*PI*u);
      if(i>=5)return;
      const f=S.tayfa[i],yumruk=us(14.2,14.8,b)*us(15.15,14.84,b);
      f.kol.forEach((e,j)=>{
        e.rotation.z=(j?1:-1)*.55;
        e.rotation.x=i||c.oh>3.6?-1.51+1.16*sin(5*t+i+j*PI):-1.44-(j?1.06*yumruk-.77*us(14.89,15.12,b)*us(15.52,15.12,b):0);
        e.pazu.rotation.x=i||c.oh>3.6?-.32:j?-.1:.45
      });
      f.kol[0].saril=!i&&u===1&&c.oh<3.6;
      f.adim(t,i===0&&b>14.3&&b<15.9?1:i===1&&b<4.4?1:0,b-14.3,true);
      if(!i){
        this.kalas70.visible=u===1&&c.oh<4;
        if(this.kalas70.visible){
          // Tahta kendi dalgasında kalır. Kaptan uzaklaşınca onu sürüklemez.
          const tahta=this.kalas70;
          tahta.position.set(x+.60*g.scale.x,dalga(x,z-.33)+.07,z-.33*g.scale.z);
          tahta.rotation.set(.035*sin(t*3),.08*cos(t),.025*sin(t*3))
        }
        this.bir70('vur',b>15.1,()=>{snd.play('o_su',.92);this.suSic(x-.45,z-.5,1.2)})
      }
      if(u===1&&Math.random()<dt*3)this.suSic(x,z,.32)
    });
    this.iz70.forEach((e,i)=>{
      e.visible=b>3&&!c.oh;if(!e.visible)return;
      const r=1+(i*.43+t*1.33)%12,a=i*2.4+20/r+t*.86;
      const x=BX+r*cos(a),z=BZ-610+r*sin(a);
      e.position.set(x,dalga(x,z)+.09,z);e.rotation.set(-PI/2,0,-a,'XYZ');e.scale.setScalar(r);
      e.material.opacity=.92*us(3,7,b)*us(13,8,r)
    })
  }
  disliKam(a,b,dik){
    const c=this.c70,p=this.kayik.position,d=c.d,t=c.t;
    const tour=us(0,4,t),gap=us(548,570,d),yakinPlan=c.bat>=9.4&&!c.oh;
    a.set(p.x-2.44,3.72,p.z-6.4);b.set(p.x+2,2.15,p.z+4.51);
    a.lerp(V(p.x+17,14,p.z+12),tour);a.y+=6*sin(PI*tour);
    b.lerp(V(p.x-2,1,p.z+5),tour);
    // Yüksekten geçerken yakın kayalar bakış çizgisinin altında kalır.
    const ez=us(306,319,d)*us(355,340,d);
    a.lerp(V(p.x+2,19,p.z+4),ez);
    a.lerp(V(p.x,10.8,p.z+3.6),gap);b.lerp(V(p.x,.63,p.z-3),gap);
    // Kırılmayı bordadan izle. Kaptanın sözü ve kayığa dönüş ayrı planlar.
    const kir=us(592,610,d),an=c.bat;
    a.lerp(V(BX+23,12-6*us(4,10,an),BZ-586),kir);
    a.y+=13*sin(PI*kir);
    b.lerp(V(BX,5.6-5*us(3,10,an),BZ-574),kir);
    if(yakinPlan){
      // Konuştuğu yöne boşluk bırak. Dalga hareketini yüzle birlikte takip et.
      const q=this.korsan.tayfa[0].g.position,h=q.y+1.59,u=us(13.6,17.8,an),genis=us(13.9,9.4,an);
      a.set(q.x+1.92-.39*u+2.45*genis,h+.48-.1*u+1.35*genis,q.z-2.04+.4*u-2.6*genis);
      b.set(q.x-.23,h-.08,q.z-.28);
      return [46+(dik?21:0),10]
    }
    const ada=us(0,3.4,c.oh),fin=us(0,4.8,c.in),yuksel=us(0,9,c.son);
    if(c.oh){
      // Önce iki yolcu, sonra dümen açılmadan önce önlerindeki geçit.
      a.set(p.x+4.15-1.35*ada,2.8+1.45*ada,p.z+5.75+1.5*ada);
      b.set(p.x,1.15,p.z-.65-2.95*ada)
    }
    const kiyi=us(670,704,d)*(1-fin);
    b.y+=1.8*kiyi;
    a.lerp(V(BX+6-5*yuksel,3+3*yuksel,KUM-11-5*yuksel),fin);
    a.x+=4*sin(PI*fin);
    b.lerp(V(BX,.8,KUM-3-3*c.cek+7*yuksel),fin);
    return [(c.oh?mix(49,54,ada):65)-7*yuksel+(dik?21:0),10]
  }
  kacPoz(J){
    if(this.binis){
      this.dizCok(J,us(.84,1.32,this.binis),.34);return
    }
    if(this.zAdim){
      const c=this.zAdim,w=us(.18,.51,c.t)*(c.birak==null?1:us(.31,0,c.t-c.birak));
      const p=this.yerel9(this.halka(this.zAc));
      for(const a of [7,11])kavra(J,a,p.clone().add(V(0,a===7?.09:0,0)),YA,w);
      this.yum9=[w,w]
    }
    const w=us(83.4,82,this.tur)*us(79,81,this.tur)*us(1,.78,this.kaldir);
    if(w){
      this.dizCok(J,w*(1-.74*this.kaldir),.41);
      for(const a of [7,11]){
        const p=this.yerel9(this.kiris.localToWorld(V(clamp(this.o.me.x-X-this.kiris.position.x,-1.13,1.13)+(a===7?.21:-.21),-.02,.15)));
        this.yasla(J,a,p,V(0,0,1),V(0,1,0),w)
      }
    }
    const u=this.takla?sin(PI*this.takla):this.zAdim?.64:clamp(Math.max(this.yuk||0,this.alcal||0));
    if(u){
      for(const a of [14,18])uzan(J,a,V(a===14?.16:-.16,.43,a===14?.37:-.23),V(0,0,1),clamp(u));
      if(!this.zAdim)for(const a of [7,11])uzan(J,a,V(a===7?.52:-.52,1.45,.48),V(0,-1,0),clamp(u))
    }
  }
  kacHud(){
    const i=this.tur;
    let b='Karabaş’ı izle',c='';
    if(this.disT)b=this.binis?'Kayığa bin':this.binYer?this.el('Kayığa bin'):'Toz dağılmadan kayığa koş!';
    else if(this.zAdim)b=this.zAdim.birak!=null?'Sahanlığa in':this.zAc>.114?this.el('Şimdi bırak!'):'Karşıya sallan';
    else if(i<=70&&!this.av)b=this.o.touch?'Zıpla düğmesine dokun, zinciri yakala':'Boşluk tuşuna bas, zincire atla';
    else if(i<86&&this.kaldir<1){b=this.el('Kirişi it',true);c='%'+Math.round(100*this.kaldir)}
    else if(this.bosluk.some(([a])=>i>=a+.39&&i<a+5))b=this.atlamaYeri()?(this.o.touch?'Şimdi Zıpla düğmesine dokun!':'Şimdi Boşluk tuşuna bas!'):'Boşluğa yaklaş';
    else if(this.av){b=i<6?'Açık kapıdan dışarı koş!':'Mercekten kaç!';c=Math.max(0,(this.av.i-i)*.61-1).toFixed(1)+' m'}
    else if(this.gedik.some(g=>g.an&&!g.bitti))b='Çatlağın önünden çekil!';
    return {a:'Yıkılan Merdiven',b,c}
  }
  kacHedef(){
    const i=this.tur;
    let p=i===144?this.basamak(144):this.basamak(Math.max(0,i-5.6),3.85);
    for(const [a,b] of this.bosluk)if(i<a+5&&i>b)p=this.basamak(b-1,4.12);
    if(i<86&&this.kaldir<1)p=this.basamak(82,4.16);
    if(i<70&&!this.av)p=this.zAdim?this.basamak(55):this.halka(this.zAc);
    if(this.disT)p=V(X+2.95,this.rihtim(20.13)+.08,Z-20.13);
    return this.binis||!this.disT&&p.distanceTo(this.K.h.pos)<1.08?null:[[p.x,p.z,p.y+.07,.46]]
  }
  kamera(p,...a){
    // Borda arkasında kalan top arabaları gövdeden görünmez.
    if(this.gemi.visible){
      const yer=this.gemi.worldToLocal((this.topBakis??=V()).copy(p));
      for(const kapak of this.korsan.kapaklar){
        const k=kapak.userData;
        // Pruvadan bakarken öteki yarı gövdenin arkasında kalır.
        const uctan=Math.abs(yer.x)>21&&Math.abs(yer.z)<3.5&&yer.y<11;
        k.top.visible=!!this.c70?.bat||(uctan?kapak.parent.parent.position.x*yer.x>0:
          Math.abs(yer.z)<2||k.yon*yer.z<0)
      }
    }
    if(this.yakinKamera){
      this.kisalt(p,this.kamMerkez.y-this.o.me.y);
      if(this.ic&&!this.disT&&this.tur<6&&p.distanceToSquared(this.kamMerkez)<1.42){
        // Duvar kamerayı çantaya doğru ittiğinde açık taraftan bak.
        this.acikAci18(p)
      }
      if(this.c70?.in){
        // Kıyı eğimi ve teknenin bordası kamerayı kumun altına çekmesin.
        p.y=Math.max(p.y,this.kumY(p.x,p.z)+.6,1.45)
        if(p.distanceTo(this.kamMerkez)<1.65)p.y=this.kamMerkez.y+2.6
      }else if(this.c70&&p.distanceTo(this.kamMerkez)<2.35){
        // Dibimizdeki kayada sırtın içine girmek yerine tekneye yukarıdan bak.
        p.copy(this.kamMerkez);p.y+=4.5;p.z+=.8
        this.kisalt(p,this.kamMerkez.y-this.o.me.y)
      }
      if(this.B.dar)this.B.dar.yonuKoru=!this.tutar||!!this.bakis18;
      return
    }
    if(this.kacis&&this.tur<74&&this.tur>45)this.oncekiKam=this.goz?.clone();
    super.kamera(p,...a);
    if(this.kacis&&!this.disT&&(this.tur>136||this.tur<6)){
      this.B.dar=null;this.kisalt(p,1.36);
      this.B.darKam(p,a[0],Math.min(.05,this.t-(this.sonKam||0)),!this.sonKam);
      this.sonKam=this.t
    }
  }
  kacKam(a,b,dik){
    const i=this.tur,m=this.o.me,d=this.yol;
    // Önce açık çeyrekte alçal, sahanlığın altından kuyuya dön.
    const gir=us(140,144,i),ust=us(133,138,i);
    // Kuyudan yukarı bakarken orta tablanın altı inişi perdelemesin.
    this.tabla.visible=i>=138;
    a.copy(this.basamak(i+(this.av?-4:2),.29));
    a.y=m.y+2.68-(this.yuk||0)*.54;
    if(i>120)a.y=Math.min(a.y,Y+22.52+.86*ust);
    a.lerp(V(X-2.91,Y+23.38,Z-.96),ust);
    a.y+=3.38*us(139,144,i);
    b.copy(this.basamak(i+(this.av?1.59:-1.1),3.31));b.y=m.y+1.01;
    b.lerp(V(m.x,m.y+.98,m.z),gir);
    const zinc=us(74,68,i)*us(48,55,i);
    a.lerp(V(X+1.68,Y+13.17,Z-.54),zinc);b.lerp(V(m.x,m.y+.89,m.z),zinc);
    const cik=us(6,0,i);
    a.lerp(V(X-.73,Y+2.25,Z-4.42),us(6,2.7,i));
    a.z-=4.4*us(2.7,0,i);a.x+=.73*us(2.7,0,i);
    b.lerp(V(X,Y+1.2,Z-3.4),cik);
    if(this.disT){
      const w=us(.45,3.56,this.disT),son=us(5.74,7.86,this.disT)*us(15,20.13,d);
      a.set(X-2.7*w+3.42*son,Y+2.25-1.76*w+1.73*son,Z-5.34-d-2.25*w+4.98*son);
      b.set(m.x+.74*son,m.y+1.14+3.12*w*(1-son),m.z+1.2*w-1.38*son)
    }
    return [dik?86:73+7*zinc+6*us(0,3,this.disT),10]
  }

}
sahneEkle(66,Fener);
sahneEkle(67,Fener);
sahneEkle(68,Fener);
sahneEkle(69,Fener);
sahneEkle(70,Fener);
