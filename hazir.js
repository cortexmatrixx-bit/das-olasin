import * as THREE from 'three';
import { HAFIF } from './telefon.js';
const cache = new Map();
const telefonda = () => HAFIF;
async function oku(ad) {
  const secilen = telefonda() && ['dutch_ship_medium','rock_07','rock_09'].includes(ad) ? `${ad}-az` : ad;
  if (cache.has(secilen)) return cache.get(secilen);
  const p = (async () => {
    const r = await fetch(`model/hz_${secilen}.bin`); if (!r.ok) throw Error(`Hazır model yüklenemedi: ${secilen}`);
    const b = await r.arrayBuffer(), len = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,len))); let o = (4 + len + 3) & ~3;
    const root = new THREE.Group(); root.name = ad;
    for (const q of h.parts) {
      const n=q.vertices, P=new Float32Array(b,o,n*3); o+=n*12; const N=new Float32Array(b,o,n*3); o+=n*12; const U=new Float32Array(b,o,n*2); o+=n*8; const I=new Uint32Array(b,o,q.count); o+=q.count*4;
      const g = new THREE.BufferGeometry(); g.setAttribute('position',new THREE.BufferAttribute(P,3)); g.setAttribute('normal',new THREE.BufferAttribute(N,3)); g.setAttribute('uv',new THREE.BufferAttribute(U,2)); g.setIndex(new THREE.BufferAttribute(I,1)); g.computeBoundingSphere();
      const m = new THREE.MeshStandardMaterial({color:0xffffff,roughness:.84});
      if(q.color){m.map=await new THREE.TextureLoader().loadAsync(`model/${q.color}`);m.map.colorSpace=THREE.SRGBColorSpace;m.map.flipY=false}
      if(q.normal){m.normalMap=await new THREE.TextureLoader().loadAsync(`model/${q.normal}`);m.normalMap.flipY=false}
      const mesh=new THREE.Mesh(g,m);mesh.name=q.name;mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);
    }
    return root;
  })(); cache.set(secilen,p); try{return await p}catch(e){cache.delete(secilen);throw e}
}
export async function hazirYukle(adlar){await Promise.all([...new Set(adlar)].map(async ad=>{const key=telefonda()&&['dutch_ship_medium','rock_07','rock_09'].includes(ad)?`${ad}-az`:ad;cache.set(key,await oku(ad))}));}
export function hazir(ad){const src=cache.get(telefonda()&&['dutch_ship_medium','rock_07','rock_09'].includes(ad)?`${ad}-az`:ad);if(!src)throw Error(`Önce hazirYukle(['${ad}']) çağır`);const g=new THREE.Group();g.name=ad;for(const p of src.children){const m=new THREE.Mesh(p.geometry,p.material);m.name=p.name;m.castShadow=m.receiveShadow=true;g.add(m)}return g;}
export function hazirCok(ad,matrisler){const src=cache.get(telefonda()&&['dutch_ship_medium','rock_07','rock_09'].includes(ad)?`${ad}-az`:ad);if(!src)throw Error(`Önce hazirYukle(['${ad}']) çağır`);const g=new THREE.BufferGeometry(),attrs=['position','normal','uv'],out={position:[],normal:[],uv:[],index:[]},materials=[];let base=0,start=0;for(const p of src.children){for(const k of attrs)for(const v of p.geometry.attributes[k].array)out[k].push(v);const ix=p.geometry.index.array;for(const i of ix)out.index.push(i+base);g.addGroup(start,ix.length,materials.length);start+=ix.length;base+=p.geometry.attributes.position.count;materials.push(p.material)}for(const k of attrs)g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(out[k]),k==='uv'?2:3));g.setIndex(out.index);const im=new THREE.InstancedMesh(g,materials,matrisler.length);im.name=ad;im.userData.kati=1;matrisler.forEach((m,i)=>im.setMatrixAt(i,m instanceof THREE.Matrix4?m:new THREE.Matrix4().fromArray(m)));im.instanceMatrix.needsUpdate=true;im.castShadow=im.receiveShadow=true;return im;}
