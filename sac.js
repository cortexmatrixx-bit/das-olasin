// Kızın toplu saçından kurtulan ince tutamlar. Kökler başın yüzeyine sabittir, yalnız uçları rüzgârda oynar.
import * as THREE from 'three';
import { sacMat } from './golge.js';
import { REST } from './insan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), N = 8, KAT = 2, a = V(), b = V(), T = V(), Y = V(), O = V();
export class Sac {
  constructor(scene, doku) {
    this.U = { uK: { value: 0 } }; this.u = REST.w.sac.map((k, i) => ({ r0: V(k[0], k[1], k[2]), r1: V(k[3], k[4], k[5]), L: k[6], w: k[7], f: i * 1.9, p: Array.from({ length: N }, () => V()), o: Array.from({ length: N }, () => V()) }));
    const g = this.g = new THREE.BufferGeometry(), uv = [], ix = [], kart = this.u.length * KAT; for (let c = 0; c < kart; c++) for (let r = 0; r < N; r++) for (let x = 0; x < 3; x++) { uv.push(((c * 3 >> 1) % 2 + (c % 3 ? .04 + x * .46 : .96 - x * .46)) / 2, 1 - (.03 + .95 * r / (N - 1))); if (r && x) { const z = (c * N + r) * 3 + x; ix.push(z - 4, z - 3, z - 1, z - 3, z, z - 1) } }
    const top = kart * N * 9; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(top), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(top), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix);
    this.e = new THREE.Mesh(g, sacMat(this.U, doku)); this.e.frustumCulled = false; this.e.castShadow = this.e.receiveShadow = true; this.e.visible = false; scene.add(this.e); this.yeni = true;
  }
  gizle() { this.e.visible = false; this.yeni = true }
  adim(dt, J, root, ruz, saat, tas) {
    const B = REST.w.j[5], bas = p => p.sub(B).applyQuaternion(J.Q[5]).add(J.P[5]).applyMatrix4(root), can = Math.max(0, 1 - tas / 1.5); this.U.uK.value = Math.min(1, Math.max(0, tas - 1) / 1.2); this.e.visible = true;
    const kafa = bas(V(0, B.y + .09, B.z + .02)), boyun = J.P[4].clone().applyMatrix4(root), gr = this.kf0 ||= kafa.clone(), dk = a.copy(kafa).sub(gr); /* baş hareket edince tutam da onunla taşınır, geride kalıp açılmaz */ if (dk.lengthSq() < 1 && !this.yeni) for (const u of this.u) for (let i = 2; i < N; i++) { const q = .8 - .35 * i / N; u.p[i].addScaledVector(dk, q); u.o[i].addScaledVector(dk, q) } gr.copy(kafa);
    const dis = (p, m, R) => { b.copy(p).sub(m); const l = b.length(); if (l < R) p.addScaledVector(b, (R - l) / (l || 1)) };
    for (const u of this.u) { u.k0 = bas(u.r0.clone()); u.k1 = bas(u.r1.clone()) } if (this.yeni || this.u[0].p[0].distanceTo(this.u[0].k0) > 1) { this.yeni = false; for (const u of this.u) for (let i = 0; i < N; i++) { u.p[i].copy(i ? u.k1 : u.k0); if (i > 1) u.p[i].y -= (i - 1) * u.L / (N - 1); u.o[i].copy(u.p[i]) } }
    const alt = Math.max(1, Math.min(4, Math.round(dt / .012))), h = dt / alt, guc = Math.hypot(ruz.x, ruz.z); O.set(-ruz.z, 0, ruz.x);
    for (const u of this.u) {
      const sg = u.L / (N - 1); u.p[0].copy(u.k0); u.p[1].copy(u.k1); for (let s = 0; s < alt && can > .02; s++) {
        for (let i = 2; i < N; i++) { const p = u.p[i], o = u.o[i], t = i / (N - 1); a.copy(p).sub(o).multiplyScalar(1 / h); const d1 = Math.sin(saat * 7.1 - i * .8 + u.f), d2 = Math.sin(saat * 4.3 - i * .5 + u.f * 1.7), W = 2.6 + .9 * Math.sin(saat * 1.1 + u.f) + .5 * d2; T.set(ruz.x * W, .5 * d1 * t * Math.min(1, guc * 3), ruz.z * W).addScaledVector(O, .8 * d2 * t).sub(a); o.copy(p); p.addScaledVector(a, h * .985).addScaledVector(T, 6.5 * h * h).y -= 8.2 * h * h }
        for (let k = 0; k < 6; k++) { a.copy(u.k1).sub(u.k0).normalize(); u.p[2].lerp(b.copy(u.k1).addScaledVector(a, sg), .22); for (let i = 2; i < N; i++) { a.copy(u.p[i]).sub(u.p[i - 1]); const l = a.length() || 1e-5, f = (l - sg) / l; if (i === 2) u.p[i].addScaledVector(a, -f); else { u.p[i - 1].addScaledVector(a, f * .5); u.p[i].addScaledVector(a, -f * .5) } } for (let i = 2; i < N; i++) { dis(u.p[i], kafa, .098); dis(u.p[i], boyun, .118) } }
      }
    }
    const P = this.g.attributes.position.array, M = this.g.attributes.normal.array; let v = 0;
    for (const u of this.u) for (let c = 0; c < KAT; c++) for (let i = 0; i < N; i++) {
      const t = i / (N - 1); T.copy(u.p[Math.min(N - 1, i + 1)]).sub(u.p[Math.max(0, i - 1)]).normalize(); a.copy(u.p[i]).sub(kafa); a.addScaledVector(T, -a.dot(T)); if (a.lengthSq() < 1e-6) a.set(0, 1, 0).addScaledVector(T, -T.y); a.normalize(); Y.crossVectors(T, a);
      const eg = (c ? .8 : -.15) + .5 * t * Math.sin(u.f + i * .6), cs = Math.cos(eg), sn = Math.sin(eg), dal = .004 * t * Math.sin(i * 1.5 + u.f + c * 2); for (let x = -1; x < 2; x++) { const k = x * u.w * 1; for (const [q, e] of [['x', 0], ['y', 1], ['z', 2]]) { P[v + e] = u.p[i][q] + (Y[q] * cs + a[q] * sn) * k + Y[q] * dal; M[v + e] = a[q] + Y[q] * x * .4 } v += 3 }
    }
    this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true;
  }
}
