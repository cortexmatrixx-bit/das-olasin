// 19. bölümün beş tuzağını elle kurma: ağ, kafes, çamur geçidi, ağaç kovuğu, erzak kulübesinin kapısı.
// TARIF: toplanacak malzemeler, yapım adımları ve çekim. yapi(): parçaların kendisi. Kurulum: fare ya da parmakla yapım.
// Yerel eksen tuzağındır: +Z orman, -Z kamp. Boyu olan her parça kendi X ekseninde uzanır.
import * as T from 'three'
import {HAFIF,birlestir} from './telefon.js'
import {rasgele,us} from './orman.js'
import {PI,V,YA,mix,wrap} from './yapi9.js'
import {clamp} from './dunya.js'
import {uzan,kavra,yasla,yetis,egil,dizCok,sik} from './insan.js'
import {hazir} from './hazir.js'
import * as snd from './ses.js'
const {cos,sin,hypot,atan2,abs,max,min,floor}=Math
const Q=(x=0,y=0,z=0)=>new T.Quaternion().setFromEuler(new T.Euler(x,y,z,'YXZ'))
const kay=(h,dt)=>1-Math.exp(-h*dt)
const SARI=0xffd27a,YESIL=0x9fe07a,KIRMIZI=0xff5a3a
/* malz: toplanan malzeme [ad, yapılacak iş, x, z, tür]. asama: tip (diz, bag, cek, ov, cikar, cak, ger), baslik, yazi */
export const TARIF=[
 {ad:'Balıkçı ağı',malz:[['Eski balık ağı','Eski balıkçı ağını al',-8.5,4.6,'ag'],['Kazıklar','Sivri kazıkları topla',7.4,6.8,'kazik'],['Halat','Kopuk halatı al',9.6,-3.2,'halat']],
  kam:[[-.5,4.1,-5.3],[0,.5,0]],halka:[1.95,1.95],yigin:[2.3,-1.2],
  asama:[{tip:'diz',b:'Ağı yere ger',y:'Ağın dört köşesini çek, kazıklara tak'},
   {tip:'bag',b:'Yırtıkları onar',y:'Yırtığın çevresinde daire çiz, düğümü sık'},
   {tip:'cek',b:'Ağı yukarı çek',y:'Halatı tut, aşağı doğru üst üste çek',kam:[[-5.4,2.3,-5.2],[-.4,1.35,-.2]]},
   {tip:'bag',b:'Halatı bağla',y:'Halatı kazığın çevresinde dolandır',kam:[[-5.1,1.9,-2.7],[-2.2,.85,-.2]]}]},
 {ad:'Ahşap kafes',malz:[['Kalın dallar','Kalın dalları topla',-9.2,2.2,'dal'],['Uzun dallar','Devrilmiş uzun dalları al',-4.8,8.6,'dal'],['İnce çubuklar','İnce çubukları topla',7.8,5.4,'cubuk'],['Sarmaşık','Sağlam sarmaşık kopar',9.1,-3.4,'sarmasik']],
  kam:[[-3.5,3.1,-5.2],[0,.95,0]],halka:[1.72,1.86],yigin:[2.75,-.7],
  asama:[{tip:'diz',b:'İskeleti kur',y:'Önce dört direği dik, sonra kirişleri üstlerine koy'},
   {tip:'bag',b:'Köşeleri bağla',y:'Parlayan köşede daire çiz, sarmaşığı dolandır'},
   {tip:'diz',b:'Duvarları ve tavanı ör',y:'Çubuk duvarları yanlara ve arkaya, kısa olanı tavana koy'},
   {tip:'cek',b:'Kapağı kaldır',y:'Sarmaşığı tut, aşağı doğru üst üste çek'},
   {tip:'diz',b:'Kapağı destekle',y:'Destek dalını kaldırdığın kapağın altına koy'}]},
 {ad:'Çamurlu geçit',malz:[['Yassı tahta','Kürek olacak tahtayı al',-8.2,3.8,'tahta'],['Kova su','Kovaya su doldur',8.8,4.4,'kova'],['Dallar','Uzun dalları topla',4.2,9.2,'dal'],['Kuru yaprak','Kuru yaprak topla',-9.4,-3.1,'yaprak']],
  kam:[[-.6,4.2,-4.6],[0,.1,.15]],halka:[1.95,1.95],yay:2.2,yigin:[2.9,.2],
  asama:[{tip:'ov',b:'Toprağı kaz',y:'Parlayan yerde küreği ileri geri sürt',alet:'kurek'},
   {tip:'ov',b:'Çukura su dök',y:'Kovayı parlayan yerin üstünde tut, gezdir',alet:'kova'},
   {tip:'diz',b:'Dalları üstüne uzat',y:'Uzun dalları çukurun üstündeki yerlerine koy'},
   {tip:'ov',b:'Yaprakla gizle',y:'Parlayan yerlere yaprak serp',alet:'yaprak'},
   {tip:'diz',b:'Geçidi işaretle',y:'Bezli iki çubuğu geçidin iki yanına dik'}]},
 {ad:'Ağaç kovuğu',malz:[['Kabuk levhalar','Dökülmüş kabukları topla',-8.6,4.4,'kabuk'],['Kuşak dalları','İki düz dal al',7.2,7.2,'dal'],['Sarmaşık','Sağlam sarmaşık kopar',9.2,-3.8,'sarmasik'],['Eğrelti','Eğrelti topla',-5.1,8.8,'egrelti']],
  kam:[[-2.5,2.3,-6.4],[.45,.85,-1.2]],cizgi:[-2.45,2.75,-2.32],yigin:[2.75,-2.3],
  asama:[{tip:'cikar',b:'Kovuğun içini boşalt',y:'Çürük dalları ve taşları tutup dışarı çek'},
   {tip:'diz',b:'Kapağı kur',y:'Uzun kabuklar ortaya, kısalar yanlara. Kuşaklar en son'},
   {tip:'bag',b:'Kapağı bağla',y:'Parlayan düğümde daire çiz'},
   {tip:'cek',b:'Kapağı yana yuvarla',y:'Kapağı tut, sola doğru üst üste it',yon:[-1,0]},
   {tip:'diz',b:'Takozu koy',y:'Taşı kapağın altına sıkıştır, geri yuvarlanmasın'},
   {tip:'ov',b:'Kapağı gizle',y:'Parlayan yerlere eğrelti koy',alet:'egrelti'}]},
 {ad:'Erzak kulübesi',malz:[['Eski tahtalar','Kırık tekneden tahta al',-8.4,4.8,'tahta'],['Çiviler','Paslı çivileri ve taşı al',7.8,6.4,'civi'],['Menteşeler','Kösele menteşeleri al',9.3,-2.9,'kosele'],['Halat','Uzun halatı al',-4.6,9.1,'halat']],
  kam:[[-3.4,2.2,-5.4],[-.35,1.05,-.9]],cizgi:[-2.1,2.4,-2.02],yigin:[2.45,-2.2],
  asama:[{tip:'diz',b:'Kapıyı kur',y:'Dört tahtayı yan yana diz, kuşakları ve çaprazı üstüne koy'},
   {tip:'cak',b:'Çivileri çak',y:'Her çiviye üç kez vur'},
   {tip:'diz',b:'Menteşeleri tak',y:'Kösele menteşeleri kapının direğine koy'},
   {tip:'cek',b:'Kapıyı aç',y:'Kapıyı tut, kendine doğru çek',yon:[-.55,.83]},
   {tip:'ger',b:'Halatı çek',y:'Halatın ucunu tut, halkalardan sırayla geçir'}]}
]
function agDokusu(){
  const c=document.createElement('canvas'),n=c.width=c.height=HAFIF?256:512,x=c.getContext('2d'),a=n/16
  x.clearRect(0,0,n,n);x.strokeStyle='#d8bd8c';x.lineWidth=n/150
  for(let i=-16;i<=32;i++){x.beginPath();x.moveTo(i*a,0);x.lineTo(i*a+n,n);x.moveTo(i*a,0);x.lineTo(i*a-n,n);x.stroke()}
  x.lineWidth=n/52;x.strokeStyle='#b08a55';x.strokeRect(n/104,n/104,n-n/52,n-n/52)
  x.globalCompositeOperation='destination-out'
  for(const [u,v] of YIRTIK){x.beginPath();for(let i=0;i<11;i++){const r=n*(i%2?.062:.088),b=i/11*2*PI;x.lineTo(u*n+r*cos(b),(1-v)*n+r*sin(b))}x.fill()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
const YIRTIK=[[.27,.3],[.71,.24],[.5,.53],[.24,.74],[.76,.77]]
const AGN=12
/* parçaları kurar. hepsi yerinde doğar; Kurulum yığına taşır. bitir(): son hâl */
export function yapi(S,q){
  const R=rasgele(1900+q.i),kok=new T.Group(),par=[],Y={kok,par,q,i:q.i};q.gov.add(kok)
  const M=Y.M={kabuk:S.dal19,od:S.M(0xa8764e,{map:S.B.T.tahta}),lif:S.lif,dal:S.bambu,bez:S.bez,maden:S.maden}
  const boru=(g,a,b,r,m,n=7)=>{const e=new T.Mesh(new T.CylinderGeometry(r*.86,r,a.distanceTo(b),n),m);e.position.lerpVectors(a,b,.5);e.quaternion.setFromUnitVectors(YA,b.clone().sub(a).normalize());e.castShadow=e.receiveShadow=true;g.add(e);return e}
  const kutu=(g,x,y,z,w,h,d,m)=>{const e=new T.Mesh(new T.BoxGeometry(w,h,d),m);e.position.set(x,y,z);e.castShadow=e.receiveShadow=true;g.add(e);return e}
  // Düz silindir yerine hafif eğri, budaklı dal.
  const sirik=(g,uz,r,m=M.kabuk,bud=1)=>{const a=V(-uz/2,0,0),o=V(R(-.1,.1)*uz*.3,R(-.5,.5)*r,R(-.5,.5)*r),b=V(uz/2,0,0);boru(g,a,o,r,m);boru(g,o,b,r*.9,m);if(bud)for(let j=0;j<2;j++){const x=R(-.38,.38)*uz;boru(g,V(x,0,0),V(x+.09,R(.06,.1),R(-.05,.05)),r*.35,m,5)}}
  const ek=(as,tur,ad,p,rot,uz,yap,o={})=>{const e=new T.Group();yap(e);e.position.set(...p);e.quaternion.copy(rot);kok.add(e);const w={as,tur,ad,e,uz,p:V(...p),r:rot.clone(),sr:par.length,...o};par.push(w);return w}
  const dik=Q(0,0,PI/2),yan=Q(0,PI/2,0)
  const sarim=(g,p,r,yon=V(1,0,0))=>{const h=new T.Group();for(let j=0;j<4;j++){const e=new T.Mesh(new T.TorusGeometry(r,.014,5,HAFIF?9:14),M.lif);e.position.set((j%2-.5)*.022,(j-1.5)*.02,0);e.rotation.set(j%2?.5:-.5,PI/2+(j-1.5)*.35,0);e.castShadow=true;h.add(e)}h.position.copy(p);h.quaternion.setFromUnitVectors(V(1,0,0),yon);g.add(h);return h}
  Y.dug=[];const dugum=(as,p,r=.1,g=kok,yon)=>{const e=sarim(g,p,r,yon),d={as,p:p.clone(),e,u:0};Y.dug.push(d);return d}
  Y.leke=[];const leke=(as,x,y,z,gor)=>{const d={as,p:V(x,y,z),u:0,gor};Y.leke.push(d);return d}
  const yesil=(g,x,y,z,b)=>{const e=new T.Mesh(S.ot70.e.geometry,S.ot70.e.material);e.position.set(x,y,z);e.rotation.y=R(6.28);e.scale.setScalar(b);e.userData.b=b;g.add(e);return e}
  if(q.i===0){
    // Dört köşesi tutulan ağ. Köşe yerleri her karede verilir, ortası kendi ağırlığıyla sarkar.
    const ag=Y.ag=q.ag=new T.Group();kok.add(ag)
    const geo=new T.PlaneGeometry(1,1,AGN,AGN),mat=Y.agMat=new T.MeshStandardMaterial({map:S.agDoku??=agDokusu(),alphaTest:.42,side:T.DoubleSide,roughness:1})
    const mesh=Y.mesh=new T.Mesh(geo,mat);mesh.castShadow=true;mesh.frustumCulled=false;ag.add(mesh)
    const K=[[-1.4,-1.4],[1.4,-1.4],[-1.4,1.4],[1.4,1.4]]
    K.forEach(([x,z],i)=>ek(1,'kose','Ağ köşesi',[x,.1,z],Q(),.1,g=>{const e=new T.Mesh(new T.TorusGeometry(.05,.016,5,12),M.lif);e.rotation.x=PI/2;g.add(e)}))
    Y.kose=par.slice()
    Y.kazik=K.map(([x,z])=>{const g=new T.Group();boru(g,V(0,-.1,0),V(x*.06,.34,z*.06),.035,M.kabuk);g.position.set(x*1.02,0,z*1.02);kok.add(g);return g})
    // Çekilen halatlar çatallı iki kuru ağacın üstünden geçer.
    Y.cat=[[-1.72,3.02,-1.72],[1.72,3.02,-1.72],[-1.72,3.02,1.72],[1.72,3.02,1.72]].map(p=>V(...p))
    Y.halat=[...Array(8)].map(()=>{const e=new T.Mesh(new T.CylinderGeometry(.013,.013,1,5),M.lif);e.castShadow=true;kok.add(e);return e})
    Y.yama=YIRTIK.map(([u,v])=>{const g=new T.Group();for(let j=-2;j<=2;j++){boru(g,V(-.27,.008,j*.11),V(.27,.008,j*.11),.007,M.lif,4);boru(g,V(j*.11,.012,-.27),V(j*.11,.012,.27),.007,M.lif,4)}g.visible=false;g.userData.uv=[u,v];ag.add(birlestir(g));return g})
    const A=V(),B=V()
    const nok=(u,v,s,c)=>{A.lerpVectors(Y.kose[0].e.position,Y.kose[1].e.position,u);B.lerpVectors(Y.kose[2].e.position,Y.kose[3].e.position,u);A.lerp(B,v);const acik=clamp(Y.kose[0].e.position.distanceTo(Y.kose[3].e.position)/3.96),bol=1-acik;A.y+=bol*(.16*sin(u*23+v*9)+.13*sin(v*27-u*13)+.16)-s*sin(PI*u)*sin(PI*v);A.y=max(A.y,.035+.02*sin(u*40)*sin(v*37));return (c||V()).copy(A)}
    Y.agNok=nok
    Y.agCiz=(s=.3)=>{const P=geo.attributes.position;for(let j=0;j<=AGN;j++)for(let i=0;i<=AGN;i++){const p=nok(i/AGN,j/AGN,s,V());P.setXYZ(j*(AGN+1)+i,p.x,p.y,p.z);geo.attributes.uv.setXY(j*(AGN+1)+i,i/AGN,j/AGN)}P.needsUpdate=true;geo.computeVertexNormals();for(const g of Y.yama)g.position.copy(nok(...g.userData.uv,s)).y+=.012}
    YIRTIK.forEach(([u,v])=>{const d={as:2,p:V((u-.5)*2.8,.1,(v-.5)*2.8),e:new T.Group(),u:0};Y.dug.push(d)})
    const B0=Y.bagKazik=V(-2.75,0,-.2);{const g=new T.Group();boru(g,V(0,-.1,0),V(.02,1.0,0),.062,M.kabuk);g.position.copy(B0);kok.add(g)}
    dugum(4,V(-2.73,.72,-.2),.085,kok,V(1,0,0))
    Y.cekU=u=>{Y.h=u;const h=.1+2.5*u;Y.kose.forEach((w,i)=>{const [x,z]=K[i];w.e.position.set(mix(x,x*1.02,u),h,z)});Y.agCiz(.04+.34*u)}
    Y.halatCiz=()=>{Y.cat.forEach((c,i)=>{const a=Y.kose[i].e.position;tel(Y.halat[i],a,c)});const c=Y.cat[0],hb=V(B0.x+.02,.72,B0.z);tel(Y.halat[4],Y.cat[1],c);tel(Y.halat[5],Y.cat[2],c);tel(Y.halat[6],Y.cat[3],Y.cat[1]);tel(Y.halat[7],c,Y.halatEl||hb)}
  }else if(q.i===1){
    for(const [x,z] of [[-.86,-1],[.86,-1],[-.86,1],[.86,1]])ek(1,'direk','Direk',[x,1.04,z],dik,2.2,g=>sirik(g,2.2,.055),{grup:0})
    for(const z of [-1,1])ek(1,'kiris','Kiriş',[0,2.1,z],Q(),1.98,g=>sirik(g,1.98,.046),{grup:1})
    for(const x of [-.86,.86])ek(1,'kiris','Kiriş',[x,2.03,0],yan,2.28,g=>sirik(g,2.28,.046),{grup:1})
    for(const [x,z] of [[-.86,-1],[.86,-1],[.86,1],[-.86,1]])dugum(2,V(x,2.05,z),.088)
    const orgu=(g,w,h,n,r=.024)=>{for(let j=0;j<n;j++){const x=mix(-w/2+.1,w/2-.1,j/(n-1));boru(g,V(x+R(-.02,.02),-h/2,0),V(x,h/2+R(-.04,.05),0),r,M.dal,6)}for(const y of [-.32*h,.3*h]){const e=new T.Group();sirik(e,w,r*.95,M.kabuk,0);e.position.set(0,y,.035);g.add(e);for(let j=0;j<n;j+=2){const t=new T.Mesh(new T.TorusGeometry(.036,.008,4,8),M.lif);t.position.set(mix(-w/2+.1,w/2-.1,j/(n-1)),y,.02);t.rotation.y=.7;g.add(t)}}birlestir(g)}
    ek(3,'duvar','Uzun duvar',[-.86,1.02,0],Q(0,PI/2,0),1.9,g=>orgu(g,1.92,1.96,7))
    ek(3,'duvar','Uzun duvar',[.86,1.02,0],Q(0,-PI/2,0),1.9,g=>orgu(g,1.92,1.96,7))
    ek(3,'arka','Kısa duvar',[0,1.02,1],Q(),1.6,g=>orgu(g,1.66,1.96,6))
    ek(3,'cati','Tavan',[0,2.14,0],Q(-PI/2,0,0),1.8,g=>orgu(g,1.8,2.1,6))
    const k=Y.kapi=q.kapi=new T.Group();k.position.set(0,2.06,-1.06);kok.add(k)
    {const g=new T.Group();orgu(g,1.58,1.94,6,.027);g.position.y=-1;k.add(g)}
    Y.acik=-1.78;q.kapali={r:[0,0,0],p:[0,2.06,-1.06]}
    Y.cekU=u=>{k.rotation.x=-Y.acik*u}
    /* oyuncu kapağın dönüş alanının yanında durur, sarmaşık ön köşeden aşar */
    Y.cekYer=()=>V(-1.16,1.5,-1.02)
    Y.ipAsma=V(-.86,2.15,-1.04);Y.ipUc=()=>k.localToWorld(V(-.77,-1.9,0))
    ek(5,'destek','Destek dalı',[.74,1.06,-2.55],Q(0,0,PI/2+.03),2.16,g=>sirik(g,2.16,.042))
  }else if(q.i===2){
    const N=[[0,0],[.82,.1],[.34,.78],[-.5,.66],[-.84,-.1],[-.3,-.8],[.56,-.68]]
    Y.oyuk=u=>q.kaz?.(u)
    Y.tumsek=N.map(([x,z],i)=>{const a=i*.9+.35,g=new T.Group();for(let j=0;j<5;j++){const e=new T.Mesh(new T.DodecahedronGeometry(R(.15,.27),0),S.M(0xb08a60,{map:S.B.T.camur,roughness:1}));e.position.set((1.78+R(-.1,.1))*sin(a+j*.17),R(0,.05),(1.78+R(-.12,.12))*cos(a+j*.17));e.rotation.set(R(3),R(3),0);e.scale.y=.5;e.castShadow=e.receiveShadow=true;g.add(e)}birlestir(g);kok.add(g);return g})
    N.forEach(([x,z],i)=>leke(1,x,.06,z,u=>{const g=Y.tumsek[i];g.visible=u>.02;g.scale.setScalar(.4+.6*u);g.position.y=-.2*(1-u)}))
    const su=Y.camur=new T.Mesh(new T.CircleGeometry(1.34,HAFIF?18:32).rotateX(-PI/2),S.M(0xb58250,{map:S.B.T.camur,roughness:.93}));su.receiveShadow=true;kok.add(su)
    Y.suU=u=>{su.visible=u>.01;su.position.y=-.5+.36*u;su.scale.setScalar(.72+.28*u)}
    for(const [x,z] of [[-.5,.3],[.5,.35],[0,-.5]])leke(2,x,-.1,z,()=>Y.suU(Y.leke.filter(d=>d.as===2).reduce((a,d)=>a+d.u,0)/3))
    for(let j=0;j<5;j++)ek(3,'dal','Uzun dal',[0,.1,j*.5-1],Q(0,R(-.1,.1),0),2.9,g=>sirik(g,2.9-.16*abs(j-2),.038))
    Y.yaprak=[];for(let j=0;j<6;j++){const a=j*1.05+.3,x=.78*sin(a),z=.78*cos(a),g=new T.Group();for(let n=0;n<(HAFIF?7:12);n++){const e=new T.Mesh(new T.CircleGeometry(R(.09,.16),5).scale(1,.62,1).rotateX(-PI/2+R(-.3,.3)),S.M(n%3?0x7a5226:0x97682c,{side:T.DoubleSide}));e.position.set(x+R(-.48,.48),.15+R(.05),z+R(-.48,.48));e.rotation.y=R(6.28);e.receiveShadow=true;g.add(e)}birlestir(g);kok.add(g);Y.yaprak.push(g);leke(4,x,.16,z,u=>{g.visible=u>.02;g.scale.y=.2+.8*u;g.position.y=.7*(1-us(0,.9,u))})}
    for(const s of [-1,1])ek(5,'isaret','İşaret çubuğu',[1.62*s,.62,-1.05],dik,1.35,g=>{sirik(g,1.35,.03);const e=new T.Mesh(new T.PlaneGeometry(.2,.3,3,3),M.bez);e.position.set(.46,-.02,.1);e.rotation.set(0,PI/2,.2);e.castShadow=true;g.add(e)},{serbest:1})
  }else if(q.i===3){
    // Kovuğun ağzını tıkayan çürükler.
    const C=[[-.42,.32,-1.25,'d'],[.36,.38,-1.3,'t'],[0,.72,-1.22,'d'],[.5,.86,-1.18,'d'],[-.5,.9,-1.2,'t'],[.04,.3,-1.5,'t']]
    Y.cop=C.map(([x,y,z,t],i)=>{const g=new T.Group();if(t==='d'){sirik(g,1.05,.07);boru(g,V(.1,0,0),V(.3,.26,.06),.03,M.kabuk,5)}else{const e=new T.Mesh(new T.DodecahedronGeometry(.25,0),S.tsM);e.scale.set(1.1,.72,.9);e.castShadow=true;g.add(e)}g.position.set(x,y,z);g.rotation.set(.2,R(-.6,.6),R(-.5,.5));kok.add(g);const s=i%2?1:-1;return{e:g,p:g.position.clone(),uz:t==='d'?.7:.1,son:V(s*(1.95+.27*floor(i/2)),t==='d'?.09:.15,-.6+.42*(i%3)),u:0}})
    const k=Y.kapi=q.kapi=new T.Group(),KY=.96,KZ=-1.46;k.position.set(0,KY,KZ);kok.add(k)
    for(const [x,h,t] of [[0,1.92,'uzun'],[-.4,1.76,'uzun'],[.4,1.76,'uzun'],[-.77,1.16,'kisa'],[.77,1.16,'kisa']])ek(2,t,t==='uzun'?'Uzun kabuk':'Kısa kabuk',[x,KY,KZ],dik,h,g=>{const e=new T.Mesh(new T.CylinderGeometry(.235,.235,h,6,3,true,0,PI).scale(1,1,.3),M.kabuk);e.rotation.set(0,0,PI/2);e.rotation.order='ZXY';e.rotation.y=PI;e.castShadow=e.receiveShadow=true;g.add(e);kutu(g,0,0,.01,h*.985,.37,.035,S.M(0x8a6036))},{grup:0,kapak:1})
    for(const y of [.43,-.43])ek(2,'kusak','Kuşak dalı',[0,KY+y,KZ-.115],Q(),1.72,g=>sirik(g,1.72,.04,M.kabuk,0),{grup:1,kapak:1})
    for(const [x,y] of [[-.4,.43],[.4,.43],[.4,-.43],[-.4,-.43]])dugum(3,V(x,KY+y,KZ-.1),.075,kok,V(1,0,0)).kapak=1
    Y.acikX=2.02;q.kapali={r:[0,0,0],p:[0,KY,KZ]}
    Y.cekU=u=>{k.position.set(Y.acikX*u,KY,KZ);k.rotation.z=-Y.acikX*u/.97}
    Y.cekYer=()=>V(k.position.x-.78,1.05,KZ-.12)
    ek(5,'takoz','Takoz taşı',[1.18,.13,-1.52],Q(),.1,g=>{const e=new T.Mesh(new T.DodecahedronGeometry(.2,0),S.tsM);e.scale.set(1,.75,1);e.rotation.y=.5;e.castShadow=true;g.add(e)},{serbest:1})
    for(const [x,z,b] of [[1.5,-1.85,1.2],[2.1,-1.95,1.45],[2.7,-1.75,1.25],[-1.25,-1.55,1.15]]){const g=new T.Group();yesil(g,0,0,0,b);yesil(g,.16,0,.12,b*.8);g.position.set(x,0,z);kok.add(g);leke(6,x,.3,z,u=>{g.visible=u>.02;g.scale.setScalar(.25+.75*u)})}
  }else{
    const k=Y.kapi=q.kapi=new T.Group(),KX=-1.26,KZ=-.98;k.position.set(KX,0,KZ);kok.add(k)
    for(let j=0;j<4;j++)ek(1,'tahta','Uzun tahta',[KX+.17+j*.285,1.0,KZ],dik,1.92,g=>{/* alt yarı dolu, üst yarı parmaklık: içerideki görünür */kutu(g,-.38,0,0,1.16,.268,.042,M.od);kutu(g,.57,0,0,.76+R(-.03,.03),.1,.036,M.od)},{grup:0,kapak:1})
    for(const y of [.42,1.58])ek(1,'kusak','Kuşak',[KX+.6,y,KZ-.045],Q(),1.12,g=>kutu(g,0,0,0,1.12,.15,.04,M.kabuk),{grup:1,kapak:1})
    ek(1,'capraz','Çapraz tahta',[KX+.6,1.0,KZ-.046],Q(0,0,.8),1.3,g=>kutu(g,0,0,0,1.34,.13,.036,M.kabuk),{grup:2,kapak:1})
    Y.civi=[];for(const y of [1.58,.42])for(const x of [.17,.6,1.03]){const e=new T.Mesh(new T.CylinderGeometry(.022,.014,.1,7).rotateX(PI/2),M.maden);e.position.set(KX+x,y,KZ-.13);kok.add(e);Y.civi.push({as:2,e,p:V(KX+x,y,KZ-.07),n:0,u:0})}
    for(const y of [.42,1.58])ek(3,'mentese','Menteşe',[KX+.02,y+.13,KZ-.06],Q(),.34,g=>{kutu(g,0,0,0,.36,.085,.018,S.M(0x4a2c18));for(const x of [-.13,.13]){const e=new T.Mesh(new T.SphereGeometry(.016,6,4),M.maden);e.position.set(x,0,-.014);g.add(e)}})
    q.kapali={r:[0,0,0],p:[KX,0,KZ]}
    Y.cekU=u=>{k.rotation.y=1.78*u}
    const kol=V(1.1,1.0,-.06);{const e=new T.Mesh(new T.TorusGeometry(.05,.014,5,12),M.maden);e.position.copy(kol);k.add(e)}
    Y.cekYer=()=>kol.clone().applyAxisAngle(YA,k.rotation.y).add(k.position)
    // Kapının kulpundan saklanma yerine giden halat.
    Y.ger=[V(1.1,1.0,-.06).applyAxisAngle(YA,1.78).add(k.position),V(.02,1.72,-1.06),V(.68,1.72,-1.06),V(1.36,1.66,-1.0),V(2.05,.62,-1.3)]
    Y.halka=Y.ger.slice(1).map((p,j)=>{const e=new T.Mesh(new T.TorusGeometry(.055,.014,5,12),M.maden);e.position.copy(p);e.rotation.y=j<3?PI/2:0;kok.add(e);return e})
    boru(kok,V(2.05,-.1,-1.28),V(2.05,.78,-1.28),.055,M.kabuk)
    Y.ipE=[...Array(5)].map(()=>{const e=new T.Mesh(new T.CylinderGeometry(.014,.014,1,5),M.lif);e.castShadow=true;kok.add(e);return e})
    Y.gerCiz=(n,uc)=>Y.ipE.forEach((e,j)=>{e.visible=false;const a=Y.ger[j],b=j<n?Y.ger[j+1]:j===n?uc:null;if(a&&b)tel(e,a,b)})
  }
  Y.tasi=()=>{/* kapıya ait parçalar kapıyla birlikte döner */if(Y.kapi&&!Y.tasindi){Y.tasindi=1;Y.kapi.updateMatrixWorld(true);for(const w of par)if(w.kapak){Y.kapi.attach(w.e);w.kapakta=1}for(const d of Y.dug)if(d.kapak)Y.kapi.attach(d.e);for(const c of Y.civi||[])Y.kapi.attach(c.e)}}
  Y.goster=as=>{ // as: şu anki adım. Öncekiler bitmiş, sonrakiler görünmez
    for(const w of par){w.e.visible=w.as<=as;if(w.as<as&&!w.kapakta){w.e.position.copy(w.p);w.e.quaternion.copy(w.r)}}
    for(const d of Y.dug)d.e.visible=d.as<as
    for(const d of Y.leke){d.u=d.as<as?1:d.as>as?0:d.u;d.gor(d.u)}
    for(const c of Y.civi||[]){c.e.visible=c.as<=as;if(c.as<as){c.u=1;if(!Y.tasindi)c.e.position.z=c.p.z+.004}}
    for(const c of Y.cop||[]){c.u=as>1?1:c.u;if(as>1)c.e.position.copy(c.son)}
    if(Y.ag){Y.kazik.forEach(e=>e.visible=as<3);Y.yama.forEach((e,i)=>e.visible=as>2);Y.halat.forEach(e=>e.visible=as>2);if(as>3)Y.cekU(1);else if(as>1)Y.cekU(0);if(as>2)Y.halatCiz()}
    if(Y.halka){Y.halka.forEach(e=>e.visible=as>=5);if(as>5)Y.gerCiz(4);else Y.gerCiz(-1)}
    if(Y.oyuk)Y.oyuk(Y.leke.filter(d=>d.as===1).reduce((a,d)=>a+d.u,0)/7)
    if(q.i===1)Y.kapi.visible=as>=4
  }
  Y.bitir=()=>{const A=TARIF[q.i].asama;
    for(const w of par)if(!w.kapakta){w.e.position.copy(w.p);w.e.quaternion.copy(w.r)}
    if(Y.ag)for(const w of par)w.e.visible=true
    const n=A.findIndex(a=>a.tip==='cek')+1;Y.cekU?.(0);Y.goster(n);if(Y.kapi)Y.tasi();Y.goster2(99)}
  Y.goster2=as=>{for(const w of par)w.e.visible=true;for(const d of Y.dug)d.e.visible=true;for(const d of Y.leke){d.u=1;d.gor(1)}for(const c of Y.civi||[]){c.e.visible=true;c.u=1}for(const c of Y.cop||[]){c.u=1;c.e.position.copy(c.son)}if(Y.ag){Y.kazik.forEach(e=>e.visible=false);Y.yama.forEach(e=>e.visible=true);Y.halat.forEach(e=>e.visible=true)}if(Y.kapi)Y.kapi.visible=true;Y.cekU?.(1);if(Y.ag)Y.halatCiz();if(Y.halka){Y.halka.forEach(e=>e.visible=true);Y.gerCiz(4)}Y.oyuk?.(1);Y.suU?.(1)}
  const son=Y.bitir
  Y.bitir=()=>{if(Y.tam)return;Y.tam=1;son()
    if(q.i===2){const o=Y.ortu=new T.Group();kok.add(o);for(const e of [...par.filter(w=>w.as===3).map(w=>w.e),...Y.yaprak])o.attach(e)}
    // Duran tuzak az parçayla çizilsin. Hareket edecek gruplar ayrı kalır.
    const ayri=[Y.kapi,Y.ag,Y.ortu].filter(Boolean),sil=[];kok.traverse(e=>{if(!e.visible&&e!==kok)sil.push(e)});for(const e of sil)e.removeFromParent()
    birlestir(kok,e=>ayri.includes(e));if(Y.kapi)birlestir(Y.kapi);if(Y.ortu)birlestir(Y.ortu)}
  return Y
}
const tA=V(),tB=V()
export function tel(e,a,b){tA.copy(b).sub(a);const l=tA.length()||.001;e.visible=true;e.position.copy(a).addScaledVector(tA,.5);e.scale.set(1,l,1);e.quaternion.setFromUnitVectors(YA,tA.divideScalar(l))}
/* kucakta ve ormanda duran malzeme yığını */
export function malzeme(S,tur,no=0){
  const g=new T.Group(),R=rasgele(77+no),b=(a,c,r,m,n=6)=>{const e=new T.Mesh(new T.CylinderGeometry(r*.85,r,a.distanceTo(c),n),m);e.position.lerpVectors(a,c,.5);e.quaternion.setFromUnitVectors(YA,c.clone().sub(a).normalize());e.castShadow=e.receiveShadow=true;g.add(e)}
  const tahta=(x,y,z,w,h,d,m)=>{const e=new T.Mesh(new T.BoxGeometry(w,h,d),m);e.position.set(x,y,z);e.rotation.y=R(-.12,.12);e.castShadow=e.receiveShadow=true;g.add(e);return e}
  const halat=(r,n,m)=>{for(let j=0;j<n;j++){const e=new T.Mesh(new T.TorusGeometry(r+R(-.02,.02),.019,5,16),m);e.rotation.x=PI/2+R(-.14,.14);e.position.set(R(-.02,.02),.03+j*.032,R(-.02,.02));e.castShadow=true;g.add(e)}}
  const ot=(x,z,s)=>{const e=new T.Mesh(S.ot70.e.geometry,S.ot70.e.material);e.position.set(x,0,z);e.rotation.y=R(6.28);e.scale.setScalar(s);g.add(e)}
  if(tur==='ag'){const e=new T.Mesh(new T.SphereGeometry(.34,12,8),new T.MeshStandardMaterial({map:S.agDoku??=agDokusu(),alphaTest:.42,side:T.DoubleSide,roughness:1}));e.scale.set(1.1,.48,.8);e.position.y=.14;e.castShadow=true;g.add(e);const f=e.clone();f.scale.multiplyScalar(.82);f.rotation.y=1;g.add(f);halat(.22,2,S.lif)}
  else if(tur==='kazik')for(let j=0;j<4;j++)b(V(-.32,.05+.05*(j>1),j%2*.1-.05),V(.32,.05+.05*(j>1),j%2*.1-.03),.034,S.kabuk19)
  else if(tur==='halat')halat(.2,4,S.lif)
  else if(tur==='sarmasik')halat(.23,4,S.surgun19)
  else if(tur==='dal')for(let j=0;j<5;j++)b(V(-.62,.06+.08*floor(j/3),(j%3)*.12-.12),V(.62,.06+.08*floor(j/3),(j%3)*.12-.1),R(.036,.05),S.kabuk19)
  else if(tur==='cubuk')for(let j=0;j<9;j++)b(V(-.6,.04+.05*floor(j/4),(j%4)*.06-.09),V(.6,.04+.05*floor(j/4),(j%4)*.06-.08),.02,S.bambu,5)
  else if(tur==='tahta')for(let j=0;j<(no===2?1:4);j++)tahta(0,.03+.045*j,0,1.15,.04,.25,S.od)
  else if(tur==='kabuk')for(let j=0;j<4;j++){const e=tahta(0,.04+.05*j,0,.95,.035,.34,S.kabuk19);e.rotation.x=.1*(j%2)}
  else if(tur==='kosele')for(let j=0;j<2;j++)tahta(0,.02+.025*j,0,.38,.02,.1,S.M(0x4a2c18))
  else if(tur==='civi'){const e=new T.Mesh(new T.DodecahedronGeometry(.11,0),S.tsM);e.position.set(.13,.09,0);e.scale.y=.8;e.castShadow=true;g.add(e);for(let j=0;j<6;j++)b(V(-.16+R(.08),.02,R(-.07,.07)),V(-.05+R(.08),.02,R(-.07,.07)),.011,S.maden,5)}
  else if(tur==='kova')g.add(kovaYap())
  else if(tur==='yaprak')for(let j=0;j<16;j++){const e=new T.Mesh(new T.CircleGeometry(R(.08,.14),5).rotateX(-PI/2),S.M(j%3?0x7a5226:0x97682c,{side:T.DoubleSide}));e.position.set(R(-.26,.26),.04+R(.16)*(1-j/22),R(-.2,.2));e.rotation.set(R(-.5,.5),R(6),0);g.add(e)}
  else for(let j=0;j<4;j++)ot(R(-.18,.18),R(-.12,.12),.62)
  return birlestir(g)
}
function kovaYap(){const e=hazir('wooden_bucket_01'),b=new T.Box3().setFromObject(e),k=.34/(b.max.y-b.min.y);e.scale.setScalar(k);e.position.y=-b.min.y*k;const g=new T.Group();g.add(e);return g}
/* ---------- yapım ---------- */
export class Kurulum{
  constructor(S,q,as=1){
    Object.assign(this,{S,q,t:0,bitti:0,T:TARIF[q.i],iz:null,el:null});this.Y=q.yapi||(q.yapi=yapi(S,q));q.gov.visible=true
    const o=S.o;this.touch=o.touch;this.hm={};for(const [k,c,w] of [['bos',SARI,.24],['ok',YESIL,.6],['yok',KIRMIZI,.55]])this.hm[k]=new T.MeshBasicMaterial({color:c,transparent:true,opacity:w,depthWrite:false})
    this.goz=new T.Mesh(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3)),this.hm.bos);this.goz.frustumCulled=false;this.goz.onBeforeRender=(r,s,c)=>{this.cam=c};q.g.add(this.goz)
    this.hayal=new T.Group();q.g.add(this.hayal)
    this.hal=new T.Mesh(new T.RingGeometry(.1,.125,28),new T.MeshBasicMaterial({color:SARI,transparent:true,depthTest:false,side:T.DoubleSide}));this.dol=new T.Mesh(new T.RingGeometry(.14,.175,36,1,0,.01),new T.MeshBasicMaterial({color:YESIL,transparent:true,depthTest:false,side:T.DoubleSide}))
    this.hal.renderOrder=this.dol.renderOrder=6;this.hal.visible=this.dol.visible=false;q.g.add(this.hal,this.dol);this.halk=[]
    this.alet=new T.Group();q.g.add(this.alet);this.cekIp=new T.Mesh(new T.CylinderGeometry(.014,.014,1,5),S.lif);this.cekIp.visible=false;q.g.add(this.cekIp)
    const m=o.me;this.aci=atan2(this.yer(V(m.x,m.y,m.z)).x,this.yer(V(m.x,m.y,m.z)).z);this.cx=clamp(this.yer(V(m.x,m.y,m.z)).x,...(this.T.cizgi||[-2,2]));this.ui();if(as>1){const n=this.T.asama.findIndex(a=>a.tip==='cek')+1;if(as>n&&n>0){this.Y.cekU?.(0);this.Y.goster(n);this.Y.tasi?.();this.Y.cekU?.(1)}}
    this.basla(as)
  }
  yer(p){return this.q.g.worldToLocal(p)}
  dunya(p){return this.q.g.localToWorld(p.clone())}
  ui(){
    const p=this.p=document.createElement('div');p.id='yapim';p.className='y19';p.innerHTML='<div class="yb"><small></small><b></b><span></span><i><u></u></i></div><p role="status"></p><div class="parmak" hidden></div><button type="button">Sonra bitir</button>';document.body.append(p)
    this.say=p.querySelector('p');this.pr=p.querySelector('.parmak');this.cik=p.querySelector('button')
    p.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;e.preventDefault();if(this.pid!==undefined)return;this.pid=e.pointerId;try{p.setPointerCapture(e.pointerId)}catch{}this.bas(e.clientX,e.clientY)})
    p.addEventListener('pointermove',e=>{if(e.pointerId===this.pid)this.oyn(e.clientX,e.clientY)})
    for(const n of ['pointerup','pointercancel','lostpointercapture'])p.addEventListener(n,e=>{if(e.pointerId===this.pid){this.pid=undefined;this.birak()}})
    p.addEventListener('contextmenu',e=>e.preventDefault());this.cik.onclick=()=>{this.birakti=1}
  }
  soyle(y,r='',s=3){this.say.textContent=y;this.say.className=r;this.sT=this.t+s}
  yaz(){const A=this.T.asama,a=this.A,b=this.p.querySelector('.yb').children;b[0].textContent=this.T.ad+', '+this.as+' / '+A.length;b[1].textContent=a.b;b[2].textContent=a.y;b[3].firstChild.style.transform='scaleX('+(this.as-1+this.pay())/A.length+')'}
  isler(){const Y=this.Y,a=this.as;return this.A.tip==='diz'?Y.par.filter(w=>w.as===a):this.A.tip==='bag'?Y.dug.filter(w=>w.as===a):this.A.tip==='ov'?Y.leke.filter(w=>w.as===a):this.A.tip==='cikar'?Y.cop:this.A.tip==='cak'?Y.civi:[]}
  pay(){const l=this.L,t=this.A.tip;return t==='cek'?this.u:t==='ger'?this.gN/4:l.reduce((a,w)=>a+(w.ok?1:t==='bag'||t==='ov'?abs(w.u):t==='cak'?w.n/3:0),0)/l.length}
  basla(as){
    this.as=as;this.A=this.T.asama[as-1];this.Y.goster(as);this.L=this.isler();this.u=0;this.gN=0;this.gecT=0;this.sonIs=this.t;this.el=null;this.odak=null;this.kuyruk=[];this.hayal.clear();this.alet.clear();this.hal.visible=this.dol.visible=this.cekIp.visible=false
    const t=this.A.tip,[yx,yz]=this.T.yigin
    for(const w of this.L){w.ok=0;if(t==='bag'||t==='ov')w.u=0;if(t==='cak'){w.n=0;w.u=0;w.e.visible=true;w.e.position.z=w.p.z-.06}}
    if(t==='ov')for(const w of this.L)w.gor(0)
    if(t==='diz'){
      const kose=this.L[0].tur==='kose',R=rasgele(as*7+this.q.i),sr=this.L.slice().sort((a,b)=>(a.grup||0)-(b.grup||0)||R()-.5)
      sr.forEach((w,j)=>{
        if(kose){w.yp=V((w.p.x>0?.22:-.22)+.1,.14,(w.p.z>0?.2:-.2));w.yr=Q()}
        else{w.yp=V(yx+(j%2)*.13,.06+.085*floor(j/4)+.02*(j%2),yz+(j%4)*.24-.3);w.yr=/duvar|arka|cati/.test(w.tur)?Q(-PI/2,0,0):Q(0,.28*((j%3)-1)+PI/2*(this.T.cizgi?0:1),0);if(/duvar|arka|cati/.test(w.tur)){w.yp.set(yx+.5,.06+.09*j,yz);}}
        w.e.position.copy(w.yp);w.e.quaternion.copy(w.yr)
        // Boş yerin ışıklı izi parçanın kendi biçimidir.
        w.h=new T.Group();w.h.position.copy(w.p);w.h.quaternion.copy(w.r)
        if(kose){const e=new T.Mesh(new T.TorusGeometry(.13,.028,6,24).rotateX(PI/2),this.hm.bos);w.h.add(e)}
        else w.e.updateMatrixWorld(true),w.e.traverse(e=>{if(!e.isMesh)return;const h=new T.Mesh(e.geometry,this.hm.bos);h.applyMatrix4(w.e.matrixWorld.clone().invert().multiply(e.matrixWorld));h.renderOrder=3;w.h.add(h)})
        this.hayal.add(w.h)
      })
      if(kose)this.Y.agCiz(.02)
    }
    if(t==='cikar')for(const w of this.L){w.e.position.copy(w.p)}
    if(t==='ov'){
      const a=this.A.alet,g=this.alet
      if(a==='kurek'){const s=new T.Mesh(new T.CylinderGeometry(.02,.024,1.05,7),this.S.kabuk19),b=new T.Mesh(new T.BoxGeometry(.24,.32,.03),this.S.od);s.position.y=.72;b.position.y=.12;s.castShadow=b.castShadow=true;g.add(s,b)}
      else if(a==='kova')g.add(kovaYap())
      else g.add(malzeme(this.S,a,3))
    }
    if(t==='cak'){const e=new T.Mesh(new T.DodecahedronGeometry(.085,0),this.S.tsM);e.scale.set(1,.8,1.15);e.castShadow=true;this.alet.add(e)}
    this.alet.visible=false;this.yaz();this.soyle(this.A.y,'',5)
  }
  /* ekrandaki yer. Kamera daha çizmediyse null */
  ekran(p){const c=this.cam;if(!c)return null;const v=this.dunya(p).project(c);return v.z>1?null:[(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}
  /* imlecin gösterdiği yer: parçanın son bilinen derinliğinde, kameraya dik düzlemde */
  isaret(x,y,der){const c=this.cam;if(!c)return null;const n=V(x/innerWidth*2-1,1-y/innerHeight*2,.5).unproject(c).sub(c.position).normalize(),ile=c.getWorldDirection(V()),w=this.dunya(der).sub(c.position).dot(ile);const p=c.position.clone().addScaledVector(n,w/max(.1,n.dot(ile)));p.y=max(p.y,this.q.p.y+.07);return this.yer(p)}
  yakin(l,x,y,r){let en=r,s=null;for(const w of l){const nk=w.uz>.5&&w.e?[-.36,-.18,0,.18,.36].map(k=>V(w.uz*k,0,0).applyQuaternion(w.e.quaternion).add(w.e.position)):[w.e&&this.A.tip!=='bag'&&this.A.tip!=='cak'?w.e.position:w.p];for(const p of nk){const e=this.ekran(p);if(!e)continue;const d=hypot(e[0]-x,e[1]-y);if(d<en){en=d;s=w}}}return s}
  olcu(){return min(innerWidth,innerHeight*1.5)}
  get grup(){const l=this.L.filter(w=>!w.ok&&!w.gel);return l.length?min(...l.map(w=>w.grup||0)):0}
  yuva(w,x,y){
    // Elindekinin yerine en yakın boş iz. Aynı türden olan önce gelir.
    let en=this.olcu()*.13,s=null;for(const v of this.L){if(v.ok||v.gel)continue;let d=1e9;for(const k of v.uz>.5?[-.25,0,.25]:[0]){const e=this.ekran(V(v.uz*k,0,0).applyQuaternion(v.r).add(v.p));if(e)d=min(d,hypot(e[0]-x,e[1]-y))}d+=v.tur===w.tur?0:this.olcu()*.05;if(d<en){en=d;s=v}}return s
  }
  hata(w,v){if((w.grup||0)>this.grup)return({kiris:'Önce dört direği dik',kusak:'Önce alttaki parçaları bitir',capraz:'Çapraz tahta en son gelir'})[w.tur]||'Önce alttakileri bitir';if(v.tur!==w.tur)return v.ad+' oraya gelir. Elindeki: '+w.ad.toLocaleLowerCase('tr-TR');return ''}
  bas(x,y){
    if(this.gecT||this.bitti)return;this.sonIs=this.t;this.x=x;this.y=y;const t=this.A.tip,o=this.olcu()
    if(t==='diz'||t==='cikar'){const w=this.yakin(this.L.filter(w=>!w.ok&&!w.gel),x,y,o*(this.touch?.13:.09));if(w){this.el=w;this.hed=w.e.position.clone();snd.play(t==='diz'?'o_dal':'o_citir',.3,1.3)}else this.soyle(t==='diz'?'Yandaki yığından bir parça tut':'Kovuğun ağzındaki çürüklerden birini tut')}
    else if(t==='bag'){const w=this.L.find(w=>!w.ok);this.tut=1;if(w)w.a=undefined;this.cevir(x,y)}
    else if(t==='cek'){this.tut=1;this.vurus=0}
    else if(t==='ov')this.tut=1
    else if(t==='cak'){const w=this.yakin(this.L.filter(w=>!w.ok),x,y,o*.11);if(w&&!this.vurT){this.vur=w;this.vurT=.001}else if(!w)this.soyle('Parlayan çivinin başına vur')}
    else if(t==='ger'){const e=this.ekran(this.uc||this.Y.ger[this.gN]);if(e&&hypot(e[0]-x,e[1]-y)<o*.15){this.tut=1}else this.soyle('Halatın ucunu tut')}
  }
  cevir(x,y){
    const w=this.L.find(w=>!w.ok),e=w&&this.ekran(w.p);if(!e)return;const dx=x-e[0],dy=y-e[1],d=hypot(dx,dy),o=this.olcu();if(d>o*.3){w.a=undefined;return}if(d<o*.012)return
    const a=atan2(-dy,dx);if(w.a!==undefined){w.u=clamp(w.u+wrap(a-w.a)/(2*PI)*.72,-1,1);const s=floor(abs(w.u)*6);if(s!==w.s){w.s=s;snd.play('o_gicirti',.2,1.2+s*.07)}}w.a=a;this.sonIs=this.t
    if(abs(w.u)>=1){w.ok=1;w.e.visible=true;this.tamam(w)}
  }
  oyn(x,y){
    const px=this.x,py=this.y,n=min(14,Math.ceil(hypot(x-px,y-py)/14))||1,t=this.A.tip;this.x=x;this.y=y
    if(this.el||this.tut)this.sonIs=this.t
    if(t==='bag'&&this.tut)for(let i=1;i<=n;i++)this.cevir(mix(px,x,i/n),mix(py,y,i/n))
    if(t==='cek'&&this.tut){const [a,b]=this.A.yon||[0,1],d=((x-px)*a+(y-py)*b)/this.olcu(),izin=.52-this.vurus;if(d>0&&izin>0){const k=min(d,izin);this.vurus+=k;this.u=min(1,this.u+k*.42);this.Y.cekU(this.u);if(floor(this.u*16)!==this.cS){this.cS=floor(this.u*16);snd.play(this.q.i===3?'o_kir':'o_makara',.25,.9+this.u*.3)}if(izin-k<.01&&!this.dedi){this.dedi=1;this.soyle('Bırak, yeniden tutup bir daha çek')}if(this.u>=1)this.tamam()}}
    if(t==='ov'&&this.tut){for(const w of this.L){if(w.ok)continue;const e=this.ekran(w.p);if(!e||hypot(e[0]-x,e[1]-y)>this.olcu()*.1)continue;if(this.A.alet!=='kova'){w.u=min(1,w.u+hypot(x-px,y-py)/this.olcu()/(this.A.alet==='kurek'?.62:.34));this.leke(w)}break}}
  }
  leke(w){w.gor(w.u);const s=floor(w.u*4);if(s!==w.s){w.s=s;snd.play(this.A.alet==='kurek'?'o_kir':this.A.alet==='kova'?'o_su':'d_yaprak',.3,.9+s*.06)}if(this.A.alet==='kurek')this.Y.oyuk(this.L.reduce((a,d)=>a+d.u,0)/this.L.length);if(w.u>=1&&!w.ok){w.ok=1;this.tamam(w)}}
  birak(){
    this.tut=0;const w=this.el,t=this.A.tip;this.el=null;this.sonIs=this.t;if(!w)return
    if(t==='cikar'){const p=w.e.position;if(hypot(p.x,p.z+1.2)>1.15||p.z<-2.1){w.gel=1;w.pg=w.son;w.rg=w.e.quaternion.clone();this.odak=w}else{w.don=.4;this.soyle('Biraz daha dışarı çek')}return}
    const v=this.yuva(w,this.x,this.y);if(!v){w.don=1;return}
    const h=this.hata(w,v);if(h){this.soyle(h,'kotu',3.2);snd.play('o_citir',.5,.8);w.don=1;this.yanlis=(this.yanlis||0)+1;return}
    if(v!==w){const a={p:w.p,r:w.r,h:w.h};w.p=v.p;w.r=v.r;w.h=v.h;Object.assign(v,a)} /* aynı türden iki parça yer değiştirir */
    w.gel=1;w.pg=w.p;w.rg=w.r;this.odak=w
  }
  tamam(w){
    snd.play('kalp_al',.13,1.25);if(this.A.tip==='diz')snd.play('o_dal',.5);this.S.adimKur?.();this.yaz();this.yanlis=0
    const t=this.A.tip,bit=t==='cek'?this.u>=1:t==='ger'?this.gN>=4:this.L.every(w=>w.ok);if(bit&&!this.gecT){this.gecT=this.t+.85;this.soyle(this.as===this.T.asama.length?this.T.ad+' hazır!':'Oldu!','iyi')}
  }
  ileri(){
    this.gecT=0;const t=this.A.tip;if(t==='bag'&&this.Y.yama)this.Y.yama.forEach(e=>e.visible=true)
    const sonra=this.T.asama[this.as];if(sonra?.tip==='cek')this.Y.tasi?.()
    if(!sonra){this.bitti=1;this.hayal.clear();this.alet.visible=this.cekIp.visible=this.hal.visible=this.dol.visible=false;return}
    this.basla(this.as+1);this.S.isaretle()
  }
  /* oyuncunun eli nereye gidecek */
  elYeri(){
    const t=this.A.tip,Y=this.Y
    if(t==='diz'||t==='cikar'){const w=this.el||this.odak;return w?w.e.position:null}
    if(t==='bag'){const w=this.L.find(w=>!w.ok)||this.L.at(-1);return w.p}
    if(t==='cek')return this.q.i===0?V(-2.42,1.4-.34*((this.vurus||0)/.52)*(this.tut?1:0),-.5):Y.cekYer()
    if(t==='ov'){const w=this.L.find(w=>!w.ok)||this.L.at(-1);return this.tut&&this.hedA?this.hedA:w.p}
    if(t==='cak')return (this.vur||this.L.find(w=>!w.ok)||this.L.at(-1)).p
    return this.uc||Y.ger[this.gN]
  }
  adim(dt){
    const S=this.S,o=S.o,m=o.me;this.t+=dt;const t=this.t,tip=this.A.tip,nb=.5+.5*sin(t*4.5)
    if(this.sT&&t>this.sT){this.sT=0;this.say.textContent=''}
    if(this.gecT&&t>this.gecT){this.ileri();return}
    // Parça imlecin yerine gider ama elden kopmaz: oyuncu yetişene kadar bekler.
    const E=this.el;if(E&&this.cam){const v=tip==='diz'?this.yuva(E,this.x,this.y):null,der=v&&!this.hata(E,v)?v.p:tip==='cikar'?V(0,.7,-2.2):V(this.T.yigin[0]*.45,.75,this.T.cizgi?this.T.cizgi[2]+.45:0),p=this.isaret(this.x,this.y,der);if(p){p.y=clamp(p.y,.1,2.5);if(E.tur==='kose')p.y=.32;this.hed.copy(p)}this.odak=E}
    const el=this.elYeri(),c=this.T.cizgi
    // Ayakta durulacak yer: halkada ya da duvar önündeki çizgide.
    const once=V(m.x,0,m.z);let stx,stz,uzakEl=0
    if(el){
      if(c){const h=clamp(el.x+(this.T.kam[0][0]<0?1:-1)*(tip==='cak'?.3:.52),c[0],c[1]);this.cx+=clamp(h-this.cx,-2.6*dt,2.6*dt);uzakEl=abs(h-this.cx)}
      else{const Y=this.T.yay||9,h=clamp(atan2(el.x/this.T.halka[0],el.z/this.T.halka[1]),-Y,Y),f=this.T.yay?h-this.aci:wrap(h-this.aci),r=this.T.halka[0],hz=(hypot(el.x,el.z)<.35?0:2.7/r)*dt;this.aci+=clamp(f,-hz,hz);uzakEl=abs(f)*r*(hz?1:0)}
    }
    if(c){stx=this.cx;stz=c[2]+(tip==='cak'?.3:0)}else{stx=this.T.halka[0]*sin(this.aci);stz=this.T.halka[1]*cos(this.aci)}
    const st=this.dunya(V(stx,0,stz)),dx=st.x-m.x,dz=st.z-m.z,dl=hypot(dx,dz),ad=min(dl,2.9*dt);if(dl>.0005){m.x+=dx/dl*ad;m.z+=dz/dl*ad}m.y=S.kumY(m.x,m.z)
    const hz=hypot(m.x-once.x,m.z-once.z)/(dt||1);this.hz=(this.hz||0)+(hz-(this.hz||0))*kay(12,dt);o.yurudu(dt,this.hz>.12?this.hz:0)
    if(el){const w=this.dunya(el),b=this.hz>.8&&dl>.3?atan2(dx,dz):atan2(w.x-m.x,w.z-m.z);if(hypot(w.x-m.x,w.z-m.z)>.12)m.yaw+=wrap(b-m.yaw)*kay(9,dt)}
    const yetisti=uzakEl<(tip==='ov'?1:.34)&&dl<.4
    // Parçaların hareketi.
    if(tip==='diz'||tip==='cikar'){for(const w of this.L){if(w.ok)continue;const p=w.e.position,q=w.e.quaternion
      if(w===E){const g=this.kol(w),h=this.hed.clone(),fark=h.clone().sub(g),u=fark.length(),en=.62+(w.uz>.5?.25:0);if(u>en)h.copy(g).addScaledVector(fark,en/u);p.lerp(h,kay(14,dt));if(tip==='diz')q.slerp(w.r,kay(9,dt))}
      else if(w.gel){if(yetisti||w.gel>1){w.gel+=dt*2.1;const k=us(1,2,w.gel);w.p0??=p.clone();w.r0??=q.clone();p.lerpVectors(w.p0,w.pg,k);p.y+=.12*sin(PI*k);q.slerpQuaternions(w.r0,w.rg,k);if(w.gel>=2){p.copy(w.pg);q.copy(w.rg);w.ok=1;w.gel=0;w.p0=w.r0=null;if(w.h)w.h.visible=false;if(this.odak===w)this.sonOdak=t;this.tamam(w)}}else{const g=this.kol(w);if(g.distanceTo(p)>.9)p.lerp(g,kay(9,dt))}}
      else if(w.don){w.don-=dt;const hp=tip==='diz'?w.yp:w.p;p.lerp(hp,kay(9,dt));if(tip==='diz')q.slerp(w.yr,kay(9,dt));if(w.don<=0){w.don=0;p.copy(hp);if(tip==='diz')q.copy(w.yr);if(this.odak===w&&!this.el)this.odak=null}}}
      if(this.Y.ag&&tip==='diz')this.Y.agCiz(.02)
      if(tip==='diz'){const v=E&&this.yuva(E,this.x,this.y),kt=v&&this.hata(E,v),gr=this.grup,bek=t-this.sonIs>7||(this.yanlis||0)>1;for(const w of this.L){if(!w.h||w.ok||w.gel){if(w.h&&w.ok)w.h.visible=false;continue}w.h.visible=(w.grup||0)===gr||w===v;const mt=w===v?kt?this.hm.yok:this.hm.ok:E&&E.tur===w.tur&&(bek||nb>.5)?this.hm.ok:this.hm.bos;for(const h of w.h.children)h.material=mt}this.hm.bos.opacity=.2+.12*nb}}
    if(tip==='cek'){if(!this.tut&&this.u>0&&this.u<1&&t-this.sonIs>1.2){this.u=max(0,this.u-.035*dt);this.Y.cekU(this.u)}
      if(this.Y.ag){this.Y.halatEl=V(-2.42,el.y-.1,-.5);this.Y.halatCiz()}
      if(this.q.i===1){if(this.tut)el.y-=.34*((this.vurus||0)/.52);tel(this.cekIp,el,this.Y.ipAsma);this.cekIp2||(this.cekIp2=this.cekIp.clone(),this.q.g.add(this.cekIp2));this.cekIp2.visible=this.cekIp.visible;tel(this.cekIp2,this.Y.ipAsma,this.yer(this.Y.ipUc()))}else if(this.cekIp2)this.cekIp2.visible=false}
    if(this.cekIp2&&tip!=='cek')this.cekIp2.visible=false
    if(tip==='bag'&&this.q.i===0&&this.as===4){this.Y.halatEl=V(el.x,el.y+.02,el.z);this.Y.halatCiz()}
    if(tip==='ov'){
      const w=this.L.find(w=>!w.ok)||this.L.at(-1);this.alet.visible=!this.gecT
      const hp=this.tut&&this.cam?this.isaret(this.x,this.y,w.p):null;if(hp){const r=hypot(hp.x,hp.z);if(!c&&r>1.3){hp.x*=1.3/r;hp.z*=1.3/r}hp.y=w.p.y}this.hedA=hp
      const g=(hp||w.p).clone(),sur=this.tut?.05*sin(t*13):0,al=this.A.alet
      if(al==='kurek'){const k=this.yer(V(m.x,m.y+1.05,m.z)).sub(g);k.y=max(.5,k.y);g.addScaledVector(k.clone().setY(0).normalize(),sur);this.alet.position.lerp(g,kay(16,dt));this.alet.quaternion.slerp(new T.Quaternion().setFromUnitVectors(YA,k.normalize()),kay(14,dt));this.sap=k}
      else{const k=this.yer(V(m.x,m.y,m.z)).sub(g).setY(0),l=k.length()||1,yk=al==='kova'?.72:.42;g.addScaledVector(k,min(1,max(0,l-.5)/l)*(al==='egrelti'?.3:.62));g.y=max(0,w.p.y)+yk-(this.tut?.06:0);this.alet.position.lerp(g,kay(13,dt));const egim=al==='kova'&&this.tut?1.15:0;this.egim=(this.egim||0)+(egim-(this.egim||0))*kay(6,dt);k.normalize();this.alet.quaternion.setFromAxisAngle(V(-k.z,0,k.x).normalize(),this.egim)}
      if(al==='kova'&&this.tut&&this.cam){for(const w of this.L){if(w.ok)continue;const e=this.ekran(w.p);if(e&&hypot(e[0]-this.x,e[1]-this.y)<this.olcu()*.13&&yetisti&&this.egim>.7){w.u=min(1,w.u+dt/1.25);this.leke(w);o.puff?.(this.dunya(this.alet.position.clone().setY(.25)),HAFIF?1:2,.35,0x9fc4d6,7,.3);break}}}
    }
    if(tip==='cak'){const w=this.vur;this.alet.visible=!this.gecT;const h=(w||this.L.find(w=>!w.ok)||this.L.at(-1)).p;let geri=.16;if(this.vurT&&w&&(yetisti||this.vurT>.01)){this.vurT+=dt;const u=this.vurT/.3;geri=u<.55?.16+.12*sin(u/.55*PI/2):mix(.28,.045,us(.55,.8,u));if(u>.8&&!w.degdi){w.degdi=1;w.n++;w.e.position.z=w.p.z-.06+.0213*w.n;snd.play('d_vur'+w.n%2,.38,1.5);if(w.n>=3){w.ok=1;this.tamam(w)}else this.yaz()}if(u>=1.15){w.degdi=0;this.vurT=0;if(w.ok)this.vur=null}}
      this.alet.position.lerp(V(h.x,h.y+.02,h.z-geri),this.vurT>.01?1:kay(14,dt))}
    if(tip==='ger'){const G=this.Y.ger,n=this.gN;if(!this.uc)this.uc=G[n].clone();if(this.tut&&n<4){const hp=this.isaret(this.x,this.y,G[n+1]);if(hp){const g=this.kol({uz:0}),f=hp.sub(g),u=f.length();this.uc.lerp(u>.72?g.clone().addScaledVector(f,.72/u):g.clone().add(f),kay(13,dt))}const e=this.ekran(G[n+1]);if(e&&hypot(e[0]-this.x,e[1]-this.y)<this.olcu()*.075&&yetisti&&this.uc.distanceTo(G[n+1])<.45){this.gN++;this.uc.copy(G[n+1]);snd.play('o_makara',.35,1+.1*n);this.tamam()}}else this.uc.lerp(G[min(4,n)].clone().add(n<4?V(0,-.16,-.05):V()),kay(5,dt));this.Y.gerCiz(this.gN,this.gN<4?this.uc:null)}
    // Çevirme halkası ve sıradaki yeri gösteren ışık.
    const w=tip==='bag'?this.L.find(w=>!w.ok):null,is=this.gecT?[]:tip==='ov'||tip==='cak'?this.L.filter(w=>!w.ok).map(w=>w.p):tip==='ger'?this.Y.ger.slice(this.gN+1,this.gN+2):tip==='cek'?[el]:w?[w.p]:[]
    while(this.halk.length<is.length){const e=this.hal.clone();e.visible=true;this.halk.push(e);this.q.g.add(e)}
    this.halk.forEach((e,i)=>{e.visible=i<is.length;if(!e.visible||!this.cam)return;e.position.copy(is[i]);e.scale.setScalar((tip==='ov'?1.7:tip==='cak'?.55:1)*(1+.16*nb));this.bak(e)})
    this.dol.visible=!!w&&abs(w.u)>.01&&!this.gecT;if(this.dol.visible&&this.cam){this.dol.position.copy(w.p);this.bak(this.dol);this.dol.geometry.dispose();this.dol.geometry=new T.RingGeometry(.14,.175,36,1,PI/2,max(.01,abs(w.u)*2*PI));this.dol.scale.set(w.u<0?-1:1,1,1);this.dol.material.side=T.DoubleSide;w.e.visible=abs(w.u)>.3;w.e.children.forEach((e,i)=>e.visible=abs(w.u)>.25*(i+.8))}
    // Bir süre iş yapılmazsa parmak izi sıradaki hareketi gösterir.
    const ip=t-this.sonIs>5&&!this.gecT&&!this.birakti?this.ipucu():null;this.pr.hidden=!ip;if(ip){const u=(t*.55)%1,k=us(.1,.8,u);let x=mix(ip.a[0],ip.b[0],k),y=mix(ip.a[1],ip.b[1],k);if(ip.cember){x=ip.a[0]+ip.cember*cos(-u*2*PI);y=ip.a[1]+ip.cember*sin(-u*2*PI)}this.pr.style.transform='translate('+x+'px,'+y+'px) scale('+(ip.vur?1-.25*abs(sin(u*PI*3)):1)+')'}
  }
  bak(e){e.quaternion.copy(this.q.g.getWorldQuaternion(new T.Quaternion()).invert().multiply(this.cam.quaternion))}
  /* sıradaki hareket, ekran noktalarıyla: deneme botu da bunu izler */
  ipucu(){
    const t=this.A.tip,o=this.olcu(),E=p=>p&&this.ekran(p)
    if(t==='diz'){const g=this.grup,w=this.L.find(w=>!w.ok&&!w.gel&&!w.don&&(w.grup||0)===g);if(!w)return null;const a=E(w.e.position),b=E(w.p);return a&&b&&{a,b}}
    if(t==='cikar'){const w=this.L.filter(w=>!w.ok&&!w.gel&&!w.don).sort((a,b)=>a.p.z-b.p.z)[0],a=w&&E(w.e.position),b=w&&E(V(w.son.x*.9,.5,-2.5));return a&&b&&{a,b}}
    if(t==='bag'){const w=this.L.find(w=>!w.ok),a=w&&E(w.p);return a&&{a,b:a,cember:o*.1}}
    if(t==='cek'){const a=E(this.elYeri()),[x,y]=this.A.yon||[0,1];return a&&{a,b:[a[0]+x*o*.3,a[1]+y*o*.3]}}
    if(t==='ov'){const w=this.L.find(w=>!w.ok),a=w&&E(w.p);return a&&{a:[a[0]-o*.05,a[1]],b:[a[0]+o*.05,a[1]],sur:1}}
    if(t==='cak'){const w=this.L.find(w=>!w.ok),a=w&&E(w.p);return a&&{a,b:a,vur:1}}
    if(this.gN>3)return null;const a=E(this.uc||this.Y.ger[this.gN]),b=E(this.Y.ger[this.gN+1]);return a&&b&&{a,b}
  }
  /* göğsün önü: elde tutulan parça buradan uzağa gidemez */
  kol(w){const m=this.S.o.me;return this.yer(V(m.x+.34*sin(m.yaw),m.y+1.12,m.z+.34*cos(m.yaw)))}
  kam(a,b){const k=this.A.kam||this.T.kam;this.ka??=V(...k[0]);this.kb??=V(...k[1]);const s=kay(2.6,this.S.dt19||.016);this.ka.lerp(V(...k[0]),s);this.kb.lerp(V(...k[1]),s);a.copy(this.dunya(this.ka));b.copy(this.dunya(this.kb));return 52}
  poz(J){
    const el=this.bitti?null:this.elYeri(),m=this.S.o.me;if(!el)return
    const tip=this.A.tip,t=this.t,yr=p=>this.dunya(p).sub(V(m.x,m.y,m.z)).applyAxisAngle(YA,-m.yaw),h=yr(el)
    const bos=(tip==='diz'||tip==='cikar')&&!this.el&&!this.L.some(w=>w.gel||w.don)
    const w=bos?0:us(1.25,.8,hypot(h.x,h.z)),al=this.w=(this.w||0)+(w-(this.w||0))*kay(10,this.S.dt19||.016);if(al<.02)return
    const alcak=us(.95,.35,h.y)*(this.hz>.5?.25:1);this.cok=(this.cok||0)+(alcak-(this.cok||0))*kay(7,this.S.dt19||.016);const ck=this.cok*al;if(ck>.01){dizCok(J,ck,.28);egil(J,.3*ck,0,.3)}
    const iki=[[7,1],[11,-1]]
    if(tip==='ov'&&this.A.alet==='kurek'&&this.sap){const s=this.alet.quaternion,a=V(0,1,0).applyQuaternion(s),p=k=>yr(this.alet.position.clone().addScaledVector(a,k)),u=p(1).sub(p(0)).normalize(),L=[[7,p(.62)],[11,p(1.02)]];yetis(J,L,al);for(const [j,q] of L)kavra(J,j,q,u,al);return}
    if(tip==='ov'){const c=yr(this.alet.position),L=iki.map(([j,s])=>[j,c.clone().add(V(.16*s,this.A.alet==='kova'?.19:.06,-.02))]);yetis(J,L,al);for(const [j,q] of L)yasla(J,j,q,V(j===7?-1:1,0,0),V(0,.1,1),al);return}
    if(tip==='cak'){const c=yr(this.alet.position);yetis(J,[[11,c]],al);yasla(J,11,c.clone().add(V(0,0,-.07)),V(0,-.15,1).normalize(),V(0,1,.1),al);const k=yr(el);uzan(J,7,V(k.x+.12,k.y-.16,k.z-.05),V(1,-.5,0),al*.8,true);return}
    if(tip==='cek'&&this.q.i===0){const a=.5+.5*sin(t*3),L=[[7,h.clone().add(V(0,.16,0))],[11,h.clone().add(V(0,-.14,0))]];yetis(J,L,al);for(const [j,q] of L)kavra(J,j,q,V(0,1,0),al);return}
    if(tip==='cek'&&this.q.i===3){const L=iki.map(([j,s])=>[j,h.clone().add(V(0,.17*s,0))]);yetis(J,L,al);const n=yr(el.clone().add(V(1,0,0))).sub(h).normalize();for(const [j,q] of L)yasla(J,j,q,n,V(0,1,0),al);return}
    if(tip==='cek'||tip==='ger'){const L=iki.map(([j,s])=>[j,h.clone().add(V(.03*s,.07*s,0))]);yetis(J,L,al);for(const [j,q] of L)kavra(J,j,q,V(0,1,0),al);return}
    if(tip==='bag'){const a=t*(this.tut?9:2),r=this.tut?.07:.035,L=iki.map(([j,s])=>[j,h.clone().add(V(.07*s+r*cos(a+(s>0?0:PI)),r*sin(a+(s>0?0:PI)),-.05))]);yetis(J,L,al);for(const [j,q] of L)uzan(J,j,q,V(j===7?1:-1,-.6,-.2),al,true);sik(J,al,.8);return}
    // Elde parça: gövdeye en yakın iki noktasından kavra.
    const p=this.el||this.odak,e=p?.e;if(!e)return
    if(p.uz<.5||p.tur==='mentese'){const L=iki.map(([j,s])=>[j,h.clone().add(V((p.tur==='kose'?.05:.19)*s,0,-.02))]);yetis(J,L,al);for(const [j,q] of L)yasla(J,j,q,V(j===7?-1:1,0,0),V(0,.05,1),al);return}
    const ek=V(1,0,0).applyQuaternion(e.quaternion),u=yr(e.position.clone().add(ek)).sub(h).normalize(),gg=V(0,1.1,.3),orta=clamp(gg.clone().sub(h).dot(u),-p.uz*.32,p.uz*.32),ar=min(.23,p.uz*.2),sg=abs(u.x)>.35?Math.sign(u.x):-Math.sign(u.y||1)*-1
    const L=iki.map(([j,s])=>[j,h.clone().addScaledVector(u,orta+ar*s*sg)]);yetis(J,L,al);const yb=abs(u.y)>.7?u.clone().multiplyScalar(Math.sign(u.y)):null;for(const [j,q] of L)kavra(J,j,q,yb||u.clone().multiplyScalar((j===7?-1:1)*Math.sign(u.x||1)),al,abs(u.y)>.7?undefined:V(0,1,.15))
  }
  kapat(){this.p.remove();this.hayal.removeFromParent();this.alet.removeFromParent();this.hal.removeFromParent();this.dol.removeFromParent();this.cekIp.removeFromParent();this.cekIp2?.removeFromParent();for(const e of this.halk)e.removeFromParent();this.goz.removeFromParent();this.Y.halatEl=null;for(const k in this.hm)this.hm[k].dispose()}
}
