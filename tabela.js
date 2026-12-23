// "Burdan" tabelaları: bir kattan ötekine çıkan her eğimin dibinde durur, fenerli olduğu için karanlıkta uzaktan görünür.
import * as THREE from 'three';
import { HALF } from './dunya.js';
import { HAFIF } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* tahta resmi: üst yarı sola, alt yarı sağa bakan yazı, en altta direk tahtası */
function resim(yaz) {
  const c = document.createElement('canvas'), W = 512, H = 448; c.width = W; c.height = H; const g = c.getContext('2d'); for (let k = 0; k < 2; k++) {
    const y = k * 192; g.fillStyle = '#8a5a30'; g.fillRect(0, y, W, 192); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(${i & 1 ? '40,20,6' : '190,130,76'},${.05 + .1 * ((i * 37 % 10) / 10)})`; g.fillRect(0, y + (i * 53) % 192, W, 1 + (i * 7) % 4) } g.fillStyle = 'rgba(30,14,4,.7)'; g.fillRect(0, y + 94, W, 4); g.fillRect(0, y, W, 5); g.fillRect(0, y + 187, W, 5);
    if (yaz) { g.fillStyle = '#fff1cf'; g.font = '78px "Dela Gothic One",Impact,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BURDAN', k ? 200 : 312, y + 100, 330); g.save(); g.translate(k ? 440 : 72, y + 96); g.rotate(k ? .7 : -.7); g.beginPath(); g.moveTo(0, -62); g.lineTo(46, -6); g.lineTo(18, -6); g.lineTo(18, 58); g.lineTo(-18, 58); g.lineTo(-18, -6); g.lineTo(-46, -6); g.closePath(); g.fillStyle = '#ffb02e'; g.fill(); g.restore() }
  } g.fillStyle = '#4b2f1a'; g.fillRect(0, 384, W, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
const yazi = () => resim(true);
/* direk ve iki tahta tek parça; tahtalar 40 derece iki yana bakar ki yandan gelen de okusun */
function sekil() {
  const P = [], N = [], T = [], kutu = (w, h, d, m, uv) => { const g = new THREE.BoxGeometry(w, h, d).toNonIndexed(), p = g.attributes.position, n = g.attributes.normal, t = g.attributes.uv, a = V(), q = new THREE.Matrix3().getNormalMatrix(m); for (let i = 0; i < p.count; i++) { a.fromBufferAttribute(p, i).applyMatrix4(m); P.push(a.x, a.y, a.z); const yuz = n.getZ(i) > .9; a.fromBufferAttribute(n, i).applyMatrix3(q).normalize(); N.push(a.x, a.y, a.z); const [v0, v1] = uv && yuz ? uv : [.01, .12]; T.push(t.getX(i), v0 + (v1 - v0) * t.getY(i)) } };
  const M = (x, y, z, ry = 0, rz = 0) => new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, rz, 'YXZ')), V(1, 1, 1));
  kutu(.12, 2.75, .12, M(0, 1.15, 0, .3, .02)); const h = 448; kutu(1.28, .48, .055, M(.38, 2.02, .32, .7, .03), [1 - 192 / h, 1]); kutu(1.28, .48, .055, M(-.38, 1.66, .32, -.7, -.025), [64 / h, 1 - 192 / h]); kutu(.05, .05, .42, M(0, 2.47, .14));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); return g;
}
export class Tabela {
  constructor(scene, isik) {
    this.t = []; const map = yazi(), m = new THREE.MeshStandardMaterial({ map, emissiveMap: map, emissive: 0xffffff, emissiveIntensity: .42, roughness: .8 }), g = sekil(), lg = new THREE.SphereGeometry(.09, 10, 8), lm = new THREE.MeshBasicMaterial({ color: new THREE.Color(5.5, 3, .9) }), hm = new THREE.SpriteMaterial({ map: isik, color: new THREE.Color(1.1, .62, .2), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
    /* yazı tipi sonradan gelirse tahta yeniden boyanır */
    document.fonts?.load?.('78px "Dela Gothic One"').then(() => { const y = yazi(); m.map = m.emissiveMap = y; map.dispose() }).catch(() => { });
    for (let i = 0; i < 6; i++) { const G = new THREE.Group(), e = new THREE.Mesh(g, m), l = new THREE.Mesh(lg, lm), h = new THREE.Sprite(hm); e.castShadow = !HAFIF; e.receiveShadow = true; l.position.set(0, 2.36, .34); h.position.copy(l.position); h.scale.setScalar(1.5); G.add(e, l, h); G.scale.setScalar(1.28); G.visible = false; scene.add(G); this.t.push(G) }
  }
  gizle() { if (this.D) { this.sifir(); for (const t of this.t) t.visible = false } }
  /* yeni başlangıçta yerler yeniden seçilir, oyun sürerken tabela yerinden oynamaz */
  sifir() { this.D = null; this.sec = false }
  /* yol haritası değişince zemine oturur. Yer: oyuncunun yolu her katın eğimine nereden giriyorsa orası */
  guncel(W, me) {
    if (this.D === W.D) return; this.D = W.D; if (this.sec) { for (const t of this.t) if (t.visible) this.otur(W, t); return } this.sec = true; let n = 0;
    const D = W.D, d = (x, z) => D[Math.round(z + HALF) * 201 + Math.round(x + HALF)], en = (x, z) => { let b = 1e9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) b = Math.min(b, d(x + i, z + j)); return b }, P = W.path(me.x, me.z, 500);
    for (const k of W.kat || []) {
      const c = Math.cos(k.a), s = Math.sin(k.a), a = en(c * (k.r + 8), s * (k.r + 8)), b = en(c * (k.r - 6.5), s * (k.r - 6.5)); if (a > 1e8 || b > 1e8) continue; const yon = a > b ? 1 : -1; /* 1: çıkılıyor, tabela dışarıda. -1: iniliyor */
      let ox = c * (k.r + (yon > 0 ? 7.2 : -5.6)), oz = s * (k.r + (yon > 0 ? 7.2 : -5.6)), dx = -c * yon, dz = -s * yon;
      { /* yolun duvar çizgisini geçtiği yer, oradan eğimin dibine kadar geri */ let i = P.findIndex((p, i) => i && (Math.hypot(...p) - k.r) * yon < 0 && (Math.hypot(...P[i - 1]) - k.r) * yon >= 0); if (i > 0 && Math.abs(wrap(Math.atan2(P[i][1], P[i][0]) - k.a)) * k.r < k.g + 7) { const u = i; let l = 0; while (i > 0 && l < 6.5) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); i-- } ox = P[i][0]; oz = P[i][1]; const f = P[Math.min(P.length - 1, u + 1)], q = Math.hypot(f[0] - ox, f[1] - oz) || 1; dx = (f[0] - ox) / q; dz = (f[1] - oz) / q } }
      let en_ = 1e9, X = ox, Z = oz; for (const y of [1.5, -1.5, 2.1, -2.1, 2.7, -2.7]) for (const u of [0, .9, -.9]) { const x = ox + dx * u - dz * y, z = oz + dz * u + dx * y; let p = Math.abs(Math.abs(y) - 1.5) + Math.abs(u) * .4; const e = Math.hypot(...W.grad(x, z)); if (e > .8) p += e * 3; if (Math.abs(W.h(x, z) - W.h(ox, oz)) > 1.2) p += 3; for (const q of W.st) { const l = Math.hypot(q.x - x, q.z - z); if (l < .9) p += 5 * (1 - l) + 1 } if (p < en_) { en_ = p; X = x; Z = z } }
      const t = this.t[n++]; if (!t) break; t.position.set(X, 0, Z); t.rotation.y = Math.atan2(-dx, -dz); this.otur(W, t); t.visible = true;
    } for (; n < this.t.length; n++) this.t[n].visible = false;
  }
  otur(W, t) { const { x, z } = t.position; t.position.y = Math.min(W.h(x, z), W.h(x + .1, z), W.h(x, z + .1), W.h(x - .1, z), W.h(x, z - .1)) - .06 }
}
