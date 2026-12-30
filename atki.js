// Atkı: boyundan çıkan iki uç, rüzgâra ve koşuya göre ip benzetimiyle uçuşur. Taşlaşırken yavaşça donar.
import * as THREE from 'three';
import { atkiMat } from './golge.js';
import { REST } from './insan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 13, T = V(), Y = V(), a = V(), b = V();
export class Atki {
  constructor(scene) {
    const bez=document.createElement('canvas');bez.width=512;bez.height=96;
    this.U = { uBez:{value:new THREE.CanvasTexture(bez)},uIp:{value:new THREE.Color()}, uK: { value: 0 }, uR: { value: new THREE.Color(1, 1, 1) } }; this.desen(); const m = atkiMat(this.U); this.u = [];
    for (const [L, kay] of [[.78, 0], [.60, 1]]) { const g = new THREE.BufferGeometry(), uv = [], ix = []; for (let i = 0; i < N; i++) for (let c = 0; c < 4; c++) { uv.push(c / 3, i / (N - 1)); if (i && c) { const k = i * 4 + c; ix.push(k - 5, k - 4, k - 1, k - 4, k, k - 1) } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 12), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.castShadow = e.receiveShadow = true; scene.add(e); this.u.push({ e, L, kay, p: Array.from({ length: N }, () => V()), o: Array.from({ length: N }, () => V()), yeni: true }) }
  }
  desen(t=0,ip=0,ad='Adsız'){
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
    if(t===5){g.font='900 78px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(ad,291,50,365)}
    tex.needsUpdate=true;
  }
  renk(c) { this.U.uR.value.set(c) }
  gizle() { for (const u of this.u) { u.e.visible = false; u.yeni = true } }
  adim(dt, J, who, root, me, ruz, saat, tas) {
    const r = REST[who], kok = q => q.applyMatrix4(root), sirt = V(0, 0, -1).applyQuaternion(J.Q[3]).transformDirection(root), yan = V(1, 0, 0).applyQuaternion(J.Q[3]).transformDirection(root), can = Math.max(0, 1 - tas / 1.5); this.U.uK.value = Math.min(1, Math.max(0, tas - 1) / 1.2);
    /* gövde ve çanta: atkı içinden geçmesin */
    const c1 = kok(J.P[0].clone()), c2 = kok(J.P[4].clone()), ca = kok(V(0, r.j[3].y - .04, r.j[3].z - .27).sub(r.j[3]).applyQuaternion(J.Q[3]).add(J.P[3]));
    for (const u of this.u) {
      u.e.visible = true; const an = kok(r.ense.clone().sub(r.j[3]).applyQuaternion(J.Q[3]).add(J.P[3])).addScaledVector(yan, u.kay ? .03 : -.015), sg = u.L / (N - 1); if (u.yeni || u.p[0].distanceTo(an) > 1.5) { u.yeni = false; for (let i = 0; i < N; i++) { u.p[i].copy(an).addScaledVector(sirt, i * sg * .8).y -= i * sg * .6; u.o[i].copy(u.p[i]) } }
      const alt = Math.max(1, Math.min(4, Math.round(dt / .012))), h = dt / alt; for (let s = 0; s < alt && can > .02; s++) {
        for (let i = 1; i < N; i++) { const p = u.p[i], o = u.o[i], t = i / (N - 1); a.copy(p).sub(o).multiplyScalar(1 / h); /* hava hızına göre sürükleme + dalga */ const dal = Math.sin(saat * 9.5 - i * .85 + u.kay * 2.1), dal2 = Math.sin(saat * 5.7 - i * .6 + u.kay), W = 5.5 + 1.2 * Math.sin(saat * 1.3); T.set(ruz.x * W, .9 + 1.6 * dal * t, ruz.z * W).addScaledVector(yan, 1.9 * dal2 * t).sub(a); const kuv = 5.2; o.copy(p); p.addScaledVector(a, h * .994).addScaledVector(T, kuv * h * h * (.55 + .45 * can)).y -= 7.2 * h * h }
        for (let k = 0; k < 5; k++) { u.p[0].copy(an); u.p[1].lerp(a.copy(an).addScaledVector(sirt, sg * .9).addScaledVector(yan, u.kay ? .01 : -.03), .35); for (let i = 1; i < N; i++) { a.copy(u.p[i]).sub(u.p[i - 1]); const l = a.length() || 1e-5, f = (l - sg) / l; if (i === 1) u.p[i].addScaledVector(a, -f); else { u.p[i - 1].addScaledVector(a, f * .5); u.p[i].addScaledVector(a, -f * .5) } }
          for (let i = 2; i < N; i++) { const p = u.p[i]; a.copy(c2).sub(c1); const t = Math.max(0, Math.min(1, b.copy(p).sub(c1).dot(a) / a.lengthSq())); b.copy(c1).addScaledVector(a, t).sub(p).negate(); let l = b.length(); if (l < .19) p.addScaledVector(b, (.19 - l) / (l || 1)); b.copy(p).sub(ca); b.y *= .62; l = b.length(); if (l < .175) { b.y /= .62; p.addScaledVector(b, (.175 - l) / (l || 1)) } } } u.p[0].copy(an)
      }
      const P = u.e.geometry.attributes.position.array; for (let i = 0; i < N; i++) { T.copy(u.p[Math.min(N - 1, i + 1)]).sub(u.p[Math.max(0, i - 1)]).normalize(); Y.set(0, 1, 0).addScaledVector(yan, .5 * Math.sin(saat * 3.1 * (can > .02 ? 1 : 0) - i * .42 + u.kay * 1.7) + .25); Y.addScaledVector(T, -Y.dot(T)); if (Y.lengthSq() < .02) Y.copy(yan); Y.normalize(); a.crossVectors(T, Y); const g = .045 + .012 * i / N; for (let c = 0; c < 4; c++) { const w = (c / 3 - .5) * 2 * g, k = (i * 4 + c) * 3, f = .006 * Math.sin(c * 2.1 + i * .9); P[k] = u.p[i].x + Y.x * w + a.x * f; P[k + 1] = u.p[i].y + Y.y * w + a.y * f; P[k + 2] = u.p[i].z + Y.z * w + a.z * f } } u.e.geometry.attributes.position.needsUpdate = true; u.e.geometry.computeVertexNormals();
    }
  }
}
