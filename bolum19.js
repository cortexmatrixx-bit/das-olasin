// Issız Ada • Kıyıdan ayrılana kadar bütün aşamalar aynı dünyada kalır.
import * as T from 'three'
import {Fener, KUM, ESIK18} from './bolum18.js'
import {sahneEkle} from './bolum3.js'
import {PI, V, YA, son, mix, wrap, gecici} from './yapi9.js'
import {rasgele, us} from './orman.js'
import {clamp} from './dunya.js'
import {SU, dalga} from './yuzme.js'
import {alevMat} from './kar.js'
import {cadir} from './eskiya.js'
import {tutus, uzan, egil, on, kavra} from './insan.js'
import {birlestir,HAFIF} from './telefon.js'
import {hazir} from './hazir.js'
import * as snd from './ses.js'

const {cos,sin,hypot,atan2,abs}=Math
const X=ESIK18.kayik[0], Z=KUM, D=112
const mes=(p,q)=>hypot(p.x-q.x,p.z-q.z), yon=(p,q)=>atan2(q.x-p.x,q.z-p.z)
const ek=(g,e,x=0,y=0,z=0)=>{g.add(e);e.position.set(x,y,z);return e}
const grup=(g,...p)=>ek(g,new T.Group(),...p)
function ciz(g,geo,m,...p){
  const e=ek(g,new T.Mesh(geo,m),...p)
  e.castShadow=e.receiveShadow=true;return e
}
function dal(g,a,b,r,m){
  const e=ciz(g,new T.CylinderGeometry(r*.88,r,a.distanceTo(b),HAFIF&&r<.09?5:7),m)
  e.position.lerpVectors(a,b,.5)
  e.quaternion.setFromUnitVectors(YA,b.clone().sub(a).normalize())
  return e
}
function simit(g,r,b,m,x,y,z){
  const e=ciz(g,new T.TorusGeometry(r,b,HAFIF?4:5,HAFIF?r<.11?9:16:28),m,x,y,z)
  e.rotation.x=PI/2;return e
}
function kutu(g,x,y,z,w,h,d,m){return ciz(g,new T.BoxGeometry(w,h,d),m,x,y,z)}
const ASAMA=['Kıyıda Ateş','Kopmuş İpler','Gözcü Ağacı','Beş Tuzak','Eve Dönüş']
const IZ=[[0,17],[-5,28],[-12,38],[-10,48],[1,58],[9,67],[6,76],[0,84]]
const YAKALA=[
  ['Balık ağı','Ağı dala bağla','Çekme ipini ger','Ağı bırak'],
  ['Bambu kafes','Kafesi kaldır','Mandalı tak','Mandalı çek'],
  ['Ayak kementi','İlmeği ser','Karşı ağırlığı as','Kementi çek'],
  ['Yaprak çukuru','Çukuru aç','Üstünü dallarla ört','Dalları çek'],
  ['Çit kapanı','Kanatları aç','Sürgüyü bağla','Kapıyı kapat']
]
function yolX(d){
  for(let i=1;i<IZ.length;i++){
    const [x,z]=IZ[i-1],[x1,z1]=IZ[i]
    if(d<=z1)return mix(x,x1,clamp((d-z)/(z1-z)))
  }
  return 0
}
function kampN(i,r,yan=0){
  const a=(i-2)*PI*.4+PI
  return [r*sin(a)+yan*cos(a),D-r*cos(a)+yan*sin(a)]
}
// Ana hikâye kaydının biçimini değiştirmeden yalnız tamamlanmış adımları tut.
const ISARET='das-olasin-19-kapan-v1'
export function adaSifirla(){
  try{localStorage.removeItem(ISARET)}catch{}
}
class Ada extends Fener{
  isaretle(){
    const a=this.kurNo,b=this.nobet,c=this.durum==='mandal'
    try{localStorage.setItem(ISARET,JSON.stringify([a,b,c]))}catch{}
  }
  kaldigiYer(){
    let kayit
    try{kayit=JSON.parse(localStorage.getItem(ISARET))}catch{}
    if(!Array.isArray(kayit))return
    const [a,b,c]=kayit
    if(!Number.isInteger(a)||a<0||a>5||!Number.isInteger(b)||b<0||b>4||a<5&&b>0||typeof c!=='boolean'||a===5&&c)return
    this.kurNo=a;this.nobet=b
    for(let i=0;i<b;i++){
      const q=this.tayfa[i],k=this.tuzak[i]
      q.bag=true;q.p.copy(k.dus);q.g.rotation.y=k.a;k.an=2
    }
    const tu=this.tuzak[a===5?b:a]
    const m=this.o.me
    Object.assign(m,tu.sakla)
    this.git(a===5?'goster':c?'mandal':'kur')
    m.yaw=yon(m,a===5?tu.yem:c?tu.mandal:tu.kur);this.o.bak(m.yaw);this.o.snap()
  }
  adaBoy(x,d,y){
    // Kıyının 18 ile ortak kısmından patikaya, sonra ortadaki düzlüğe geç.
    const r=hypot(x,d-D),kenar=hypot(x/89,(d-102)/102)
    const a=us(13,30,d)
    const temel=6.1+1.32*sin(.118*d)+.7*cos(.095*x)+us(4,19,abs(x-yolX(d)))*(2.5+1.62*sin(.18*x+.15*d)+.86*cos(.41*d))
    const orman=mix(6.45,temel,us(33,48,r))
    const taban=mix(y,orman,a)
    return mix(taban,-2.5,us(.88,1.03,kenar)*us(15,39,d)+us(28,49,abs(x))*(1-us(15,39,d)))
  }
  nok(x,d){return V(X+x,this.kumY(X+x,Z-d),Z-d)}
  adaOrman(){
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
    for(let i=0;i<5;i++)for(let j=-2;j<=2;j++){
      const ag=this.nok(...kampN(i,19.9,j*1.48))
      this.agac.push({x:ag.x,y:ag.y-.3,z:ag.z,k:1,tip:j%2?0:1,yaw:i+j})
    }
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
    for(const [p,r] of this.duvar||[]){
      const l=mes(p,m)
      if(l<r&&l>.0001){m.x=p.x+(m.x-p.x)*r/l;m.z=p.z+(m.z-p.z)*r/l}
    }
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
    const c=this.c70,m=this.o.me,k=this.B.k
    Object.assign(c,{d:710,x:0,t:40,sonX:X+2,sonZ:Z-8,don:0,...ESIK18.son,bat:22,oh:30,in:14,cek:1,son:9,v:0,topla:1,diren:1})
    this.dalK=SU.uGu.value=.12
    for(const [e,d] of this.kumeler)e.visible=d>666
    this.gemi.visible=false
    const b=this.kayik
    b.position.set(X+c.x,ESIK18.kayik[1],Z+710-c.d-4)
    b.rotation.set(-.105,c.don,0,'YXZ')
    this.ay.position.set(b.position.x-(X-4.76)+8,10,b.position.z-(Z+730.13)+80)
    this.yuz.e.material.uniforms.kayik69.value.set(b.position.x,b.position.z,sin(c.don),cos(c.don))
    this.tekne70(0,false,false)
    this.konu='ada';this.salda=true;this.nefesiz=true
    this.duvar=[];this.sirtlar=[]
    this.anahtar19=0;this.dalNo=0;this.izNo=0;this.nobet=0;this.kurNo=0
    this.durum='giris';this.sure=0;this.iler=0;this.uyari=0;this.gorulme=0
    this.aydin=0;this.alevPay=0;this.atesVar=false;this.bagli=false
    this.dallar=[this.nok(2,11),this.nok(-2,13),this.nok(-4.2,9)]
    this.ocak=this.nok(0,9);this.yatak=this.nok(1.63,9.45)
    this.disYer=this.nok(3.35,6.95);this.kopYer=this.nok(-2.16,D+.35)
    this.kx=X+1.85;this.kz=Z-6
    this.malzeme()
    this.sahilKur()
    this.kampKur()
    this.dolgu=ek(this.g,new T.HemisphereLight(0xdceaff,0x83644c,.64))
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
          const hedef=this.eller?.[i]
          if(!hedef)return
          const lokal=hedef.clone().sub(g.position).applyAxisAngle(YA,-g.rotation.y).divideScalar(f.adam.boy)
          for(const [j,a] of [[7,1],[11,-1]]){
            const sar=i===3&&a>0,ac=this.sargi*PI*7
            const el=sar?V(.145*cos(ac),.102*sin(ac),.03-.1*this.sargi):V(.105*a,.012*sin(t*8+a),0)
            uzan(J,j,lokal.clone().add(el),V(a,-.66,-.28),1,true)
            k[a>0?0:1]=.94
          }
        }
      }
      const [x,z]=ESIK18.yuzenler[i]
      g.position.set(x,dalga(x,z)-1.32*g.scale.y,z);g.rotation.set(0,PI,0)
      const yuva=this.nok(...kampN(i,7.2))
      return {f,g,p:g.position,bas:g.position.clone(),yan:[-5.08,2.58,4.54,-3.82,-2.51][i],yuva,hiz:0,iz:0,bag:false}
    })
    this.koyPerde()
    this.ot70.kur((x,z)=>{
      const d=Z-z,r=hypot(x-X,d-D)
      return us(7,14,d)*us(1.9,5,abs(x-X-yolX(d)))*(.14+.7*us(9,24,r))
    },HAFIF?12:17)
    this.ot70.goster(true)
    this.otArazi={h:this.kumY,grad:(x,z)=>[this.kumY(x+.5,z)-this.kumY(x-.5,z),this.kumY(x,z+.5)-this.kumY(x,z-.5)]}
    if(k>71){
      this.dalNo=3;this.ocakOdun()
      this.alevPay=.1
      for(const q of this.tayfa)q.p.copy(q.yuva)
      this.kx=this.kopYer.x;this.kz=this.kopYer.z
      if(k===72){
        this.aydin=1
        Object.assign(m,this.yatak);m.yaw=-PI/2;this.bagli=true;this.git('ip',true)
      }else{
        this.disAldim=true
        Object.assign(m,k===73?this.patika[7]:k===74?this.nok(0,88):this.nok(-3,D-3))
        if(k===73)this.git('agac')
        if(k===74)this.git('kur')
        if(k===75){
          this.kurNo=this.nobet=5
          for(const [i,q] of this.tayfa.entries()){q.bag=true;q.p.copy(this.tuzak[i].p);this.tuzak[i].an=2}
          this.git('coz')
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
    this.yaprak=M(0x477a39,{side:T.DoubleSide})
    this.izMat=M(0xffbf56,{emissive:0xd97019})
    this.sicak=M(0xffad47,{emissive:0xff6c14})
  }
  koyPerde(){
    const e=this.gozKapak=document.createElement('div')
    e.style.cssText='position:fixed;inset:0;background:#060914;pointer-events:none;z-index:2;opacity:0'
    document.body.append(e)
    this.plan=document.createElement('div')
    this.plan.style.cssText='position:fixed;bottom:11%;left:50%;transform:translateX(-50%);text-align:center;color:#fff6d7;padding:.7em 1.3em;max-width:65vw;background:#101b25ed;border:1px solid #c7a068;border-radius:9px;font:600 clamp(12px,1.4vw,20px)/1.45 system-ui;pointer-events:none;z-index:4'
    this.plan.hidden=true;document.getElementById('hud').append(this.plan)
  }
  kapat(){this.plan?.remove();super.kapat()}
  alevKur(p,boy){
    const g=grup(this.g,...p.toArray()),tas=grup(g)
    for(let i=0;i<12;i++){
      const a=i*PI/6
      ciz(tas,new T.DodecahedronGeometry(.16+(i%3)*.02),this.tsM,.66*cos(a),.095,.66*sin(a))
    }
    birlestir(tas)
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
    const isik=ek(this.g,new T.PointLight(0xff9d47,0,13*boy),p.x,p.y+1,p.z)
    g.scale.setScalar(boy)
    return (w,t)=>{
      odun.visible=w>.01
      alev.forEach((e,i)=>{e.visible=w>.02;e.scale.set((1.1+.12*sin(i+t*6))*w,(1.5+.24*sin(8*t+2*i))*w,1)})
      isik.intensity=boy*(9+1.2*sin(12*t)+.8*cos(8*t))*w
    }
  }
  sahilKur(){
    this.kiyiAlev=this.alevKur(this.ocak,1)
    this.cubuklar=this.dallar.map((p,i)=>{
      const g=grup(this.g,...p.toArray())
      dal(g,V(-.67,.11,0),V(.69,.14,0),.068,this.bambu)
      dal(g,V(.07,.12,0),V(.44,.18,.27),.04,this.bambu)
      g.rotation.y=.3+i;return g
    })
    const dis=new T.CatmullRomCurve3([V(-.5,0,0),V(.12,.01,0),V(.49,.26,0),V(.58,.48,0)])
    const geo=new T.TubeGeometry(dis,14,.12,8),a=geo.attributes.position
    for(let i=0;i<a.count;i++){
      const u=Math.floor(i/9)/14,v=V().fromBufferAttribute(a,i).lerp(dis.getPointAt(u),u**2*.97)
      a.setXYZ(i,v.x,v.y,v.z)
    }
    geo.computeVertexNormals()
    this.yem=ciz(this.g,geo,this.M(0xfff0c7,{emissive:0x493b20}),this.disYer.x,this.disYer.y+.13,this.disYer.z)
    this.bag=grup(this.g)
    this.sargi=1
    // Bilek ekseninde tek parça halat. Sarım, korsanın elini takip eder.
    const ip=[]
    for(let j=0;j<=88;j++){
      const a=j/88,b=a*7*PI
      ip.push(V(.135*cos(b),.091*sin(b),.064-.135*a))
    }
    const halat=new T.TubeGeometry(new T.CatmullRomCurve3(ip),88,.018,5)
    this.sargim=ciz(this.bag,halat,this.lif)
    this.dugum=grup(this.bag,0,.094,-.019)
    for(const a of [-1,1]){
      const il=simit(this.dugum,.031,.014,this.lif,.02*a,0,0)
      il.rotation.x=.63;il.rotation.z=.38*a
      dal(this.dugum,V(),V(.071*a,-.028,-.104),.012,this.lif)
    }
    this.torba=grup(this.g)
    this.kayaUc=ciz(this.g,new T.DodecahedronGeometry(.33),this.tsM,X+1.02,this.yatak.y+.25,Z-9.45)
    this.kayaUc.scale.set(.55,1.4,.84)
    this.kayaUc.rotation.set(.4,.2,.5)
    // File iki ucundan taşınır. Orta kısmın ağırlığı aşağıda kalır.
    this.eller={}
    const ag=this.torba
    for(const yon of [-1,1])for(let i=0;i<9;i++){
      const yol=[]
      for(let j=0;j<=22;j++){
        const u=j/22,d=u*2-1,a=i*PI*2/9+yon*u*2.65
        const r=.433*Math.sqrt(Math.max(0,1-d**4))
        yol.push(V(r*cos(a),.302+.265*d*d+r*.89*sin(a),d*.89))
      }
      ciz(ag,new T.TubeGeometry(new T.CatmullRomCurve3(yol),HAFIF?16:24,.011,4),this.lif)
    }
    for(const z of [-1,1])dal(ag,V(-.23,.567,z*.89),V(.23,.567,z*.89),.028,this.bambu)
    birlestir(ag)
    this.torba.visible=this.bag.visible=false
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
      dal(h,V(0,-.22,0),V(.14,1.18,0),.065,this.od)
      for(let j=0;j<3;j++)simit(h,.084,.025,this.izMat,.115,.88+j*.06,0)
      const bay=kutu(h,.29,1.12,0,.45,.19,.045,this.bez);bay.rotation.z=-.21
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
    const direk=grup(this.g,...this.kopYer.toArray())
    dal(direk,V(-.8,0,-.86),V(-.8,1.38,-.86),.105,this.od)
    this.halat=dal(direk,V(-.8,.75,-.86),V(0,.59,.26),.033,this.lif)
    this.boyun=simit(direk,.175,.026,this.lif,0,.67,.29)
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
    this.tuzak=YAKALA.map((_,i)=>this.duzenek(i))
  }
  duzenek(i){
    // Her kapanın yerel -Z ekseni kampa açılır. Nöbetçi kendi devriye kolundan gelir.
    const p=this.nok(...kampN(i,29)),a=yon(this.merkez,p)
    const g=grup(this.g,...p.toArray());g.rotation.y=a
    const sabit=grup(g),gov=grup(g),kilit=grup(g),od=this.od,ip=this.lif,b=this.bambu
    const yer=(x,z)=>this.nok(...kampN(i,29+z,x))
    const q={p,g,a,i,gov,kilit,an:0,hazir:0,kur:yer(1.72,.69),mandal:yer(-1.64,1.05),
      yem:yer(-4.8,-15.6),gecit:yer(-5.6,-8.5),sakla:yer(-3.72,2.8),dus:yer(0,.1),siper:yer(-3.18,2.27)}
    // Kapanla ateş arasında kaya sırtı. Yem, sırtın yanındaki patikadan gösterilir.
    if(i===4)this.duvar.push([p,1.64,1.63])
    const sirt=grup(this.g)
    for(let j=-2;j<=2;j++){
      const v=yer(j*1.41,-10.4+.32*cos(j)),h=2.63+.62*cos(j)
      const tas=ciz(sirt,new T.DodecahedronGeometry(1,1),this.tsM,v.x,v.y+.48,v.z)
      tas.scale.set(1.62,h,1.58);tas.rotation.y=i+j
      this.duvar.push([v,1.74,h+.4])
    }
    birlestir(sirt);this.sirtlar.push(...sirt.children)
    const direk=(x,h)=>dal(sabit,V(x,-.18,0),V(x,h,0),.12,od)
    const cerceve=(h,w)=>{
      for(const s of [-1,1]){
        direk(w*s,h+.21)
        for(let n=0;n<3;n++)simit(sabit,.137,.035,ip,w*s,h+.076*(n-1),0)
      }
      dal(sabit,V(-w-.26,h,0),V(w+.26,h,0),.142,b)
    }
    if(i===0){
      cerceve(3.8,1.38)
      for(let k=0;k<14;k++){
        const a=k*PI/7
        dal(gov,V(0,2,0),V(1.11*cos(a),.06,1.11*sin(a)),.018,ip)
      }
      for(let j=0;j<10;j++)simit(gov,1.11-j*.102,.018,ip,0,.055+.187*j,0)
      dal(kilit,V(-1.42,.36,0),V(0,3.77,0),.023,ip)
    }else if(i===1){
      cerceve(4.91,1.4)
      for(let s of [-1,1]){
        for(let k=-3;k<=3;k++){
          dal(gov,V(s*.92,0,.3*k),V(s*.92,2.26,.3*k),.043,b)
          if(abs(k)<3)dal(gov,V(.3*k,0,s*.92),V(.3*k,2.26,s*.92),.043,b)
        }
        for(let y of [.12,2.13]){
          kutu(gov,s*.92,y,0,.15,.14,2.04,od)
          kutu(gov,0,y,s*.92,1.9,.14,.15,od)
        }
      }
      for(let x=-3;x<=3;x++)kutu(gov,x*.28,2.26,0,.11,.09,2,b)
      dal(kilit,V(-1.44,.21,0),V(-1.31,3.14,0),.048,ip)
    }else if(i===2){
      cerceve(4.76,1.43)
      for(let s of [-1,1])dal(gov,V(s*.62,0,0),V(0,3.6,0),.024,ip)
      for(let j=0;j<3;j++)simit(gov,.64,.038,ip,0,j*.066,0)
      dal(kilit,V(1.28,4.77,0),V(1.33,2.21,0),.026,ip)
      ciz(kilit,new T.DodecahedronGeometry(.38),this.tsM,1.32,2,0)
    }else if(i===3){
      ciz(sabit,new T.CircleGeometry(1.16,24).rotateX(-PI/2),this.M(0x160d0a),0,.045,0)
      for(let j=-5;j<=5;j++){
        const w=Math.sqrt(1.42-(j*.214)**2)
        dal(gov,V(-w,.099,j*.214),V(w,.099,j*.214),.091,b)
        const yap=ciz(kilit,new T.CircleGeometry(.58,7).rotateX(-PI/2),this.yaprak,0,.209,j*.213)
        yap.scale.set(w*1.75,1,.56)
      }
      for(let j=0;j<12;j++){
        const a=j*PI/6
        ciz(sabit,new T.DodecahedronGeometry(.19),this.tsM,1.27*cos(a),.045,1.27*sin(a))
      }
    }else{
      for(let s of [-1,1]){
        for(let k=-3;k<=3;k++)dal(sabit,V(s,0,.33*k),V(s,1.46+.1*sin(k),.33*k),.12,od)
        for(let y of [.38,1.26])kutu(sabit,s,y,0,.19,.12,2.3,b)
      }
      for(let j=-3;j<=3;j++){
        dal(sabit,V(.33*j,0,1.02),V(.33*j,1.55,1.02),.12,od)
        dal(gov,V(.33*j,0,0),V(.33*j,1.58,0),.1,b)
      }
      for(let y of [.32,1.34])kutu(gov,0,y,0,2.2,.12,.23,od)
      kutu(kilit,0,.85,-1.09,2.36,.2,.14,b)
    }
    const giz=grup(g,-3.72,0,2.8)
    for(let j=0;j<12;j++){
      const a=j*2.4
      const e=ciz(giz,new T.IcosahedronGeometry(.54,0),this.yaprak,.92*sin(a),.46+.18*cos(j*4),.88*cos(a))
      e.scale.set(.85,1.36,.86)
    }
    const f=grup(g,1.76,0,.8)
    dal(f,V(0,0,0),V(0,1.4,0),.053,od)
    kutu(f,.29,1.2,0,.58,.33,.04,this.bez)
    for(let j=0;j<=i;j++)kutu(f,.1+j*.096,1.2,.03,.032,.22,.04,od)
    for(const h of [sabit,gov,kilit,giz,f])birlestir(h)
    return q
  }
  kapanCiz(q){
    const {gov:g,kilit:k,i}=q,u=us(0,.56,q.an),w=us(.02,.6,q.an)
    g.visible=q.hazir>0;k.visible=q.hazir>1
    if(i<2){
      g.position.y=(i?2.58:2.05)*(1-u)
      if(i===0)g.scale.y=.73+.42*u
      k.visible=k.visible&&!q.an
    }else if(i===2){
      g.position.y=.05+1.06*w;g.scale.set(1-.43*w,1,1-.43*w)
      k.position.y=-1.43*w
    }else if(i===3){
      g.position.y=k.position.y=-.39*u
    }else{
      g.position.z=-1.07;g.rotation.x=-PI/2*(1-u)
      k.position.y=-.6*(1-u)
    }
  }
  // Serbest yürüyüşte hedef oku bakışla döner. Kamerayı yalnız sahne dönüşünde hizala.
  hiz(){return this.B.k===71&&this.durum!=='sev'&&!this.atesVar?1/105:0}
  filmde(){return this.tutar}
  hud(){
    const m=this.o.me,p=this.hedef,l=p?mes(m,p):0,h=this.durum
    let ok=''
    if(l>1.7&&!this.tutar){
      const t=wrap(this.o.bakis()-yon(m,p))
      ok='  '+'↑↗→↘↓↙←↖'[(Math.round(t*4/PI)+8)%8]+' '+Math.ceil(l)+' m'
    }
    const a=this.B.k===74?YAKALA[Math.min(4,this.kurNo<5?this.kurNo:this.nobet)][0]:ASAMA[this.B.k-71]
    const c=this.gorulme>.025?'Fark edildin · %'+Math.round(100*this.gorulme):this.B.k===74?(this.kurNo<5?'Hazır '+this.kurNo:'Yakalanan '+(this.nobet+(h==='kapandi'?1:0)))+'/5':''
    return {a:a+ok,b:this.metin||'',c}
  }
  gorev(){return this.metin||ASAMA[this.B.k-71]}
  hedef70(){const p=this.hedef;return p?[[p.x,p.z,p.y+.09,.97]]:null}
  asama(k){if(this.B.k!==k)this.o.asama(k)}
  git(d,tut=false,yaw){
    this.durum=d;this.sinsi=d==='cek';this.sure=0;this.iler=0;this.metin='';this.hedef=null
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
    if(this.el19&&d>.2)m.yaw+=wrap(yon(m,p)-m.yaw)*son(9,this.dt19)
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
      if(i===4&&this.torba.visible)continue
      if(t<i*.25){q.hiz=0;continue}
      const p=this.patika[q.iz]
      if(p){
        const m=p.clone();m.x+=(i-2)*1.06;m.z+=.53*(i%2)
        if(this.adam(q,dt,m,2.52)<.28)q.iz++
      }else this.adam(q,dt,q.yuva,2.5)
    }
    if(this.torba.visible){
      const a=this.tayfa[4]
      const x=k.p.x-2.42,z=k.p.z
      a.p.x=mix(a.p.x,x,son(6,dt));a.p.z=mix(a.p.z,z,son(6,dt))
      a.p.y=this.kumY(a.p.x,a.p.z);a.g.rotation.y+=wrap(PI-.73-a.g.rotation.y)*son(7,dt);a.hiz=k.hiz
      k.g.rotation.y+=wrap(PI+.73-k.g.rotation.y)*son(12,dt)
      this.file(k,a,1,1)
    }
  }
  file(q,a,v,r){
    const g=this.torba,p=g.position
    const kos=this.durum==='baskin'?0:us(0,1.4,this.sure+ (this.durum==='gotur'?0:10))
    const faz=this.t*6.3
    p.lerpVectors(q.p,a.p,.5)
    p.y+=.083+(.54+.045*cos(faz)*kos)*r
    p.z-=kos*(.19+.064*sin(faz))
    g.rotation.set(-Math.atan2(q.p.y-a.p.y,2.42)+.035*kos*sin(faz),yon(a.p,q.p),kos*.075*sin(faz*.5),'YXZ')
    g.scale.set(1-.05*r,.055+.945*v+.038*kos*sin(faz-.48),1)
    for(const [i,z] of [[1,.89],[4,-.89]]){
      const n=this.tayfa[i]
      this.eller[i]=V(0,.567*g.scale.y,z).applyQuaternion(g.quaternion).add(p)
      n.f.adam.yer=1-r
      if(this.durum==='baskin')n.g.rotation.y=yon(n.p,p)
    }
    this.kopek(p.x,p.z,g.rotation.y,'yat',p.y+.03)
  }
  devriye(dt){
    const m=this.o.me
    let goz=0
    for(const [i,q] of this.tayfa.entries()){
      const tu=this.tuzak[i]
      if(q.bag){
        tu.an+=dt;q.hiz=0
        const u=us(0,.63,tu.an)
        q.f.adam.yer=i===0||i===4?u:0
        q.p.lerp(tu.dus,us(0,.33,tu.an));q.p.y=tu.dus.y+(i===3?-.91*u:i===2?.95*u:0)
        q.g.rotation.z=i===2?sin(this.t*2.8)*.085:0
        continue
      }
      if(q.av){
        // Parıltıyı görüp yönelmesi ile peşine düşmesi ayrı hareketler.
        if(this.t-q.dikkat<1.3){
          q.hiz=0
          q.g.rotation.y+=wrap(yon(q.p,tu.yem)-q.g.rotation.y)*son(5,dt)
          continue
        }
        const rota=[tu.yem,tu.gecit,tu.dus]
        if(this.adam(q,dt,rota[q.adimNo],2.37,tu.a)<.37){
          if(q.adimNo<2)q.adimNo++;else q.bekle+=dt
        }
      }else{
        const a=this.t*.45+1.7*i
        const p=this.nok(...kampN(i,7+.68*cos(a),1.15*sin(a)))
        this.adam(q,dt,p,1.55,tu.a+.65*sin(a*.67))
      }
      if(this.B.k!==74||this.tutar||this.uyari>0)continue
      const l=mes(m,q.p),ac=abs(wrap(yon(q.p,m)-q.g.rotation.y))
      const giz=this.durum==='cek'||this.tuzak.some(h=>mes(m,h.sakla)<1.72)
      const yaricap=q.av?5.25:4.8
      if(q.av&&this.t-q.dikkat<2.7)continue
      if(l>yaricap||giz||l>2.6&&ac>1.14||m.crouch>.5&&l>3.6)continue
      // Oyuncuyu duvarların ve kaya sırtlarının arkasından görmesinler.
      const dx=m.x-q.p.x,dz=m.z-q.p.z
      const engel=this.duvar.some(([p,r,h])=>{
        const u=clamp(((p.x-q.p.x)*dx+(p.z-q.p.z)*dz)/Math.max(.001,l*l))
        return p.y+h>mix(q.p.y+1.55,m.y+1.18,u)&&hypot(p.x-q.p.x-dx*u,p.z-q.p.z-dz*u)<r-.23
      })
      if(!engel)goz=Math.max(goz,l<2?1.22:q.av?.65:.77)
    }
    this.gorulme=clamp(this.gorulme+dt*(goz||-.52))
    if(this.gorulme>=1){
      this.gorulme=0;this.uyari=3
      for(const q of this.tayfa)q.av=false
      this.git('alarm',true);snd.play('d_cek',.6)
      this.uyandir('korsan','Kim var orada?',null,1.6)
    }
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
    this.gozKapak.style.opacity=0
    const uzak=mes(m,this.merkez)
    this.kamp.visible=uzak<51
    this.kule19.visible=mes(m,this.agacDip)<(HAFIF?32:42)
    this.ayakIz.visible=this.B.k>71
    for(const e of this.izler)e.visible=this.B.k>71&&mes(m,e.position)<33
    this.yem.visible=!this.disAldim
    if(h==='saklan'||h==='cek'){
      const q=this.tuzak[this.nobet]
      this.yem.visible=true
      this.yem.position.copy(q.p).y+=.2
      this.yem.rotation.set(0,q.a,0)
    }
    this.bag.visible=this.bagli
    this.kampAlev(uzak<49?1:0,this.t)
    this.kiyiAlev(mes(m,this.ocak)<40?this.alevPay:0,this.t)
    this.ot70.ciz(V(m.x,0,m.z),this.otArazi)
    if(this.atesVar)this.o.ferahla(dt*.2)
    this.plan.hidden=h!=='plan'
    this.B.ag.uz=h==='plan'?66:HAFIF?34:43
    this.o.env.kilit=this.tutar?1:0
    for(const q of this.tayfa)q.hiz=0
    if(this.B.k===71)this.kiyi(dt,t,h)
    else if(this.B.k===72)this.izSur19(dt,t,h)
    else if(this.B.k===73)this.gozcu(dt,t,h,iy)
    else if(this.B.k===74)this.av(dt,t,h)
    else this.donus(dt,t,h,ix,iy)
    if(this.B.k>=73)this.devriye(dt)
    for(const [i,q] of this.tayfa.entries()){
      const uzaklik=mes(m,q.p)
      q.g.visible=uzaklik<44&&(this.B.k!==71||h==='uyku'&&t>3.2||h==='baskin'||h==='gotur')
      if(!q.g.visible)continue
      if(i)q.f.luz.parent.visible=!q.su&&!q.bag&&!this.eller[i]
      // Yalnız uzaktaki devriyenin iskelet hesabını seyrekleştir. Yol her karede ilerler.
      if(HAFIF){
        q.f.adam.e.castShadow=uzaklik<16
        if(uzaklik>19&&!this.tutar&&!q.av&&this.t-q.sonPoz<.076)continue
        q.sonPoz=this.t
      }
      q.f.adim(this.t,0,0,q.su,q.hiz)
    }
    if(!this.torba.visible&&(this.B.k>=72&&this.durum!=='iz'&&this.B.k<75||h==='coz')){
      this.kopek(this.kopYer.x,this.kopYer.z,0,'otur')
    }
    this.halat.visible=this.boyun.visible=this.B.k>=72&&!this.kurtuldu
    for(const [i,q] of this.tuzak.entries()){
      q.g.visible=mes(q.p,m)<44
      q.hazir=i<this.kurNo?2:i===this.kurNo&&this.durum==='mandal'?1:0
      if(q.g.visible)this.kapanCiz(q)
    }
    this.gumus=1-this.aydin;this.p=1-this.aydin*.96
    this.dolgu.intensity=us(9,33,Z-m.z)*.91+this.aydin*.44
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
        this.yer19=V(m.x,m.y,m.z);this.git('sev',true);snd.play('o_cakmak',.75)
      }
    }else if(h==='sev'||h==='uyu'){
      const u=h==='sev'?us(0,1.1,t):1
      this.alevPay=.1+.9*u
      m.x=mix(this.yer19.x,hedef.x,u);m.z=mix(this.yer19.z,hedef.z,u);m.y=this.kumY(m.x,m.z)
      m.yaw+=wrap(yon(m,this.ocak)-m.yaw)*son(4,dt)
      const p=this.nok(1.36,8.55)
      this.kopek(mix(this.kx,p.x,son(3,dt)),mix(this.kz,p.z,son(3,dt)),PI,'yat')
      k.nesH=.92;k.kis=this.el19?.8:.14
      if(h==='sev'){
        if(this.el19)this.iler=clamp(this.iler+dt/2.15)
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
      this.yatis=us(0,1.6,t)*us(12.1,10.6,t)
      m.yaw+=wrap(-PI/2-m.yaw)*son(4,dt);m.x=hedef.x+.81*this.yatis;m.z=hedef.z-1.11*this.yatis;m.y=this.kumY(m.x,m.z)-.824*this.yatis
      this.alevPay=1-.87*us(2,9,t)
      const kar=us(2.1,3.35,t)*us(10.91,9.46,t)
      this.gozKapak.style.opacity=kar*(1-.94*us(3.22,4.1,t)*us(9,7.74,t))
      this.aydin=us(6.9,9.7,t)
      if(t>3.35&&t<9.13){
        this.plan.textContent='Şafaktan hemen önce'
        this.plan.hidden=t<3.8||t>6.4
      }
      if(t>9.22&&!this.saldiri){
        this.saldiri=true;k.kis=0;k.havla(.95);this.o.sars(.18)
        this.uyandir('kaptan','Ateşin başındalar. Sarın etraflarını.','f18_k7',2.8)
      }
      if(t>10.7){this.kopek(this.kx,this.kz,0,'dur')}
      if(t>12.6){this.sargi=0;this.git('baskin',true);this.kopBas=V(this.kx,this.kY,this.kz)}
    }else if(h==='baskin'){
      const q=this.tayfa[1],a=this.tayfa[4],p=this.nok(1.84,8.02)
      this.adam(q,dt,this.nok(3.05,8.02),1.64,yon(q.p,p))
      this.adam(a,dt,this.nok(.63,8.02),1.56,yon(a.p,p))
      const u=us(0,1.25,t)
      this.kopek(mix(this.kopBas.x,p.x,u),mix(this.kopBas.z,p.z,u),1.4,'yat')
      const el=this.tayfa[3],l=us(.92,1.7,t)
      this.adam(el,dt,this.nok(.68,9.77),2.26,yon(el.p,m))
      el.f.adam.yer=l*us(5.04,3.85,t)
      this.sargi=us(1.55,3.79,t)
      this.bagli=this.sargi>0
      if(t>1.12&&t<4.18){
        this.eller[3]=this.bilek19||V(m.x-.44,m.y+.65,m.z)
        el.g.rotation.y=yon(el.p,this.eller[3])
      }else delete this.eller[3]
      if(t>1.25){
        if(!this.torba.visible){snd.play('f18_ag',.9);k.havla(.6)}
        this.torba.visible=true
        const r=us(2.12,3.7,t),v=us(1.25,2.2,t)
        this.file(q,a,v,r)
      }
      if(t>2&&!this.cuvalSes){
        this.cuvalSes=true;this.uyandir('kaptan','Köpeği yakaladım! Artık benim!','f18_k8',2.15)
      }
      if(t>5.67){this.uyandir('evlat','Bırakın onu! Karabaş! Karabaaaş!','f18_m6',4);this.git('gotur',true)}
    }else if(h==='gotur'){
      this.gotur(dt,t)
      if(t>10){
        this.asama(72);this.git('ip',true);this.o.snap();this.aydin=1
      }
    }
  }
  izSur19(dt,t,h){
    const m=this.o.me
    if(this.torba.visible){
      this.gotur(dt,t+10)
      if(mes(this.tayfa[1].p,this.merkez)<10){this.torba.visible=false;this.eller={};this.kopek(this.kopYer.x,this.kopYer.z,0,'otur')}
    }
    if(h==='ip'){
      this.metin=(this.o.touch?'El düğmesine':'E’ye')+' art arda bas · İpi gevşet '+this.anahtar19+'/6'
      if(this.bas19){
        this.anahtar19++;this.ger19=this.t;snd.play('o_gicirti',.49,1+.04*this.anahtar19)
        if(this.anahtar19===6)this.git('kes',true)
      }
    }else if(h==='kes'){
      this.iler=clamp(this.iler+dt*(this.el19?.32:-.11))
      this.metin=this.el('İpi taşa sürt',true)+' · %'+Math.floor(this.iler*100)
      if(this.iler>=1){
        this.bagli=false;snd.play('o_kir',.64);this.git('dis',false,yon(m,this.disYer))
      }
    }else if(h==='dis'){
      if(this.is(this.disYer,'Fil dişini al',.55)){
        this.disAldim=true;snd.play('o_canta',.72)
        this.uyandir('evlat','Bu izler ormana gidiyor. Hava kararınca peşlerine düşerim.',null,3.8)
        this.git('aksam',true)
      }
    }else if(h==='aksam'){
      this.gozKapak.style.opacity=.75*us(.8,2.2,t)*us(6.3,5.1,t)
      this.aydin=us(4.9,2.2,t)
      this.plan.textContent='Hava karardığında';this.plan.hidden=t<2.5||t>4.9
      if(t>6.4){
        this.torba.visible=false;this.eller={};this.kopek(this.kopYer.x,this.kopYer.z,0,'otur')
        // Geçen saatlerde adanın içindeki kampa varırlar.
        for(const q of this.tayfa){q.p.copy(q.yuva);q.g.rotation.y=yon(q.p,this.merkez)}
        this.git('iz',false,yon(m,this.patika[0]))
      }
    }else if(h==='iz'){
      const p=this.hedef=this.patika[this.izNo]
      this.metin='Ayak izlerini takip et · '+(this.izNo+1)+'/8'
      if(mes(m,p)<2.35||m.z<p.z-2&&abs(m.x-p.x)<7){
        this.izNo++
        if(this.izNo===8){this.asama(73);this.git('agac')}
      }
    }
  }
  gozcu(dt,t,h,iy){
    const m=this.o.me,p=this.agacDip
    if(h==='agac'){
      if(this.is(this.patika[7],'Gözcü ağacına tırman',0,2.45)){
        this.tirman=0;this.ilk19=V(m.x,m.y,m.z)
        this.git('tirman',true)
      }
    }else if(h==='tirman'||h==='in'){
      const yukari=h==='tirman'
      if(yukari)this.metin=(this.o.touch?'Çubuğu ileri it':'W ile yüksel')+' · '+Math.floor(100*this.tirman)+'%'
      if(!yukari||t>.53){
        const v=yukari?Math.max(iy,this.el19?1:0): -1.76
        this.tirman=clamp(this.tirman+dt*v*.174)
      }
      const a=this.tirman,s=us(.8,1,a)
      m.x=mix(this.ilk19.x,p.x+1.33*s,us(0,.55,t))
      m.z=mix(this.ilk19.z,p.z+1.56-.47*s,us(0,.55,t))
      m.y=mix(this.ilk19.y,p.y+6.96*a,us(0,.55,t));m.yaw=PI
      if(yukari&&a>=1){this.planNo=0;this.git('plan',true);this.o.snap()}
      if(!yukari&&a<=0){adaSifirla();this.asama(74);this.git('kur',false,yon(m,this.tuzak[0].kur))}
    }else if(h==='plan'){
      const kart=[
        'Karabaş ateşin solunda bağlı. Beş nöbetçi var.',
        'Önce beş kapanı da kuracağım. Sonra fil dişini tek tek göstereceğim.',
        'Her seferinde çalıya gizlenip nöbetçi tam halkanın içindeyken ipi çekeceğim.'
      ]
      this.plan.textContent=kart[this.planNo]
      this.metin=this.el(['Kampı incele','Planı hazırla','Ağaçtan in'][this.planNo])
      if(this.bas19&&t>1){
        if(++this.planNo===3){this.git('in',true);this.ilk19=V(m.x,m.y,m.z)}
        else{this.o.snap();this.sure=0}
      }
    }
  }
  av(dt,t,h){
    const m=this.o.me,i=Math.min(4,this.kurNo<5?this.kurNo:this.nobet),q=this.tuzak[i],n=this.tayfa[i],bilgi=YAKALA[i]
    if(h==='alarm'){
      this.metin='Görüldün · Ormana çekil'
      this.gozKapak.style.opacity=us(.6,1.36,t)*us(2.48,1.91,t)
      if(t>1.39&&t<1.84){
        Object.assign(m,q.sakla);m.yaw=yon(m,q.p)
        for(const a of this.tayfa)if(!a.bag)a.p.copy(a.yuva)
      }
      if(t>2.51)this.git(this.kurNo<5?'kur':'goster',false,yon(m,q.p))
      return
    }
    if(h==='kur'){
      if(this.is(q.kur,bilgi[1],1.65)){
        snd.play('o_makara',.67);this.git('mandal',false,yon(m,q.mandal));this.isaretle()
      }
    }else if(h==='mandal'){
      if(this.is(q.mandal,bilgi[2],1.37)){
        snd.play('o_gicirti',.74);this.kurNo++
        if(this.kurNo<5)this.git('kur',false,yon(m,this.tuzak[this.kurNo].kur))
        else{
          this.uyandir('evlat','Hepsi hazır. Şimdi birer birer…',null,2.4)
          this.git('goster',false,yon(m,this.tuzak[0].yem))
        }
        this.isaretle()
      }
    }else if(h==='goster'){
      if(this.is(q.yem,'Fil dişini göster',1.25,1.39)){
        n.av=true;n.adimNo=0;n.bekle=0;n.dikkat=this.t;this.gorulme=0;this.git('dolan',false,yon(m,q.gecit))
        snd.play('d_kolye',.46)
      }
    }else if(h==='dolan'){
      this.hedef=q.gecit;this.metin='Kayaların arkasına geç'
      if(mes(m,q.gecit)<2.3)this.git('saklan',false,yon(m,q.sakla))
    }else if(h==='saklan'){
      this.hedef=q.sakla
      this.metin='İşaretli çalıya gizlen'
      if(mes(m,q.sakla)<1.46){
        this.git('cek',false,yon(m,q.p))
      }
    }else if(h==='cek'){
      if(mes(m,q.sakla)>1.64){this.git('saklan');return}
      const vur=mes(n.p,q.p)<1.12
      this.hedef=q.p
      this.metin=vur?this.el(bilgi[3]):'Halkaya girmesini bekle'
      if(this.bas19){
        if(vur){
          n.bag=true;n.av=false;n.hiz=0;q.an=.001;this.gorulme=0
          this.git('kapandi',true);this.o.sars(.082)
          snd.play(['f18_ag','o_agac','o_makara','d_yaprak','o_gicirti'][i],.75)
        }else{
          n.av=false;this.git('erken');snd.play('o_gicirti',.37)
        }
      }
    }else if(h==='erken'){
      this.metin='Nöbetçi döndü · Yeniden dene'
      if(t>2.4)this.git('goster',false,yon(m,q.yem))
    }else if(h==='kapandi'){
      this.metin='Kapan kapandı'
      if(t>2.35){
        this.nobet++
        if(this.nobet===5){this.asama(75);adaSifirla();this.K.havla();this.git('coz',false,yon(m,this.kopYer))}
        else{this.git('goster',false,yon(m,this.tuzak[this.nobet].yem));this.isaretle()}
      }
    }
    if(n.av&&n.bekle>5.4){n.av=false;this.git('erken')}
  }
  donus(dt,t,h,ix,iy){
    const m=this.o.me,k=this.K,b=this.kayik,c=this.c70
    if(h==='coz'){
      if(this.is(this.kopYer,'Karabaş’ın ipini çöz',2.5,2.03)){
        this.kurtuldu=true;k.havla();k.nesH=1
        this.izNo=7;this.git('geri',false,yon(m,this.patika[7]))
      }
    }else if(h==='geri'||h==='kayik'){
      const d=hypot(m.x-this.kx,m.z-this.kz)
      const v=Math.min(1,dt*5.4/Math.max(.1,d)),a=atan2(m.x-this.kx,m.z-this.kz)
      if(d>1.34)this.kopek(mix(this.kx,m.x,v),mix(this.kz,m.z,v),a,'kos')
      else this.kopek(this.kx,this.kz,a)
      if(h==='geri'){
        const p=this.patika[this.izNo]
        if(this.izNo===7&&m.z<this.agacDip.z+.8)this.hedef=this.nok(-3.4,82)
        else this.hedef=p
        this.metin='Karabaş’la kıyıya dön'
        if(mes(m,p)<2.68||m.z>p.z+1.7){
          if(--this.izNo<0)this.git('kayik',false,yon(m,b.position))
        }
      }else{
        const p=b.position.clone();p.x+=1.84;p.y=this.kumY(p.x,p.z)
        if(this.is(p,'Kayığı denize it',1.46)){
          this.kayikBas=b.position.clone();this.binBas=V(m.x,m.y,m.z)
          this.itBas=V(this.kx,this.kY,this.kz);this.git('bin',true)
          snd.play('o_gicirti',.76)
        }
      }
    }else if(h==='bin'||h==='acil'){
      const u=h==='bin'?us(.72,4.45,t):1
      if(h==='bin'){
        b.position.z=mix(this.kayikBas.z,Z+3.7,u)
        b.rotation.y=mix(c.don,PI,us(3.12,5.4,t))
        if(t>5.6){this.git('acil',true);this.kurekMes=0}
      }else{
        const guc=Math.max(0,iy,this.el19?1:0)
        const v=4.3*guc
        this.kurekMes+=v*dt;b.rotation.y+=ix*dt*.45
        b.rotation.y=clamp(b.rotation.y,PI-.48,PI+.48)
        b.position.x-=sin(b.rotation.y)*v*dt;b.position.z-=cos(b.rotation.y)*v*dt
        this.faz+=dt*(guc?5.3:0)
        if(this.faz>this.vurus&&guc){
          this.vurus=this.faz+2*PI;this.kurekSesi(.81)
          for(const s of [-1,1]){const p=this.tekneYer(3.2*s,0,.84);this.suSic(p.x,p.z,.76)}
        }
        this.metin=(this.o.touch?'İleri it':'W’ye bas')+' · Denize açıl · '+Math.ceil(Math.max(0,33-this.kurekMes))+' m'
        if(this.kurekMes>=33)this.B.sonraki()
      }
      b.position.y=mix(this.kayikBas.y,dalga(b.position.x,b.position.z)+.05,u)
      b.rotation.x=mix(-.105,.025*sin(2*this.t),u)
      b.rotation.z=.027*cos(this.t*2.6)*u
      const v=h==='bin'?us(2.28,3.28,t):1,w=h==='bin'?us(.38,1.73,t):1
      const yan=this.tekneYer(1.31,0,-.63)
      yan.y=this.kumY(yan.x,yan.z)
      const p=this.binBas.clone().lerp(yan,us(0,.8,t)).lerp(this.tekneYer(0,-.09,.51),v)
      p.y+=.87*sin(v*PI)
      Object.assign(m,p);m.yaw=b.rotation.y-PI/2+v*PI/2
      if(h==='bin')this.o.yurudu(dt,t<2.3?1.65:0)
      const k=this.itBas.clone().lerp(this.tekneYer(.18,.35,-1.62),w)
      this.kopek(k.x,k.z,m.yaw,'yat',k.y+.96*sin(w*PI))
      this.yuz.e.material.uniforms.kayik69.value.set(b.position.x,b.position.z,sin(b.rotation.y),cos(b.rotation.y))
      const ac=h==='bin'?us(4,5.5,t):1
      this.kurekler.forEach((e,i)=>{
        const s=i?1:-1
        e.rotation.set(0,s*mix(1.69,-.41*sin(this.faz),ac),-s*(.14+.22*cos(this.faz))*ac,'YZX')
        e.position.set(s*(.57+.49*ac),.59,-.18+.97*ac)
      })
    }
  }
  ipYaz(){
    if(!this.c70||this.durum==='acil')return
    if(this.durum!=='bin')super.ipYaz()
    if(this.durum==='cek'||this.durum==='saklan'){
      const q=this.tuzak[this.nobet]
      this.ip.sark(q.mandal.clone().add(V(0,.18,0)),q.sakla.clone().add(V(0,.4,0)),.022,.21,6)
    }
  }
  kumPoz(J){
    const h=this.durum,t=this.sure
    if(h==='acil'||h==='bin'&&t>3.24){this.kurekPoz(J);return}
    if(h==='bin'){
      const w=us(.22,.8,t)*us(2.72,2.18,t)
      this.dizCok(J,w*.47,.29);egil(J,.58*w,0,.3)
      for(const [j,s] of [[7,1],[11,-1]])uzan(J,j,V(.26*s,.65,.56),V(.42*s,.18,.28),w,true)
      return
    }
    if(h==='uyku'&&this.yatis){
      for(const [j,s] of [[7,1],[11,-1]])uzan(J,j,V(.15*s,1,.2),V(s,-.7,-.28),this.yatis)
      on(J,[5],new T.Quaternion().setFromAxisAngle(YA,-.38*this.yatis))
      return
    }
    if(this.bagli||h==='baskin'){
      const w=h==='baskin'?us(0,.78,t):1
      this.dizCok(J,w,.39)
      const f=h==='kes'?.061*sin(18*t):.12*us(.34,0,this.t-(this.ger19??-10))
      for(const [j,s] of [[7,1],[11,-1]])uzan(J,j,V(.076*s,(h==='kes'?.53:.655)+f,h==='kes'?.56:.47),V(s,-.4,-.17),w,true)
      this.yum9=[.7,.7]
    }else if(h==='tirman'||h==='in'){
      const f=17*PI*this.tirman
      for(const s of [-1,1]){
        uzan(J,s>0?14:18,V(.22*s,.28+s*.25*cos(f),.425),V(.4*s,.5,.45))
        const p=V(.27*s,1.53-.28*s*cos(f),.49)
        uzan(J,s>0?7:11,p,V(.9*s,-.45,-.38),1,true);kavra(J,s>0?7:11,p,V(1,0,0),1)
      }
    }else if(h==='sev'||h==='uyu'){
      this.dizCok(J,1,.4)
      uzan(J,11,V(-.31,.64+.074*sin(6*t),.51),V(-.62,-.4,.2))
    }else if(h==='goster'&&this.el19){
      uzan(J,11,V(-.35,1.53,.4),V(-.9,-.3,.25),1,true)
    }else if(this.iler>0&&this.el19&&!this.tutar){
      this.dizCok(J,us(0,.24,this.iler),.32);egil(J,.28,0,.27)
      uzan(J,11,V(-.14,.42+.06*sin(15*t),.58),V(-.8,-.3,.1))
    }
  }
  ciz9(dt,saat,mode,J,root){
    super.ciz9(dt,saat,mode,J,root)
    if(!this.c70)return
    if(this.goz)this.ayHale.lookAt(this.goz)
    if(J&&root){
      if(this.bagli||this.durum==='baskin'){
        const p=J.P[9],q=J.P[13]
        this.bilek19=this.bag.position.lerpVectors(p,q,.5).applyMatrix4(root)
        this.bag.rotation.set(0,this.o.me.yaw,0,'YXZ')
        this.bag.scale.x=Math.max(.8,(p.distanceTo(q)+.1)/.27)
        this.sargim.geometry.setDrawRange(0,30*Math.round(this.sargi*88))
        this.dugum.visible=this.sargi>.95
      }
      if(this.durum==='goster'&&this.el19&&this.iler>0){
        this.yem.visible=true;this.yem.position.copy(tutus(J,11).p.applyMatrix4(root))
        this.yem.scale.setScalar(.7);this.yem.rotation.y=this.o.me.yaw
      }
    }
    this.muz=this.durum==='baskin'||this.durum==='gotur'?null:this.B.k===74?'mz_gizli':this.B.k===75?'mz_vefa':'mz_sakin'
    this.mG=.26
  }
  kam(a,b,dik){
    const h=this.durum,t=this.sure,m=this.o.me
    this.filmOdak=null
    if(!this.tutar){
      const lens=super.kam(a,b,dik)
      // Çitin iki yanındaki işaretlere geçerken ahşap kanat oyuncuyu örtmesin.
      const cit=this.tuzak[4].p,yakin=us(6,2,mes(m,cit))
      if(yakin>0)a.y+=yakin*2.7
      if(h==='cek'){
        // Omuz üstünden ipi ve nöbetçinin ayaklarını aynı karede tut.
        const y=this.o.bakis()
        a.x+=1.13*cos(y);a.z-=1.13*sin(y);a.y+=.85
      }
      return lens
    }
    this.yakinKamera=false
    if(h==='giris')return this.disliKam(a,b,dik)
    let f=55
    b.set(m.x,m.y+1,m.z)
    a.set(m.x+3.9,m.y+2.52,m.z-3.6)
    if(h==='sev'||h==='uyu'){
      b.lerp(this.ocak,.41);a.set(X+3.27,3.15,Z-6.46);f=51
    }else if(h==='uyku'||h==='baskin'){
      const v=h==='baskin'?1:us(4,10,t)
      b.set(X+1.66,1.55,Z-9.65);a.set(X+3.65,3.53+v*.69,Z-13.04);f=56+v*7
      if(h==='uyku'&&t>3.2&&t<9.28){
        const su=this.tayfa[0].p
        if(this.cekim19===1){
          a.set(su.x+1.55,1.12,su.z-4.42)
          b.set(su.x+1.12,.17,su.z-1.06);f=60
        }else{
          a.set(X-1.83,3.52,Z-7.74)
          b.set(X-.78,.73,Z-1.25);f=63
        }
        this.filmOdak=(this.suOdak??=V()).copy(b)
      }else if(h==='baskin'||t>=9.28){
        a.set(X-1.14,3.35,Z-5.56);b.set(X+1.85,1.86,Z-8.93);f=58
        if(h==='baskin'){
          const w=us(.18,1.22,t)*us(4.63,3.57,t)
          a.lerp(V(X+2.52,2.45,Z-11.19),w)
          b.lerp(V(X+1.38,1.87,Z-9.12),w);f-=11*w
        }
      }
    }else if(h==='gotur'){
      const q=this.tayfa[1].p,u=us(1,5,t)
      b.copy(q).y+=1.28
      a.set(q.x+4.7-u*2.84,q.y+2.77,q.z+5.1)
    }else if(h==='ip'||h==='kes'){
      b.set(m.x-.25,m.y+.88,m.z);a.set(m.x-2.1,m.y+1.75,m.z-1.7)
    }else if(h==='tirman'||h==='in'){
      b.set(m.x,m.y+1,m.z-.17);a.set(m.x+3.2,m.y+2.44,m.z+3.32)
    }else if(h==='plan'){
      const p=this.merkez
      a.set(X+1.25,this.agacDip.y+8.6,Z-91.6)
      b.set(p.x,p.y+.76,p.z)
      f=this.planNo===1?27:this.planNo===2?72:44
      if(this.planNo===1){a.x=X-4.5;a.y+=1.65;b.x-=1.6;f=22}
      if(this.planNo===2){a.y+=4.5;a.z=Z-91.6}
    }else if(h==='kapandi'){
      const q=this.tuzak[this.nobet]
      a.copy(q.p).add(V(-3.82,2.81,-3.7).applyAxisAngle(YA,q.a))
      b.copy(q.p).y+=1.18;f=49
    }else if(h==='bin'||h==='acil'){
      const q=this.kayik.position
      b.copy(q).y+=.88
      a.set(q.x+(h==='bin'?6:2.45),4.38,q.z-7.55)
    }
    return [f+(dik?18:0),9]
  }
}
for(let k=71;k<=75;k++)sahneEkle(k,Ada)
