// Yol fenerleri: bir kattan ötekine geçilen her eğimin başında yanar, karanlıkta uzaktan görünür. Üstünde yazı ya da ok yoktur (kullanıcı isteği).
import * as THREE from 'three';
import { HALF } from './dunya.js';
import { HAFIF } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* ince direk, ucunda kısa kol ve fenerin kapağı */
function sekil() {
  const P = [], N = [], parca = (g, x, y, z, rx = 0) => { g = g.toNonIndexed(); g.rotateX(rx); g.translate(x, y, z); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array) };
  parca(new THREE.CylinderGeometry(.045, .065, 2.7, 8), 0, 1.15, 0); parca(new THREE.CylinderGeometry(.025, .025, .42, 6), 0, 2.44, .17, Math.PI / 2); parca(new THREE.ConeGeometry(.14, .11, 8), 0, 2.36, .34); parca(new THREE.CylinderGeometry(.09, .1, .035, 8), 0, 2.09, .34);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); return g;
}
/* yarış dağlarında her çıkış yolunun feneri ayrı renk: turuncu, turkuaz, pembe */
const YOLR = [[5.5, 3, .9], [.7, 3.6, 5.5], [5.5, 1.1, 3.6]], ISIK = [[1.25, .7, .23], [.2, .85, 1.25], [1.2, .28, .8]];
export class Fenerler {
  constructor(scene, isik) {
    this.t = []; const m = new THREE.MeshStandardMaterial({ color: 0x4b2f1a, roughness: .85 }), g = sekil(), lg = new THREE.SphereGeometry(.12, 12, 10), lm = this.lm = YOLR.map(r => new THREE.MeshBasicMaterial({ color: new THREE.Color(...r) })), hm = this.hm = ISIK.map(r => new THREE.SpriteMaterial({ map: isik, color: new THREE.Color(...r), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    for (let i = 0; i < 15; i++) { const G = new THREE.Group(), e = new THREE.Mesh(g, m), l = new THREE.Mesh(lg, lm[0]), h = new THREE.Sprite(hm[0]); e.castShadow = !HAFIF; e.receiveShadow = true; l.position.set(0, 2.21, .34); h.position.copy(l.position); h.scale.setScalar(2.3); G.add(e, l, h); G.scale.setScalar(1.28); G.visible = false; scene.add(G); this.t.push(G) }
  }
  gizle() { if (this.D || this.t[0].visible) { this.sifir(); for (const t of this.t) t.visible = false } } /* sifir D'yi boşaltmış olsa da direkler önceki dağdan görünür kalmış olabilir */
  /* yeni başlangıçta yerler yeniden seçilir, oyun sürerken fener yerinden oynamaz */
  sifir() { this.D = null; this.sec = false }
  /* yol haritası değişince zemine oturur. Yer: oyuncunun yolu her katın eğimine nereden giriyorsa orası */
  guncel(W, me) {
    if (this.D === W.D) return; this.D = W.D; if (this.sec) { for (const t of this.t) if (t.visible) this.otur(W, t); return } this.sec = true; let n = 0;
    const D = W.D, d = (x, z) => D[Math.round(z + HALF) * 201 + Math.round(x + HALF)], en = (x, z) => { let b = 1e9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) b = Math.min(b, d(x + i, z + j)); return b }, P0 = W.path(me.x, me.z, 500);
    for (const { k, y } of (W.kat || []).flatMap(k => [{ k, y: 0 }, ...(k.b || []).map((a, i) => ({ k: { ...k, a }, y: i + 1 }))])) {
      const c = Math.cos(k.a), s = Math.sin(k.a), P = k.b ? W.path(c * (k.r + 8), s * (k.r + 8), 60) : P0, /* birkaç yollu dağda her geçidin kendi yolu */ a = en(c * (k.r + 8), s * (k.r + 8)), b = en(c * (k.r - 6.5), s * (k.r - 6.5)); if (a > 1e8 || b > 1e8) continue; const yon = a > b ? 1 : -1; /* 1: çıkılıyor, fener dışarıda. -1: iniliyor */
      let ox = c * (k.r + (yon > 0 ? 7.2 : -5.6)), oz = s * (k.r + (yon > 0 ? 7.2 : -5.6)), dx = -c * yon, dz = -s * yon;
      { /* yolun duvar çizgisini geçtiği yer, oradan eğimin dibine kadar geri */ let i = P.findIndex((p, i) => i && (Math.hypot(...p) - k.r) * yon < 0 && (Math.hypot(...P[i - 1]) - k.r) * yon >= 0); if (i > 0 && Math.abs(wrap(Math.atan2(P[i][1], P[i][0]) - k.a)) * k.r < k.g + 7) { const u = i; let l = 0; while (i > 0 && l < 6.5) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i-- } ox = P[i][0]; oz = P[i][1]; const f = P[Math.min(P.length - 1, u + 1)], q = Math.hypot(f[0] - ox, f[1] - oz) || 1; dx = (f[0] - ox) / q; dz = (f[1] - oz) / q } }
      let en_ = 1e9, X = ox, Z = oz; for (const y of [1.5, -1.5, 2.1, -2.1, 2.7, -2.7]) for (const u of [0, .9, -.9]) { const x = ox + dx * u - dz * y, z = oz + dz * u + dx * y; let p = Math.abs(Math.abs(y) - 1.5) + Math.abs(u) * .4; const e = Math.hypot(...W.grad(x, z)); if (e > .8) p += e * 3; if (Math.abs(W.h(x, z) - W.h(ox, oz)) > 1.2) p += 3; for (const q of W.st) { const l = Math.hypot(q.x - x, q.z - z); if (l < .9) p += 5 * (1 - l) + 1 } if (p < en_) { en_ = p; X = x; Z = z } }
      const t = this.t[n++]; if (!t) break; t.position.set(X, 0, Z); t.rotation.y = Math.atan2(-dx, -dz); t.children[1].material = this.lm[y]; t.children[2].material = this.hm[y]; this.otur(W, t); t.visible = true;
    } for (; n < this.t.length; n++) this.t[n].visible = false;
  }
  otur(W, t) { const { x, z } = t.position; t.position.y = Math.min(W.h(x, z), W.h(x + .1, z), W.h(x, z + .1), W.h(x - .1, z), W.h(x, z - .1)) - .06 }
}
