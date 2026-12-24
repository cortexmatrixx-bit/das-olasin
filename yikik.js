// 1. bölümün zirvesi: çatısı çökmüş, duvarları yarım kalmış eski ev. Kendi eksenleri Ev ile aynı: kapı +z yönünde, zemin y = 0.
import * as THREE from 'three';
import { Yap } from './ev.js';
import { HAFIF, birlestir } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), EN = 3.3, BOY = 2.6, KAL = .34, KP = .62;
export const KUS_YER = V(-.35, .52, -1.0); /* güvercinin konduğu devrik kiriş */
const rs = s => () => (s = s * 16807 % 2147483647) / 2147483647;
/* duvarların üst çizgisi: [duvar boyunca yer, yükseklik]. Taş sıraları gibi basamaklanır */
const ON_SOL = [[-3.3, 1.05], [-2.7, 1.25], [-2.1, 1.7], [-1.5, 1.95], [-1.0, 2.25], [-KP, 2.3]], ON_SAG = [[KP, 2.3], [1.0, 1.75], [1.5, 1.1], [2.0, .75], [2.7, .45], [3.3, .3]];
const ARKA = [[-3.3, 2.35], [-2.6, 2.5], [-1.9, 2.1], [-1.2, 1.55], [-.4, 1.0], [.3, .62], [1.0, .8], [1.7, 1.3], [2.4, 1.1], [3.3, .85]];
const SOL = [[-2.6, 2.35], [-1.9, 2.6], [-1.1, 2.75], [-.4, 2.3], [.3, 1.6], [1.0, 1.35], [1.8, 1.0], [2.6, 1.05]], SAG = [[-2.6, .85], [-1.9, .55], [-1.0, .35], [-.2, .25], [.7, .3], [1.6, .4], [2.6, .3]];
const KATI = [[-EN, -BOY, EN, -BOY + KAL], [-EN, -BOY, -EN + KAL, BOY], [EN - KAL, -BOY, EN, BOY], [-EN, BOY - KAL, -KP, BOY], [KP, BOY - KAL, EN, BOY]];
const DUVAR = [ARKA, SOL, SAG, ON_SOL, ON_SAG]; /* KATI ile aynı sıra */
export class Yikik {
  constructor(scene, mat) {
    const tasG = new THREE.IcosahedronGeometry(1, 2); { const p = tasG.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .80 + .10 * Math.sin(x * 3.1 + y * 2.3 + 1) + .09 * Math.sin(z * 4.3 - x * 2.1) + .06 * Math.sin(y * 6.1 + z * 3.7); p.setXYZ(i, x * k, y * k * .9, z * k) } tasG.computeVertexNormals() } const G = this.g = new THREE.Group(); G.visible = false; scene.add(G); const Y = new Yap(), R = rs(77), M4 = () => new THREE.Matrix4(), S = o => new THREE.MeshStandardMaterial({ roughness: .95, ...o });
    const yanik = S({ map: mat.tahta.map, color: 0x6a5a4c }), toprak = S({ color: 0x5a5040 });
    /* yarım duvar: iki basamak arası taş sırası kadar inip çıkar, kopuk kenarlı */
    const duvar = (L, M) => { const sh = new THREE.Shape(), a = L[0][0], b = L.at(-1)[0], yuk = x => { let i = 0; while (i < L.length - 2 && x > L[i + 1][0]) i++; const [p, q] = [L[i], L[i + 1]]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]) }; sh.moveTo(a, -.3); sh.lineTo(b, -.3); let x = b, y = Math.round(yuk(b) / .2) * .2; sh.lineTo(b, y); while (x > a + .16) { const w = .16 + R() * .26, nx = Math.max(a, x - w), ny = Math.max(.12, Math.round(yuk((x + nx) / 2) / .2) * .2 + (R() - .5) * .07); sh.lineTo(x - .02 * R(), ny); sh.lineTo(nx, ny + (R() - .5) * .05); x = nx } sh.lineTo(a, -.3);
      const g = new THREE.ExtrudeGeometry(sh, { depth: KAL, bevelEnabled: true, bevelThickness: .025, bevelSize: .025, bevelSegments: 1, curveSegments: 1 }), u = g.attributes.uv, n = g.attributes.normal, p = g.attributes.position; for (let i = 0; i < p.count; i++) { const nz = Math.abs(n.getZ(i)) > .6; u.setXY(i, (nz ? p.getX(i) : p.getZ(i) + p.getX(i) * .5) * .55, p.getY(i) * .55 + (nz ? 0 : p.getZ(i) * .3)) } g.translate(0, 0, -KAL / 2); return Y.ekle(mat.tas, g, M) };
    const T = (x, z, a) => M4().makeRotationY(a).setPosition(x, 0, z); duvar(ON_SOL, T(0, BOY - KAL / 2, 0)); duvar(ON_SAG, T(0, BOY - KAL / 2, 0)); duvar(ARKA, T(0, -BOY + KAL / 2, 0)); duvar(SOL.map(([a, h]) => [-a, h]).reverse(), T(-EN + KAL / 2, 0, Math.PI / 2)); duvar(SAG.map(([a, h]) => [-a, h]).reverse(), T(EN - KAL / 2, 0, Math.PI / 2));
    /* ayakta kalan kapı kasası, eğrilmiş lento, yerde yatan kanat */
    for (const s of [1, -1]) Y.kutu(yanik, .12, 2.25, .4, s * (KP + .02), 1.1, BOY - KAL / 2, .8, M4().makeRotationZ(s > 0 ? -.03 : .015), true); Y.kutu(yanik, 1.65, .16, .42, 0, 0, 0, .8, M4().makeRotationZ(-.055).setPosition(.02, 2.27, BOY - KAL / 2)); Y.kutu(mat.tas, 1.7, .2, .75, 0, -.08, BOY + .36, .7);
    Y.kutu(mat.tahta, 1.05, .055, 2.0, 0, 0, 0, .9, M4().makeRotationFromEuler(new THREE.Euler(.10, .5, .06)).setPosition(1.75, .16, 1.0)); for (const q of [-.6, .1, .7]) Y.kutu(mat.koyu, 1.0, .05, .13, 0, .05, q, .8, M4().makeRotationFromEuler(new THREE.Euler(.10, .5, .06)).setPosition(1.75, .16, 1.0));
    /* çöken çatı: duvara yaslanmış kirişler, kırık tahtalar, kiremit yığını */
    const kir = (x0, y0, z0, x1, y1, z1, w = .15) => { const a = V(x0, y0, z0), b = V(x1, y1, z1), d = b.clone().sub(a), l = d.length(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d.normalize()); Y.kutu(yanik, w, w * 1.1, l, 0, 0, 0, .6, new THREE.Matrix4().compose(a.add(b).multiplyScalar(.5), q, V(1, 1, 1))) };
    kir(-2.95, 2.75, -1.2, -1.15, .10, .1); kir(-2.95, 2.35, .2, -.75, .06, 1.75, .13); kir(-2.5, 2.55, -2.45, 1.9, .12, -1.5); kir(2.2, 1.28, -2.45, 1.25, .08, .1, .13); kir(-1.9, .40, -1.55, 1.15, .43, -.55, .17); /* kapıdan güvercine giden yer açık kalır */ for (let i = 0; i < 26; i++) { const x = -2.5 + R() * 5, z = -2 + R() * 3.8, a = R() * 6.28, l = .35 + R() * .45, y = .05 + R() * .1, w = .05 + R() * .04, e = .04 + R() * .16; if (Math.abs(x - .05) < .55 + l && z > -.75 - l) continue; kir(x - Math.cos(a) * l, y, z - Math.sin(a) * l, x + Math.cos(a) * l, y + e, z + Math.sin(a) * l, w) }
    for (let i = 0; i < 46; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 1.25; Y.kutu(mat.kir, .2 + R() * .1, .03, .26 + R() * .1, 0, 0, 0, .62, M4().makeRotationFromEuler(new THREE.Euler((R() - .5) * 1.1, a, (R() - .5) * 1.1)).setPosition(-1.75 + Math.cos(a) * r, .05 + (1.25 - r) * .22 * R(), .35 + Math.sin(a) * r)) }
    /* yıkıntı taşları: duvar diplerinde ve dışında */
    const tas = (x, z, b, y = 0) => { const g = tasG.clone(); if (!g.attributes.uv) { const p = g.attributes.position, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { u[i * 2] = .04 + p.getX(i) * .012; u[i * 2 + 1] = .05 + p.getZ(i) * .012 } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)) } for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); Y.ekle(mat.tas, g, new THREE.Matrix4().compose(V(x, y + b * .35, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(R() * 6, R() * 6, R() * 6)), V(b * (1 + R() * .5), b * (.6 + R() * .3), b))) };
    for (let i = 0; i < (HAFIF ? 34 : 60); i++) { const k = R(); if (k < .4) tas(1.1 + R() * 1.6, (R() < .5 ? BOY + .1 + R() * .7 : BOY - .6 - R() * .6), .09 + R() * .13); else if (k < .7) tas(EN + (R() - .45) * 1.1, -2.2 + R() * 4.4, .09 + R() * .15); else tas(-.6 + R() * 1.6, -BOY + (R() - .4) * 1.3, .10 + R() * .14) }
    /* devrik kirişi taşıyan taşlar */ for (const [x, z] of [[-1.75, -1.5], [-1.55, -1.62], [1.0, -.62], [.85, -.45]]) tas(x, z, .2);
    /* baca ocağı duvarda kalmış, içi isli; toprak zemin */
    Y.kutu(mat.tas, 1.15, 2.2, .42, -2.05, 1.05, -BOY + KAL + .16, .7); Y.kutu(S({ color: 0x0c0a09 }), .62, .72, .1, -2.05, .42, -BOY + KAL + .335); Y.kutu(mat.tas, 1.35, .12, .6, -2.05, .86, -BOY + KAL + .2, .7); Y.kutu(toprak, EN * 2 - .4, .08, BOY * 2 - .4, 0, -.025, 0, .5);
    Y.kur(G); if (HAFIF) birlestir(G, () => false); this.y = 0;
    this.L = new THREE.PointLight(0xcfe0ff, 0, 7, 1.2); scene.add(this.L);
  }
  yer(ev, y) { this.ev = ev; this.y = y; this.g.position.set(ev.x, y, ev.z); this.g.rotation.y = ev.yaw; this.s = Math.sin(ev.yaw); this.c = Math.cos(ev.yaw); this.L.position.copy(this.nokta(KUS_YER.x + .3, KUS_YER.z + .5, 1.9)) }
  nokta(x, z, y = 0) { return V(this.ev.x + x * this.c + z * this.s, this.y + y, this.ev.z - x * this.s + z * this.c) }
  goster(v) { this.g.visible = v; this.L.intensity = v ? 5 : 0 }
  ic(x, z) { const a = x - this.ev.x, b = z - this.ev.z; return [a * this.c - b * this.s, a * this.s + b * this.c] }
  icinde(x, z, pay = 0) { if (!this.g.visible) return false; const [a, b] = this.ic(x, z); return Math.abs(a) < EN + pay && Math.abs(b) < BOY + pay }
  /* i. duvarın (a, b) hizasındaki üst çizgisi */
  ust(i, a, b) { const L = DUVAR[i], q = i === 1 || i === 2 ? b : a; let k = 0; while (k < L.length - 2 && q > L[k + 1][0]) k++; const u = Math.max(0, Math.min(1, (q - L[k][0]) / (L[k + 1][0] - L[k][0]))); return L[k][1] + (L[k + 1][1] - L[k][1]) * u }
  /* gövdeyi duvarlardan iter, alçak yerden atlanır; içerideyse true */
  carp(me, r = .24) {
    if (!this.g.visible) return false; let [a, b] = this.ic(me.x, me.z); const y = me.y - this.y; if (Math.abs(a) > EN + 1 || Math.abs(b) > BOY + 1 || y > 2.8 || y < -1) return false; let it = false;
    KATI.forEach(([x0, z0, x1, z1], i) => { const qx = Math.max(x0, Math.min(x1, a)), qz = Math.max(z0, Math.min(z1, b)), dx = a - qx, dz = b - qz, d = Math.hypot(dx, dz); if (d >= r || y > this.ust(i, qx, qz) - .05) return; if (d > 1e-4) { a = qx + dx / d * r; b = qz + dz / d * r } else { const k = [[a - x0, -1, 0], [x1 - a, 1, 0], [b - z0, 0, -1], [z1 - b, 0, 1]].sort((p, q) => p[0] - q[0])[0]; a += k[1] * (k[0] + r); b += k[2] * (k[0] + r) } it = true });
    if (it) { const p = this.nokta(a, b); me.x = p.x; me.z = p.z } return Math.abs(a) < EN - KAL && Math.abs(b) < BOY - KAL + .1;
  }
  /* kamera duvarın içine ve ardına geçmesin */
  kisalt(a, b) {
    if (!this.g.visible) return false; const n = Math.ceil(a.distanceTo(b) / .1); for (let i = 1; i <= n; i++) { const t = i / n, x = a.x + (b.x - a.x) * t, y = a.y + (b.y - a.y) * t - this.y, z = a.z + (b.z - a.z) * t, [p, q] = this.ic(x, z); for (let k = 0; k < 5; k++) { const D = KATI[k]; if (p > D[0] - .14 && p < D[2] + .14 && q > D[1] - .14 && q < D[3] + .14 && y < this.ust(k, p, q) + .15) { b.lerpVectors(a, b, Math.max(.12, (i - 1.5) / n)); return true } } } return false;
  }
}
