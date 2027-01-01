// Rocketbox tayfası. Adam yerel +Z yönünde çalışır, gemi ve batış kendi dönüşlerini g'ye verir.
import * as T from 'three';
import {Adam} from './eskiya.js';
import {REST, uzan, elCevir, tutus, on} from './insan.js';
import {hazir} from './hazir.js';

const adlar=['kp','ks1','ks2','ks3','ks4'], V=(...a)=>new T.Vector3(...a);
const {sin,cos,PI}=Math;
let kisiler, isik;
export function korsanYukle(o,U){
  isik=U;
  return kisiler??=Promise.all(adlar.map(k=>o.kisiYukle(k,true))).then(a=>{
    a.forEach((e,i)=>modeller.set(adlar[i],e))
  }).catch(e=>{kisiler=null;throw e})
}
const modeller=new Map();
function ek(p,e,x=0,y=0,z=0){p.add(e);e.position.set(x,y,z);return e}
function parca(p,geo,m,...xyz){return ek(p,new T.Mesh(geo,m),...xyz)}
// Açık önlü, arkası yırtmaçlı palto. Etek ucunda kıvrım ve rüzgâr payı artar.
function etekKur(p,doku){
  const geo=new T.BufferGeometry(),nx=36,ny=6,uv=[],ix=[];
  const pos=new T.BufferAttribute(new Float32Array((nx+1)*(ny+1)*3),3);
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
    const k=j*(nx+1)+i;
    uv.push(.02+.96*i/nx,.16-.062*j/ny);
    if(i<nx&&j<ny)ix.push(k,k+nx+1,k+1,k+1,k+nx+1,k+nx+2)
  }
  geo.setAttribute('position',pos);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(ix);
  const m=new T.MeshStandardMaterial({map:doku,color:0x962436,side:T.DoubleSide,roughness:.84});
  m.gecici=1;
  const e=parca(p,geo,m);e.castShadow=e.receiveShadow=true;
  return t=>{
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const v=j/ny,u=i/nx,a=.055+.35*v+(2*PI-.11-.7*v)*u;
      const r=.008*sin(13*a+v)+v*(.014*sin(9*a+t*2)+.018*sin(4*a-t*3));
      pos.setXYZ(j*(nx+1)+i,(.219+.081*v+r)*sin(a),.974-v*(.59+.027*sin(3*a+t*2)-.12*Math.exp(-400*(u-.5)**2)),.012+(.18+.052*v+r)*cos(a)-v*v*.036)
    }
    pos.needsUpdate=true;geo.computeVertexNormals()
  }
}
export function korsan(i,M){
  const g=new T.Group(),ad=adlar[i],model=modeller.get(ad);
  const adam=new Adam(g,isik,model,ad,{konusur:i<=4,boy:[1.055,.98,1.086,.99,1.025][i]});
  adam.goster(true);adam.fz=1.3*i;adam.ph=i*.18;
  const kol=[0,1].map(()=>({rotation:new T.Euler(),pazu:{rotation:new T.Euler()}}));
  const pirinc=M(0xc08c46,{metalness:.48,roughness:.54,emissive:0x301604});
  const halka=(p,r,h,...xyz)=>parca(p,new T.TorusGeometry(r,h,4,12),pirinc,...xyz);
  const cubuk=(p,w,h,d,...xyz)=>parca(p,new T.BoxGeometry(w,h,d),pirinc,...xyz);
  const bel=ek(g,new T.Group()),bas=ek(g,new T.Group());
  let anahtar,luz,fener,etek,sap;
  if(!i){
    etek=etekKur(bel,model.doku.renk);
    for(const s of [-1,1]){
      cubuk(bel,.102,.009,.012,0,.998+s*.031,.211);
      cubuk(bel,.01,.068,.012,.046*s,.998,.211)
    }
    cubuk(bel,.055,.008,.012,.02,.998,.218);
    anahtar=ek(bel,new T.Group(),.16,.97,.165);
    halka(anahtar,.048,.005,0,0,0);
    for(let j=-1;j<=1;j++){
      const a=ek(anahtar,new T.Group(),j*.027,-.041,0);a.rotation.z=.26*j;
      halka(a,.017,.004,0,-.01,0);
      cubuk(a,.009,.105,.009,0,-.078,0);
      for(const y of [-.102,-.124])cubuk(a,.023,.009,.01,.01,y,0)
    }
  }else{
    if(i===2)halka(bas,.017,.0035,.079,1.629,.023).rotation.y=.55;
    fener=ek(g,hazir('wooden_lantern_01'));
    const kutu=new T.Box3().setFromObject(fener);
    sap=V(0,kutu.max.y-.006,0);
    luz=parca(fener,new T.IcosahedronGeometry(.079,1),M(0xffdb80,{emissive:0xffaa33,fog:false}),0,.19,0);
    luz.scale.y=1.55
  }
  let agirlik=0,ses=0,suda=false,son;
  adam.ekPoz=(J,k,t)=>{
    if(suda){
      kol.forEach(({rotation:r,pazu},j)=>{
        const a=j?7:11,s=j?1:-1,h=-r.x-pazu.rotation.x*.5;
        if(kol[j].saril){
          uzan(J,a,V(-.32,1.32,.523),V(-.6,1,.32),1,true);
          elCevir(J,a,V(0,-1,.14),V(.2,0,-1),1);k[1]=.49;
          return
        }
        uzan(J,a,J.P[a].clone().add(V(.29*s,-.45*cos(h),.45*sin(h))),V(s,-.5,-.4),1,true);
        k[j?0:1]=i?.26:.94
      })
    }else if(i){
      uzan(J,11,V(-.37,1.18+.06*sin(4*t),.35),V(-1,-.6,-.45),1,true);
      elCevir(J,11,V(0,0,1),V(1,0,0),1);k[1]=1;
      fener.position.copy(tutus(J,11).p.applyMatrix4(adam.kok)).sub(sap)
    }else{
      const w=agirlik;
      on(J,[5],new T.Quaternion().setFromEuler(new T.Euler(-.16*w+.042*sin(12*ses)*w,.08*w,0)));
      uzan(J,11,V(-.275,1.46+.078*sin(ses*6),.625),V(-1,-.54,-.1),w,true);
      elCevir(J,11,V(-.36,.22,1),V(.4,-1,.35),w);
      uzan(J,7,V(.33,1.02,.33),V(1,-.4,-.3),w,true);
      k[0]=.48*w;k[1]=-.52*w
    }
    function bagla(e,b){
      e.quaternion.copy(J.Q[b]);e.scale.setScalar(adam.boy);
      e.position.copy(J.P[b]).sub(REST[ad].j[b].clone().applyQuaternion(J.Q[b])).multiplyScalar(adam.boy)
    }
    if(!i){bagla(bel,1);anahtar.rotation.z=.16*sin(3*t);etek(t)}
    if(i===2)bagla(bas,5)
  };
  function adim(t,w=0,s=0,yuz=false,hiz=null){
    const dt=Math.min(.08,Math.max(0,t-(son??t)));son=t;
    agirlik=w;ses=s;suda=yuz;
    adam.v=hiz??(i&&!yuz?.82:0);
    adam.bas=i?.38*sin(t+i):.22*sin(1.6*t)*(1-w);
    adam.egik=i?.025:.04+.15*w;
    adam.adim(dt,t)
  }
  return {g,kol,luz,anahtar,adim,adam}
}
