// 2. bölümün sonundaki köy evi: kerpiç duvar, düz dam, damdan çıkan kirişler, tahta kapı. Kendi eksenleri: kapı +z yönünde, zemin y = 0.
import * as THREE from 'three';
import { Yap } from './ev.js';
import { fbm } from './dunya.js';
import { HAFIF, birlestir } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), rs = s => () => (s = s * 16807 % 2147483647) / 2147483647;
const EN = 3.5, BOY = 2.7, YUK = 2.75, KAL = .5, KX = -.7, KEN = .52, KYUK = 1.98; /* yarım en, yarım boy, duvar yüksekliği ve kalınlığı, kapının yeri, yarım eni, boyu */
export const KAPI = V(KX, 0, BOY);
export class KoyEv {
  constructor(scene, mat) {
    const G = this.g = new THREE.Group(); G.visible = false; scene.add(G); const Y = new Yap(), R = rs(31), S = o => new THREE.MeshStandardMaterial({ roughness: .97, ...o }), M4 = () => new THREE.Matrix4(), seg = HAFIF ? .45 : .22;
    const kerpic = S({ map: mat.siva.map, bumpMap: mat.siva.map, bumpScale: 5, color: 0xc08a55 }), koyuK = S({ map: mat.siva.map, color: 0x9a6a3e }), ic = S({ color: 0x120a05 }), kil = S({ color: 0xa65a30, roughness: .75, side: THREE.DoubleSide }), hasir = S({ map: mat.tahta.map, color: 0xd8b67a }), kapiM = S({ map: mat.tahta.map, color: 0x9ab0a2, roughness: .85 }), isik = this.isikM = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.7, .88, .3) }); isik.golgesiz = true;
    /* elle sıvanmış duvar: yüzü sık örülür, hafifçe dalgalanır, köşesi yumuşar */
    const w0 = (x, y, z, f) => (fbm(x * f + 11 + y * .7, z * f + 5 - y * .9, 3) - .5);
    const sivali = (m, w, h, d, x, y, z, dal = .11, M = null) => { const g = new THREE.BoxGeometry(w, h, d, Math.max(1, Math.round(w / seg)), Math.max(1, Math.round(h / seg)), Math.max(1, Math.round(d / seg))), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const X = p.getX(i) + x, Q = p.getY(i) + y, Z = p.getZ(i) + z; u.setXY(i, (Math.abs(n.getX(i)) > .5 ? Z : X) * .42, (Math.abs(n.getY(i)) > .5 ? Z : Q) * .42); p.setXYZ(i, X + dal * w0(X, Q, Z, .9), Q + dal * .8 * w0(X + 9, Q, Z, .8), Z + dal * w0(X + 3, Q + 5, Z + 7, .9)) } g.computeVertexNormals(); return Y.ekle(m, g, M) };
    const on = BOY - KAL / 2, dik = (x0, x1, y0, y1, z, dl = KAL) => sivali(kerpic, x1 - x0, y1 - y0, dl, (x0 + x1) / 2, (y0 + y1) / 2, z), PX = 1.75, PE = .36, PA = 1.05, PU = 1.75;
    dik(-EN, KX - KEN, -.6, YUK, on); dik(KX + KEN, PX - PE, -.6, YUK, on); dik(KX - KEN, KX + KEN, KYUK, YUK, on); dik(PX + PE, EN, -.6, YUK, on); dik(PX - PE, PX + PE, -.6, PA, on); dik(PX - PE, PX + PE, PU, YUK, on);
    dik(-EN, EN, -.6, YUK, -on); for (const s of [1, -1]) sivali(kerpic, KAL, YUK + .6, BOY * 2 - KAL, s * (EN - KAL / 2), YUK / 2 - .3, 0);
    /* dam: kenarında alçak, yuvarlanmış korkuluk */
    sivali(koyuK, EN * 2 - .3, .14, BOY * 2 - .3, 0, YUK - .02, 0, .08); for (const s of [1, -1]) { sivali(kerpic, EN * 2 + .08, .34, .36, 0, YUK + .17, s * (BOY - .17), .14); sivali(kerpic, .36, .34, BOY * 2 - .3, s * (EN - .17), YUK + .17, 0, .14) }
    const sil = (m, r0, r1, a, b, n = 10) => { const d = b.clone().sub(a), l = d.length(); return Y.ekle(m, new THREE.CylinderGeometry(r0, r1, l, n), new THREE.Matrix4().compose(a.clone().add(b).multiplyScalar(.5), new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), d.normalize()), V(1, 1, 1))) };
    for (let i = 0; i < 8; i++) { const x = -EN + .5 + i * (EN * 2 - 1) / 7 + (R() - .5) * .12, r = .065 + R() * .02; sil(mat.koyu, r, r * .92, V(x, YUK - .28 + R() * .03, BOY - .3), V(x + (R() - .5) * .06, YUK - .30 + R() * .04, BOY + .38 + R() * .14)) }
    /* taban taşları */ for (let i = 0; i < 26; i++) { const x = -EN - .05 + i * (EN * 2 + .1) / 25; if (Math.abs(x - KX) < KEN + .15) continue; const g = new THREE.IcosahedronGeometry(1, 1); g.scale(.17 + R() * .06, .13 + R() * .05, .12); g.rotateY(R() * 3); Y.ekle(mat.tas, g, M4().makeTranslation(x, .02, BOY + .02)) }
    /* kapı: içeri gömülü kasa, enine kuşaklı tahta kanat, demir halka */
    Y.kutu(ic, KEN * 2 + .1, KYUK + .1, .04, KX, KYUK / 2, BOY - KAL + .02); for (const s of [1, -1]) Y.kutu(mat.koyu, .11, KYUK, .2, KX + s * (KEN - .03), KYUK / 2, BOY - .30, .9, null, true); Y.kutu(mat.koyu, KEN * 2 + .5, .17, .34, KX, KYUK + .03, BOY - .20, .9); Y.kutu(mat.tas, KEN * 2 + .5, .16, .7, KX, .0, BOY + .10, .7);
    const kz = BOY - .30; for (let i = 0; i < 5; i++) Y.kutu(kapiM, .178, KYUK - .12, .05, KX - .368 + i * .184, KYUK / 2, kz + (i & 1 ? .006 : 0), 1.1, null, true); for (const y of [.42, 1.02, 1.62]) { Y.kutu(mat.koyu, .92, .10, .035, KX, y, kz + .04, 1); for (let i = 0; i < 5; i++) Y.silindir(mat.demir, .012, .012, .02, KX - .368 + i * .184, y, kz + .065, 8, M4().makeRotationX(Math.PI / 2)) } Y.ekle(mat.demir, new THREE.TorusGeometry(.065, .011, 8, 20), M4().makeTranslation(KX + .33, 1.06, kz + .075)); Y.silindir(mat.demir, .03, .035, .03, KX + .33, 1.13, kz + .07, 10, M4().makeRotationX(Math.PI / 2));
    /* pencere: ahşap kafes, arkasında içerinin ışığı */
    Y.kutu(isik, PE * 2, PU - PA, .02, PX, (PA + PU) / 2, BOY - .36); for (const s of [1, -1]) Y.kutu(mat.koyu, .06, PU - PA, .12, PX + s * (PE - .03), (PA + PU) / 2, BOY - .24, 1, null, true); for (let i = 0; i < 3; i++) Y.kutu(mat.koyu, .03, PU - PA, .035, PX - .18 + i * .18, (PA + PU) / 2, BOY - .24, 1, null, true); for (const y of [PA + .02, (PA + PU) / 2, PU - .02]) Y.kutu(mat.koyu, PE * 2, .045, .05, PX, y, BOY - .24, 1); Y.kutu(mat.koyu, PE * 2 + .3, .1, .2, PX, PU + .05, BOY - .08, 1);
    /* kapının yanında gaz feneri */
    const F = this.fener = V(KX + KEN + .30, 1.72, BOY + .16); sil(mat.demir, .011, .011, V(F.x, F.y + .25, BOY - .1), V(F.x, F.y + .25, F.z)); sil(mat.demir, .006, .006, V(F.x, F.y + .25, F.z), V(F.x, F.y + .13, F.z)); Y.silindir(isik, .036, .045, .13, F.x, F.y, F.z, 14); for (const y of [.085, -.085]) Y.silindir(mat.demir, .055, .062, .03, F.x, F.y + y, F.z, 14); for (let i = 0; i < 4; i++) { const a = i * 1.571; sil(mat.demir, .004, .004, V(F.x + Math.cos(a) * .055, F.y - .08, F.z + Math.sin(a) * .055), V(F.x + Math.cos(a) * .055, F.y + .08, F.z + Math.sin(a) * .055), 5) }
    /* küpler, sedir taşı, dama çıkan merdiven, tandır, asılı biberler */
    const kup = (x, z, b) => Y.ekle(kil, new THREE.LatheGeometry([[.02, 0], [.13, .01], [.23, .18], [.26, .36], [.21, .54], [.12, .64], [.115, .69], [.15, .73], [.135, .735], [.10, .69]].map(a => new THREE.Vector2(...a)), 26), M4().makeScale(b, b, b).setPosition(x, -.02, z)); kup(.42, BOY + .36, 1); kup(.92, BOY + .32, .72); sivali(kerpic, 1.5, .42, .5, 2.35, .18, BOY + .3, .1); Y.kutu(hasir, 1.4, .03, .44, 2.35, .43, BOY + .3, 2);
    const mx = -EN - .28; for (const z of [-.25, .25]) sil(mat.koyu, .04, .045, V(mx - .75, -.1, z + .6), V(mx + .25, YUK + .75, z + .6)); for (let i = 1; i < 9; i++) { const t = i / 9; sil(mat.koyu, .025, .025, V(mx - .75 + t, -.1 + t * (YUK + .85), .30), V(mx - .75 + t, -.1 + t * (YUK + .85), .90), 7) }
    { const g = new THREE.SphereGeometry(.72, 28, 14, 0, 6.2832, 0, 1.5), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * (1 + .12 * w0(p.getX(i), p.getY(i), p.getZ(i), 2)), p.getY(i) * .98, p.getZ(i)); g.computeVertexNormals(); Y.ekle(kerpic, g, M4().makeTranslation(4.9, -.08, 1.6)); Y.ekle(ic, new THREE.CircleGeometry(.23, 20), M4().makeRotationX(-.28).setPosition(4.9, .24, 2.30)) }
    for (const x of [-2.1, -2.55]) { sil(hasir, .006, .006, V(x, 2.36, BOY + .07), V(x, 1.35, BOY + .08), 5); for (let i = 0; i < 26; i++) { const a = R() * 6.28, g = new THREE.ConeGeometry(.017, .11, 6).rotateX(Math.PI - .7); g.rotateY(a); Y.ekle(this.biber ||= S({ color: 0x8e1a10, roughness: .5 }), g, M4().makeTranslation(x + Math.sin(a) * .035, 2.28 - i * .036, BOY + .08 + Math.abs(Math.cos(a)) * .03)) } }
    Y.kur(G); if (HAFIF) birlestir(G, () => false); this.x = this.z = this.y = this.yaw = 0; this.s = 0; this.c = 1;
  }
  yer(x, z, yaw, y) { Object.assign(this, { x, z, y, yaw, s: Math.sin(yaw), c: Math.cos(yaw) }); this.g.position.set(x, y, z); this.g.rotation.y = yaw }
  nokta(x, z, y = 0) { return V(this.x + x * this.c + z * this.s, this.y + y, this.z - x * this.s + z * this.c) }
  ic(x, z) { const a = x - this.x, b = z - this.z; return [a * this.c - b * this.s, a * this.s + b * this.c] }
  /* gövdeyi duvarın dışında tut */
  carp(me, r = .3) {
    if (!this.g.visible) return; let [a, b] = this.ic(me.x, me.z); const it = (x0, z0, x1, z1) => { const p = Math.max(x0, Math.min(x1, a)), q = Math.max(z0, Math.min(z1, b)), dx = a - p, dz = b - q, d = Math.hypot(dx, dz); if (d >= r) return; if (d > 1e-4) { a = p + dx / d * r; b = q + dz / d * r } else { const k = [[a - x0, -1, 0], [x1 - a, 1, 0], [b - z0, 0, -1], [z1 - b, 0, 1]].sort((m, n) => m[0] - n[0])[0]; a += k[1] * (k[0] + r); b += k[2] * (k[0] + r) } const w = this.nokta(a, b); me.x = w.x; me.z = w.z };
    it(-EN, -BOY, EN, BOY); it(.2, BOY, 1.15, BOY + .6); it(1.6, BOY, 3.1, BOY + .55); it(-EN - 1.05, .3, -EN, .95); it(4.35, 1.05, 5.45, 2.2);
  }
  /* kamera duvarın içine girmesin */
  kisalt(a, b) { if (!this.g.visible) return false; const n = Math.ceil(a.distanceTo(b) / .12); for (let i = 1; i <= n; i++) { const t = i / n, [p, q] = this.ic(a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t), y = a.y + (b.y - a.y) * t - this.y; if (Math.abs(p) < EN + .15 && Math.abs(q) < BOY + .15 && y < YUK + .5) { b.lerpVectors(a, b, Math.max(.12, (i - 1.5) / n)); return true } } return false }
}
