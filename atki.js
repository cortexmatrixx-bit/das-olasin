// Atkı: boyundan çıkan iki uç, enseye sabitlenir, gövdenin arkasında dalgalanır. Taşlaşırken yavaşça donar.
import * as THREE from 'three';
import { atkiMat } from './golge.js';
import { REST } from './insan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 25, T = V(), Y = V(), a = V();
export class Atki {
  constructor(scene) {
    const bez=document.createElement('canvas');bez.width=512;bez.height=96;
    this.U = { uIsim:{value:0},uBez:{value:new THREE.CanvasTexture(bez)},uIp:{value:new THREE.Color()}, uK: { value: 0 }, uR: { value: new THREE.Color(1, 1, 1) } }; this.desen(); const m = atkiMat(this.U); this.u = [];
    for (const [L, kay] of [[.78, 0], [.56, 1]]) { const g = new THREE.BufferGeometry(), uv = [], ix = []; for (let i = 0; i < N; i++) for (let c = 0; c < 4; c++) { uv.push(kay*2+c / 3, i / (N - 1)); if (i && c) { const k = i * 4 + c; ix.push(k - 5, k - 4, k - 1, k - 4, k, k - 1) } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.castShadow = e.receiveShadow = true; scene.add(e); this.u.push({ e, L, kay, p: Array.from({ length: N }, () => V()) }) }
  }
  desen(t=0,ip=0,ad='Adsız'){
    this.U.uIsim.value=t===5?1:0;
    const tex=this.U.uBez.value,g=tex.image.getContext('2d');
    this.U.uIp.value.set([0xfff1cc,0xffbf24,0x101936,0xb61b28,0x30eac8][ip]);
    g.clearRect(0,0,512,96);g.fillStyle=g.strokeStyle='white';
    const bant=(x,w)=>g.fillRect(x,0,w,96);
    if(t===0){bant(384,36);bant(442,18)}
    if(t===2)for(let x=32;x<480;x+=64)bant(x,27);
    if(t===3||t===4){
      g.lineWidth=8;
      for(let x=44;x<480;x+=88){
        g.beginPath();g.moveTo(x,6);g.lineTo(x+42,48);g.lineTo(x,90);g.lineTo(x-42,48);g.closePath();g.stroke();
        if(t===4){g.fillRect(x-7,27,14,42);g.fillRect(x-21,41,42,14);g.fillRect(x+34,0,20,19);g.fillRect(x+34,77,20,19)}
      }
    }
    if(t===5){g.font='900 74px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ad,311,50,320)}
    tex.needsUpdate=true;
  }
  renk(c) { this.U.uR.value.set(c) }
  gizle() { for (const u of this.u) { u.e.visible = false; } }
  adim(dt, J, who, root, me, ruz, saat, tas) {
    const r = REST[who], kok = q => q.applyMatrix4(root), sirt = V(0, 0, -1).applyQuaternion(J.Q[3]).transformDirection(root), yan = V(1, 0, 0).applyQuaternion(J.Q[3]).transformDirection(root), can = Math.max(0, 1 - tas / 1.5); this.U.uK.value = Math.min(1, Math.max(0, tas - 1) / 1.2);
    // İki uç aynı ense noktasından başlar. Rüzgâr yalnızca yan salınımı etkiler.
    const ense=kok(r.ense.clone().sub(r.j[3]).applyQuaternion(J.Q[3]).add(J.P[3]));
    const yukari=V().crossVectors(yan,sirt).normalize();
    const hiz=Math.min(1,Math.abs(me.v||0)/5);
    this.faz=(this.faz??0)+Math.min(.05,Math.max(0,dt))*(4.5+2*hiz)*can;
    const esinti=Math.tanh(ruz.dot(yan))*.075;
    for(const u of this.u){
      u.e.visible=true;
      const kisa=u.kay, taraf=kisa?1:-1;
      for(let i=0;i<N;i++){
        const t=i/(N-1), dalga=this.faz-7*t+kisa*.8;
        const geri=u.L*t-.082;
        const yana=taraf*(.014+t*(kisa ? .13:.21))+t*(esinti*.55+.034*Math.sin(dalga*.76));
        const yuk=.012+.047*Math.sin(Math.PI*t)-t*t*(.09-.045*hiz+kisa*.105)+t*.039*Math.sin(dalga);
        u.p[i].copy(ense).addScaledVector(sirt,geri).addScaledVector(yan,yana).addScaledVector(yukari,yuk);
      }
      const pos=u.e.geometry.attributes.position;
      for(let i=0;i<N;i++){
        const t=i/(N-1);
        T.copy(u.p[Math.min(N-1,i+1)]).sub(u.p[Math.max(0,i-1)]).normalize();
        Y.copy(yukari).addScaledVector(yan,taraf*(.12+.22*t*Math.sin(this.faz-5*t)));
        Y.addScaledVector(T,-Y.dot(T)).normalize();
        a.crossVectors(T,Y);
        const genislik=.048+(kisa ? .009:.019)*Math.min(1,4*t);
        for(let c=0;c<4;c++){
          const w=(c/1.5-1)*genislik, f=.004*Math.cos(c*2+t*6), q=u.p[i];
          pos.setXYZ(i*4+c,q.x+Y.x*w+a.x*f,q.y+Y.y*w+a.y*f,q.z+Y.z*w+a.z*f);
        }
      }
      pos.needsUpdate=true;u.e.geometry.computeVertexNormals();
    }
  }
}
