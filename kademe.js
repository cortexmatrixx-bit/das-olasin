// İlk bölümün üç kademesi: küçük kolay dağ, ortası, sonra oyuncunun kendi dağı. Yerdeki ışıklı yol da burada.
import * as THREE from 'three';
import { clamp } from './dunya.js';
/* tas: saniyede taşlaşma, vur: düşme ve kaya zararının katı, gust/rock: iki rüzgâr ve iki kaya arası (sn). 3. kademe oyunun asıl ayarı, burada durmaz */
const YOK = [1e9, 1e9];
export const KADEME = [null, { tas: 1 / 200, heart: .8, vur: .25, gust: YOK, rock: YOK }, { tas: 1 / 100, heart: .5, vur: .7, gust: [17, 25], rock: [11, 17] }];
export const SONK = 3;
export const ZOR = [null, 'Kolay', 'Orta', 'Zor'];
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

/* Kolay dağda tırmanma yerleri: sıradaki eğimin dibinde göğe uzanan ışık, eğimin üstünde yukarı akan büyük işaretler */
const OK = 5;
export class Cikis {
  constructor(scene) {
    const add = { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false }, W = 64, H = 128, R = new Uint8Array(W * H * 4), g = new THREE.PlaneGeometry(5, 15); g.translate(0, 7, 0);
    /* ışığın dokusu: ortası parlak, yanlara ve göğe doğru söner */
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = (i + .5) / W * 2 - 1, y = j / (H - 1), f = (Math.exp(-x * x * 34) * .75 + Math.exp(-x * x * 7) * .25) * clamp((1 - Math.abs(x)) * 4) * clamp(y / .06) * (1 - y) ** 1.6, k = (j * W + i) * 4; R[k] = R[k + 1] = R[k + 2] = f * 255; R[k + 3] = 255 }
    const d = new THREE.DataTexture(R, W, H); d.magFilter = d.minFilter = THREE.LinearFilter; d.needsUpdate = true;
    this.b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ ...add, map: d, color: new THREE.Color(1.5, .84, .26) })); this.b.frustumCulled = false; this.b.visible = false; scene.add(this.b);
    const s = new THREE.Shape(); s.moveTo(0, .62); s.lineTo(1.35, -.35); s.lineTo(1.35, -.85); s.lineTo(0, .12); s.lineTo(-1.35, -.85); s.lineTo(-1.35, -.35); s.closePath(); const o = new THREE.ShapeGeometry(s); o.rotateX(-Math.PI / 2); o.rotateY(Math.PI); /* ucu +z'ye bakar */
    this.m = new THREE.InstancedMesh(o, new THREE.MeshBasicMaterial({ ...add, color: 0xffffff }), OK); this.m.frustumCulled = false; this.m.visible = false; for (let i = 0; i < OK; i++) this.m.setColorAt(i, new THREE.Color(0)); scene.add(this.m); this.Y = []; this.n = 0; this.g = 0;
  }
  gizle() { this.Y = []; this.g = 0; this.b.visible = this.m.visible = false }
  /* yolun her duvarı geçtiği yer: dip, tepe ve arası */
  kur(W, me) {
    this.Y = []; this.n = 0; this.g = 0; const P = W.path(me.x, me.z, 600), r = p => Math.hypot(p[0], p[1]), n = new THREE.Vector3(), t = new THREE.Vector3(), b = new THREE.Vector3();
    for (const k of [...W.kat].sort((a, b) => b.r - a.r)) {
      const i = P.findIndex((p, i) => i && r(p) < k.r && r(P[i - 1]) >= k.r); if (i < 0) continue; const git = (i, y, l) => { while (l > 0 && P[i + y]) { l -= Math.hypot(P[i + y][0] - P[i][0], P[i + y][1] - P[i][1]); i += y } return P[i] };
      const A = git(i, -1, 5.5), B = git(i, 1, 4.5), M = [], d = new THREE.Vector3(B[0] - A[0], 0, B[1] - A[1]).normalize();
      for (let q = 0; q < OK; q++) { const u = (q + .6) / OK, x = A[0] + (B[0] - A[0]) * u, z = A[1] + (B[1] - A[1]) * u, [a, c] = W.grad(x, z, .9); n.set(-a, 1, -c).normalize(); t.copy(d).addScaledVector(n, -d.dot(n)).normalize(); b.crossVectors(n, t); M.push(new THREE.Matrix4().makeBasis(b, n, t).setPosition(x, Math.max(W.h(x, z), W.h(x + n.x * .5, z + n.z * .5)) + .22, z)) }
      this.Y.push({ r: k.r, x: A[0], z: A[1], y: W.h(...A), tx: B[0], tz: B[1], M });
    }
    const z = W.ev; this.Y.push({ r: 0, x: z.cx, z: z.cz, y: W.h(z.cx, z.cz), M: null }); /* sonuncusu zirve */
  }
  /* sıradaki tırmanma yeri */
  hedef(me) { const l = Math.hypot(me.x, me.z); let i = this.Y.findIndex(y => l > y.r - 2.5); if (i < 0) i = this.Y.length - 1; this.n = i; return this.Y[i] }
  ciz(dt, t, me, ac, cam) {
    if (!this.Y.length) return; const y = this.hedef(me); if (y !== this.y) { this.y = y; this.g = 0 } this.g = clamp(this.g + (ac ? dt * 1.4 : -dt * 2)); const d = Math.hypot(me.x - y.x, me.z - y.z);
    this.b.visible = this.g > 0; this.b.position.set(y.x, y.y, y.z); this.b.rotation.y = Math.atan2(cam.x - y.x, cam.z - y.z); this.b.material.opacity = this.g * (.25 + .75 * clamp((d - 2) / 5)) * (.85 + .15 * Math.sin(t * 2.4));
    this.m.visible = this.g > 0 && !!y.M; if (this.m.visible) { const c = Cikis.c ||= new THREE.Color(); for (let q = 0; q < OK; q++) { const f = this.g * (.28 + .72 * Math.max(0, Math.sin(t * 4.6 - q * 1.1)) ** 2); this.m.setMatrixAt(q, y.M[q]); this.m.setColorAt(q, c.setRGB(1.3 * f, .72 * f, .2 * f)) } this.m.instanceMatrix.needsUpdate = this.m.instanceColor.needsUpdate = true }
  }
}
