// +X pruva. Parçaların kökü kendi güvertesinde, koparken oradan döner.
import * as T from 'three';
import { gecici } from './yapi9.js';

import {hazir} from './hazir.js';
import {korsan} from './korsan.js';
export function korsanGemisi(G,M,tahta){
  const {sin,cos,PI}=Math, V=(...a)=>new T.Vector3(...a);
  const boya=(color,emissive=0,map=null)=>M(color,{map,emissive,fog:false,side:T.DoubleSide});
  const odun=boya(0x60331f,0x301917,tahta),kara=boya(0x100d16,0x06050b),altin=boya(0xbc7937,0x643717);
  const ip=kara,kor=boya(0xffcb55,0xffad34);
  function koy(p,e,x=0,y=0,z=0){p.add(e);e.position.set(x,y,z);return e}
  const grup=(p,...a)=>koy(p,new T.Group(),...a);
  const ek=(p,g,m,...a)=>koy(p,new T.Mesh(g,m),...a);
  const kutu=(p,m,w,h,d,...a)=>ek(p,new T.BoxGeometry(w,h,d),m,...a);
  function cubuk(p,a,b,r,m=ip){
    const d=V(...b).sub(V(...a)),e=ek(p,new T.CylinderGeometry(r,r,d.length(),6),m);
    e.position.copy(V(...a).addScaledVector(d,.5));e.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return e
  }
  function yuz(p,m,n,k,f){
    const g=new T.PlaneGeometry(1,1,n,k),v=g.attributes.position;
    for(let j=0;j<=k;j++)for(let i=0;i<=n;i++)v.setXYZ(j*(n+1)+i,...f(i/n,j/k,i,j));
    g.computeVertexNormals();return ek(p,g,m)
  }
  const kapaklar=[],direkler=[],tayfa=[],isiklar=[],yuk=[];
  const burun=grup(G,10,5,0),govde=grup(G,0,5,0),kic=grup(G,-10,5,0);
  const fener=(p,x,y,z)=>{
    const l=grup(p,x,y,z);isiklar.push(l);kutu(l,kor,.29,.55,.29);
    for(const d of [-.32,.32])kutu(p,kara,.44,.1,.44,x,y+d,z);
    const a=ek(l,new T.SphereGeometry(1,14,10),hale);a.scale.setScalar(1.36)
  };
  const hale=gecici(new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,
    vertexShader:`varying float k;
      void main(){vec4 p=modelViewMatrix*vec4(position,1.);
        k=max(0.,dot(normalize(normalMatrix*normal),normalize(-p.xyz)));
        gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying float k;
      void main(){gl_FragColor=vec4(1.,.34,.06,.48*pow(k,6.));}`
  }));
  // Model de +X'e bakıyor. Ortak tamponlara dokunmadan üçgenleri
  // omurganın iki yarısına ve en yakın direğe dağıt.
  const yelken=[];
  for(const x of [-9,-1.75,7.6])direkler.push(grup(x<-5?kic:x>5?burun:govde,x+(x<-5?10:x>5?-10:0),0,0));
  for(const e of hazir('dutch_ship_medium').children){
    const h=e.name.endsWith('hull'),bez=e.name.endsWith('sails'),m=gecici(e.material.clone());
    m.color.setHex(h?0x805342:bez?0xbca485:0x55434a);m.fog=false;
    m.emissiveMap=m.map;m.emissive.setHex(bez?0x706067:0x482825);m.side=T.DoubleSide;
    const geo=e.geometry,v=geo.attributes.position,I=geo.index.array,bol=[[],[],[]];
    for(let j=0;j<I.length;j+=3){
      const a=I[j],b=I[j+1],c=I[j+2],x=(v.getX(a)+v.getX(b)+v.getX(c))/3;
      if(bez&&sin(9*x+v.getY(a)*2)> .97 && cos(4*v.getY(b))>.15)continue;
      bol[h?+(x>0):x<-4?0:x<3?1:2].push(a,b,c)
    }
    bol.forEach((ix,j)=>{
      if(!ix.length)return;
      const p=h?[kic,burun][j]:direkler[j],g=new T.BufferGeometry();
      for(const [k,a] of Object.entries(geo.attributes))g.setAttribute(k,a);
      g.setIndex(ix);
      const f=ek(p,g,m,h?-p.position.x:[9,1.75,-7.6][j],-6.9,0);
      f.scale.set(1.45,1.43,1.65);
      if(bez)yelken.push(f)
    })
  }
  const bayrak=yuz(direkler[1],kara,20,4,(u,v)=>[-6*u+.68*v,28-2.72*v,0]);
  const kemik=boya(0xb9ab85,0x958976),arma=grup(direkler[1],-2.25,26.94,-.24);
  ek(arma,new T.SphereGeometry(.64,12,8),kemik).scale.z=.28;
  kutu(arma,kemik,.66,.38,.13,0,-.5,0);
  for(const s of [-1,1]){
    ek(arma,new T.SphereGeometry(.16,7,5),kara,s*.25,.03,-.16);
    cubuk(arma,[-1.15,-.83*s-.22,0],[1.15,.83*s-.22,0],.09,kemik);
    for(const x of [-11,-7,-3,3,7,10]){
      const p=x<0?kic:burun,z=s*(4.19-.011*x*x),y=yukseklik(x);
      fener(p,x-p.position.x,y+.88,z);
      const a=grup(p,x-p.position.x,y-1.96,z);kutu(a,kara,1.19,.91,.14);
      const k=grup(a,0,.48,s*.1);kapaklar.push(k);k.userData.yon=-s;
      kutu(k,odun,1.18,.94,.1,0,-.47,0);
      const top=k.userData.top=koy(a,hazir('cannon_01'),0,-.31,0);
      top.scale.setScalar(.67);top.rotation.y=s<0?PI:0
    }
  }
  function yukseklik(x){return -.49+Math.max(0,(-x-4)*.33,(x-4)*.21)}
  for(const [ad,x,z] of [['wooden_crate_01',3,2],['wooden_bucket_01',-3,2],['wine_barrel_01',5,1],['Barrel_01',-5,-1]]){
    yuk.push(koy(x>0?burun:kic,hazir(ad),x-Math.sign(x)*10,yukseklik(x)-.53,z))
  }
  for(let i=0;i<5;i++){
    const a=korsan(i,M);tayfa.push(a);govde.add(a.g);a.g.rotation.y=PI;
    if(a.luz)ek(a.luz,new T.SphereGeometry(1,8,6),hale).scale.set(11,7,11)
  }
  // Küpeşte ve kaptanın yüzüne vuran sancak feneri.
  cubuk(govde,[-2,-.14,-4.05],[2,-.14,-4.05],.065,odun);
  koy(govde,new T.PointLight(0xffb567,5,4),1.12,1.24,-4.55);
  function adim(t,ac,w=0,ses=0,acil=1){
    for(const k of kapaklar){k.rotation.x=k.userData.yon*1.87*ac;k.userData.top.position.z=-k.userData.yon*(.9*ac-.54)}
    for(const f of yelken){f.scale.y=1.43*(.48+.52*acil);f.position.y=-6.9+18.88*(1.43-f.scale.y)}
    const v=bayrak.geometry.attributes.position;
    for(let i=0;i<v.count;i++){const u=-v.getX(i)/6;v.setZ(i,u*u*.63*sin(8*u-4*t));v.setY(i,28-2.72*Math.floor(i/21)/4+.46*u*u*sin(7*u-4*t))}
    v.needsUpdate=true;arma.position.y=26.94+.06*sin(2.62-4*t);
    tayfa.forEach(({g,adim},i)=>{
      const x=i?(i-2.5)*3.8+1.28*sin(t+i):0;
      g.position.set(x,yukseklik(x)-.55+(i?.05*Math.abs(sin(t*4+i)):0),i?-2.9+.2*sin(i+t): -3.31-.18*w);
      adim(t,w,ses)
    });
  }
  return {burun,govde,kic,direkler,kapaklar,adim,tayfa,isiklar,yuk}
}
