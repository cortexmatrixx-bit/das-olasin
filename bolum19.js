// Karabaş’ın Peşinde • Gece nöbetine kadar bütün aşamalar aynı dünyada kalır.
import * as T from 'three'
import {Fener, KUM, ESIK18} from './bolum18.js'
import {sahneEkle} from './bolum3.js'
import {PI, V, YA, son, mix, wrap, gecici} from './yapi9.js'
import {rasgele, us} from './orman.js'
import {clamp} from './dunya.js'
import {SU, dalga} from './yuzme.js'
import {alevMat} from './kar.js'
import {cadir} from './eskiya.js'
import {tutus, uzan, egil, on, kavra, yasla, elCevir, FP, titret} from './insan.js'
import {birlestir,HAFIF} from './telefon.js'
import {hazir} from './hazir.js'
import {TARIF,yapi,malzeme,Kurulum,tel} from './yapim19.js'
import * as snd from './ses.js'
const {cos,sin,hypot,atan2,abs}=Math
export const X=ESIK18.kayik[0], Z=KUM, D=112
export const mes=(p,q)=>hypot(p.x-q.x,p.z-q.z), yon=(p,q)=>atan2(q.x-p.x,q.z-p.z)
const ek=(g,e,x=0,y=0,z=0)=>{g.add(e);e.position.set(x,y,z);return e}
export const grup=(g,...p)=>ek(g,new T.Group(),...p)
export function ciz(g,geo,m,...p){
  const e=ek(g,new T.Mesh(geo,m),...p)
  e.castShadow=e.receiveShadow=true;return e
}
export function dal(g,a,b,r,m){
  const e=ciz(g,new T.CylinderGeometry(r*.88,r,a.distanceTo(b),HAFIF&&r<.09?5:7),m)
  e.position.lerpVectors(a,b,.5)
  e.quaternion.setFromUnitVectors(YA,b.clone().sub(a).normalize())
  return e
}
function simit(g,r,b,m,x,y,z){
  const e=ciz(g,new T.TorusGeometry(r,b,HAFIF?4:5,HAFIF?r<.11?9:16:28),m,x,y,z)
  e.rotation.x=PI/2;return e
}
export function kutu(g,x,y,z,w,h,d,m){return ciz(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
const Yolcu9=s=>(s>.5?1.25:1)/105
// Ot dizerken yükseklik formülü yerine çizilen kumun kendi köşeleri okunur (aynı yüzey, çok daha ucuz).
function ayrinti(kum,yedek){
  const g=kum.geometry,p=g.attributes.position,{width:w,height:h,widthSegments:nx,heightSegments:nz}=g.parameters,X0=kum.position.x-w/2,Z0=kum.position.z-h/2,dx=w/nx,dz=h/nz
  const yuk=(x,z)=>{
    const u=(x-X0)/dx,v=(z-Z0)/dz,i=Math.floor(u),j=Math.floor(v)
    if(i<0||j<0||i>=nx||j>=nz)return yedek(x,z)
    const k=j*(nx+1)+i,a=u-i,b=v-j,y=n=>p.getY(n)
    return (y(k)*(1-a)+y(k+1)*a)*(1-b)+(y(k+nx+1)*(1-a)+y(k+nx+2)*a)*b
  }
  return {h:yuk,grad:(x,z)=>[yuk(x+.5,z)-yuk(x-.5,z),yuk(x,z+.5)-yuk(x,z-.5)]}
}
const ASAMA=['Kıyıda Ateş','Kopmuş İpler','Gözcü Ağacı','Beş Tuzak','Gece Nöbeti']
const IZ=[[0,17],[-5,28],[-12,38],[-10,48],[1,58],[9,67],[6,76],[0,84]]
function yolX(d){
  for(let i=1;i<IZ.length;i++){
    const [x,z]=IZ[i-1],[x1,z1]=IZ[i]
    if(d<=z1)return mix(x,x1,clamp((d-z)/(z1-z)))
  }
  return 0
}
export function kampN(i,r,yan=0){
  const a=(i-2)*PI*.4+PI
  return [r*sin(a)+yan*cos(a),D-r*cos(a)+yan*sin(a)]
}
// Taşlaşmış yolcular: kalpleri patikada ve tuzakların arasında oyuncuya nefes aldırır.
const TASLAR=[[yolX(35)+2.5,35,'siper','m'],[yolX(61)-2.6,61,'yardim','w'],[yolX(79)+2.6,79,'kosan','m'],
  [...kampN(.5,26),'uzanan','w'],[...kampN(1.5,25),'comelen','m'],[...kampN(2.5,26),'kosan2','w'],[...kampN(3.5,25),'yuruyen','m']]
// Ana hikâye kaydının biçimini değiştirmeden yalnız tamamlanmış adımları tut.
export const KASA_YON=0.252 // kampta Karabaş'ın kasası (20 de bunu kullanır)
export const ISARET='das-olasin-19-kapan-v1'
export function adaSifirla(){
  try{localStorage.removeItem(ISARET)}catch{}
}
export class Ada extends Fener{
  // Fener ve ilk korsan görünürken yeni shader başlatma. Yalnız o sahnede
  // sıradaki eylemde gösterilecek malzemeleri önceden hazırla.
  onHazirlik(ekle){
    // Ada tek dünya: kampın, tuzakların ve yapım işaretlerinin gölgelendiricileri de perde arkasında hazırlanır.
    this.isinma??=[{depthWrite:false},{depthTest:false,side:T.DoubleSide}].map(a=>new T.Mesh(new T.PlaneGeometry(.1,.1),new T.MeshBasicMaterial({color:0xffd27a,transparent:true,opacity:.3,...a})))
    this.isinma.forEach(ekle)
    this.g.traverse(ekle)
    if(this.B.k!==71)return
    this.B.gf.g.traverse(ekle)
    this.eld.traverse(ekle)
    this.sahilAtesi.traverse(ekle)
    for(const q of this.tayfa)q.g.traverse(ekle)
  }
  isaretle(bitti=false){
    const {x,y,z,yaw}=this.o.me
    const kayit={v:2,bitti,oyuncu:{x,y,z,yaw},aydin:this.aydin,kasada:true,kasa:this.kopYer,
      hazir:this.tuzak.map(q=>q.hazir),adim:this.tuzak.map(q=>q.adimNo),mal:this.tuzak.map(q=>q.mal),devriye:this.tayfa.map((q,i)=>({p:q.p,yaw:q.g.rotation.y,rota:this.tuzak[i].rota,adim:q.adim||0,fener:bitti}))}
    try{localStorage.setItem(ISARET,JSON.stringify(kayit))}catch{}
  }
  kaldigiYer(){
    let k
    try{k=JSON.parse(localStorage.getItem(ISARET))}catch{}
    if(k?.v!==2||!Array.isArray(k.hazir)||k.hazir.length!==5||!k.hazir.every(v=>[0,1,2].includes(v)))return
    const m=this.o.me,p=k.oyuncu
    if(!p||![p.x,p.y,p.z,p.yaw].every(Number.isFinite)||mes(p,this.merkez)>90)return
    Object.assign(m,p);this.aydin=clamp(k.aydin||0);this.guvenli=V(m.x,m.y,m.z)
    this.tuzak.forEach((q,i)=>{
      // Malzemesi ve adımı yazılmamış eski kayıttaki yarım tuzak baştan başlar.
      const mal=k.mal?.[i],adim=k.adim?.[i]
      q.hazir=k.hazir[i]===2?2:mal?k.hazir[i]:0
      if(q.hazir===1&&Array.isArray(mal))q.mal=q.mal.map((_,j)=>mal[j]?1:0)
      q.adimNo=q.hazir===1&&Number.isInteger(adim)?clamp(adim,0,TARIF[i].asama.length+1):0
      this.yapiGoster(q)
    })
    this.kurNo=k.hazir.filter(v=>v===2).length
    this.o.bak(m.yaw);this.o.snap()
  }
  adaBoy(x,d,y){
    // Kıyının 18 ile ortak kısmından patikaya, sonra ortadaki düzlüğe geç.
    const r=hypot(x,d-D),kenar=hypot(x/89,(d-102)/102)
    const a=us(13,30,d)
    const temel=6.1+1.32*sin(.118*d)+.7*cos(.095*x)+us(4,19,abs(x-yolX(d)))*(2.5+1.62*sin(.18*x+.15*d)+.86*cos(.41*d))
    const orman=mix(6.45,temel,us(33,48,r))
    // Dere yatağı ve düz kıyı. Kütüğün üstü ayrı yürüme yüzeyi.
    const dere=us(44,49,d)*us(62,57,d)*us(26,19,abs(x+4))
    const taban=mix(mix(y,orman,a),6.38-.83*us(4,2,abs(d-53)),dere)
    return mix(taban,-2.5,us(.88,1.03,kenar)*us(15,39,d)+us(28,49,abs(x))*(1-us(15,39,d)))
  }
  nok(x,d){return V(X+x,this.kumY(X+x,Z-d),Z-d)}
  adaOrman(sahil){
    this.zemin19=sahil
    // Kıyıdan taşın kırık yüzü ve bağın görüneceği kadar açıklık bırak.
    for(let i=this.agac.length-1;i>=0;i--){
      const a=this.agac[i]
      if(hypot(a.x-X+7,a.z-Z+12)<4.6)this.agac.splice(i,1)
    }
    const R=rasgele(19721)
    this.patika=IZ.map(([x,d])=>this.nok(x,d))
    this.merkez=this.nok(0,D)
    this.agacDip=this.nok(0,85)
    this.B.ag.uz=HAFIF?34:43
    // Koridor nehir gibi kıvrılıyor. Kaya sırtlarının üstünü ağaçlar örter.
    for(let j=0;j<43;j++)for(let i=-18;i<=18;i++){
      const x=i*4.37+R(-1.7,1.7),d=26+j*4.02+R(-1.65,1.65),r=hypot(x,d-D)
      if(r<34.8||d<91&&abs(x-yolX(d))<4.3||hypot(x/89,(d-102)/102)>.94)continue
      const p=this.nok(x,d)
      this.agac.push({x:p.x,y:p.y-.25,z:p.z,k:R(.68,1.18),tip:Math.floor(R(0,3)),yaw:R(6.28),ez:R(-.08,.08)})
    }
    // Yol kollarının arasına dağınık ağaç kümeleri. Patikalar açık kalır.
    for(let i=0;i<5;i++)for(let j=0;j<8;j++){
      const p=this.nok(...kampN(i+.5,R(14,30),R(-3.6,3.6)))
      if(mes(p,this.agacDip)<7||this.agac.some(q=>mes(q,p)<2.65))continue
      this.agac.push({x:p.x,y:p.y-.25,z:p.z,k:R(.58,1.09),tip:j%3,yaw:R(6.28)})
    }
    // Malzemelerin, tuzakların ve tetik kazıklarının yeri açık kalsın.
    const acik=TARIF.flatMap((r,i)=>[...r.malz.map(a=>this.nok(...kampN(i,29+a[3],a[2]))),this.nok(...kampN(i,31.6,5.2))])
    acik.push(...TASLAR.map(a=>this.nok(a[0],a[1])))
    const orta=TARIF.map((_,i)=>this.nok(...kampN(i,29)))
    this.agac=this.agac.filter(a=>!acik.some(p=>mes(a,p)<2.1)&&!orta.some(p=>mes(a,p)<6.9))
    this.acikYer=acik
    this.agac.push({x:X,y:this.agacDip.y-.25,z:Z-85,k:1.65,tip:1,yaw:.35})
    // Kamera tek karede çok nokta yoklar. Yalnız komşu gövdelere bak.
    this.hucre=new Map();this.bos=[]
    for(const a of this.agac){
      for(let i=Math.floor((a.x-2)/6);i<=Math.floor((a.x+2)/6);i++)
        for(let j=Math.floor((a.z-2)/6);j<=Math.floor((a.z+2)/6);j++){
          const id=i*1024+j
          if(!this.hucre.has(id))this.hucre.set(id,[])
          this.hucre.get(id).push(a)
        }
    }
  }
  yakinAgac(x,z){return this.hucre.get(Math.floor(x/6)*1024+Math.floor(z/6))||this.bos}
  adaSinir(m){
    const d=clamp(Z-m.z,.28,189)
    const w=mix(26,79*Math.sqrt(Math.max(.01,1-((d-102)/94)**2)),us(20,46,d))
    m.x=clamp(m.x,X-w,X+w);m.z=Z-d
    if(this.durum==='iz'){
      // Karşı kıyıya ancak kütükten veya sığ taşlı kesimden geçilir.
      if(d>49.4&&d<56.6){
        const orta=X-4.5+1.1*(d-53)
        if(abs(m.x-orta)>1.22&&abs(m.x-X-5)>1.28)m.z=Z-(d<53?49.4:56.6)
      }

    }
    for(const [p,r] of this.duvar||[]){
      const l=mes(p,m)
      if(l<r&&l>.0001){m.x=p.x+(m.x-p.x)*r/l;m.z=p.z+(m.z-p.z)*r/l}
    }
    // Daireler kabadır. Gövde çadır bezine, sandığa, kirişe de girmesin:
    // gerçek yüzeyler iter. İki yüzey arasında sıkışırsa son boş yerde durur.
    const N=this.B.engel,u=this.itV||=V(),s=this.sonBos||=V()
    if(!N)return
    let it=0
    for(;it<3&&N.govde(m.x,m.y,m.z,.25,u)>.003;it++){m.x+=u.x;m.z+=u.z}
    // Köşeye yaslanıp yürürken gövde iki yüzey arasında titremesin.
    if(it&&mes(s,m)<.014||N.govde(m.x,m.y,m.z,.25,u)>.02&&mes(s,m)<.4&&abs(s.y-m.y)<.5){m.x=s.x;m.z=s.z}
    else s.set(m.x,m.y,m.z)
  }
  dolu(x,y,z){
    if(!this.c70?.in)return super.dolu(x,y,z)
    if(y<this.kumY(x,z)+.24)return true
    for(const [p,r,h] of this.duvar||[])if(y<p.y+h&&y>p.y-.3&&hypot(x-p.x,z-p.z)<r-.14)return true
    const k=this.kayik.position
    if(y<k.y+.97&&y>k.y-.45&&hypot((x-k.x)/1.23,(z-k.z)/2.9)<1)return true
    for(const a of this.yakinAgac(x,z))if(abs(x-a.x)<1.6&&abs(z-a.z)<1.6&&y>a.y&&y<a.y+12&&hypot(x-a.x,z-a.z)<a.r+.15)return true
    for(const a of this.kumEngel)if(hypot((x-a.x)/a.w,(z-a.z)/a.l)<1&&y<this.kumY(x,z)+2)return true
    return false
  }
  basla(){
    super.basla()
    snd.paket(['f19_ofke','f19_plan','f19_dayan','f19_fikra','f19_alay','f19_gul'])
    const c=this.c70,m=this.o.me,k=this.B.k
    Object.assign(c,{d:710,x:0,t:40,sonX:X+2,sonZ:Z-8,don:0,...ESIK18.son,bat:22,oh:30,in:14,cek:1,son:9,v:0,topla:1,diren:1})
    this.dalK=SU.uGu.value=.12
    for(const [e,d] of this.kumeler)e.visible=d>666
    this.gemi.visible=false
    // Kule, enkaz ve salın ışıkları bu kıyıya ulaşmıyor. Sıfır şiddette bile
    // Three.js her biri için bütün aydınlatma kodunu genişletiyor.
    this.g.traverse(e=>{if(e.isPointLight)e.layers.disableAll()})
    this.isikCiftleri.length=0
    const b=this.kayik
    b.position.set(X+c.x,ESIK18.kayik[1],Z+710-c.d-4)
    b.rotation.set(-.105,c.don,0,'YXZ')
    this.ay.position.set(b.position.x-(X-4.76)+8,10,b.position.z-(Z+730.13)+80)
    this.yuz.e.material.uniforms.kayik69.value.set(b.position.x,b.position.z,sin(c.don),cos(c.don))
    this.tekne70(0,false,false)
    this.konu='ada';this.salda=true;this.nefesiz=true
    this.duvar=[]
    this.anahtar19=0;this.dalNo=0;this.izNo=0;this.kurNo=0
    this.durum='giris';this.sure=0;this.iler=0;this.uyari=0;this.gorulme=0
    this.aydin=0;this.alevPay=0;this.atesVar=false;this.bagli=false
    this.dallar=[this.nok(2,11),this.nok(-2,13),this.nok(-4.2,9)]
    this.ocak=this.nok(0,9);this.yatak=this.nok(1.63,9.45)
    this.kopYer=this.nok(-1.85,D-1.15)
    this.kx=X+1.85;this.kz=Z-6
    this.malzeme()
    this.ormanGecidi()
    this.sahilKur()
    this.kampKur()
    this.dolgu=ek(this.g,new T.HemisphereLight(0xdceaff,0x83644c,.64))
    if(HAFIF)this.dolgu.visible=false
    this.tayfa=this.korsan.tayfa.slice(0,5).map((f,i)=>{
      const {g,luz}=f
      this.deniz70.add(g);if(i){
        luz.parent.visible=false
        for(const hale of luz.children)hale.visible=false
      }
      {
        const asil=f.adam.ekPoz
        f.adam.ekPoz=(J,k,t)=>{
          asil(J,k,t)
          // Su üstündeki baş, dönüşümlü kulaç ve aksi fazdaki ayak vuruşu.
          const yuz=this.tayfa?.[i].kulac
          if(yuz>0){
            const faz=this.t*4.25+i*1.71
            for(const [j,a] of [[7,1],[11,-1]]){
              const h=faz+(a<0?PI:0),u=cos(h),v=sin(h)
              uzan(J,j,J.P[j].clone().add(V(a*(.16+.17*v*v),.612*u,.37*v)),V(a,-.24,-.58),yuz,true)
              uzan(J,a>0?14:18,V(.14*a,.14+.066*cos(2*faz)*a,.19*sin(2*faz)*a),V(.08*a,-.7,1),yuz)
            }
            on(J,[5],new T.Quaternion().setFromAxisAngle(V(1,0,0),-.77*yuz))
          }
          if(this.fener19?.visible&&!i){
            uzan(J,11,V(-.4,1.14,.38),V(-1,-.6,-.45),1,true)
            this.fener19.position.copy(tutus(J,11).p.applyMatrix4(f.adam.kok))
            this.fener19.position.y-=.43
          }
          if(f.adam.yer&&this.B.k>=72&&!this.tasiniyor){
            const gul=this.durum==='plan'&&this.planNo===2
            const anlat=i===1&&this.durum==='plan'&&this.planNo<2
            const el=gul?.24*sin(t*11+i):anlat?.18*sin(t*4):0
            uzan(J,11,V(-.29,.48+el,.4),V(-1,-.4,0),1,true)
            if(gul||anlat)on(J,[5],new T.Quaternion().setFromAxisAngle(V(1,0,0),el-.1))
          }
          const hedef=this.eller?.[i]
          if(!hedef)return
          const lokal=hedef.clone().sub(g.position).applyAxisAngle(YA,-g.rotation.y).divideScalar(f.adam.boy)
          for(const [j,a] of [[7,1],[11,-1]]){
            const el=V(.105*a,.012*sin(t*8+a),0)
            uzan(J,j,lokal.clone().add(el),V(a,-.66,-.28),1,true)
            k[a>0?0:1]=.94
          }
        }
      }
      const [x,z]=ESIK18.yuzenler[i]
      g.position.set(x,dalga(x,z)-1.32*g.scale.y,z);g.rotation.set(0,PI,0)
      const yuva=this.nok(...kampN(i,3.2))
      return {f,g,p:g.position,bas:g.position.clone(),yan:[-5.08,2.58,4.54,-3.82,-2.51][i],yuva,hiz:0,iz:0,bag:false}
    })
    const kaptan=this.tayfa[0]
    this.fener19=this.tayfa[1].f.luz.parent.clone()
    kaptan.g.add(this.fener19);this.fener19.visible=false
    this.koyPerde()
    this.ot70.kur((x,z)=>{
      const d=Z-z,r=hypot(x-X,d-D)
      if(r>20&&r<44){
        for(const q of this.tuzak)if(hypot(x-q.p.x,z-q.p.z)<3.5)return 0
        for(const p of this.acikYer)if(hypot(x-p.x,z-p.z)<.95)return 0
      }
      return us(1.75,3.6,hypot(x-X+7,d-12))*us(7,14,d)*us(1.9,5,abs(x-X-yolX(d)))*(.14+.7*us(9,24,r))
    },HAFIF?12:17)
    this.ot70.goster(true)
    this.otArazi=this.arazi19=ayrinti(this.zemin19,this.kumY)||{h:this.kumY,grad:(x,z)=>[this.kumY(x+.5,z)-this.kumY(x-.5,z),this.kumY(x,z+.5)-this.kumY(x,z-.5)]}
    if(k>71){
      this.dalNo=3;this.ocakOdun()
      this.alevPay=.1
      for(const q of this.tayfa)q.p.copy(q.yuva)
      this.kx=this.kopYer.x;this.kz=this.kopYer.z
      if(k===72){
        this.aydin=1
        Object.assign(m,this.yatak);m.yaw=-PI/2;this.bagli=true;this.git('kalk',true)
      }else{
        Object.assign(m,k===73?this.patika[7]:this.nok(0,84))
        if(k===73)this.git('agac')
        if(k===74)this.git('kur')
        if(k===75){
          this.kurNo=5
          for(const q of this.tuzak){q.hazir=2;this.yapiGoster(q)}
          this.git('gece',true)
        }
        this.o.bak(PI);m.yaw=PI;this.o.snap()
        if(k===74)this.kaldigiYer()
      }
    }
    this.adimAda(0,false,0,0)
  }
  malzeme(){
    const M=this.M
    this.od=M(0x71422a,{map:this.B.T.tahta})
    this.lif=M(0xeabc7c,{roughness:.97})
    this.bambu=M(0xb18049)
    this.bez=M(0xc8985f,{roughness:1,side:T.DoubleSide})
    this.maden=M(0x61616a,{metalness:.55})
    this.izMat=M(0xffbf56,{emissive:0xd97019})
    this.sicak=M(0xffad47,{emissive:0xff6c14})
  }
  koyPerde(){
    const e=this.gozKapak=document.createElement('div')
    e.style.cssText='position:fixed;inset:0;background:#060914;pointer-events:none;z-index:2;opacity:0'
    document.body.append(e)
    this.plan=document.createElement('div');this.plan.className='planK'
    this.plan.style.cssText='position:fixed;bottom:11%;left:50%;transform:translateX(-50%);text-align:center;color:#fff6d7;padding:.7em 1.3em;max-width:65vw;background:#101b25ed;border:1px solid #c7a068;border-radius:9px;font:600 clamp(12px,1.4vw,20px)/1.45 system-ui;pointer-events:none;z-index:4'
    this.plan.hidden=true;document.getElementById('hud').append(this.plan)
  }
  kapat(){this.yapim?.kapat();this.yapim=null;if(this.K)this.K.kilit=false;document.body.classList.remove('adaUyanis','adaYapim');this.plan?.remove();super.kapat()}
  alevKur(p,boy){
    const g=grup(this.g,...p.toArray()),tas=grup(g)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      ciz(tas,new T.DodecahedronGeometry(.16+(i%3)*.02),this.tsM,.66*cos(a),.095,.66*sin(a))
    }
    birlestir(tas)
    if(p===this.ocak)this.sahilAtesi=g
    const odun=grup(g)
    for(let i=0;i<5;i++){
      const a=i*PI*.4
      dal(odun,V(.45*cos(a),.06,.45*sin(a)),V(-.16*cos(a),.64,-.16*sin(a)),.082,this.od)
    }
    birlestir(odun)
    const alev=[0,1,2].map(i=>{
      const e=ciz(g,new T.PlaneGeometry(1,1),gecici(alevMat(this.o.U)),[0,.21,-.18][i],.08,.12*sin(3*i))
      e.castShadow=false;e.renderOrder=6;return e
    })
    // Ateşler birbirinden yüz metre uzakta. İkisinin etki alanı kesişmiyor.
    const isik=this.atesIsigi ||= ek(this.g,new T.PointLight(0xff9d47,0,13*boy),p.x,p.y+1,p.z)
    g.scale.setScalar(boy)
    return (w,t)=>{
      odun.visible=w>.01
      alev.forEach((e,i)=>{e.visible=w>.02;e.scale.set((1.1+.12*sin(i+t*6))*w,(1.5+.24*sin(8*t+2*i))*w,1)})
      if(w>0){
        isik.position.set(p.x,p.y+1,p.z)
        isik.distance=13*boy
        isik.intensity=boy*(9+1.2*sin(12*t)+.8*cos(8*t))*w
      }
    }
  }
  ormanGecidi(){
    const g=grup(this.g),taban=this.kumY
    // Dere: düz mavi levha yerine dibi belli olan, ince ince kırışan koyu su.
    const yuz=new T.PlaneGeometry(40,6.6,HAFIF?44:88,HAFIF?10:18).rotateX(-PI/2),yp=yuz.attributes.position
    const dere=this.dere19=new T.Mesh(yuz,this.M(0x24413f,{roughness:.2,transparent:true,opacity:.8}))
    dere.position.set(X-4,6.06,Z-53);dere.receiveShadow=true;this.g.add(dere)
    dere.onBeforeRender=()=>{
      if(dere.an===this.t)return
      dere.an=this.t
      for(let j=0;j<yp.count;j++){
        const x=yp.getX(j),z=yp.getZ(j)
        yp.setY(j,.016*sin(2.3*x-this.t*2.1+1.7*z)+.012*sin(5.1*x-3.4*this.t-2.2*z))
      }
      yp.needsUpdate=true;yuz.computeVertexNormals()
    }
    const a=V(X-8.9,6.03,Z-49),b=V(X-.1,6.03,Z-57)
    dal(g,a,b,.54,this.od)
    for(const t of [.18,.57,.84]){
      const p=a.clone().lerp(b,t)
      dal(g,p,p.clone().add(V(.74,.48,.49)),.1,this.bambu)
    }
    this.kumY=(x,z)=>{
      const d=Z-z,h=taban(x,z)
      if(abs(d-53)>4.4)return h
      const yan=abs(x-X+4.5-1.1*(d-53))*.673
      return Math.max(h,6.03+Math.sqrt(Math.max(0,.26-yan*yan))-.55*us(.47,.83,yan))
    }
    for(const [x,d,w,h] of [[-15.7,36,2.15,2.8],[-8.1,36,1.87,2.3],[-6,42,2.7,3],[-14,43,2,1.9],[6,65,1.4,2.1],[11,72,1.5,1.8]]){
      const p=this.nok(x,d),e=hazir(d%2?'rock_07':'rock_09')
      const box=new T.Box3().setFromObject(e),size=box.getSize(V())
      e.scale.set(2*w/size.x,h/size.y,2*w/size.z)
      e.position.copy(p).sub(box.getCenter(V()).multiply(e.scale));e.position.y+=h*.29
      g.add(e);this.duvar.push([p,w,h])
    }
    const ot=this.ot70.e,R=rasgele(1968)
    const cali=new T.InstancedMesh(ot.geometry,ot.material,36)
    const yaprak=new T.Object3D()
    this.g.add(cali)
    let no=0
    for(const s of [-1,1])for(let j=0;j<6;j++){
      const p=this.nok(8+s*(2.8+j*.75),68+s*2+R(-.52,.52))
      for(let k=0;k<3;k++){
        const x=p.x+R(-.46,.46),z=p.z+R(-.52,.52)
        yaprak.position.set(x,this.kumY(x,z),z)
        yaprak.rotation.y=R(6.28);yaprak.scale.setScalar(R(1.18,2.12))
        yaprak.updateMatrix();cali.setMatrixAt(no,yaprak.matrix)
        cali.setColorAt(no++,new T.Color().setScalar(R(.54,.91)))
      }
      this.duvar.push([p,1.17,1.35])
    }
    cali.receiveShadow=true
    birlestir(g)
  }
  sahilKur(){
    this.kiyiAlev=this.alevKur(this.ocak,1)
    this.cubuklar=this.dallar.map((p,i)=>{
      const g=grup(this.g,...p.toArray())
      dal(g,V(-.67,.11,0),V(.69,.14,0),.068,this.bambu)
      dal(g,V(.07,.12,0),V(.44,.18,.27),.04,this.bambu)
      g.rotation.y=.3+i;return g
    })
    this.bag=grup(this.g)
    // Üç kenevir lifi bileklerin etrafında birlikte burulur.
    const lifler=[0xc48341,0xffdb86,0xd99549].map(c=>this.M(c,{roughness:1,emissive:0x301703}))
    this.sarim=lifler.map((mat,i)=>{
      const ip=[]
      for(let j=0;j<=440;j++){
        const u=j/440,b=u*7*PI,h=2*PI*(u*65+i/3),r=.0044*cos(h)
        ip.push(V((.116+r)*cos(b),(.056+r)*sin(b),.047-.094*u+.0044*sin(h)))
      }
      return ciz(this.bag,new T.TubeGeometry(new T.CatmullRomCurve3(ip),440,.009,5),mat)
    })
    this.dugum=grup(this.bag,0,.056,-.008)
    for(const a of [-1,1]){
      const il=simit(this.dugum,.017,.007,lifler[1],.011*a,0,0)
      il.rotation.x=.63;il.rotation.z=.38*a
      dal(this.dugum,V(),V(.046*a,-.016,-.065),.006,lifler[0])
    }
    this.kasa=grup(this.g)
    this.kayaUc=this.nok(-7,12)
    // Yüzü kumsala bakan kırık taşın çıkıntısı ve temas noktası.
    const n=this.yatak.clone().sub(this.kayaUc);n.y=0;n.normalize()
    this.kesYon=atan2(n.x,n.z)
    this.kesYer=this.kayaUc.clone().addScaledVector(n,1.18)
    this.kesYer.y=this.kumY(this.kesYer.x,this.kesYer.z)
    const kaya=grup(this.g,...this.kayaUc.toArray())
    kaya.rotation.y=this.kesYon
    const h=this.kesYer.y-this.kayaUc.y+.94
    const parca=(pts,mat)=>{
      const geo=new T.BufferGeometry().setFromPoints(pts)
      geo.setIndex([0,2,1,0,3,2,0,1,4,1,5,4,1,2,5,2,3,5,3,4,5,3,0,4])
      const face=geo.toNonIndexed();face.computeVertexNormals()
      const uv=[],v=face.attributes.position
      for(let i=0;i<v.count;i++)uv.push(.7*v.getX(i)+.46*v.getZ(i),.74*v.getY(i))
      face.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      mat.map=this.B.T.kaya
      ciz(kaya,face,mat)
    }
    parca([V(-.86,-.32,-.61),V(.68,-.34,-.74),V(.69,-.28,.49),V(-.78,-.33,.6),
      V(-.23,1.64,-.29),V(.14,1.25,.34)],this.M(0xa7a2a2,{side:T.DoubleSide}))
    parca([V(-.45,.12,.35),V(.4,.12,.29),V(.24,.37,.69),V(-.14,.33,.77),
      V(0,h+.23,.77),V(.012,h-.16,.83)],this.M(0xf3dec6,{side:T.DoubleSide}))
    dal(kaya,V(0,h+.23,.77),V(.012,h-.16,.83),.019,this.M(0xe3d2b5))
    this.duvar.push([this.kayaUc,1.16,1.63])
    this.bilezik=[-1,1].map(()=>simit(this.g,.057,.017,lifler[1],0,0,0))
    this.eller={}
    const ag=this.kasa
    for(const y of [.04,.99]){
      for(const x of [-.45,.45])kutu(ag,x,y,0,.07,.085,1.8,this.od)
      for(let j=-4;j<=4;j++)kutu(ag,0,y,j*.19,.91,.055,y<.1?.19:.09,this.bambu)
    }
    for(const s of [-1,1]){
      for(let j=-4;j<=4;j++)kutu(ag,s*.45,.51,j*.21,.05,.98,.048,this.bambu)
      for(let j=-2;j<=2;j++)kutu(ag,j*.18,.51,s*.84,.045,.98,.05,this.od)
      dal(ag,V(-.44,.57,s*.9),V(.44,.57,s*.9),.035,this.od)
    }
    birlestir(ag)
    this.kasa.visible=this.bag.visible=false
    this.izler=[]
    const R=rasgele(1941),g=grup(this.g)
    for(let i=0;i<IZ.length-1;i++){
      const a=this.patika[i],b=this.patika[i+1],y=yon(a,b)
      for(let j=0;j<11;j++){
        const p=a.clone().lerp(b,j/11)
        p.x+=j%2?.18:-.18
        const e=ciz(g,new T.CircleGeometry(1,8).rotateX(-PI/2),this.od,p.x,this.kumY(p.x,p.z)+.052,p.z)
        e.scale.set(.09,1,.19);e.rotation.y=y
      }
      const p=b.clone();p.x+=i%2?2.7:-2.7;p.y=this.kumY(p.x,p.z)
      const h=grup(this.g,...p.toArray())
      dal(h,V(-.51,.07,0),V(.58,.09,.2),.065,this.od)
      dal(h,V(),V(.29,.26,-.17),.045,this.od)
      birlestir(h);this.izler.push(h)
      for(let j=0;j<2;j++){
        const q=b.clone();q.x+=(j?1:-1)*R(4,5.4);q.y=this.kumY(q.x,q.z)
        ciz(g,new T.DodecahedronGeometry(R(.6,1.3)),this.tsM,...q.toArray()).scale.y=.72
      }
    }
    this.ayakIz=birlestir(g)
    this.o.W.add({x:X+5.65,z:Z-13.6,y:this.kumY(X+5.65,Z-13.6),yaw:-1,k:1,p:this.balikciPoz,who:'m',seed:71,heart:true,sabit:true})
  }
  ocakOdun(){
    for(let i=0;i<this.dalNo;i++)this.cubuklar[i].position.copy(this.ocak).y+=i*.065
  }
  kampKur(){
    this.kamp=grup(this.g,...this.merkez.toArray())
    TASLAR.forEach(([x,d,poz,who],i)=>{
      const p=this.nok(x,d)
      this.o.W.add({x:p.x,z:p.z,y:p.y-.04,yaw:yon(p,this.merkez)+PI+(i%3-1)*.5,k:1.03,p:titret(FP[poz],rasgele(190+i)),who,seed:72+i,heart:true,sabit:true})
    })
    this.kampAlev=this.alevKur(this.merkez,1.36)
    this.duvar.push([this.merkez,1.1,1.1])
    this.cadirlar=[]
    const mt={dal:this.od,kilim:this.M(0x973b26)}
    for(let i=0;i<5;i++){
      const p=this.nok(...kampN(i+.5,6.2)),a=yon(p,this.merkez)
      const d=cadir({...mt,cadir:this.M([0x9b4933,0xc68a55,0xb06034,0x956145,0xa3452b][i],{side:T.DoubleSide,roughness:1})},{w:3.55,h:2.65,l:4.3,sd:i+1})
      d.rotation.y=a;this.kamp.add(d);d.position.copy(p).sub(this.merkez)
      this.cadirlar.push(p);this.duvar.push([p,2.16,2.6])
      const baglar=grup(d)
      for(const s of [-1,1]){
        const z=1.9
        dal(baglar,V(s*.9,1.28,z),V(s*2.09,0,z+.28),.018,this.lif)
        dal(baglar,V(s*2.09,-.05,z+.28),V(s*2.09,.29,z+.28),.06,this.od)
      }
      const b=hazir(i%2?'wooden_crate_01':'Barrel_01'),bb=new T.Box3().setFromObject(b)
      const k=.82/bb.getSize(V()).y;b.scale.setScalar(k)
      ek(d,b,1.05,.01-bb.min.y*k,2.1)
      ciz(d,new T.IcosahedronGeometry(.11,1),this.sicak,-.35,1.18,2.28)
      dal(baglar,V(0,2.5,2.12),V(-.35,1.22,2.28),.012,this.lif)
      birlestir(baglar)
    }
    this.duvar.push([this.kopYer,1,1])
    this.kule19=grup(this.g,...this.agacDip.toArray())
    for(let i=0;i<17;i++){
      const y=.43+i*.41
      dal(this.kule19,V(-.72,y,1.05),V(.72,y,1.05),.068,this.bambu)
      for(const s of [-1,1])simit(this.kule19,.077,.019,this.lif,s*.52,y,1.05).rotation.z=PI/2
    }
    for(const s of [-1,1])dal(this.kule19,V(.52*s,0,1.05),V(.52*s,7.34,1.05),.041,this.lif)
    for(let i=0;i<7;i++)kutu(this.kule19,1.31,6.88,i*.34-.36,1.72,.14,.31,this.od)
    dal(this.kule19,V(.34,4.5,.68),V(1.95,6.87,.68),.145,this.od)
    birlestir(this.kule19)
    this.kabuk19=this.M(0x957958,{map:this.B.T.kabuk,roughness:1,side:T.DoubleSide})
    this.dal19=this.M(0xc2a27c,{map:this.B.T.kabuk,roughness:1})
    this.surgun19=this.M(0x7e9141,{roughness:1})
    this.toprak19=this.M(0x805332,{map:this.B.T.camur,roughness:1})
    this.tuzak=TARIF.map((_,i)=>this.duzenek(i))
  }
  duzenek(i){
    // Her kapanın yerel -Z ekseni kampa açılır. Nöbetçi kendi devriye kolundan gelir.
    const p=this.nok(...kampN(i,29)),a=yon(this.merkez,p)
    const g=grup(this.g,...p.toArray());g.rotation.y=a
    const sabit=grup(g),gov=grup(g),kilit=grup(g),od=this.od
    const yer=(x,z)=>this.nok(...kampN(i,29+z,x))
    const malz=TARIF[i].malz
    // adimNo: 0 malzeme toplanıyor, 1.. yapım adımı, asama+1 tetik ipi. hazir: 0 başlanmadı, 1 yarım, 2 bitti.
    const q={p,g,a,i,gov,kilit,hazir:0,adimNo:0,mal:malz.map(()=>0),malY:malz.map(m=>yer(m[2],m[3])),mandal:yer(0,-2.6),kazikY:yer(4.72,2.25),
      rota:[yer(0,-17),yer(-5.8,-14),yer(-5.8,-6),yer(0,-2.8)]}
    const R=rasgele(731+i),kabuk=this.kabuk19
    const yesillik=(gr,x,z,boy)=>{
      const e=ciz(gr,this.ot70.e.geometry,this.ot70.e.material,x,.04,z)
      e.rotation.y=R(6.28);e.scale.setScalar(boy)
    }
    // Farklı yüksekliklerde doğal siper, iki yanda yürünebilir geçit.
    for(let j=0;j<3;j++){
      const v=yer(j*1.75-1.75,-10.6+R(-.85,.85)),r=R(.9,1.38)
      const e=ciz(sabit,new T.DodecahedronGeometry(r,0),this.tsM,0,0,0)
      e.rotation.y=R(6.28);e.scale.set(R(.84,1.12),R(.64,1.42),R(.72,1.04))
      e.position.copy(v).sub(p).applyAxisAngle(YA,-a);e.position.y+=.16
      this.duvar.push([v,r+.24,e.scale.y*r+.2])
    }
    for(let j=0;j<8;j++)yesillik(sabit,(j%2?1:-1)*R(3.5,4.6),R(-.2,3.6),R(.81,1.5))
    if(i===0){
      // Halatın atılacağı dört çatallı kuru ağaç.
      for(const [x,z] of [[-1.72,-1.72],[1.72,-1.72],[-1.72,1.72],[1.72,1.72]]){
        const u=V(x*1.06,-.1,z*1.06),t=V(x,2.96,z)
        dal(sabit,u,t,.085,kabuk)
        for(const s of [-1,1])dal(sabit,t,t.clone().add(V(.13*s,.34,-.07*s)),.045,kabuk)
        dal(sabit,V(x*1.03,1.7,z*1.03),V(x*1.25,2.15,z*1.1),.035,kabuk)
        this.duvar.push([yer(x,z),.3,3])
      }
    }else if(i===2){
      // Yalnız bu küçük yamanın köşelerini kazı sırasında aşağı taşı.
      const zemin=this.zemin19,pos=zemin.geometry.attributes.position,kose=[]
      for(let j=0;j<pos.count;j++){
        const d=hypot(pos.getX(j)+zemin.position.x-p.x,pos.getZ(j)+zemin.position.z-p.z)
        if(d<2.08)kose.push([j,pos.getY(j),us(2.08,.62,d)])
      }
      q.kaz=u=>{
        if(q.derinlik===u)return
        for(const [j,y,w] of kose)pos.setY(j,y-.79*u*w)
        pos.needsUpdate=true;q.derinlik=u
      }
    }else if(i===3){
      const ic=this.M(0x342719,{side:T.DoubleSide}),oz=this.M(0x996739,{side:T.DoubleSide})
      const govde=ciz(sabit,new T.CylinderGeometry(1.03,1.13,3.5,16,5,true),kabuk,0,.9,.35)
      govde.rotation.x=PI/2
      ciz(sabit,new T.CylinderGeometry(.88,.95,3.48,14,1,true),ic,0,.9,.35).rotation.x=PI/2
      ciz(sabit,new T.RingGeometry(.93,1.13,16),oz,0,.9,-1.4)
      ciz(sabit,new T.CircleGeometry(1.02,16),oz,0,.9,2.09)
      for(let j=0;j<6;j++)dal(sabit,V(.5,1.3,j*.43-.3),V(R(1.1,1.5),R(1.5,2.1),j*.54-.52),.085,kabuk)
    }else if(i===4){
      // Dış depodaki eski kulübe. Önündeki kapı boşluğunu oyuncu kapatır.
      for(const x of [-1.34,1.34]){
        for(const z of [-.95,1.7])dal(sabit,V(x,-.05,z),V(x,2.36-.16*z,z),.085,kabuk)
        for(let j=0;j<7;j++)kutu(sabit,x,.17+.28*j,.38,.07,.25,2.6,od)
      }
      kutu(sabit,0,1.04,1.72,2.7,2.08,.09,od)
      for(let j=0;j<7;j++)kutu(sabit,.66,.17+.28*j,-.95,1.28,.25,.07,od)
      dal(sabit,V(-.03,0,-.95),V(-.03,2.45,-.95),.06,kabuk)
      kutu(sabit,0,2.2,-.95,2.72,.24,.09,od)
      for(let j=-5;j<=5;j++)kutu(sabit,j*.28,2.38,.4,.274,.07,3.2,this.bambu).rotation.x=.16
      for(let j=0;j<3;j++){
        const e=hazir(j?'wooden_crate_01':'Barrel_01'),box=new T.Box3().setFromObject(e)
        const k=.68/box.getSize(V()).y;e.scale.setScalar(k)
        ek(g,e,(j-1)*.82,-box.min.y*k,1.3)
      }
    }
    q.engel=[p,[0,0,0,1.3,1.55][i],2.3]
    this.duvar.push(q.engel)
    if(i===3)for(const z of [-.9,1.5])this.duvar.push([yer(0,z),1.25,2.1])
    birlestir(sabit)
    // Oyuncunun işi bitince ucu 20'de çekilecek tetik ipi ve kazığı.
    const kz=q.kazik=grup(g,5.2,0,2.6)
    dal(kz,V(.03,-.15,0),V(-.02,.52,0),.055,kabuk)
    const ip=new T.Mesh(new T.CylinderGeometry(.013,.013,1,5),this.lif);kz.add(ip)
    tel(ip,[V(-1.72,2.9,1.72),V(-.86,2,1),V(-1.5,.15,-1.2),V(1.1,1.5,-1.3),V(2.05,.62,-1.3)][i].add(V(-5.2,0,-2.6)),V(0,.38,0))
    for(let j=0;j<3;j++)simit(kz,.064,.012,this.lif,0,.35+j*.026,0)
    this.duvar.push(q.kazikD=[yer(5.2,2.6),0,.5])
    kz.visible=false
    // Ormanda dağınık duran malzemeler.
    q.malE=malz.map((m,j)=>{
      const e=malzeme(this,m[4],j);e.position.copy(q.malY[j]).y+=.02;e.rotation.y=R(6.28);this.g.add(e);return e
    })
    return q
  }
  yapiGoster(q){
    const n=TARIF[q.i].asama.length
    if(q.hazir===2||q.adimNo>n){
      q.yapi??=yapi(this,q);q.yapi.bitir();q.gov.visible=true
      q.ag=q.yapi.ag;q.kapi=q.yapi.kapi;q.ortu=q.yapi.ortu
      q.engel[1]=[0,1.32,1.5,1.3,1.55][q.i]
      if(q.i===3&&!q.kapDuvar){q.kapDuvar=1;const k=q.g.localToWorld(V(2.02,0,-1.46));this.duvar.push([k,.95,1.9])}
    }
    q.kazik.visible=q.hazir===2;q.kazikD[1]=q.kazik.visible?.3:0
  }
  hiz(s=0){
    // Filmler ve ateş başı dışında hep aynı hızda yükselir. Kalpler geri iter.
    if(this.filmler())return 0
    if(this.B.k===71)return this.durum!=='sev'&&!this.atesVar?1/105:0
    return this.B.k<75?.24*Yolcu9(s):0
  }
  filmler(){return this.tutar&&!this.yapim&&!['tirman','in','kes'].includes(this.durum)}
  filmde(){return this.tutar}
  get kurulum(){return !!this.yapim}
  hud(){
    const m=this.o.me,p=this.hedef,l=p?mes(m,p):0,h=this.durum
    let ok=''
    if(l>1.7&&!this.tutar&&(this.B.k!==74||l>5)){
      const t=wrap(this.o.bakis()-yon(m,p))
      ok='  '+'↑↗→↘↓↙←↖'[(Math.round(t*4/PI)+8)%8]+' '+Math.ceil(l)+' m'
    }
    const a=ASAMA[this.B.k-71]
    const c=this.B.k===74?'Hazırlanan tuzaklar: '+this.kurNo+'/5':''
    return {a:a+ok,b:this.metin||'',c}
  }
  gorev(){return this.metin||ASAMA[this.B.k-71]}
  hedef70(){const p=this.hedef;return p?[[p.x,p.z,p.y+.09,p===this.kesYer?.62:this.B.k===74?.57:.97]]:null}
  asama(k){if(this.B.k!==k)this.o.asama(k)}
  git(d,tut=false,yaw){
    document.body.classList.toggle('adaUyanis',['gotur','uyku','plan','gece'].includes(d))
    this.durum=d;this.sinsi=d==='kur';this.sure=0;this.iler=0;this.metin='';this.hedef=null
    if(tut){
      this.tutar=true;this.o.yurudu(0,0)
      Object.assign(this.o.me,{v:0,vx:0,vz:0,vy:0,air:0,fly:false})
    }else if(this.tutar||yaw!=null)this.yuru(yaw)
    this.tutar=tut
  }
  is(p,yazi,sn=0,r=1.67){
    this.hedef=p
    const m=this.o.me,d=mes(m,p),yakin=d<r&&abs(m.y-p.y)<2.1
    if(!yakin){this.metin=yazi;this.iler=0;return false}
    this.metin=this.el(yazi,!!sn)
    if(!sn)return this.bas19
    this.iler=clamp(this.iler+(this.el19?1:-.55)*this.dt19/sn)
    if(this.iler>0)this.metin+='  %'+Math.floor(100*this.iler)
    if(this.el19&&d>.2&&!(this.durum==='kur'&&this.calisilan?.ek))m.yaw+=wrap(yon(m,p)-m.yaw)*son(9,this.dt19)
    return this.iler>=1
  }
  uyandir(kim,yazi,ad,sure){
    this.o.konus(kim,yazi)
    if(ad)snd.anlat(ad)
    this.sus19=this.t+Math.max(sure,ad?snd.kayitBoyu(ad):0)
  }
  adam(q,dt,p,v=1.5,yonu=null){
    const l=mes(q.p,p),h=dt?Math.min(l/dt,v):0
    const a=l>.04?yon(q.p,p):yonu
    if(a!=null)q.g.rotation.y+=wrap(a-q.g.rotation.y)*son(8,dt)
    if(l>.001){q.p.x+=(p.x-q.p.x)*h*dt/l;q.p.z+=(p.z-q.p.z)*h*dt/l}
    q.p.y=this.kumY(q.p.x,q.p.z)
    q.hiz=h
    return l
  }
  denizden(dt,t){
    // Kayığın iki yanından yaklaş. Önce suda kulaç, sonra sığda adım.
    const yerler=[[-1.55,10.6],[3.67,9.16],[4.86,7.1],[-1.54,7.2],[.22,6.56]]
    for(const [i,q] of this.tayfa.entries()){
      const u=clamp((t-.115*i)/9.96),k=this.kayik.position
      const p=this.nok(...yerler[i]),yol=V(k.x+q.yan,0,Z-4.5)
      const v=us(.67,1,u)
      q.p.lerpVectors(q.bas,yol,clamp(u/.72)).lerp(p,v)
      const e=us(Z+3.3,Z-.52,q.p.z),h=this.kumY(q.p.x,q.p.z)
      const faz=this.t*4.25+1.71*i,egim=(1-e)*(1.19+.04*sin(faz))
      const derin=dalga(q.p.x,q.p.z)-1.23*cos(egim)*q.f.adam.boy+.042*sin(faz)
      q.p.y=mix(derin,h,e)
      q.kulac=1-e;q.su=e<.8
      const b=yon(q.bas,yol)
      const aci=b+wrap(yon(yol,p)-b)*us(.62,.76,u)
      q.g.rotation.set(egim,aci+wrap(yon(p,this.yatak)-aci)*us(.91,1,u),.18*(1-e)*sin(faz),'YXZ')
      q.hiz=e*2.25*us(1,.92,u)
    }
  }
  gotur(dt,t){
    const k=this.tayfa[1]
    for(const [i,q] of this.tayfa.entries()){
      if(i===4&&this.kasa.visible)continue
      if(t<i*.25){q.hiz=0;continue}
      const p=this.patika[q.iz]
      if(p){
        const m=p.clone();m.x+=(i-2)*1.06;m.z+=.53*(i%2)
        if(this.adam(q,dt,m,2.52)<.28)q.iz++
      }else{
        const yol=i===1?[this.nok(1.21,99),this.nok(-2.7,103),this.nok(-1.95,107),this.kopYer.clone().add(V(1.21*sin(KASA_YON),0,1.21*cos(KASA_YON)))]:
          [this.nok(i<2?-5:5,103),this.nok(i<2?-3:3,108),q.yuva]
        const hedef=yol[q.iz-this.patika.length]
        if(hedef&&this.adam(q,dt,hedef,2.5)<.09)q.iz++
      }
    }
    if(this.kasa.visible){
      const a=this.tayfa[4]
      // Kampa varırken kasa çadırların arasındaki boşluğa döner.
      const ac=mix(PI/2,KASA_YON,k.iz>this.patika.length+2?us(4,.4,hypot(k.p.x-this.kopYer.x-1.21*sin(KASA_YON),k.p.z-this.kopYer.z-1.21*cos(KASA_YON))):0)
      const x=k.p.x-2.42*sin(ac),z=k.p.z-2.42*cos(ac)
      a.p.x=mix(a.p.x,x,son(6,dt));a.p.z=mix(a.p.z,z,son(6,dt))
      a.p.y=this.kumY(a.p.x,a.p.z);a.g.rotation.y+=wrap(PI-.73-a.g.rotation.y)*son(7,dt);a.hiz=k.hiz
      k.g.rotation.y+=wrap(PI+.73-k.g.rotation.y)*son(12,dt)
      if(k.iz===this.patika.length+4)this.indir=(this.indir||0)+dt
      this.kasaTut(k,a,1,1-us(0,1.3,this.indir||0))
      if(this.indir>=1.3){this.tasiniyor=false;this.eller={};this.yerles=true}
    }
  }
  kasaTut(q,a,v,r){
    const g=this.kasa,p=g.position
    const kos=r*(this.durum==='gotur'?us(2.6,4,this.sure):1)
    const faz=this.t*6.3
    p.lerpVectors(q.p,a.p,.5)
    p.y+= (.623+.045*cos(faz)*kos)*r
    p.z-=kos*(.19+.064*sin(faz))
    g.rotation.set(-Math.atan2(q.p.y-a.p.y,2.42)+.035*kos*sin(faz),yon(a.p,q.p),kos*.075*sin(faz*.5),'YXZ')
    g.scale.set(1-.05*r,.055+.945*v+.038*kos*sin(faz-.48),1)
    for(const [i,z] of [[1,.89],[4,-.89]]){
      const n=this.tayfa[i]
      this.eller[i]=V(0,.567*g.scale.y,z).applyQuaternion(g.quaternion).add(p)
      n.f.adam.yer=1-r
      if(this.durum==='gotur'&&this.sure<2.6)n.g.rotation.y=yon(n.p,p)+wrap(PI-yon(n.p,p))*.36
    }
    this.kopek(p.x,p.z,g.rotation.y,'yat',p.y+.105)
  }
  kopek(x,z,yaw,poz='dur',y=this.kumY(x,z)){
    const k=this.K;k.koy(x,z,yaw);this.kY=y
    k.otur(poz,.22);k.v=poz==='kos'?3.8:poz==='yuru'?1.45:0
    this.kx=x;this.kz=z;this.K.hedef=null
  }
  tutAdim(dt,ix,iy,zip,E){
    this.o.env.adim(dt)
    this.adimAda(dt,E,ix,iy)
  }
  adimAda(dt,E,ix,iy){
    this.dt19=dt;this.bas19=E&&!this.el19;this.el19=E
    this.hedef=null;this.metin='';this.uyari=Math.max(0,this.uyari-dt)
    if(this.sus19&&this.t>this.sus19){this.o.konus(null);this.sus19=0}
    const m=this.o.me,t=this.sure+=dt,h=this.durum
    this.gozKapak.style.opacity=0;this.gozKapak.style.background="#060914"
    const uzak=mes(m,this.merkez)
    this.kamp.visible=this.B.k>=73&&uzak<58
    this.kule19.visible=mes(m,this.agacDip)<(HAFIF?32:42)
    this.ayakIz.visible=this.B.k>71
    for(const e of this.izler)e.visible=this.B.k>71&&mes(m,e.position)<33
    this.yavas=this.bagli?.41:this.B.k===74?.64:this.B.k===72?.73:1;this.bag.visible=this.bagli;for(const e of this.bilezik)e.visible=this.bagli
    this.atesIsigi.intensity=0
    this.kampAlev(this.kamp.visible&&uzak<49?1:0,this.t)
    this.kiyiAlev(mes(m,this.ocak)<40?this.alevPay:0,this.t)
    this.ot70.ciz(V(m.x,0,m.z),this.otArazi)
    if(this.atesVar)this.o.ferahla(dt*.2)
    this.plan.hidden=h!=='plan'
    this.B.ag.uz=h==='plan'?66:HAFIF?34:43
    this.o.env.kilit=this.tutar?1:0
    for(const q of this.tayfa)q.hiz=0
    if(this.tasiniyor)this.gotur(dt,t+7.4)
    if(this.yerles){
      let kalan=false
      for(const q of this.tayfa)if(this.adam(q,dt,q.yuva,1.65)>.1)kalan=true
      this.yerles=kalan
    }
    if(this.B.k===71)this.kiyi(dt,t,h)
    else if(this.B.k===72)this.izSur19(dt,t,h)
    else if(this.B.k===73)this.gozcu(dt,t,h,iy)
    else if(h==='saklan'){
      this.metin='Korsanlar ses duydu. Saklan!'
      this.gozKapak.style.opacity=us(.4,1.4,t)*us(3,2,t)
      if(t>1.5&&this.gorulme){
        this.gorulme=0
        Object.assign(m,this.guvenli||this.patika[7]);this.o.snap()
      }
      if(t>3)this.git('kur')
    }else if(this.B.k===74)this.hazirla(dt)
    else this.gece(dt,t)
    for(const [i,q] of this.tayfa.entries()){
      const uzaklik=mes(m,q.p)
      q.g.visible=uzaklik<44&&(this.B.k!==71||h==='uyku'&&t>3.2||h==='gotur')
      if(!q.g.visible)continue
      const kampta=this.B.k>=72&&!this.tasiniyor
      q.f.adam.yer=kampta&&!this.yerles&&(h!=='gece'||t<.32)?1:0
      q.f.adam.konus=h==='plan'&&(this.planNo===2||i===1&&this.planNo<2)
      if(kampta&&!this.yerles&&h!=='gece')q.g.rotation.y=yon(q.p,this.merkez)
      const fener=i?q.f.luz.parent:this.fener19
      fener.visible=h==='gece'&&t>1
      // Yalnız uzaktaki devriyenin iskelet hesabını seyrekleştir. Yol her karede ilerler.
      if(HAFIF){
        q.f.adam.e.castShadow=uzaklik<16
        if(uzaklik>19&&!this.tutar&&this.t-q.sonPoz<.076)continue
        q.sonPoz=this.t
      }
      q.f.adim(this.t,0,0,q.su,q.hiz)
    }
    if(this.B.k>=72&&!this.tasiniyor){
      this.K.kilit=true;this.kasa.visible=this.B.k>=73;this.kasa.position.copy(this.kopYer);this.kasa.scale.setScalar(1);this.kasa.rotation.set(0,KASA_YON,0)
      this.kopek(this.kopYer.x,this.kopYer.z,KASA_YON,'yat',this.kopYer.y+.09)
    }
    for(const q of this.tuzak){
      q.g.visible=this.B.k>=74&&mes(q.p,m)<44
      for(const [j,e] of q.malE.entries())e.visible=this.B.k===74&&q.hazir<2&&!q.mal[j]&&mes(q.malY[j],m)<40
    }
    this.gumus=1-this.aydin;this.p=1-this.aydin*.96
    this.yapIsik=mix(this.yapIsik||0,this.yapim?1:0,son(3,dt))
    this.dolgu.intensity=us(9,33,Z-m.z)*.91+this.aydin*.44+this.yapIsik*1.1
    this.ayIsik.intensity=1.4-.53*this.aydin;this.ay.visible=this.aydin<.66
  }
  kiyi(dt,t,h){
    const m=this.o.me,k=this.K,hedef=this.yatak
    if(h==='uyku')this.denizden(dt,Math.max(0,t-2.1))
    if(h==='giris'){
      if(t>2.6)this.git('dal',false,PI)
    }else if(h==='dal'){
      if(this.is(this.dallar[this.dalNo],'Kuru dal al · '+this.dalNo+'/3')){
        this.dalNo++;this.ocakOdun();snd.play('o_dal',.63)
        if(this.dalNo===3)this.git('yak')
      }
    }else if(h==='yak'){
      if(this.is(this.ocak,'Fenerle ateşi yak',1.15)){
        this.atesVar=true;this.o.env.fener=true
        this.yer19=V(m.x,m.y,m.z)
        this.kopekBas=V(this.kx,0,this.kz)
        this.git('sev',true);snd.play('o_cakmak',.75)
      }
    }else if(h==='sev'||h==='uyu'){
      const u=h==='sev'?us(0,1.65,t):1
      this.alevPay=.1+.9*u
      const onceX=m.x,onceZ=m.z
      const gir=yon(this.ocak,this.yer19),cik=yon(this.ocak,hedef)
      const aci=gir+wrap(cik-gir)*u,r=mix(mes(this.yer19,this.ocak),mes(hedef,this.ocak),u)
      m.x=this.ocak.x+r*sin(aci);m.z=this.ocak.z+r*cos(aci);m.y=this.kumY(m.x,m.z)
      this.o.yurudu(dt,Math.min(3,hypot(m.x-onceX,m.z-onceZ)/(dt||1)))
      const p=this.nok(1.77,8.76),q=this.kopekBas
      const bak=u<.97?atan2(m.x-onceX,m.z-onceZ):yon(m,p)
      m.yaw+=wrap(bak-m.yaw)*son(8,dt)
      const y=h==='sev'?us(0,1.92,t):1
      this.kopek(mix(q.x,p.x,y),mix(q.z,p.z,y),yon(q,p),y<1?'yuru':'yat')
      k.nesH=.92;k.kis=this.el19?.8:.14
      if(h==='sev'){
        if(this.el19&&t>1.92)this.iler=clamp(this.iler+dt/2.15)
        this.metin=this.iler<1?this.el('Dostunu sev',true)+' · %'+Math.floor(this.iler*100):''
        if(this.iler===1&&t>4){this.eldiven19=true;if(t>8)this.git('uyu',true)}
      }else{
        this.metin=this.el('Ateşin yanında uyu')
        if(this.bas19){this.eldiven19=false;this.o.env.fener=false;k.kis=1;k.nesH=0;this.git('uyku',true)}
      }
    }else if(h==='uyku'){
      // Kararma sırasında kıyıdan suya kes. Kamera koruması o anki çekim hedefini izler.
      const cekim=t<=3.2||t>=9.28?0:t<5.86?1:2
      if(cekim!==(this.cekim19||0)){this.cekim19=cekim;this.o.snap()}
      this.yatis=us(.49,2.08,t)*us(12.1,10.6,t)
      const u=this.yatis
      m.yaw+=wrap(-PI/2-m.yaw)*son(6,dt)
      m.x=hedef.x+.49*u;m.z=hedef.z-.44*u
      m.y=this.kumY(m.x,m.z)-.805*u-.51*(1-u)*us(12,10.6,t)
      this.kopekDinlen(k,us(0,1.4,t),t)
      this.kY=this.kumY(k.x,k.z)
      this.alevPay=1-.87*us(2,9,t)
      const kar=us(2.1,3.35,t)*us(10.91,9.46,t)
      this.gozKapak.style.opacity=kar*(1-.94*us(3.22,4.1,t)*us(9,7.74,t))
      this.aydin=us(6.9,9.7,t)
      if(t>3.35&&t<9.13){
        this.plan.textContent='Şafaktan hemen önce'
        this.plan.hidden=t<3.8||t>6.4
      }
      if(t>=9)this.gozKapak.style.opacity=1
      if(t>12.6){
        // Zaman atlaması karanlıkta. Uyandığımızda korsanlar çoktan yolda.
        Object.assign(m,this.yatak);m.yaw=PI
        this.yatis=0;this.bagli=true;this.aydin=1
        const noktalar=[[-2,16],[2.9,12.7],[4.7,14.3],[-2,12.6],[.48,12.7]]
        this.tayfa.forEach((q,i)=>{
          q.p.copy(this.nok(...noktalar[i]));q.g.rotation.set(0,PI,0)
          q.su=false;q.kulac=0;q.iz=0
        })
        this.kasa.visible=true
        this.kasaTut(this.tayfa[1],this.tayfa[4],1,1)
        // Kasada havlarken yatış pozunu koru.
        this.kopekDinlen(k,0,t);k.kis=0;k.kilit=true;k.havla(1)
        this.git('gotur',true);this.o.snap()
      }
    }else if(h==='gotur'){
      // Göz kapağı açılır, ışığa alışırken bir kez kırpılır.
      const ac=us(.10,1.07,t)*(1-.85*us(1.37,1.52,t)*us(1.92,1.54,t))
      const g=this.gozKapak.style
      g.opacity=1
      g.background='radial-gradient(ellipse 83% '+(.01+88*ac)+'% at 50% 50%, transparent 49%, rgba(12,6,5,.55) 63%, #030304 79%)'
      if(t>2.5)g.opacity=1-us(2.5,3.1,t)
      if(t>1.9&&!this.cuvalSes){this.cuvalSes=true;k.havla(.88)}
      if(t<2.6)this.kasaTut(this.tayfa[1],this.tayfa[4],1,1)
      else this.gotur(dt,t-2.6)
      if(t>2.9&&!this.saldiri){this.saldiri=true;this.uyandir('evlat','Sizi hain korsanlar! Bırakın Karabaş’ımı!','f19_ofke',3.1)}
      if(t>6.1&&!this.alay19){this.alay19=true;snd.anlat('f19_alay')}
      m.yaw=PI+PI*.5*us(8.2,10,t)
      if(t>10){
        this.tasiniyor=true;this.asama(72);this.git('kalk',true);this.o.snap();this.aydin=1
      }
    }
  }
  izSur19(dt,t,h){
    const m=this.o.me,d=Z-m.z

    if(h==='kalk'){
      if(t>1.3)this.git('ip',false,yon(m,this.kayaUc))
    }else if(h==='ip'){
      this.hedef=this.kesYer
      this.metin='İpi kesmek için işaretli kayaya yaklaş'
      if(mes(m,this.kesYer)<.92&&!m.fly){
        this.metin=this.el('İpi kayaya sürt ve kes',true)
        if(this.el19)this.git('kes',true)
      }
    }else if(h==='kes'){
      if(!this.el19||mes(m,this.kesYer)>1){this.git('ip');return}
      const d=mes(m,this.kesYer),adim=Math.min(d,dt*1.28)
      if(d>.001){
        m.x+=(this.kesYer.x-m.x)*adim/d;m.z+=(this.kesYer.z-m.z)*adim/d
        m.y=this.kumY(m.x,m.z)
      }
      this.o.yurudu(dt,adim/(dt||1))
      const yonum=d>.16?yon(m,this.kesYer):this.kesYon
      m.yaw+=wrap(yonum-m.yaw)*son(11,dt)
      if(d>.022||abs(wrap(this.kesYon-m.yaw))>.08){
        this.metin='Bileklerini taşın keskin kenarına daya';return
      }
      this.iler=clamp(this.iler+dt/2.6)
      this.metin=this.el('İpi kayaya sürt ve kes',true)+' · %'+Math.floor(this.iler*100)
      if(Math.floor(this.iler*7)!==this.surtme){
        this.surtme=Math.floor(this.iler*7);snd.play('o_gicirti',.34)
      }
      if(this.iler>=1){
        this.bagli=false;snd.play('o_kir',.64);this.git('iz',false,yon(m,this.patika[0]))
      }
    }else{
      this.aydin=Math.min(this.aydin,1-.76*us(14,84,d))
      this.metin='Kırık dalları ve ayak izlerini takip et'
      if(d>28&&d<43)this.metin='İzleri takip et · Kayaların arasından geç'
      else if(d>43&&d<56.6)this.metin='Devrilmiş gövdeden veya sığlıktan geç'
      else if(d>61&&d<73)this.metin='Çalılıkların arasından ilerle'
      if(d>=(this.patika[this.izNo]?Z-this.patika[this.izNo].z:Infinity)-1){
        if(++this.izNo%3===0)this.K.havla(.3)
      }
      if(mes(m,this.patika[7])<3){this.asama(73);this.git('agac')}
    }
  }
  gozcu(dt,t,h,iy){
    const m=this.o.me,p=this.agacDip
    if(h==='agac'){
      if(this.is(this.patika[7],'Gözcü ağacına tırman',0,2.45)){
        this.tirman=0;this.merdivende=false
        this.git('tirman',true)
      }
    }else if(h==='tirman'||h==='in'){
      const yukari=h==='tirman'
      if(yukari)this.metin=(this.o.touch?'Çubuğu ileri it':'W ile yüksel')+' · '+Math.floor(100*this.tirman)+'%'
      const basamak=V(p.x,p.y,p.z+1.56)
      const gec=yukari&&this.tirman>=1
      if(!this.merdivende){
        const hedef=gec?V(p.x+1.33,p.y+6.96,p.z+1.09):basamak
        const d=mes(m,hedef),adim=Math.min(d,1.72*dt)
        if(d>.015){
          m.yaw+=wrap(yon(m,hedef)-m.yaw)*son(11,dt)
          m.x+=(hedef.x-m.x)*adim/d;m.z+=(hedef.z-m.z)*adim/d
          this.o.yurudu(dt,adim/(dt||1))
          if(yukari&&!gec)m.y=this.kumY(m.x,m.z)
          return
        }
        this.o.yurudu(dt,0)
        if(gec){this.planNo=0;this.git('plan',true);snd.anlat('f19_fikra');this.o.snap();return}
        this.merdivende=true
      }
      const v=yukari?Math.max(iy,this.el19?1:0):-1.42
      this.tirman=clamp(this.tirman+dt*v*.174)
      const a=this.tirman
      m.y=mix(this.kumY(m.x,m.z),p.y+6.96,a)
      m.yaw+=wrap(PI-m.yaw)*son(11,dt)
      if(yukari&&a===1)this.merdivende=false
      if(!yukari&&a<=0){adaSifirla();this.asama(74);this.git('kur',false,yon(m,this.tuzak[0].p));this.isaretle()}
    }else if(h==='plan'){
      const adim=t<7.45?0:t<12?1:t<17.65?2:3
      this.plan.textContent=[
        'Ha uşağım, Temel de demiş ki… Ula İdrus, üç senedir hazine arıyoruz. Ne bulduk ha?',
        'İdris de demiş ki… Bit, pire, bi de köpek!',
        'Ha ha ha!',
        ''
      ][adim];if(adim===3)this.plan.hidden=true
      if(adim!==this.planNo){this.planNo=adim;if(adim===2){this.K.havla(1);snd.anlat('f19_gul')}if(adim===3)this.uyandir('evlat','Beş kişiler… Hepsiyle aynı anda baş edemem. Bir plan yapmalıyım.','f19_plan',4.4);this.o.snap()}
      if(t>23.95)this.git('in',true)
    }
  }
  hazirla(dt){
    const m=this.o.me
    this.aydin=Math.max(.08,this.aydin-dt*.003)
    if(this.yapim){this.yapimAdim(dt);return}
    // Ateşe doğrudan yaklaşınca ikaz et. Siper veya mesafe görüşü keser.
    const uzak=mes(m,this.merkez)
    const siperde=this.duvar.some(([p,r,h])=>{
      if(h<1.2||mes(m,p)>r+2.8)return false
      const u=clamp(((p.x-m.x)*(this.merkez.x-m.x)+(p.z-m.z)*(this.merkez.z-m.z))/(uzak*uzak||1))
      return hypot(p.x-mix(m.x,this.merkez.x,u),p.z-mix(m.z,this.merkez.z,u))<r
    })
    this.gorulme=clamp(this.gorulme+dt*(uzak<15&&!siperde?.46:-1))
    this.sinsi=siperde||uzak<19
    if(this.gorulme>.1){
      this.metin='Fark ediliyorsun · Siper al · %'+Math.round(100*this.gorulme)
      this.iler=0
      if(this.gorulme===1)this.git('saklan',true)
      return
    }
    if(this.kurNo===5){
      if(this.is(this.patika[7],'Gözetleme yerine dön',0,3)){
        this.asama(75);this.git('gece',true);this.isaretle()
      }
      return
    }
    // Başlanan tuzak bitmeden ötekine geçilmez. İlk malzemeyi alana kadar en yakındaki sıradadır.
    const acik=(q,j)=>!q.mal[j]
    const nokta=q=>{
      if(q.adimNo>TARIF[q.i].asama.length)return q.kazikY
      const l=q.malY.filter((_,j)=>acik(q,j)).sort((a,b)=>mes(m,a)-mes(m,b))
      return l[0]||q.mandal
    }
    const q=this.tuzak.filter(q=>q.hazir<2).sort((a,b)=>b.hazir-a.hazir||mes(m,nokta(a))-mes(m,nokta(b)))[0]
    const r=TARIF[q.i],hedef=nokta(q),j=q.malY.indexOf(hedef),sayi=q.mal.filter(Boolean).length
    if(q!==this.calisilan||hedef!==this.sonHedef){this.iler=0;this.calisilan=q;this.sonHedef=hedef}
    const tetik=hedef===q.kazikY,yapimda=j<0&&!tetik
    const yazi=r.ad+' · '+(tetik?'Tetik ipini kazığa bağla':yapimda?q.adimNo?'Yapıma devam et':'Malzemeleri bırak, yapıma başla':r.malz[j][1]+' '+sayi+'/'+q.mal.length)
    this.yukGuncel(q)
    if(m.fly||m.v>.9){this.hedef=hedef;this.metin=yazi;this.iler=0;return}
    if(!this.is(hedef,yazi,yapimda?0:tetik?1.9:.75,yapimda?1.5:1.35))return
    this.iler=0;q.hazir=1;this.guvenli=V(m.x,m.y,m.z);snd.play('o_canta',.55)
    if(tetik){
      q.hazir=2;q.kazik.visible=true;this.kurNo++;this.yapiGoster(q);snd.play('kalp_al',.3)
      this.o.hint(r.ad+' hazır. '+(this.kurNo<5?'Sıradaki tuzağın malzemelerini topla':'Beş tuzak da hazır'),3.5)
    }else if(yapimda)this.yapimAc(q)
    else{
      q.mal[j]=1
      if(q.mal.every(Boolean))this.o.hint('Malzemeler tamam. '+r.ad+' yerine götür',3)
    }
    this.isaretle()
  }
  // Toplanan malzeme yapım yerine kadar kucakta taşınır.
  yukGuncel(q){
    const n=q.adimNo?0:q.mal.filter(Boolean).length,id=q.i*10+n
    if(id===this.yukNo)return
    this.yukNo=id;this.yuk19?.removeFromParent();this.yuk19=null
    if(!n)return
    const g=this.yuk19=grup(this.g);let y=0
    TARIF[q.i].malz.forEach((a,j)=>{
      if(!q.mal[j])return
      const e=malzeme(this,a[4],j),k=new T.Box3().setFromObject(e),s=k.getSize(V())
      e.scale.setScalar(Math.min(1,.95/s.x,.5/s.z));e.position.y=y-k.min.y*e.scale.y
      y+=s.y*e.scale.y*.8;g.add(e)
    })
  }
  yapimAc(q){
    if(document.pointerLockElement)document.exitPointerLock()
    this.git('kur',true)
    q.adimNo=Math.max(1,q.adimNo);this.yukGuncel(q)
    document.body.classList.add('adaYapim')
    this.yapim=new Kurulum(this,q,q.adimNo);this.calisilan=q
    this.o.snap()
  }
  yapimAdim(dt){
    const y=this.yapim,q=y.q,m=this.o.me
    y.adim(dt);if(!y.bitti)q.adimNo=y.as
    if(!y.bitti&&!y.birakti)return
    if(y.bitti){q.adimNo=TARIF[q.i].asama.length+1;this.yapiGoster(q)}
    y.kapat();this.yapim=null;document.body.classList.remove('adaYapim')
    this.guvenli=V(m.x,m.y,m.z)
    // Kamera oyuncunun arkasına, sıradaki işe doğru döner.
    this.git('kur',false,yon(m,y.bitti?q.kazikY:this.merkez));this.o.snap();this.isaretle()
  }
  gece(dt,t){
    // Merdivenin dibinden başlarsa gövde ağacın ve basamakların içinde kalmasın.
    const ag=this.agacDip,me=this.o.me,l=mes(me,ag)
    if(l<1.75){const k=2.5/(l||1);me.x=ag.x+(me.x-ag.x)*k+1.1;me.z=ag.z+(me.z-ag.z)*k;me.y=this.kumY(me.x,me.z);this.o.snap()}
    this.aydin=Math.max(0,this.aydin-dt*.06)
    // Doğrudan geceyi açınca ses henüz çözümlenmemiş olabilir.
    if(!this.soz19&&!snd.kayitBoyu('f19_dayan')&&(this.sesBekle19=(this.sesBekle19||0)+dt)<3){
      this.sure=0
      return
    }
    if(!this.soz19){this.soz19=true;this.uyandir('evlat','Dayan Karabaş. Seni burada bırakmayacağım.','f19_dayan',4.2)}
    if(t>1.4)for(const [i,q] of this.tayfa.entries()){
      const rota=this.tuzak[i].rota
      q.adim??=0
      if(rota[q.adim]&&this.adam(q,dt,rota[q.adim],1.7)<.14)q.adim++
    }
    this.gozKapak.style.opacity=us(10,12,t)
    if(t>12&&!this.bitti){this.isaretle(true);this.B.sonraki()}
  }
  ipYaz(){if(this.c70)super.ipYaz()}
  kumPoz(J){
    const h=this.durum,t=this.sure
    if(h==='uyku'){
      const u=this.yatis||0
      this.dinlenPoz(J,u,1-u,t)
      return
    }
    if(this.bagli){
      const w=h==='gotur'?1:h==='kalk'?1-us(0,1.3,t):0
      if(w)this.dizCok(J,w,.39)
      const temas=h==='kes'?us(0,.08,this.iler):0
      const f=temas*.077*sin(14*t)+.009*sin(this.t*3)
      for(const [j,s] of [[7,1],[11,-1]]){
        uzan(J,j,V(.064*s,.936-.28*w+f,-.305-.065*temas),V(s,-.35,-.64),1,true)
        elCevir(J,j,V(.08*s,-.85,-.32),V(-s,0,-.15))
      }
      this.yum9=[.41,.43]
    }else if((h==='tirman'||h==='in')&&this.merdivende){
      const f=17*PI*this.tirman
      for(const s of [-1,1]){
        uzan(J,s>0?14:18,V(.22*s,.28+s*.25*cos(f),.425),V(.4*s,.5,.45))
        const p=V(.27*s,1.53-.28*s*cos(f),.49)
        uzan(J,s>0?7:11,p,V(.9*s,-.45,-.38),1,true);kavra(J,s>0?7:11,p,V(1,0,0),1)
      }
    }else if(h==='sev'||h==='uyu'){
      const w=h==='uyu'?1:us(1.6,2.23,t)
      this.dizCok(J,w,.4)
      uzan(J,11,V(-.19,.51+.065*sin(6*t),.53),V(-.62,-.4,.2),w)
    }else if(this.yapim){this.yapim.poz(J)
    }else if(this.iler>0&&this.el19&&!this.tutar){
      this.dizCok(J,us(0,.24,this.iler),.32);egil(J,.28,0,.27)
      uzan(J,11,V(-.14,.42+.06*sin(15*t),.58),V(-.8,-.3,.1))
    }else if(this.yuk19?.visible){
      // Toplananlar iki kolun üstünde, göğse yakın.
      const s=.014*sin(this.o.me.ph*4*PI)
      for(const [a,k] of [[7,1],[11,-1]])yasla(J,a,V(.2*k,.985+s,.36),V(0,1,0),V(-.35*k,0,1),1)
    }
  }
  ciz9(dt,saat,mode,J,root){
    super.ciz9(dt,saat,mode,J,root)
    if(!this.c70)return
    if(this.yapim)this.yapim.p.hidden=mode!=='oyun'
    if(this.goz)this.ayHale.lookAt(this.goz)
    if(J&&root){
      if(this.yuk19?.visible){
        const m=this.o.me
        this.yuk19.position.set(m.x+.4*sin(m.yaw),m.y+1.03+.014*sin(m.ph*4*PI),m.z+.4*cos(m.yaw))
        this.yuk19.rotation.set(0,m.yaw,0)
      }
      if(this.bagli){
        const p=J.P[9],q=J.P[13]
        this.bilek19=this.bag.position.lerpVectors(p,q,.5).applyMatrix4(root)
        for(const [i,j] of [[0,9],[1,13]]){
          const e=this.bilezik[i]
          e.position.copy(J.P[j]).applyMatrix4(root)
          e.quaternion.setFromUnitVectors(V(0,0,1),J.P[j].clone().sub(J.P[j-1]).transformDirection(root))
        }
        const yonum=this.o.me.yaw
        this.bag.rotation.set(.16,yonum,0,'YXZ')
        this.bag.position.x-=.036*sin(yonum)
        this.bag.position.z-=.036*cos(yonum)
        this.bag.position.y+=.006
        this.bag.scale.x=Math.max(.8,(p.distanceTo(q)+.1)/.27)
        const pay=this.durum==='kes'?1-.62*us(.84,1,this.iler):1
        for(const e of this.sarim)e.geometry.setDrawRange(0,24*Math.round(440*pay))
        this.dugum.visible=pay>.64
      }
    }
    this.muz=this.durum==='gotur'?null:this.B.k===74?'mz_gizli':this.B.k===75?'mz_vefa':'mz_sakin'
    this.mG=.26
  }
  get gozKamerasi(){
    return this.bagli && this.durum==='gotur'
  }
  // Oynarken kamera ortak kolun ucunda durur (kol.js). 18'in denizdeki düzelticileri adada her karede başka yana atıyordu.
  kamera(...args){if(!this.c70?.in||this.tutar&&!this.gozKamerasi)super.kamera(...args)}
  kamSinir(p){if(!this.c70?.in)super.kamSinir(p)}
  // Kol gerçek parçalara bakar: dolu() içindeki geniş çemberler yürüyüş ve yol bulma içindir.
  get kolGercek(){return !!this.c70?.in}
  get filmKolu(){return !!this.c70?.in&&!this.gozKamerasi&&!this.yapim}
  kamYer(x,z){return this.c70?.in?Math.max(this.kumY(x,z),dalga(x,z)+.3):this.o.W.h(x,z)}
  yakinAgaclar(x,z,r){
    const l=new Set()
    for(let i=Math.floor((x-r)/6);i<=Math.floor((x+r)/6);i++)for(let j=Math.floor((z-r)/6);j<=Math.floor((z+r)/6);j++)
      for(const a of this.hucre?.get(i*1024+j)||[])l.add(a)
    return [...l]
  }
  govdeleri(p,B){
    for(const q of this.tayfa||[]){
      if(!q.g.visible||abs(q.p.x-p.x)>7||abs(q.p.z-p.z)>7)continue
      const y=q.p.y||q.g.position.y
      B.push([V(q.p.x,y+.3,q.p.z),V(q.p.x,y+1.66,q.p.z),.5])
    }
  }
  kam(a,b,dik){
    const h=this.durum,t=this.sure,m=this.o.me
    this.filmOdak=null
    if(!this.tutar){
      const lens=super.kam(a,b,dik)
      if(h==='kur'&&this.iler>0&&this.el19&&this.calisilan){
        const w=us(0,.18,this.iler)
        const hedef=this.hedef
        if(hedef){
          const orta=V(m.x,m.y,m.z).lerp(hedef,.52)
          const aci=yon(m,hedef)+1.31
          a.lerp(orta.clone().add(V(2.58*sin(aci),1.98,2.58*cos(aci))),w)
          b.lerp(orta.add(V(0,.44,0)),w)
          return lens
        }
      }
      // Deponun yanında çatı oyuncuyu örtmesin.
      const cit=this.tuzak[4].p,yakin=us(6,2,mes(m,cit))
      if(yakin>0)a.y+=yakin*2.7
      return lens
    }
    this.yakinKamera=false
    if(this.yapim)return [this.yapim.kam(a,b)+(dik?18:0),9]
    if(h==='giris')return this.disliKam(a,b,dik)
    let f=55
    b.set(m.x,m.y+1,m.z)
    a.set(m.x+3.9,m.y+2.52,m.z-3.6)
    if(h==='kes'){
      const n=V(sin(this.kesYon),0,cos(this.kesYon))
      b.copy(this.kesYer).addScaledVector(n,-.35);b.y+=.98
      a.copy(b).add(V(-n.z,.24,n.x).multiplyScalar(1.73)).addScaledVector(n,.18)
      f=44
    }else if(h==='sev'||h==='uyu'){
      b.lerp(this.ocak,.41);a.set(X+3.27,3.15,Z-6.46);f=51
    }else if(h==='uyku'){
      const v=us(4,10,t)
      b.set(X+1.76,1.38,Z-9.72);a.set(X+2.97,3.41+v*.69,Z-12.6);f=49+v*7
      if(t>3.2&&t<9.28){
        const su=this.tayfa[0].p
        if(this.cekim19===1){
          a.set(su.x+1.55,1.12,su.z-4.42)
          b.set(su.x+1.12,.17,su.z-1.06);f=60
        }else{
          a.set(X-1.83,3.52,Z-7.74)
          b.set(X-.78,.73,Z-1.25);f=63
        }
        this.filmOdak=(this.suOdak??=V()).copy(b)
      }
    }else if(h==='gotur'){
      // Kasaya odaklan, ardından ormana doğru
      // taşıyanları takip et. Bakış yönlerini aynı uzunlukta karıştır.
      const uyan=h==='gotur'
      const bak=.13*us(7.93,9.75,t)
      const v=V(sin(m.yaw),0,cos(m.yaw))
      a.copy(m).addScaledVector(v,.193)
      a.y+=1.087+.008*sin(this.t*3)-(uyan?.115*(1-us(.1,1.55,t)):0)
      const bilek=v.clone().multiplyScalar(.32)
      bilek.y=h==='kes'?-.54:-.406
      bilek.normalize()
      if(uyan){
        const hedef=this.kasa.position.clone().add(V(0,.30,0)).sub(a).normalize()
        b.copy(hedef).lerp(bilek,bak).normalize().add(a)
      }else b.copy(bilek).add(a)
      f=uyan?49+21*bak+5*us(0,1.7,t)*us(3.55,2.5,t):70
    }else if(h==='tirman'||h==='in'){
      b.set(m.x,m.y+1,m.z-.17);a.set(m.x+3.2,m.y+2.44,m.z+3.32)
    }else if(h==='plan'){
      const q=this.tayfa[1].p
      if(t<12||t>=14.2&&t<17.65){
        b.copy(q).y+=.75
        a.copy(this.merkez).lerp(q,.19).add(V(0,1.21,0))
        // Yaprakların arasından değil, ateşin üstünden süzülerek in.
        a.lerp(V(this.merkez.x+1.5,this.merkez.y+8.5,this.merkez.z+4),1-us(0,3.4,t))
      }else if(t<14.2){
        b.copy(this.kopYer).y+=.48;a.copy(b).add(V(1,1,2.4))
      }else{b.set(m.x,m.y+1.4,m.z);a.copy(b).add(V(2,.45,-2))}
    }else if(h==='gece'){
      if(t<4){b.set(m.x,m.y+1.39,m.z);a.copy(b).add(V(2,.4,-2.3))}
      else{b.copy(this.merkez);a.copy(b).add(V(4,14+t,12))}
    }
    return [f+(dik?18:0),9]
  }
}
for(let k=71;k<=75;k++)sahneEkle(k,Ada)
