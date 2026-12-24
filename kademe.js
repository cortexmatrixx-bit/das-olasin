// İlk bölümün üç kademesi: küçük kolay dağ, ortası, sonra oyuncunun kendi dağı. Yerdeki ışıklı yol da burada.
import * as THREE from 'three';
import { clamp } from './dunya.js';
/* tas: saniyede taşlaşma, vur: düşme ve kaya zararının katı, gust/rock: iki rüzgâr ve iki kaya arası (sn). 3. kademe oyunun asıl ayarı, burada durmaz */
const YOK = [1e9, 1e9];
export const KADEME = [null, { tas: 1 / 150, heart: .7, vur: .4, gust: YOK, rock: YOK }, { tas: 1 / 100, heart: .5, vur: .7, gust: [17, 25], rock: [11, 17] }];
export const SONK = 3;
/* sıradaki kademe: bölümü eskiden bitirmiş olan doğrudan asıl dağa çıkar */
export const siraki = cfg => cfg.sev?.[1] ? SONK : Math.min(SONK, cfg.kad || 1);
export const acikK = (cfg, k) => !!cfg.sev?.[1] || k <= (cfg.kad || 1);
const dag = {};
export const kademeAl = n => dag[n] ||= fetch(`kademe/${n}.json`).then(r => { if (!r.ok) throw r.status; return r.json() }).catch(e => { delete dag[n]; throw e });

/* Yerde yolu gösteren ışıklar: yol baştan bir kez çizilir, işaretler yerinden oynamaz, yalnız oyuncunun önündekiler yanar */
const SAY = 11, ARA = 1.7;
export class Yol {
  constructor(scene) {
    const s = new THREE.Shape(); s.moveTo(0, .44); s.lineTo(.46, -.1); s.lineTo(.46, -.4); s.lineTo(0, .12); s.lineTo(-.46, -.4); s.lineTo(-.46, -.1); s.closePath();
    const g = new THREE.ShapeGeometry(s); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); /* ucu +z'ye bakar */
    this.m = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8, fog: false }), SAY);
    this.m.frustumCulled = false; this.m.visible = false; for (let i = 0; i < SAY; i++) this.m.setColorAt(i, new THREE.Color(0)); scene.add(this.m); this.P = []; this.i = 0; this.g = 0; this.D = null;
  }
  gizle() { this.P = []; this.g = 0; this.D = null; this.m.visible = false }
  /* ızgara yolu yumuşatılır, eşit aralığa bölünür */
  kur(W, me) {
    const R = W.path(me.x, me.z, 600); this.D = W.D; this.i = 0; this.P = []; if (R.length < 6) return;
    const S = R.map((_, i) => { let x = 0, z = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(R.length - 1, i + 2); k++) { x += R[k][0]; z += R[k][1]; n++ } return [x / n, z / n] });
    let l = ARA; for (let i = 1; i < S.length; i++) { const dx = S[i][0] - S[i - 1][0], dz = S[i][1] - S[i - 1][1], u = Math.hypot(dx, dz); if (!u) continue; while (l <= u) { this.P.push({ x: S[i - 1][0] + dx / u * l, z: S[i - 1][1] + dz / u * l }); l += ARA } l -= u }
    const n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3(); this.P.forEach((p, i) => { const q = this.P[Math.min(this.P.length - 1, i + 1)], o = this.P[Math.max(0, i - 1)], [a, c] = W.grad(p.x, p.z, .7); n.set(-a, 1, -c).normalize(); t.set(q.x - o.x, 0, q.z - o.z); t.addScaledVector(n, -t.dot(n)).normalize(); b.crossVectors(n, t); p.m = new THREE.Matrix4().makeBasis(b, n, t).setPosition(p.x, W.h(p.x, p.z) + .1, p.z) });
  }
  /* ac: şu an yanmalı mı */
  ciz(dt, t, W, me, ac) {
    this.g = clamp(this.g + (ac ? dt * 1.6 : -dt * 1.2)); if (!this.g) { this.m.visible = false; return }
    if (ac) { let e = 1e9, j = this.i; for (let i = Math.max(0, this.i - 12); i < Math.min(this.P.length, this.i + 16); i++) { const d = Math.hypot(this.P[i].x - me.x, this.P[i].z - me.z); if (d < e) { e = d; j = i } } this.i = j; if (e > 5 || !this.P.length) { if ((this.bek = (this.bek || 0) - dt) <= 0) { this.bek = .6; this.kur(W, me) } } }
    const c = Yol.c ||= new THREE.Color(); let k = 0; for (; k < SAY; k++) { const p = this.P[this.i + 1 + k]; if (!p) break; const d = Math.hypot(p.x - me.x, p.z - me.z), f = this.g * clamp((d - .7) / 1.2) * clamp((SAY - k) / 4) * (.4 + .6 * Math.max(0, Math.sin(t * 4.2 - k * .75)) ** 2); this.m.setMatrixAt(k, p.m); this.m.setColorAt(k, c.setRGB(1.9 * f, 1.12 * f, .34 * f)) }
    this.m.count = k; this.m.visible = k > 0; this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true;
  }
}
