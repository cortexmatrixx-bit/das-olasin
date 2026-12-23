// Yarış dağlarının havası: karlı, buzlu, çöl ve lav dağları 3., 4. ve 5. seviyenin görünüşünü kullanır, o seviyelerin oyununu değil.
import * as THREE from 'three';
import { HALF, FN, clamp, fbm } from './dunya.js';
import { karYagan, camlar, Izler } from './kar.js';
import { lekede } from './seviye3.js';
import { lavDeniz } from './seviye5.js';
import { HAFIF } from './telefon.js';
import * as snd from './ses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t;
const LAVY = -.25; /* lavın durduğu yükseklik: başlangıç düzlüğünün altında, yalnız kıyıyı aydınlatır */
export class Hava {
  constructor(o) { this.o = o; this.tema = ''; this.buz = []; this.agac = []; this.p = {} }
  /* parçalar ilk gerektiğinde kurulur */
  al(ad, yap) { if (!this.p[ad]) { this.p[ad] = yap(); this.o.scene.add(this.p[ad]) } return this.p[ad] }
  kur(d) {
    this.kapat(); const { U, W, scene } = this.o, t = this.tema = d.tema || '', p = this.p, kar = t === 'cam' || t === 'buz'; this.dedi = 0;
    if (kar || t === 'kum') { this.iz ||= new Izler(scene, W, HAFIF ? 160 : 320); this.iz.sil(); this.iz.e.visible = true; this.iz.e.material.color.setHex(kar ? 0x35506f : 0x5e3d1c); this.iz.e.material.opacity = kar ? .5 : .34 }
    if (kar) { this.al('kar', () => karYagan(HAFIF ? 4500 : 9000)).visible = true; this.al('cam', () => camlar(U)).visible = true; this.ormanla(d, t === 'cam' ? 110 : 34) }
    if (t === 'buz') { this.buz = (d.buz || []).map(([x, z, r, f]) => ({ x, z, r, f })); this.boya() }
    if (t === 'kum') { this.al('kum', () => { const e = karYagan(HAFIF ? 2500 : 5000); e.U.uR.value.setRGB(.86, .62, .36); return e }).visible = true; this.al('ova', () => { const e = new THREE.Mesh(new THREE.CircleGeometry(700, 72).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xb98a52, roughness: 1 })); e.position.y = 1; e.receiveShadow = true; return e }).visible = true }
    if (t === 'ates') { const l = this.al('lav', () => { this.lav = lavDeniz(U); return this.lav.e }); l.visible = true; l.position.y = LAVY; for (const [ad, n, r, g, b] of [['kul', HAFIF ? 1200 : 3000, .17, .13, .12], ['kor', HAFIF ? 350 : 900, 3.4, 1, .16]]) this.al(ad, () => { const e = karYagan(n); e.U.uR.value.setRGB(r, g, b); if (ad === 'kor') e.material.blending = THREE.AdditiveBlending; return e }).visible = true }
  }
  kapat() { for (const k in this.p) this.p[k].visible = false; if (this.iz) this.iz.e.visible = false; if (this.tema === 'ates') snd.level('ates', 0); this.tema = ''; this.buz = []; this.agac = [] }
  /* çamlar yolların, geçitlerin ve başlangıç yerinin dışında durur; her oyuncuda aynı yere dikilir */
  ormanla(d, n) {
    const { W } = this.o, cam = this.p.cam, Y = d.yollar || [], sx = Math.cos(d.a) * 64, sz = Math.sin(d.a) * 64; let sd = 4711; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, M = new THREE.Matrix4();
    const bos = (x, z) => { if (Math.hypot(x - sx, z - sz) < 11 || Math.hypot(x - W.ev.cx, z - W.ev.cz) < 11) return false; for (let i = 0; i < Y.length; i += 2) if (Math.abs(Y[i] - x) < 3 && Math.abs(Y[i + 1] - z) < 3) return false; return !this.agac.some(t => Math.hypot(t.x - x, t.z - z) < 2.8) && !W.st.some(s => Math.hypot(s.x - x, s.z - z) < 1.4) };
    for (let i = 0; i < 6000 && this.agac.length < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 77, x = Math.cos(a) * r, z = Math.sin(a) * r, e = R(), k = .62 + R() * .75, y = W.h(x, z), [ga, gb] = W.grad(x, z, 1); if (y < 1.2 || Math.hypot(ga, gb) > .9 || fbm(x * .06 + 9, z * .06, 2) < .3 || !bos(x, z)) continue; this.agac.push({ x, z, r: .2 * k + .06 }); cam.setMatrixAt(this.agac.length - 1, M.compose(V(x, y - .12, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((e - .5) * .1, e * 6.28, 0)), V(k, k * (.9 + e * .25), k))) }
    cam.count = this.agac.length; cam.instanceMatrix.needsUpdate = true;
  }
  boya() { const a = this.o.buzA(); a.array.fill(0); for (const b of this.buz) { const R = Math.ceil(b.r * 2.6), ci = Math.round((b.x + HALF) * 2), cj = Math.round((b.z + HALF) * 2); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const k = (cj + j) * FN + ci + i; if (k >= 0 && k < a.array.length) a.array[k] = Math.max(a.array[k], lekede(b, (ci + i) / 2 - HALF, (cj + j) / 2 - HALF)) } } a.needsUpdate = true }
  /* bastığı yer ne kadar buz: 0 değil, 1 cam gibi */
  buzda(x, z) { let k = 0; for (const b of this.buz) if (Math.abs(b.x - x) < 7 && Math.abs(b.z - z) < 7) k = Math.max(k, lekede(b, x, z)); if (k > .1 && !this.dedi) { this.dedi = 1; this.o.hint('Cam gibi buz! Kayarsın, erken dön', 2.4) } return k }
  /* çama çarpınca kenarından kayar */
  carp(m) { for (const t of this.agac) { const dx = m.x - t.x, dz = m.z - t.z, q = t.r + .25; if (Math.abs(dx) < q && Math.abs(dz) < q) { const d = Math.hypot(dx, dz) || .01; if (d < q) { m.x = t.x + dx / d * q; m.z = t.z + dz / d * q } } } }
  ciz(dt, saat, kam, uPx) {
    if (!this.tema) return; const { gust, me, U, fog } = this.o, T = clamp(gust.k), p = this.p;
    const yag = (e, x, y, z, am) => { const u = e.U; u.uT.value = saat; u.uO.value.x += x * dt; u.uO.value.y += y * dt; u.uO.value.z += z * dt; u.uH.value.set(x, y, z).sub(kam.hiz); u.uPx.value = uPx; u.uAm.value = am };
    if (this.tema === 'cam' || this.tema === 'buz') { const s = this.tema === 'buz' ? 1.9 : 1; yag(p.kar, (1.3 + .8 * Math.sin(saat * .4)) * s + gust.x * 9 * T, -1.5 - T * 1.2, .7 * Math.cos(saat * .31) * s + gust.z * 9 * T, mix(.62 * Math.sqrt(s), 1.05, T)) }
    else if (this.tema === 'kum') yag(p.kum, 1.6 + gust.x * 15 * T, -.25, .8 + gust.z * 15 * T, mix(.16, .8, T));
    else if (this.tema === 'ates') { this.lav.U.sis.value.copy(fog().color); U.uLavY.value = LAVY; yag(p.kul, .9 + gust.x * 6 * T, -.8, .5 + gust.z * 6 * T, .5); yag(p.kor, .9 + gust.x * 6 * T, 1.6, .5 + gust.z * 6 * T, .75); snd.level('ates', .5 * clamp(1 - me.y / 16)) }
  }
}
