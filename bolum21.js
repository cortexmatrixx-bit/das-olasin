// 21. bölüm "Karşı Kıyı": kayalık, koy, boğaz ve balıkçı köyü tek dünya (83-88).
// 83 iniş, 84 korsanların salı, 85 boğaz (dümen ve akıntı), 86 kapanan kepenkler, 87 üç fener, 88 dönen tekneler.
// Yakın kıyı z < -33, boğaz -33..21, köyün rıhtımı z 20.8'den başlar. +z köye bakar, +x oyuncunun SOLUDUR.
import * as T from 'three'
import {Deniz, HAVA17} from './bolum17.js'
import {Basamakli, kirikTas, PI, V, YA, son, mix, wrap, gecici} from './yapi9.js'
import {sahneEkle} from './bolum3.js'
import {rasgele, us, GazFeneri, aradaSaydam} from './orman.js'
import {SAY} from './kol.js'
import {clamp, fbm} from './dunya.js'
import {SU, dalga} from './yuzme.js'
import {tasM} from './batik.js'
import {uzan, egil, on, kavra, yasla, yetis, elCevir, dizCok, tutus} from './insan.js'
import {gulumse} from './agiz.js'
import {Kadin} from './kadin.js'
import {Adam} from './eskiya.js'
import {DOKU} from './bolum8.js'
import {hazir} from './hazir.js'
import {HAFIF, birlestir} from './telefon.js'
import {Koy, KoyFener, Sal, kayik, grup, parca, sirik, ek, haleDoku} from './koy21.js'
import {IS21, YENIKAYA} from './is21.js'
import * as snd from './ses.js'
const {sin, cos, abs, hypot, atan2, max, min, floor, ceil} = Math
const mes = (p, q) => hypot(p.x - q.x, p.z - q.z), yon = (p, q) => atan2(q.x - p.x, q.z - p.z)

const AD = ['Işıklar Sönüyor', 'Korsanların Salı', 'Boğaz', 'Kapanan Kepenkler', 'Üç Fener', 'Dönenler']
// Sözler: ses/f21_*.mp3. Kadın Ege ağzıyla konuşur. Son değer kayıt okunamazsa kullanılan süre.
const SOZ = {
  m1: ['evlat', 'Karabaş, bak! Işıklar söndü.', 2.4],
  m2: ['evlat', 'Korkma abla, korsan değilim. Beşini de yakaladım.', 3.3],
  m3: ['evlat', 'Ateş bende abla. Hadi yakalım.', 2.3],
  m4: ['evlat', 'Anam var. Ama küs ayrıldık. Şimdi onu arıyorum.', 3.7],
  m5: ['evlat', 'Hadi oğlum. Anamı bulalım.', 1.9],
  k1: ['balikciK', 'Kim var orda? Gorsansan bi adım daha atma!', 3],
  k2: ['balikciK', 'Gocam da denizde, o teknelerde. Şu iki fener geçidi gösteri. Gırmızıyı görmeden de dönemezle.', 6.6],
  k3: ['balikciK', 'Üçü de yandı gari! Bak hele, dönüyola!', 2.9],
  k4: ['balikciK', 'İpi tut, sakın bırakma ha!', 2],
  k5: ['balikciK', 'Ya seni kim bekleyo?', 1.6],
  k6: ['balikciK', 'Üst gapıdan çık gari. Ondan sonrası gara yolu.', 3.3]
}
// Yerler
const TEPE = [0, -78], TEPEY = 9.5, ISKELE = -29.6, RIHTIM = 20.8, RY = 1.3, CIZGI = -3
const S0 = ISKELE + 3.85, S1 = RIHTIM - 3.74 // salın iki durağı (z)
const YOLA = [[0, -78, 9.5], [-4, -73.5, 9.2], [-6.5, -70.6, 8.8], [-9, -58.8, 2.4], [-7, -51, 1.4], [-3, -42, .95]]
const YOLB = [[0, -78, 9.5], [4, -74, 9.2], [12, -70, 8.1], [18, -64, 6.5], [19, -56, 4.7], [12, -49, 2.7], [3, -41, .95]]
const SOKAK = [[-2, 42], [-3, 46], [-4.7, 58], [-6, 70], [-8, 84]], KAPI = [-8, 82], KARA = [[-8, 80], [-7, 90], [-1, 101], [12, 122], [4, 148], [-22, 176], [-8, 214], [30, 250]]
const FEN = [[12, 24], [-9.75, 36.6], [-4.75, 58]], FAD = ['Rıhtım feneri', 'Kırmızı fener', 'Yokuş feneri']
const RUZ = [-.8, .6] // rüzgârın gittiği yön
const BABA = [33.4, 21.5], BAGLA = [32.5, 22.35], YANAS = [30, 19.45]
export const ESIK21 = {kapi: [KAPI[0], KAPI[1]], yaw: 0}

const KAYIT = 'das-olasin-21-kiyi-v1'
const oku = () => { try { const k = JSON.parse(localStorage.getItem(KAYIT)); return k?.v === 2 ? k : null } catch { return null } }
export function kiyiSifirla() { try { localStorage.removeItem(KAYIT) } catch {} }
let KISI = null
export const yukle21 = async o => {
  const [n, b, q, v] = await Promise.all([o.kisiYukle('n'), o.kisiYukle('b'), o.kisiYukle('q'), o.kisiYukle('v'), snd.sozPaket(['mz_gizli', 'mz_vefa', 'mz_sakin', 'mz_aile', 'f18_kurek', 'f18_kurek2', 'f18_kurek3', ...Object.keys(SOZ).map(a => 'f21_' + a)])]); KISI = {n, b, q, v}
}
// Kırık çizgiye uzaklık ve oradaki yükseklik
function izde(l, x, z) { let b = 1e9, y = 0; for (let i = 1; i < l.length; i++) { const [a, c, h = 0] = l[i - 1], [d, e, k = 0] = l[i], X = d - a, Z = e - c, t = clamp(((x - a) * X + (z - c) * Z) / (X * X + Z * Z)), r = hypot(x - a - t * X, z - c - t * Z); if (r < b) { b = r; y = mix(h, k, t) } } return [b, y] }

export class Kiyi extends Deniz {
  get kenar9() { return 1 } get kolGercek() { return true } get filmKolu() { return true }
  /* ---------- yeryüzü ---------- */
  yuk(x, z) {
    const n = fbm(x * .07 + 3, z * .07 + 9, 3) - .5, n2 = fbm(x * .31 + 7, z * .31, 2) - .5; let h = -5
    if (z < -4) {
      const s = -33 - z + 1.3 * sin(x * .23 + 1) * us(4, 12, abs(x)), yan = us(13, 30, abs(x))
      if (s < 2) h = mix(-5, .85, us(-6, 2, s)); else h = .85 + 8.3 * us(5, 44, s) + 3.2 * n * us(6, 16, s) + .5 * n2 * us(3, 7, s) + 8 * yan * us(1, 12, s) + 5 * us(-85, -97, z)
      h = mix(h, .85 + .12 * n2, us(16, 11, abs(x)) * us(11, 6, s) * us(0, 2, s))
      const [a, ya] = izde(YOLA, x, z), [b, yb] = izde(YOLB, x, z); h = mix(h, yb + .08 * n2, us(4.6, 1.5, b)); h = mix(h + 2.4 * us(1.5, 3.6, a) * us(8, 4.5, a) * us(-73, -69, z) * us(-55, -59, z), ya - .12, us(3.4, 1.35, a) * us(1, 3, b))
      h = mix(h, TEPEY + .05 * n2, us(8, 5.6, hypot(x - TEPE[0], z - TEPE[1])))
      h = max(h, mix(-5, .8 + .5 * n2, us(4.2, 1.5, izde([[20, -34], [20.6, -12]], x, z)[0])))
    } else {
      const kiy = us(20.8, 22.5, z), dis = max(us(-25.5, -29, x), us(39.5, 44, x)), kara = mix(kiy, us(17, 30, z + 5 * n), dis)
      const s = izde(SOKAK, x, z)[0]; let y = 1.2 + 9 * us(41, 88, z) * .5 + 9 * clamp((z - 43) / 41) * .5
      y += 1.5 * n * us(46, 56, z) * us(2, 5, s) + 9 * us(25, 46, -x) * us(24, 36, z) + 9 * us(37, 58, x) * us(26, 40, z) + 7 * us(85, 97, z) + 3 * n * dis
      if (z > 82) y = mix(y, 10.15 + 2.2 * us(88, 140, z) + .06 * n2, us(8.5, 2.6, izde(KARA, x, z)[0]) * us(82, 86, z))
      h = mix(-5, y, kara); h = max(h, mix(-5, .8 + .5 * n2, us(4.2, 1.5, izde([[16, 23], [16.5, 6]], x, z)[0])))
    }
    return h
  }
  kumY(x, z) { return this.o.W.h(x, z) }
  kur() {
    const B = this.B, k = B.k, m = this.o.me
    this.denizKur(2121, (x, z) => this.yuk(x, z), 'firtina'); this.o.zeminSer(null); B.UO.uKy.value = 999; B.UO.uMg.value = .25; this.salda = true; this.salQ = new T.Quaternion(); this.nefesiz = true; this.dalK = SU.uGu.value = .12; this.hvA = JSON.parse(JSON.stringify(HAVA17.firtina)); this.hvA.ks = 0; this.L.cevre = .5
    this.rad = 99; this.duvar = []; this.seffaf = []; this.op = 0; this.aydin = k === 88 && oku()?.adim > 6 ? 1 : 0
    const c = this.o.bz(), N9 = Math.sqrt(c.count) | 0; for (let j = 0; j < N9; j++) for (let i = 0; i < N9; i++) { const x = i / 2 - 100, z = j / 2 - 100; c.array[j * N9 + i] = z < -4 ? max(us(1.9, .8, izde(YOLA, x, z)[0]), us(1.9, .8, izde(YOLB, x, z)[0])) * .9 : z > 84 ? .9 * us(2.5, 1.2, izde(KARA, x, z)[0]) : z > 20 ? .55 * us(3.4, 1.2, izde(SOKAK, x, z)[0]) : 0 } c.needsUpdate = true
    this.malz(); this.isiklar(); this.yakinKiyi(); this.koyKur(); this.fenerler(); this.salKur(); this.tekneler(); this.kisiler(); this.agaclar(); this.manzara(); this.isKur()
    Object.assign(m, {x: TEPE[0], z: TEPE[1], yaw: 0})
  }
  malz() {
    const M = this.M, t = this.B.T; this.tas = tasM(t, 0x8f8c86); this.tasK = tasM(t, 0x77746f); this.od = M(0x7d6044, {map: t.tahta, normalMap: HAFIF ? null : t.tahta_n}); this.odK = M(0x54402c, {map: t.tahta}); this.ipR = M(0xb39a68); this.dmr = M(0x35363a, {metalness: .6, roughness: .5})
    this.agDoku = DOKU(64, 64, x => { x.clearRect(0, 0, 64, 64); x.strokeStyle = '#8d8467'; x.lineWidth = 6; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke() }); this.agDoku.wrapS = this.agDoku.wrapT = T.RepeatWrapping
    const d = DOKU(256, 128, x => { x.clearRect(0, 0, 256, 128); x.strokeStyle = x.fillStyle = '#1d1713'; x.lineWidth = 9; x.lineJoin = 'round'; x.beginPath(); x.moveTo(34, 64); x.quadraticCurveTo(106, 8, 178, 64); x.quadraticCurveTo(106, 120, 34, 64); x.stroke(); x.beginPath(); x.moveTo(176, 64); x.lineTo(226, 30); x.lineTo(212, 64); x.lineTo(226, 98); x.closePath(); x.stroke(); x.beginPath(); x.arc(68, 56, 6, 0, 7); x.fill(); x.beginPath(); x.moveTo(104, 40); x.quadraticCurveTo(118, 64, 104, 88); x.moveTo(132, 44); x.quadraticCurveTo(144, 64, 132, 84); x.stroke() })
    this.damga = gecici(new T.MeshStandardMaterial({map: d, transparent: true, opacity: .85, roughness: 1, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3}))
  }
  esyaKoy(ad, x, y, z, h, r = 0, engel = .0) { const e = hazir(ad), b = new T.Box3().setFromObject(e), s = h / (b.max.y - b.min.y); e.scale.setScalar(s); e.rotation.y = r; b.setFromObject(e); e.position.set(x - (b.min.x + b.max.x) / 2, y - b.min.y, z - (b.min.z + b.max.z) / 2); this.g.add(e); if (engel) this.duvar.push([V(x, y, z), engel, h]); return e }
  kayaKoy(x, z, w, h, d, t = 7, r = 0, gom = .25) { const e = hazir('rock_0' + t), b = new T.Box3().setFromObject(e), v = b.getSize(V()); e.scale.set(w / v.x, h / v.y, d / v.z); e.rotation.y = r; b.setFromObject(e); e.position.set(x - (b.min.x + b.max.x) / 2, this.kumY(x, z) - b.min.y - gom * h, z - (b.min.z + b.max.z) / 2); this.g.add(e); return e }
  isiklar() {
    this.dolgu = ek(this.g, new T.HemisphereLight(0xdceaff, 0x83644c, 1)); if (HAFIF) this.dolgu.visible = false
    this.ayIsik = ek(this.g, new T.DirectionalLight(0xb4dfff, 1.35), -3, 6, -5); this.g.add(this.ayIsik.target)
    const u = V(-.675, .30, -.737).normalize().multiplyScalar(330); this.ay = ek(this.g, new T.Mesh(new T.SphereGeometry(6.5, 24, 14), gecici(new T.MeshBasicMaterial({color: 0xdfeaff, fog: false}))), u.x, u.y, u.z); const h = ek(this.ay, new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: 0x86a8d8, transparent: true, opacity: .5, depthWrite: false, fog: false, blending: T.AdditiveBlending})))); h.scale.setScalar(70)
  }
  /* ---------- yakın kıyı: kayalık, iki iniş, koy, iskele ---------- */
  yakinKiyi() {
    const R = rasgele(83)
    // 20'nin son karesindeki üç kaya
    for (const [x, z, w, h, t] of [[2.9, 1.7, 2.4, 1.1, 7], [-3.2, 1.2, 2.6, .8, 9], [.4, 3.6, 4.4, .6, 9]]) this.kayaKoy(x + TEPE[0], z + TEPE[1], w, h, w * .8, t, 0, .2)
    // kısa iniş: kırık taş basamaklar (Boşluk ile geri de tırmanılır)
    for (let i = 0; i < 5; i++) { const u = (i + .55) / 5, a = YOLA[2], b = YOLA[3], x = mix(a[0], b[0], u), z = mix(a[1], b[1], u), y = mix(a[2], b[2], (i + 1) / 5) + .04; const e = parca(this.g, kirikTas(3.1, 2.1, 2.25, rasgele(61 + i), .10), this.tas, x, y - 1.05, z); e.rotation.y = R(-.06, .06); this.ek(x - 1.45, x + 1.45, z - 1.06, z + 1.06, y, {kal: 2, tut: 1}) }
    for (const [x, z, w, h, t] of [[-3.1, -65.5, 3, 2.6, 7], [-12.6, -66, 3.4, 3, 9], [-13.2, -59.5, 3, 2.4, 7], [-4.4, -59, 2.6, 2, 9], [14.5, -73, 2.6, 1.8, 7], [21.8, -61, 3, 2.2, 9], [15.4, -58, 2.2, 1.5, 7], [8, -46.5, 1.8, 1.2, 9], [-12.5, -38.5, 3, 1.9, 9], [13, -38, 3.4, 2.3, 7], [-9.6, -35.4, 1.7, .9, 7], [9.5, -34.8, 1.5, .8, 9]]) this.kayaKoy(x, z, w, h, w * .9, t, R(6), .25)
    // mendireklerin taşları
    const mend = (x0, z0, x1, z1, n) => { for (let i = 0; i < n; i++) { const u = i / (n - 1); for (const s of [-1, 1]) this.kayaKoy(mix(x0, x1, u) + s * (1.5 + R(.5)), mix(z0, z1, u) + R(-.5, .5), R(1.7, 2.6), R(1.3, 2), R(1.6, 2.4), R() < .5 ? 7 : 9, R(6), .45) } }
    mend(20, -31, 20.6, -12, HAFIF ? 6 : 9); mend(16, 19, 16.5, 6, HAFIF ? 5 : 7)
    // geçidin kayaları: karanlıkta teknelerin giremediği yer
    for (const [x, z, w, h] of [[34, 2, 3.4, 6.4], [39, 7, 4, 6.8], [31, 7, 2, 5.8], [17.4, -5, 2.6, 6], [42, -2, 3, 6.3], ...YENIKAYA]) { const e = this.kayaKoy(x, z, w, h, w, (x | 0) % 2 ? 7 : 9, x, 0); e.traverse(q => { q.userData.ince = 1 }) }
    // iskele
    const g = grup(this.g), y = 1; for (let i = 0, z = -37; z < ISKELE; i++, z += .29) { const e = parca(g, new T.BoxGeometry(3.15 + R(-.1, .12), .06, .27), this.od, R(-.04, .04), y - .03 + R(-.008, .008), z); e.rotation.y = R(-.015, .015) }
    for (const s of [-1, 1]) { parca(g, new T.BoxGeometry(.14, .17, 7.5), this.odK, s * 1.25, y - .15, -33.4); for (const z of [-36.4, -34, -31.8, -29.9]) sirik(g, V(s * 1.5, -3.4, z), V(s * 1.5, y + (z === -29.9 ? .85 : .28), z), .12, this.odK) }
    birlestir(g, () => false); this.ek(-1.6, 1.6, -37.2, ISKELE, y, {tut: 0, kal: .25})
    // kablo direği (yakın)
    const d = grup(this.g); sirik(d, V(2.2, -3.4, -31.4), V(1.9, 3.5, -31.4), .13, this.odK); sirik(d, V(3.5, -.8, -34.6), V(1.95, 2.9, -31.6), .08, this.odK); sirik(d, V(1.5, .9, -35), V(1.9, 2.7, -31.6), .06, this.odK); birlestir(d, () => false); this.duvar.push([V(1.9, 1, -31.4), .36, 2]); this.kabA = V(1.9, 3.3, -31.4)
    // çalınan sandıklar: kilitleri zorlanmış, üstünde köyün balık damgası
    const san = (x, z, h, r, kt = 0) => { const e = this.esyaKoy('wooden_crate_0' + (1 + (x * 7 & 1)), x, this.kumY(x, z) + kt, z, h, r), b = new T.Box3().setFromObject(e), q = parca(this.g, new T.PlaneGeometry(h * .62, h * .31), this.damga, x + sin(r) * .0, b.max.y + .006, z); q.rotation.set(-PI / 2, 0, r + .2); q.castShadow = false; q.userData.ince = 1; return b }
    san(-5.2, -37.4, .72, .2); san(-6.3, -37.0, .62, -.4); san(-5.5, -36.2, .58, .9); this.esyaKoy('wine_barrel_01', -7.1, this.kumY(-7.1, -36.1), -36.1, .9, .4, .0)
    { const p = V(-4.72, this.kumY(-4.7, -36.9) + .03, -36.72), k = grup(this.g, p.x, p.y, p.z); parca(k, new T.BoxGeometry(.11, .025, .08), this.dmr); const h = parca(k, new T.TorusGeometry(.04, .009, 6, 14, 4.4), this.dmr, .09, .0, .03); h.rotation.x = PI / 2; k.traverse(e => { e.userData.ince = 1 }) }
    this.sandik = V(-4.3, 0, -37.1)
  }
  /* ---------- köy ---------- */
  koyKur() {
    const k = this.koy = new Koy(this.g, this.o.evMat, (x, z) => max(1.2, this.kumY(x, z))), R = rasgele(87), E = (...a) => k.ev(...a)
    E(13, 37.5, -PI / 2, 7, 5, 3.1, {renk: 1, kep: 0}); E(-13, 37.5, PI / 2, 7.4, 5, 3.2, {renk: 0, kep: 1, kapi: -.24}); E(7.6, 49.5, PI, 7, 5, 5.2, {renk: 2, kat: 2, kep: 2}); E(-11.6, 48.6, PI, 6.6, 5, 3.2, {renk: 3, kep: 0, kapi: .22})
    E(21, 34, PI, 7.5, 5, 3.2, {renk: 3, kep: 2, kapi: 0}); E(31.5, 35, PI, 7, 5, 5.2, {renk: 0, kat: 2, kep: 0, kapi: .2}); E(-20.5, 32.5, PI, 7, 5, 3.1, {renk: 2, kep: 1})
    E(-11.1, 58, PI / 2, 6.4, 5, 5.8, {renk: 1, kat: 2, kep: 2, kapi: .24}); E(1.5, 58.4, -PI / 2, 6.2, 5, 5.8, {renk: 0, kat: 2, kep: 1, kapi: .37})
    E(-13, 67, PI / 2, 6, 4.8, 3.2, {renk: 3, kep: 0}); E(0.4, 67.6, -PI / 2, 6, 4.8, 3.2, {renk: 2, kep: 2}); E(-15, 76, PI / 2, 6, 4.8, 3.1, {renk: 0, kep: 1}); E(-.9, 76.4, -PI / 2, 6.2, 4.8, 3.2, {renk: 1, kep: 0})
    E(12, 62, PI, 7, 5, 3.2, {renk: 3, kep: 1}); E(21, 47, PI, 6.6, 5, 3.2, {renk: 0, kep: 2}); E(-22.5, 47, PI, 6.4, 5, 3.2, {renk: 1, kep: 0})
    // rıhtım: taş duvar, üstü döşeme
    const Y = k.Y, r0 = (x0, x1) => { for (let x = x0; x < x1; x += 2.2) Y.ekle(this.tas, kirikTas(2.24, 3.4, 2.5, rasgele(900 + x | 0), .05).translate(x + 1.1, RY - 1.7, RIHTIM + 1.25)) }; r0(-27, 41); this.ek(-27, 41.2, RIHTIM, RIHTIM + 2.45, RY, {kal: 3, tut: 0})
    // üst kapı: iki taş ayak ve kiriş
    { const [x, z] = KAPI, y = this.kumY(x, z); for (const s of [-1, 1]) { Y.ekle(this.tas, kirikTas(1, 4.2, 1, rasgele(40 + s), .05).translate(x + s * 2.1, y + 1.6, z)); Y.ekle(this.tas, kirikTas(5.4, 2.2, .7, rasgele(50 + s), .06).translate(x + s * 5.1, y + .5, z)); this.duvar.push([V(x + s * 2.1, y, z), .72, 4]) } Y.ekle(this.odK, new T.BoxGeometry(5.6, .28, .5).translate(x, y + 3.75, z)); Y.ekle(this.odK, new T.BoxGeometry(5.9, .1, .8).translate(x, y + 3.95, z)) }
    k.bit()
    this.doseme()
    // kablo direği (uzak): sokağa taşmayan ayaklar
    const d = grup(this.g); sirik(d, V(1.9, RY - .4, 22.3), V(1.9, 4, 22.3), .13, this.odK); for (const q of [-1, 1]) sirik(d, V(1.9 + q * .5, RY - .2, 24.2), V(1.9, 3.1, 22.4), .07, this.odK); birlestir(d, () => false); this.duvar.push([V(2, RY, 22.3), .85, 2], [V(2, RY, 23.6), .9, 1]); this.kabB = V(1.9, 3.8, 22.3)
    // babalar
    for (const x of [-16, -6, 6.5, 20, BABA[0], 38]) { const e = parca(this.g, new T.LatheGeometry([[0, .62], [.13, .6], [.2, .54], [.19, .47], [.12, .4], [.12, .1], [.2, 0], [.2, -.2]].map(a => new T.Vector2(...a)), 14), this.dmr, x, RY, 21.5); e.material.side = T.DoubleSide; this.duvar.push([V(x, RY, 21.5), .34, .6]) }
    // çamaşır ipi: rüzgârı gösterir
    { const g = grup(this.g); for (const x of [15.6, 21]) { sirik(g, V(x, 1, 27), V(x, 3.3, 27), .055, this.odK); this.duvar.push([V(x, RY, 27), .22, 2]) } this.cam9 = []; const t = [0xd9d2c3, 0x8a3c34, 0xcfc7b0, 0x44617a]; for (let i = 0; i < 4; i++) { const e = parca(g, new T.PlaneGeometry(1, 1.15 - .1 * (i & 1), 8, 8).translate(0, -.57, 0), gecici(new T.MeshStandardMaterial({color: t[i], side: T.DoubleSide, roughness: 1, map: this.o.evMat.siva.map})), 16.45 + i * 1.22, 3.02, 27); e.duz = e.geometry.attributes.position.array.slice(); e.userData.ince = 1; e.frustumCulled = false; this.cam9.push(e) } this.camIp = [V(15.6, 3.2, 27), V(21, 3.2, 27)] }
    // ağ askısı, fıçılar, damgalı sandıklar
    { const g = grup(this.g); for (const x of [-9.5, -5.2]) { sirik(g, V(x, 1, 26.4), V(x, 3, 26.4), .06, this.odK); this.duvar.push([V(x, RY, 26.4), .24, 2]) } sirik(g, V(-9.7, 2.9, 26.4), V(-5, 2.9, 26.4), .04, this.odK); const t = this.agDoku.clone(); t.repeat.set(22, 10); t.needsUpdate = true; const e = this.agE = parca(g, new T.PlaneGeometry(4.1, 1.7, 14, 6).translate(0, -.85, 0), gecici(new T.MeshStandardMaterial({map: t, alphaTest: .4, side: T.DoubleSide, roughness: 1, color: 0x9a947c})), -7.35, 2.9, 26.4); e.duz = e.geometry.attributes.position.array.slice(); e.userData.ince = 1; e.frustumCulled = false }
    for (const [a, x, z, h, r] of [['wine_barrel_01', 17.2, 30.3, .9, 0], ['wine_barrel_01', 18, 30.7, .85, 1], ['wooden_crate_01', 24.2, 30.5, .7, .3], ['wooden_crate_02', 25.1, 30.7, .6, -.2], ['wine_barrel_01', -10.2, 41.2, .88, 0], ['wooden_bucket_01', 9.9, 40.6, .36, 0], ['wooden_crate_02', 9.9, 34.4, .62, .2], ['wine_barrel_01', -8.1, 63.1, .85, 0]]) this.esyaKoy(a, x, max(this.kumY(x, z), z < 23 ? RY : 0) + .02, z, h, r, .0)
    { const q = parca(this.g, new T.PlaneGeometry(.9, .45), this.damga, 21, 2.5, 31.42); q.rotation.y = PI; q.castShadow = false; q.userData.ince = 1 }
    { const q = parca(this.g, new T.PlaneGeometry(.42, .21), this.damga, 24.2, 1.95, 30.13); q.rotation.y = PI + .3; q.visible = false }
    // oturma taşı ve yedek fitilin kutusu
    parca(this.g, kirikTas(1.9, .5, .6, rasgele(5), .05), this.tas, -2.4, 1.42, 44.2); this.fitKutu = this.esyaKoy('wooden_crate_01', -3, 1.66, 44.2, .24, .4); this.fitYer = V(-2.6, 1.3, 43.3)
  }
  // meydan ve sokak taşı: yere yapışan, kenarı toprağa karışan döşeme
  doseme() {
    const dos = (x, z) => max(us(0, 1.2, z - 22.2) * us(32, 29.5, z + .8 * sin(x * .7)) * us(-26, -23, x) * us(41, 38, x), us(10.6, 8.6, hypot(x, (z - 37) * 1.05) + .5 * sin(x + z)), us(2.5, 1.5, izde(SOKAK, x, z)[0] + .2 * sin(z * 1.7)))
    const p = [], u = [], c = [], ix = [], I = new Map(), st = 1, no = (i, j) => { const k = i * 1000 + j; if (I.has(k)) return I.get(k); const x = -28 + i * st, z = 22 + j * st, n = p.length / 3; p.push(x, this.kumY(x, z) + .03, z); u.push(x * .36, z * .36); c.push(1, 1, 1, dos(x, z)); I.set(k, n); return n }
    for (let i = 0; i < 71; i++) for (let j = 0; j < 62; j++) { const x = -28 + i * st, z = 22 + j * st; if (max(dos(x, z), dos(x + st, z), dos(x, z + st), dos(x + st, z + st)) < .02) continue; const a = no(i, j), b = no(i + 1, j), d = no(i, j + 1), e = no(i + 1, j + 1); ix.push(a, d, b, b, d, e) }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); g.computeVertexNormals()
    const t = this.o.evMat.tas; const e = ek(this.g, new T.Mesh(g, gecici(new T.MeshStandardMaterial({map: t.map, bumpMap: HAFIF ? null : t.map, bumpScale: 4, color: 0xa39c92, roughness: .95, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2})))); e.receiveShadow = true; e.renderOrder = 1
  }
  /* ---------- üç fener ---------- */
  fenerler() {
    const U = this.o.U, d = this.dmr, f = (o, x, y, z) => { const e = new KoyFener(this.g, {U, demir: d, ...o}); e.g.position.set(x, y, z); return e }; this.F = []
    { const [x, z] = FEN[0], g = grup(this.g, x, RY, z); sirik(g, V(0, -.3, 0), V(0, 2.72, 0), .085, this.odK); sirik(g, V(0, 2.55, 0), V(.46, 2.55, -.28), .04, this.odK); sirik(g, V(0, 2.1, 0), V(.3, 2.52, -.18), .03, this.odK); this.F.push(Object.assign(f({}, x + .42, RY + 1.98, z - .26), {i: 0, s: 0, zY: RY})); sirik(g, V(.42, 2.55, -.26), V(.42, 2.24, -.26), .008, d); this.duvar.push([V(x, RY, z), .32, 2.6]) }
    { const [x, z] = FEN[1], y = 4.02; this.F.push(Object.assign(f({renk: 0xff2a1c, cam: 0xff5548}, x, y - .12, z), {i: 1, s: 0, zY: 1.2})); const g = grup(this.g); sirik(g, V(-10.5, y + .42, z), V(x - .02, y + .42, z), .028, d); sirik(g, V(-10.5, y - .1, z), V(x - .3, y + .4, z), .018, d); sirik(g, V(x, y + .42, z), V(x, y + .13, z), .007, d)
      // oluk: kopuk ucu fenerin üstüne damlatıyor, çevrilince boşalır
      const o = this.oluk = grup(this.g, -10.28, y + .98, z + .9); const q = parca(o, new T.CylinderGeometry(.075, .075, 1.3, 10, 1, true, PI / 2, PI).rotateX(PI / 2).rotateZ(PI), gecici(new T.MeshStandardMaterial({color: 0x6f7a78, metalness: .5, roughness: .55, side: T.DoubleSide})), 0, 0, -.62); void q; this.olukA = 0
      this.damla = Array.from({length: 3}, (_, i) => { const e = parca(this.g, new T.SphereGeometry(.018, 6, 5), gecici(new T.MeshStandardMaterial({color: 0xbcd6ea, roughness: .1, emissive: 0x3a5066}))); e.castShadow = false; e.scale.y = 1.8; e.fz = i / 3; e.userData.ince = 1; return e })
      // tırmanılan iki sandık
      this.esyaKoy('wooden_crate_02', -9.2, this.kumY(-9.2, 36.5), 36.5, 1.18, 0); this.ek(-9.85, -8.55, 35.9, 37.1, this.kumY(-9.2, 36.5) + 1.18, {kal: 1.1}); this.basY = this.kumY(-9.2, 36.5) + 1.18 }
    { const [x, z] = FEN[2], y = this.kumY(x, z); this.F.push(Object.assign(f({}, x, y + 5.1, z), {i: 2, s: 0, zY: y, in: 0})); this.ipW = V(-8.55, y + 5.75, z); this.ipE = V(-1.05, y + 5.75, z); this.kelY = this.kumY(-1.6, 59.6); this.kel = V(-1.14, this.kelY + 1.12, 59.6); const g = grup(this.g, this.kel.x, this.kel.y, this.kel.z); for (const s of [-1, 1]) sirik(g, V(.1, s * .05, 0), V(-.1, s * .13, 0), .016, d); for (const p of [this.ipW, this.ipE]) { const h = parca(this.g, new T.TorusGeometry(.06, .014, 6, 14), d, p.x, p.y, p.z); h.userData.ince = 1 } }
    this.kucuk = []; /* sokaktaki küçük kandiller: yalnız hale ve cam */ for (const [x, z] of [[9.2, 34.4], [-9.9, 41.6], [3.2, 46.6], [-7.6, 45.8], [5.5, 30.9]]) { const y = max(1.2, this.kumY(x, z)), g = grup(this.g, x, y, z); sirik(g, V(0, -.3, 0), V(0, 2.3, 0), .05, this.odK); const e = hazir('wooden_lantern_01'), b = new T.Box3().setFromObject(e), s = .42 / (b.max.y - b.min.y); e.scale.setScalar(s); ek(g, e, 0, 2.28 - b.min.y * s, 0); const h = ek(g, new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: 0xffab55, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}))), 0, 2.46, 0); g.h = h; g.v = 1; g.hd = 1; h.scale.setScalar(2); this.duvar.push([V(x, y, z), .2, 2.4]); this.kucuk.push(g) }
    for (const q of this.F) { q.h = 1; q.v = 1 }
  }
  /* ---------- sal ve kablo ---------- */
  salKur() {
    { /* halat ve ipler: kamerayla oyuncunun arasına girince noktalanır, eldeki ip hiç silinmez */ const e = this.ip.e, M = gecici(e.material.clone()); M.userData = {}; this.ipS = {value: SAY.uSy.value.clone()}; e.material = aradaSaydam(M, {uSy: this.ipS}) }
    const s = this.S9 = new Sal(this.g, this); this.sz = S0; this.sv = 0; this.dum = 0; this.dumH = 0; this.fr = 0
    this.dek = this.ek(-1.5, 1.5, 0, 0, s.ust, {tut: 0, kal: .3, gez: 1}); this.asF = new GazFeneri(this.o.U); s.g.add(this.asF.g); this.asF.g.position.copy(s.kanca).y -= .31; this.asF.yak(1); this.asF.g.visible = false; this.asF.g.traverse(e => { e.userData.ince = 1 }); this.asH = ek(this.asF.g, new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: 0xffa85a, transparent: true, opacity: .5, depthWrite: false, blending: T.AdditiveBlending, fog: false}))), 0, .14, 0); this.asH.scale.setScalar(1.3)
    // akıntının döndüğü köpük çizgisi
    const t = DOKU(256, 128, (x, Q) => { x.clearRect(0, 0, 256, 128); for (let i = 0; i < 210; i++) { const a = Q() * 256, b = 64 + (Q() + Q() - 1) * 52, r = 2 + Q() * 9; x.fillStyle = `rgba(232,244,250,${.10 + .3 * Q()})`; for (const d of [0, -256, 256]) { x.beginPath(); x.ellipse(a + d, b, r * 1.7, r * .7, Q() * .6, 0, 7); x.fill() } } }); t.wrapS = T.RepeatWrapping; t.repeat.set(7, 1); this.kopM = gecici(new T.MeshBasicMaterial({map: t, transparent: true, opacity: .55, depthWrite: false}))
    const g = new T.PlaneGeometry(74, 2.6, 74, 2).rotateX(-PI / 2); this.kopE = ek(this.g, new T.Mesh(g, this.kopM), 0, .06, CIZGI); this.kopD = g.attributes.position.array.slice(); this.kopE.renderOrder = 3; this.kopE.frustumCulled = false
    // akıntıyı gösteren ince çizgiler
    this.akT = Array.from({length: HAFIF ? 14 : 30}, (_, i) => { const R = this.R9, e = ek(this.g, new T.Mesh(new T.PlaneGeometry(1.5, .09).rotateX(-PI / 2), this.akM ||= gecici(new T.MeshBasicMaterial({color: 0xc4dcec, transparent: true, opacity: .26, depthWrite: false, fog: true}))), R(-14, 14), .07, R(-26, 16)); e.renderOrder = 3; e.hz = R(.9, 1.5); return e })
    this.gos = document.createElement('div'); this.gos.id = 'gos21'; this.gos.hidden = true; this.gos.style.cssText = 'position:fixed;left:50%;bottom:24%;width:min(50vw,330px);height:16px;transform:translateX(-50%);border:2px solid #f3dcae;border-radius:9px;background:#0d1a25cc;pointer-events:none;z-index:4;overflow:visible'; this.gosI = document.createElement('i'); this.gosI.style.cssText = 'position:absolute;top:-5px;width:6px;height:22px;margin-left:-3px;border-radius:3px;background:#fff6d7'; this.gosY = document.createElement('b'); this.gosY.style.cssText = 'position:absolute;top:0;height:100%;background:#4fae5acc;border-radius:7px'; this.gos.append(this.gosY, this.gosI); document.getElementById('hud').append(this.gos)
  }
  tekneler() {
    this.tek = [[0xd8d2c0, 0x2f5f7a, 0x8a4a34], [0x9fb6b0, 0x7a2f2a, 0x3c4650], [0xcdb98c, 0x3b5a3c, 0x5a3a2a]].map((renk, i) => { const g = kayik(this.g, this.B, {renk, L: 6.2 - .3 * i}); g.no = i; const f = ek(g, new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: 0xffa04a, transparent: true, opacity: .7, depthWrite: false, blending: T.AdditiveBlending, fog: false}))), .1, 1.9, 1.1); f.scale.setScalar(.8); g.f = f; return g })
  }
  kisiler() {
    const {U} = this.o; this.kad = new Kadin(this.g, U, {govde: KISI.n.govde, doku: KISI.n.doku, kim: 'n'}); this.kad.pos.set(-7.9, 1.2, 37.2); this.kad.yaw = -2; this.koca = new Adam(this.g, U, KISI.b, 'b', {boy: 1, sik: true}); this.taf = [new Adam(this.g, U, KISI.q, 'q', {boy: .98}), new Adam(this.g, U, KISI.v, 'v', {boy: 1})]; for (const a of [this.koca, ...this.taf]) { a.goster(true); a.ekPoz = (J, k, t) => { if (a === this.koca) this.kocaPoz(J, k, t); this.kurekPoz(J, a, k) } }
    this.kad.ekPoz = J => this.kadPoz(J); this.kar9 = 0
  }
  agaclar() {
    const R = rasgele(2183), l = this.agac = [], ekle = (x, z, k, tip) => l.push({x, z, y: this.kumY(x, z) - .15, tip, k, yaw: R(6.28), ex: R(-.03, .03), ez: R(-.03, .03)})
    for (let z = -96; z < -36; z += 3.6) for (let x = -44; x < 46; x += 3.6) { const X = x + R(-1.4, 1.4), Z = z + R(-1.4, 1.4), q = R(), a = min(izde(YOLA, X, Z)[0], izde(YOLB, X, Z)[0]); if (a < 2.7 || this.kumY(X, Z) < 1.5 || hypot(X, Z + 78) < 7.5 || Z < -76 && abs(X) < 9.5 && Z > -94 || Z > -44 && abs(X) < 17) continue; if (abs(X) < 9 + (Z + 78) * .45 && Z > -79) { if (q < .22 && a > 3.2 && Z < -50) ekle(X, Z, R(.3, .42), 2); continue } if (q < .72) ekle(X, Z, q < .25 ? R(.6, 1.1) : R(.72, 1.1), q < .25 ? 2 : q < .5 ? 0 : 1) }
    for (let i = 0; i < 240 && l.length < (HAFIF ? 190 : 260); i++) { const x = R(-58, 66), z = R(30, 97); if (x > -27 && x < 40 && z < 85 || min(izde(SOKAK, x, z)[0], izde(KARA, x, z)[0]) < 4.8 || this.kumY(x, z) < 2 || l.some(a => hypot(a.x - x, a.z - z) < 2.6)) continue; ekle(x, z, R(.55, 1), R(3) | 0) }
    this.B.eg.kur((x, z) => z < -40 ? this.kumY(x, z) > 1.2 ? .5 * us(1.3, 2.6, min(izde(YOLA, x, z)[0], izde(YOLB, x, z)[0])) * us(5, 8, hypot(x, z + 78)) : 0 : z > 46 ? .25 * us(2.6, 4.6, izde(SOKAK, x, z)[0]) : 0)
  }
  sonra() {
    for (const [x, z, poz, yaw, kalp] of [[9.4, -71.9, 'siper', 2.2, true], [-10.4, -47.5, 'yardim', .9, true], [-18.5, 27.5, 'sendeleyen', 2.6, true], [-7.9, 72.4, 'dayanan', 2.2, true]]) this.heykel(x, z, poz, yaw, kalp, .04, 1.02, undefined, this.kumY(x, z))
  }
  // Köyün ardındaki dağlar ve öbür yerleşimlerin ışıkları (20'nin son karesindeki silüet)
  manzara() {
    const g = this.uzakG = grup(this.g), R = rasgele(21), dag = []
    for (const [r, h, c, sd] of [[420, 52, 0x15223a, 1], [300, 21, 0x111c32, 5]]) { const p = [], ix = [], n = 220; for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, y = h * (.52 + .26 * sin(i * .2285 + sd) + .13 * sin(i * .5712 + sd * 2) + .07 * sin(i * 1.628)) * (.35 + .65 * us(1.5, .5, abs(wrap(a)))) * us(.6, 1, abs(wrap(a))); p.push(r * sin(a), -2, r * cos(a), r * sin(a), max(-1, y), r * cos(a)); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3) } const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setIndex(ix); const m = ek(g, new T.Mesh(e, gecici(new T.MeshBasicMaterial({color: c, fog: false, side: T.DoubleSide})))); m.frustumCulled = false; m.renderOrder = -1; m.c0 = new T.Color(c); dag.push(m) } this.dag = dag; this.kara(R)
  }
  /* üst kapının ardı: zeminin bittiği yerden (z 100) uzağa giden kara yolu, tepeler, seyrek çam */
  karaY(x, z) {
    const d = z - 100, n = fbm(x * .021 + 5, z * .021 + 2, 3) - .5; let y = this.yuk(x, min(z, 100)); if (d <= 0) return y
    y = mix(y, 15 + 30 * n + 16 * us(20, 90, abs(x - 2)) + 14 * us(60, 190, d), us(0, 46, d)); y = mix(y, 12 + 7 * us(110, 250, z), us(13, 3.6, izde(KARA, x, z)[0])); return mix(y, -6, us(150, 210, abs(x)))
  }
  kara(R) {
    const ad = HAFIF ? 7 : 4.2, W = 420, D = 200, a = ceil(W / ad), b = ceil(D / ad), p = [], c = [], ix = [], C1 = new T.Color(0x4a5230), C2 = new T.Color(0x6a6146), C3 = new T.Color(0x4d3f2f), q = new T.Color()
    for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const u = i / a * 2 - 1, x = -2 + W / 2 * Math.sign(u) * abs(u) ** 1.9, z = 97.4 + D * (j / b) ** 1.7; p.push(x, this.karaY(x, z) - 1.1 * us(99.3, 97.6, z), z) /* ortada ve sınırda sık */; q.copy(C1).lerp(C2, us(.35, .7, fbm(x * .06, z * .06, 3))).lerp(C3, us(3, 1.5, izde(KARA, x, z)[0])); c.push(q.r * .62, q.g * .62, q.b * .62); if (i < a && j < b) { const k = j * (a + 1) + i; ix.push(k, k + a + 1, k + 1, k + 1, k + a + 1, k + a + 2) } }
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setAttribute('color', new T.Float32BufferAttribute(c, 3)); e.setIndex(ix); e.computeVertexNormals(); const m = ek(this.uzakG, new T.Mesh(e, gecici(new T.MeshStandardMaterial({vertexColors: true, roughness: 1})))); m.userData.ince = 1
    const g = new T.LatheGeometry([[0, 8.4], [1.1, 5.4], [.55, 5.3], [1.65, 3.4], [.8, 3.3], [2.1, 1.1], [.16, 1.2], [.16, 0]].map(q => new T.Vector2(...q)), 7), N = HAFIF ? 70 : 150, cm = new T.InstancedMesh(g, gecici(new T.MeshStandardMaterial({color: 0x24351f, roughness: 1, side: T.DoubleSide})), N), M4 = new T.Matrix4(), Q = new T.Quaternion(), U = V(0, 1, 0)
    for (let i = 0, k = 0; i < N && k < 2000; k++) { const x = (R() - .5) * 250, z = 112 + R() * 150; if (izde(KARA, x, z)[0] < 7 || fbm(x * .03 + 9, z * .03, 2) < .42) continue; const s = .8 + .9 * R(); cm.setMatrixAt(i++, M4.compose(V(x, this.karaY(x, z) - .4, z), Q.setFromAxisAngle(U, R() * 6), V(s, s * (1 + .3 * R()), s))); cm.count = i } cm.frustumCulled = false; cm.userData.ince = 1; this.uzakG.add(cm)
  }
  /* ---------- açılış: kayıttan ya da bölüm başından ---------- */
  basla() {
    const kay = oku(), k = this.B.k, m = this.o.me, K = this.K, p = kay?.k === k ? kay : null
    const g = this.gozKapak = document.createElement('div'); g.style.cssText = 'position:fixed;inset:0;background:#060914;pointer-events:none;z-index:2;opacity:0'; document.body.append(g)
    this.plan = document.createElement('div'); this.plan.id = 'plan21'; this.plan.className = 'planK'; document.body.classList.add('kiyi21'); this.plan.style.cssText = 'position:fixed;bottom:16%;left:50%;transform:translateX(-50%);text-align:center;white-space:pre-line;color:#fff6d7;padding:.7em 1.3em;max-width:65vw;background:#101b25ed;border:1px solid #c7a068;border-radius:9px;font:600 clamp(12px,1.4vw,20px)/1.45 system-ui;pointer-events:none;z-index:4'; this.plan.hidden = true; document.getElementById('hud').append(this.plan)
    this.adim21 = p?.adim || 0; this.iler = 0; this.sure = 0; this.sonBos = V(); this.hedef = null; this.metin = ''; this.durum = 'oyna'; this.kBin = 0; this.ruzK = 1; this.olay = 0; K.h.goster(true); this.op = 1
    // her aşamanın başlangıç hâli
    const son9 = k > 83, kopr = this.S9.kop; this.asili = k === 84 && this.adim21 > 9 || k === 85 || k === 86 && !(this.adim21 > 0); this.fenS = k > 86 ? (kay?.fener || [0, 0, 0]).slice() : [0, 0, 0]; if (k === 88) this.fenS = [9, 9, 9]
    if (k >= 85) { kopr[0].a = kopr[0].h = 0 } if (k >= 86) this.sz = S1; if (k >= 87 || k === 86 && this.adim21 > 1) kopr[1].a = kopr[1].h = 1; if (k === 84) kopr[0].a = kopr[0].h = this.adim21 > 2 ? 1 : 0
    if (son9) for (const q of this.kucuk) q.v = q.hd = 0; this.F.forEach((f, i) => { f.h = f.v = k === 83 ? 1 : k < 86 ? i === 1 ? 0 : 1 : k === 88 ? 1 : 0; f.kap = f.kapH = f.h && k === 88 ? 0 : 1; f.s = 0 }); if (k >= 87) { this.F.forEach((f, i) => { f.s = this.fenS[i]; if (f.s >= 9) { f.h = f.v = 1; f.kap = f.kapH = 0 } }); this.fitil = this.F[1].s > 0 ? 1 : 0 } if (k === 88 || this.F[1].s > 1) this.olukA = 1
    if (k >= 86) this.koy.P.forEach((q, i) => { q.kap = q.hedef = k === 88 && this.adim21 > 6 ? 0 : k > 86 || this.adim21 > 0 ? 1 : 0; this.koy.yaz(i) })
    if (k > 83) this.koy.P.forEach((q, i) => { q.isik = k === 88 && this.adim21 > 6 ? .7 : this.kisik(i); this.koy.yaz(i) })
    if (k >= 87) { this.kad.pos.set(8.6, RY, 24.4); this.kad.yaw = 2.6 }
    this.isBas(p)
    const yer = {83: [0, -78, 0], 84: [0, -40, 0], 85: [.3, this.sz - .6, 0], 86: [.2, this.sz + .6, 0], 87: [-5.4, 37.6, -2], 88: [10, 26, 1.2]}[k]; let [x, z, yaw] = yer
    if (p?.oyuncu && ![85].includes(k) && !(k === 86 && !this.adim21) && [p.oyuncu.x, p.oyuncu.z, p.oyuncu.yaw].every(Number.isFinite) && this.olur(p.oyuncu.x, p.oyuncu.z) && hypot(p.oyuncu.x, p.oyuncu.z - this.sz) > 4.2 && !(k > 86 && p.oyuncu.z < 0)) ({x, z, yaw} = p.oyuncu)
    this.salYaz(0); Object.assign(m, {x, z, yaw}); m.y = this.zemin(x, z) ?? this.kumY(x, z); this.sonBos.set(x, m.y, z); K.koy(x + 1.02 * cos(yaw) + .1 * sin(yaw), z - 1.02 * sin(yaw) + .1 * cos(yaw), yaw); if (k === 85 || k === 86 && !this.adim21) this.kBin = 1; if (k > 83) K.otur('dur', 0); else K.otur('otur', 0)
    this.isikAn = 1; this.hvH = 1; this.o.bak(yaw); this.git('oyna'); if (k === 83 && !p) this.git('giris', true); this.o.snap(); this.gorevAc(); if (this.adim21 > 6 && k === 88) this.aydin = 1; if (k === 88 && this.adim21 > 6) { this.koca.pos.set(31.2, RY, 24); this.kad.pos.set(30.3, RY, 24.3) }
    this.adimAna(0, false, 0, 0)
  }
  kaydet() { const {x, y, z, yaw} = this.o.me; try { localStorage.setItem(KAYIT, JSON.stringify({v: 2, par: this.par, k: this.B.k, adim: this.adim21, fener: this.F.map(f => f.s >= 9 ? 9 : 0), oyuncu: {x, y, z, yaw}})) } catch {} }
  asamaGec(k) { this.adim21 = 0; this.iler = 0; this.o.asama(k); this.kaydet(); this.gorevAc() }
  kutuYaz(y, sn) { this.plan.textContent = y; this.planT = this.t + sn }
  gorevAc() { const y = ['GÖREV: Köyün fenerleri bir bir sönüyor. Kıyıya in.\nSağda kırık basamaklar (kısa), solda patika (uzun)', 'GÖREV: Karşıya geçmek için korsanların salını onar.', 'GÖREV: Salla karşı kıyıya geç.\nAkıntı dümene çarptıkça sal kablo boyunca gider', 'GÖREV: Köye çık, neler olduğunu öğren.', 'GÖREV: Üç feneri yeniden yak: rıhtım, kırmızı, yokuş.\nİstediğinden başla', this.adim21 ? 'GÖREV: Sandalları kıyıya al.' : 'GÖREV: Üç ışık da yandı.\nDış rıhtımdaki sis çanıyla dönüş işaretini ver'][this.B.k - 83]; if (!(this.B.k === 88 && this.adim21 > 6)) this.kutuYaz(y, 5.5) }

  /* ---------- yürüme ---------- */
  zemin(x, z, y = 99) { let g = super.zemin(x, z, y); for (const q of this.S9?.kop || []) { if (q.a < .9 || abs(x) > .62) continue; const t = (q.s * (z - this.S9.g.position.z) - 2.36) / (q.uz || 1.4); if (t < -.06 || t > 1.08) continue; const h = mix(this.S9.ust, q.uy, clamp(t)) + .03; if (h < y + .46 && (g === null || h > g)) g = h } return g }
  /* buraya basılabilir mi: su ve sınır */
  olur(x, z) {
    const s = z - this.sz; if (abs(x) < 1.42 && abs(s) < 2.12) return true; for (const q of this.S9.kop) { const t = q.s * s; if (q.a > .9 && abs(x) < .45 && t > 2 && t < 2.5 + (q.uz || 1.4) + .25) return true }
    if (abs(s) < 2.45 && abs(x) < 1.85) return false
    if (abs(x) < 1.5 && z > -37.3 && z < ISKELE - .08 || z > RIHTIM + .12 && z < 23.3 && x > -26.6 && x < 40.8) return true
    if (this.kumY(x, z) < -.3 || z > -35.3 && z < -28 && abs(x) < 4.2) return false // iskelenin yanı: direklerin arasına girilmez
    return z < -4 ? abs(x) < 27 && z > -87 && z < -31.6 : x > -25.5 && x < 40.5 && z > RIHTIM - .2 && z < KAPI[1] + 1.4 && (z < 80 || x > KAPI[0] - 7.6 && x < KAPI[0] + 7.6)
  }
  carp(m) {
    Basamakli.prototype.carp.call(this, m); this.koy.carp(m, .28)
    for (const [p, r] of this.duvar) { const d = hypot(m.x - p.x, m.z - p.z); if (d < r && d > 1e-4 && m.y < p.y + 2.2) { m.x = p.x + (m.x - p.x) * r / d; m.z = p.z + (m.z - p.z) * r / d } }
    for (const a of [this.kad, this.koca]) { if (a.pos.z < 0 || a === this.koca && !this.karada) continue; const d = mes(m, a.pos); if (d < .48 && d > .01) { m.x = a.pos.x + (m.x - a.pos.x) * .48 / d; m.z = a.pos.z + (m.z - a.pos.z) * .48 / d } }
    { /* saldaki fıçı ve halat */ const x = m.x, z = m.z - this.sz; if (abs(z) < 2.3) for (const [a, b, r] of [[-1.18, -.35, .62], [1.2, .2, .44], [1, -1.35, .36]]) { const d = hypot(x - a, z - b); if (d < r && d > .01) { m.x = a + (x - a) * r / d; m.z = this.sz + b + (z - b) * r / d } } }
    const s = this.sonBos; if (!this.olur(m.x, m.z)) { if (this.olur(m.x, s.z)) m.z = s.z; else if (this.olur(s.x, m.z)) m.x = s.x; else { m.x = s.x; m.z = s.z } }
    const N = this.B.engel, u = this.itV ||= V(); if (N) { let it = 0; for (; it < 3 && N.govde(m.x, m.y, m.z, .25, u) > .003; it++) { m.x += u.x; m.z += u.z } if (it && mes(s, m) < .014 || N.govde(m.x, m.y, m.z, .25, u) > .02 && mes(s, m) < .4 && abs(s.y - m.y) < .5 || !this.olur(m.x, m.z)) { m.x = s.x; m.z = s.z } }
    s.set(m.x, m.y, m.z)
  }
  kurtCarp(K) { this.koy.carp(K, .3); for (const [p, r] of this.duvar) { const d = hypot(K.x - p.x, K.z - p.z), R = r + .12; if (d < R && d > .01) { K.x = p.x + (K.x - p.x) * R / d; K.z = p.z + (K.z - p.z) * R / d } } }
  yakinAgac(x, z) { return (this.B.ag.l || []).filter(a => abs(a.x - x) < 2 && abs(a.z - z) < 2) }
  dolu() { return false } kisalt() { }
  /* halat kameranın önünden geçmez: kamera sağdayken bakış çizgisi halatın ya altından ya üstünden gider, geçiş yumuşaktır (sıçramaz) */
  kamSinir(p) {
    const m = this.o.me, w = us(.9, 1.6, p.x) * us(9.5, 7.5, abs(p.z - this.sz)) * us(1.5, 1.1, m.x), g = m.y + 1.1, yc = p.x > 1.86 ? g + (p.x - m.x) / (1.86 - m.x) * (2.6 - g) : 2.6, B = .5
    if (w > 0) { if (abs(p.y - yc) > B || !this.kaS) this.kaS = p.y > yc ? 1 : -1; const d = yc + this.kaS * B - p.y; this.kaH = d * this.kaS > 0 ? d * w : 0 } else this.kaH = this.kaS = 0
    this.kaO = (this.kaO || 0) + (this.kaH - (this.kaO || 0)) * son(10, this.dt19 || .016); p.y = max(p.y + this.kaO, this.kamYer(p.x, p.z) + .2)
    /* kameranın kendisi kalkık tahtanın içine düşmez, üstünden geçer */ for (const q of this.S9.kop) { const h = this.S9.ust + 1.75, k = us(.9, .25, abs((p.z - this.sz) * q.s - 2.5)) * us(1.1, .62, abs(p.x)) * us(.5, .1, q.a); if (k > 0 && p.y < h) p.y += (h - p.y) * k }
  }
  hiz() { return this.tutar || this.B.k > 87 ? 0 : 1 / 720 }
  /* oyuncu saldayken kol korkuluğun dışında güverteden yüksekte kalır. Araya giren tahta, direk ve ip saydamlaşır (aradaSaydam) */
  kamYer(x, z) {
    let y = max(this.kumY(x, z), dalga(x, z) + .3, super.zemin(x, z) ?? -9); const K = this.salK || 0, d = z - this.sz; if (K < .01 || abs(d) > 9) return y; const u = this.S9.ust
    y = max(y, u - .4 + K * (1.25 * us(1.35, 1.75, max(abs(x), abs(d) - .65)))); y = max(y, u - .3 + K * 1.3 * us(1.3, .5, hypot(x + 1.18, d + .35))) /* fıçının üstünden aşar */; return y
  }
  govdeleri(p, B) {
    const s = this.S9; if (abs(p.z - this.sz) < 9) { const n = (x, y, z) => s.nokta(x, y, z); for (const z of [-1.75, 1.75]) B.push([n(1.64, .6, z), n(1.66, 2.9, z), .2]); B.push([n(-1.18, .7, -.35), n(-1.18, 1.25, -.35), .5], [n(-1.5, .3, 0), n(1.5, .3, 0), .4]); for (const q of [-1, 1]) B.push([n(q * 1.66, 1.1, -2.2), n(q * 1.66, 1.1, 2.2), .12]) }
    for (const a of [this.kad, this.koca, ...this.taf]) if (a.e.visible && a.pos.distanceToSquared(p) < 40) B.push([V(a.pos.x, a.pos.y + .3, a.pos.z), V(a.pos.x, a.pos.y + 1.6, a.pos.z), .42])
    for (const g of this.tek) if (g.visible && g.position.distanceToSquared(p) < 80) { const c = cos(g.rotation.y), q = sin(g.rotation.y); B.push([g.position.clone().add(V(-q * 2.2, .3, -c * 2.2)), g.position.clone().add(V(q * 2.2, .3, c * 2.2)), 1.1]) }
  }
  /* sahneye girince ve filmden çıkınca */
  git(d, tut = false, yaw) {
    this.durum = d; this.sure = 0; this.iler = 0; this.metin = ''; this.hedef = null; this.sz9 = null; this.eyl = null; this.fd = {}; document.body.classList.toggle('adaUyanis', tut && !['dumen', 'cek', 'yakala', 'isik'].includes(d))
    if (tut) { this.o.yurudu(0, 0); Object.assign(this.o.me, {v: 0, vx: 0, vz: 0, vy: 0, air: 0, fly: false}) } else if (this.tutar) { this.o.snap(); if (yaw !== undefined) this.o.bak(yaw) }
    this.tutar = tut; this.kolTut = ['dumen', 'cek', 'yakala', 'isik'].includes(d); this.gos.hidden = !['dumen', 'cek'].includes(d)
  }
  el(y, bas) { return (this.o.touch ? 'El' : 'E') + (bas ? ' (basılı tut): ' : ': ') + y }
  /* ortak iş: yaklaş, E */
  is(p, yazi, sn = 0, r = 1.45) {
    this.hedef = p; const m = this.o.me, d = mes(m, p); if (d > r || abs(m.y - p.y) > 1) { this.metin = yazi; this.iler = 0; return false }
    this.metin = this.el(yazi, !!sn); if (!sn) return this.bas19; this.iler = clamp(this.iler + (this.el19 ? 1 : -.55) * this.dt19 / sn); if (this.iler > 0) this.metin += '  %' + floor(100 * this.iler)
    if (this.el19 && this.bakP) m.yaw += wrap(yon(m, this.bakP) - m.yaw) * son(9, this.dt19); if (this.iler >= 1) { this.iler = 0; return true } return false
  }
  bitAdim(ses) { this.adim21++; this.iler = 0; if (ses) snd.play(ses, .6); this.kaydet() }
  soyle21(ad) { const [k, y, s] = SOZ[ad], f = 'f21_' + ad; this.o.konus(k, y); snd.anlat(f); const n = snd.kayitBoyu(f) || s; this.sus19 = this.t + n; this.kad.konus = k === 'balikciK' ? 1 : 0; return n }
  /* film konuşması: sırayla söyler. szi: süren (ya da son) sözün sırası, -1 henüz yok. bitince true */
  konusma(l, bas = .4, ara = .45) { const q = this.sz9 ||= {i: -1, t: bas, n: 0}; q.n += this.dt19; if (this.sus19 > this.t) return false; if (!q.b && q.i >= 0) { q.b = 1; q.t = ara } if ((q.t -= this.dt19) > 0) return false; if (q.i + 1 >= l.length) return true; q.i++; q.b = 0; q.n = 0; this.soyle21(l[q.i]); return false }
  get szi() { return this.sz9?.i ?? -1 }
  zamanda(a, t0, f) { if (!this.fd[a] && this.sure > t0) { this.fd[a] = 1; f() } }

  /* ---------- her kare ---------- */
  adim(dt, E) { this.o.env.adim(dt); this.mes = 0; this.yavas = 1; this.tus9 = this.o.touch ? 'El' : 'E'; this.adimAna(dt, E, 0, 0) }
  tutAdim(dt, ix, iy, zip, E) { this.o.env.adim(dt); if (this.cik9) this.cikAdim(dt); this.adimAna(dt, E, ix, iy) }
  sahneAdim() { }
  adimAna(dt, E, ix, iy) {
    if (!this.op) return; this.dt19 = dt; this.bas19 = E && !this.el19; this.el19 = E; this.hedef = null; this.metin = ''; this.bakP = null; this.eyl = null; const k = this.B.k, h = this.durum, t = this.sure += dt
    if (this.sus19 && this.t > this.sus19) { this.o.konus(null); this.sus19 = 0; this.kad.konus = 0 }
    this.gozKapak.style.opacity = 0; this.plan.hidden = !(this.planT > this.t) || this.sus19 > 0 || this.tutar && !this.kolTut; this.o.env.kilit = this.tutar && !this.cik9 || this.asili ? 1 : 0
    this.salK = (this.salK || 0) + ((this.saldaMi ? 1 : 0) - (this.salK || 0)) * son(4, dt); this.salAdim(dt, h === 'dumen' ? ix : 0, h === 'dumen' ? iy : 0)
    if (h !== 'oyna') this['f_' + h](dt, t, ix, iy); else if (!this.cik9) this['a' + k](dt)
    this.cevre(dt); this.isAdim(dt); this.kopAdim(dt); this.kisiAdim(dt)
    if (!this.tutar && k < 88 && (this.bedT = (this.bedT ?? 95) - dt) < 0 && !this.sus19) { this.bedT = 260; this.o.beddua() }
  }
  /* rüzgâr: 7,5 saniyede bir diner */
  cevre(dt) {
    const f = this.t / 7.5 % 1; this.ruzK = .18 + .82 * (us(.02, .14, f) * us(.62, .54, f)); this.esinti = this.ruzK > .45; this.rz.set(RUZ[0] * 2 * this.ruzK, 0, RUZ[1] * 2 * this.ruzK)
    this.koy.adim(dt)
    for (const q of this.kucuk) { q.v += (q.hd - q.v) * son(q.hd ? 3 : 8, dt); q.h.material.opacity = .62 * q.v * (.94 + .06 * sin(this.t * 9 + q.position.x)) }
    for (const F of this.F) F.adim(dt, this.t, F.zY)
    { const F = this.F[2]; F.iA = (F.iA ?? F.in) + (F.in - (F.iA ?? F.in)) * son(3.2, dt); const [x, z] = FEN[2]; F.g.position.set(x, F.zY + mix(5.1, 1.42, F.iA), z) }
    this.olukH ??= this.olukA; this.olukH += (this.olukA - this.olukH) * son(4, dt); this.oluk.rotation.y = 1.5 * this.olukH; this.oluk.rotation.x = .07
    for (const e of this.damla) { const u = (this.t * .8 + e.fz) % 1; e.visible = this.olukH < .4; e.position.set(-10.2, mix(4.86, this.F[1].g.position.y + .36, u * u), 36.55); e.position.x = mix(-10.28, FEN[1][0] + .02, .5 + .5 * 1) - .02 }
  }
  /* ---------- sal: akıntı dümene çarpınca kablo boyunca yürür ---------- */
  salYaz(dt) {
    const s = this.S9, by = .035 * sin(this.t * 1.1) + .02 * sin(this.t * 1.73 + 1), z = this.sz, y0 = by; s.ust = .62 + y0; s.g.position.set(0, y0, z); s.g.rotation.set(.006 * sin(this.t * .9), -.10 * this.dum * (abs(this.sv) > .05 ? 1 : .4), .008 * sin(this.t * 1.2), 'YXZ'); s.dum.rotation.y = -.62 * this.dum; for (const m of s.makara) m.rotation.x = z / .105; s.fren.rotation.x = -.5 * this.fr; Object.assign(this.dek, {z0: z - 2.3, z1: z + 2.3, y: s.ust}); this.can9 = max(0, (this.can9 || 0) - dt); s.can.rotation.z = .5 * sin(this.t * 13) * min(1, this.can9)
    for (const q of s.kop) { q.h ??= 0; q.a += clamp(q.h - q.a, -dt * 1.1, dt * 1.1); const uy = q.s < 0 ? 1 : RY, uz = Math.sqrt(1.5 * 1.5 - (uy - s.ust) ** 2); q.uy = uy; q.uz = uz; const a = mix(1.42, atan2(uy - s.ust, uz), us(0, 1, q.a)); q.rotation.x = -q.s * a }
  }
  /* oyuncu saldaysa onunla gider */
  get saldaMi() { const m = this.o.me; return abs(m.x) < 1.7 && abs(m.z - this.sz) < 2.45 }
  salAdim(dt, ix, iy) {
    const k = this.B.k, z0 = this.sz, yr = this.sz < CIZGI ? 1 : -1, s = this.S9; if (this.durum === 'dumen' && abs(ix) > .15) this.dum = clamp(this.dum + ix * dt * 1.15, -1, 1)
    const serbest = s.kop[0].h === 0 && s.kop[1].h === 0 && s.kop.every(q => q.a < .1) && this.yola; let g = 0
    if (serbest) {
      // yr: akıntının yönü çizgide döner; aynı dümen açısı orada salı geri iter
      g = 1.55 * clamp(this.dum * 1.15, -1, 1) * yr; if (abs(this.dum) < .12) g = 0; if (this.agD === 1 || this.agD === 2) { g = 0; this.sv *= Math.exp(-dt * 3) }
      if (this.kilit) { if (Math.sign(this.dum) !== this.kilit) this.kilit = 0; else if ((this.sz - CIZGI) * g < 0) g = 0 }
      this.fr += ((iy < -.3 ? 1 : 0) - this.fr) * son(8, dt); this.sv += (g - this.sv) * son(abs(g) > abs(this.sv) ? .42 : .6, dt); if (this.fr > .2) this.sv *= Math.exp(-dt * 1.5 * this.fr); if (this.kilit && !g) this.sv *= Math.exp(-dt * 1.2)
      const eski = this.sz; this.sz += this.sv * dt; if ((eski - CIZGI) * (this.sz - CIZGI) < 0) { this.kilit = Math.sign(this.dum) || 1; snd.play('su_kabar', .5, .8) }
      for (const [uc, yn] of [[S0, -1], [S1, 1]]) if ((this.sz - uc) * yn > 0) { const v = abs(this.sv); this.sz = uc; if (v < .12 && this.sv * yn <= 0) continue; if (v > 1.12) { this.sv = -yn * .62; snd.play('o_agacdus', .5, 1.3); this.o.tasla(.01); this.o.hint(this.o.touch ? 'Çok hızlı yanaştın! Yaklaşınca geri çekip frenle' : 'Çok hızlı yanaştın! Yaklaşınca S ile frenle', 3) } else { this.sv = 0; if (this.sz === uc && (yn > 0 || this.sz < S0 + .01)) this.yanas21(yn) } }
    } else { this.sv = 0; this.fr += ((this.yola ? 0 : 1) - this.fr) * son(5, dt) }
    const m = this.o.me, in_ = this.saldaMi; this.salYaz(dt); const dz = this.sz - z0; if (dz && in_) { m.z += dz; this.sonBos.z += dz } if (dz && this.kBin) this.K.z += dz
  }
  yanas21(yn) {
    this.yola = 0; this.dum = 0; this.kilit = 0; this.can9 = 2.4; snd.play('o_can', .8, 1.1); setTimeout(() => this.op && snd.play('o_can', .6, 1.1), 620)
    if (this.durum === 'dumen') this.git('oyna')
    if (yn > 0 && this.B.k === 85) { this.asamaGec(86); this.git('kepenk', true) } else this.o.hint('Sal yanaştı. Tahta köprüyü indirebilirsin', 3)
  }
  /* ---------- 83: iniş ---------- */
  /* açılış: köyün bütün ışıkları kıyıdan yukarı doğru söner, kamera köye yaklaşır */
  f_giris(dt, t) { this.K.hedef = V(0, 6, 30); this.sonuk(t); this.zamanda('r', 1.6, () => snd.play('ruzgar', .7, 1.1)); this.zamanda('s', 6.5, () => this.soyle21('m1')); if (t > 9.3) this.git('oyna', false, 0) }
  kisik(i) { return i % 3 ? 0 : .35 } // korkudan kısılmış birkaç pencere
  sonuk(t) {
    const K = this.koy, P = K.P; if (!this.sonS) this.sonS = P.map((p, i) => [p.p.z + 6 * sin(i * 7.3), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); const n = floor(us(2.1, 5.9, t) * P.length + .001); for (let j = this.sonN || 0; j < n; j++) { const i = this.sonS[j]; P[i].isik = this.kisik(i) * .5; K.yaz(i); if (j % 7 === 0) snd.play('e_kapak', .16, .9 + .02 * j) } this.sonN = max(this.sonN || 0, n)
    this.kucuk.forEach((e, i) => { if (t > 2.4 + .6 * i) e.hd = 0 }); if (t > 6.1 && this.F[1].h) { this.F[1].h = 0; snd.play('o_cakmak', .4, .6) }
  }
  a83() {
    const m = this.o.me; if ((this.sonN || 0) < this.koy.P.length) this.sonuk(99)
    const a = izde(YOLA, m.x, m.z)[0], b = izde(YOLB, m.x, m.z)[0], L = a < b - .6 && m.z > -72 ? YOLA : b < a - .6 && m.z > -72 ? YOLB : null
    this.hedef = V(0, 1, -39); if (L) { let n = 0, e = 1e9; for (let i = 1; i < L.length; i++) { const A = L[i - 1], c = L[i], X = c[0] - A[0], Z = c[1] - A[1], u = clamp(((m.x - A[0]) * X + (m.z - A[1]) * Z) / (X * X + Z * Z)), d = hypot(m.x - A[0] - u * X, m.z - A[1] - u * Z); if (d < e) { e = d; n = u * hypot(X, Z) > hypot(X, Z) - 1.5 ? min(L.length - 1, i + 1) : i } } if (n < L.length - 1) this.hedef = V(L[n][0], L[n][2], L[n][1]) }
    this.metin = L === YOLA && m.z < -58 ? 'Basamaklardan in' + (this.o.touch ? '' : ' (Boşluk: geri tırman)') : L ? 'Kıyıya in' : 'Kıyıya in: sağdan basamaklar kısa, soldan patika uzun'
    if (m.z > -43 && m.y < 2) this.asamaGec(84)
  }
  /* ---------- 84: salı hazırla ---------- */
  sal(x, z, y = 0) { const p = this.S9.nokta(x, this.S9.ust + y, z); p.y = this.S9.ust + y; return p }
  /* kalkmadan önce: ikisi de salda mı */
  hazirMi() { if (!this.saldaMi) { this.hedef = this.sal(.3, .2); this.metin = 'Sala bin'; return false } if (!this.kBin) { this.hedef = null; this.metin = 'Karabaş’ı bekle'; return false } return true }
  fenerAc() { const e = this.o.env; if (!e.fener) e.kullan(0) }
  /* ---------- 85: boğaz ---------- */
  dumenIs() {
    const p = this.sal(0, -1.28), d = this.sz > CIZGI + 3 && this.sz > 0; if (!this.hazirMi()) return; if (this.is(p, 'Dümene geç', 0, 1.15)) { for (const q of this.S9.kop) { if (q.h) snd.play('o_gicirti', .5); q.h = 0 } this.yola = 1; this.git('dumen', true); this.o.bak(d && this.sz > S1 - .5 ? PI : this.o.bakis()); if (!this.dumDe) { this.dumDe = 1; this.kutuYaz(this.o.touch ? 'Çubuğu sağa-sola it: dümen\nGeri çek: fren   El: dümeni bırak' : 'A / D: dümeni kır   S: fren   E: dümeni bırak\nAkıntıyı yakalayan yan yeşil görünür', 7) } }
  }
  a85() { if (this.agD === 1 || this.agD === 2) { if (this.hazirMi()) this.agIs(); return } this.dumenIs(); if (this.yola && this.sv) this.metin = 'Sal gidiyor. ' + this.metin; this.bogaz() }
  bogaz() {
    if (this.sz > -7 && this.F[0].h && this.B.k === 85) { this.F[0].h = 0; snd.play('ruzgar', .5, 1.1); this.kutuYaz('Rıhtım feneri de söndü!', 3.5) } if (this.sz > 7 && this.F[2].h && this.B.k === 85) { this.F[2].h = 0; this.kutuYaz('Köyde yanan fener kalmadı.\nRıhtıma yavaş yanaş', 4); snd.play('ruzgar', .5, .9) }
  }
  f_dumen(dt, t, ix, iy) {
    const m = this.o.me, p = this.sal(0, -1.22), yr = this.sz < CIZGI ? 1 : -1, geri = this.B.k > 85; m.x += (p.x - m.x) * son(9, dt); m.z += (p.z - m.z) * son(9, dt); m.y = this.S9.ust; this.sonBos.set(m.x, m.y, m.z); m.yaw += wrap(PI - m.yaw) * son(7, dt); this.o.yurudu(dt, 0); this.eyl = ['dumen']
    const iler = geri && this.don21 ? -1 : 1, yan = yr * iler, kal = abs((iler > 0 ? S1 : S0) - this.sz); this.gosYaz((this.dum + 1) / 2, yan > 0 ? .58 : 0, yan > 0 ? 1 : .42); this.hedef = V(0, 1, iler > 0 ? RIHTIM : ISKELE)
    const dog = this.dum * yan > .75, sag = this.o.touch ? 'sağa' : 'sağa (D)', sol = this.o.touch ? 'sola' : 'sola (A)'; this.metin = kal < 9 ? abs(this.sv) > 1 ? this.o.touch ? 'Rıhtım yaklaştı: geri çek, frenle' : 'Rıhtım yaklaştı: S ile frenle' : 'Yavaşça yanaş' : this.kilit && !dog ? 'Akıntı döndü! Dümeni ' + (yan > 0 ? sag : sol) + ' kır' : !dog ? 'Dümeni ' + (yan > 0 ? sag : sol) + ' kır, akıntıyı yakala' : abs(this.sz - CIZGI) < 6 && (CIZGI - this.sz) * iler > 0 ? 'Köpüğe ' + Math.ceil(abs(this.sz - CIZGI)) + ' m, akıntı orada dönüyor' : 'Akıntı salı götürüyor. ' + ((CIZGI - this.sz) * iler > 0 ? 'Köpüğe ' + Math.ceil(abs(this.sz - CIZGI)) + ' m' : this.el('Dümeni bırak'))
    if (this.agD === 1 || this.agD === 2) this.metin = this.agDumen()
    this.bogaz(); if (this.bas19 && t > .4) { this.git('oyna') }
  }
  gosYaz(v, a, b) { this.gosI.style.left = 100 * clamp(v) + '%'; this.gosY.style.left = 100 * a + '%'; this.gosY.style.width = 100 * (b - a) + '%' }
  /* ---------- 86: kepenkler ---------- */
  f_kepenk(dt, t) {
    const P = this.koy.P, m = this.o.me; m.yaw += wrap(-m.yaw) * son(4, dt); const sira = this.kepS ||= P.map((p, i) => [mes(p.p, {x: 0, z: 22}), i]).sort((a, b) => a[0] - b[0]).map(q => q[1]); const n = floor(us(.7, 4.6, t) * P.length); for (let i = this.kepN || 0; i < n; i++) { P[sira[i]].hedef = 1; if (i % 4 === 0) snd.play('e_kapak', .3 + .2 * (i % 3), .8 + .05 * (i % 7)) } this.kepN = n
    if (t > 5.8) { for (const p of P) p.hedef = 1; this.git('oyna', false, 0); this.kutuYaz('Korsan salının çanını duyan köylüler\nkepenkleri kapattı. Meydana git, anlat', 5) }
  }
  fenerAl() { const p = this.sal(-.55, 1.45); this.bakP = this.S9.nokta(-.9, 0, 2.05); this.eyl = ['as', this.S9.nokta(-.9, 1.9, 2.05)]; if (this.is(p, 'Fenerini geri al', .7, 1)) { this.asili = 0; this.iler = 0; snd.play('o_canta', .5); return true } return false }
  a86() {
    const n = this.adim21, m = this.o.me
    if (n === 0) { if (this.fenerAl()) this.bitAdim() }
    else if (n === 1) { const p = this.sal(.25, 1.6); this.bakP = this.S9.nokta(.2, 0, 3); this.eyl = ['ikiel', this.S9.nokta(.2, 1.5, 2.5)]; if (this.is(p, 'Tahta köprüyü rıhtıma indir', .9, 1.1)) { this.S9.kop[1].h = 1; this.bitAdim('o_gicirti') } }
    else { this.hedef = V(-5.4, 1.2, 37.6); this.metin = 'Meydana git, orada biri var'; if (mes(m, this.kad.pos) < 7.2 && m.z > 31) this.git('karsila', true) }
  }
  f_karsila(dt, t) {
    const m = this.o.me, K = this.K, k = this.kad, l = ['k1', 'm2', 'k2', 'm3'], i = this.szi; if (this.yuru(dt, -5.35, 37.75, 1.5)) m.yaw += wrap(yon(m, k.pos) - m.yaw) * son(5, dt); m.y = this.zemin(m.x, m.z) ?? this.kumY(m.x, m.z)
    this.kadBak = t > .15 ? m : null; this.kadOks = i >= 2 ? us(0, .8, this.sz9.n + (i > 2 ? 9 : 0)) * (i === 2 ? 1 : max(0, 1 - this.sz9.n)) : 0; this.kadGos = i === 2 && this.sz9.n > 2.2 && this.sz9.n < 6 ? V(12, 3, 24) : null; if (i === 2 && this.sz9.n > 2) this.kadOks *= us(2.8, 2, this.sz9.n)
    if (i >= 1 && this.sz9.n + (i > 1 ? 9 : 0) > 1.2) { if (this.gitK(K, dt, -7.35, 36.35, 1.7, .25) < .35) { K.v = 0; K.otur('otur', .4); K.yaw += wrap(yon(K, k.pos) - K.yaw) * son(4, dt) } } else { K.v *= .9; K.otur('dur', .4); K.hedef = V(k.pos.x, 2.6, k.pos.z) }
    if (this.konusma(l, .5, .5)) { this.kadOks = 0; this.kadGos = null; this.asamaGec(87); this.git('oyna', false, m.yaw) }
  }
  /* ---------- 87: üç fener ---------- */
  a87() {
    const m = this.o.me; if (this.asili) { this.metin = 'Fenerin salda asılı kaldı'; this.hedef = this.sal(-.55, 1.45); if (this.saldaMi) this.fenerAl(); return }
    if (this.saldaMi && this.kopIndir()) return
    const kal = this.F.filter(f => f.s < 9); if (!kal.length) { this.asamaGec(88); return }
    let f = null, e = 1e9; for (const q of kal) { const d = hypot(m.x - FEN[q.i][0], m.z - FEN[q.i][1]) - (q.s ? 4 : 0) - (q === this.sonF ? 1.5 : 0); if (d < e) { e = d; f = q } } this.sonF = f; this['fen' + f.i](f, m)
    // sala geri dönmek serbest
    const u = this.ucta; if (this.saldaMi) { if (u < 1 || e > 9) { if (u < 1) { this.hedef = this.sal(0, -1.28); this.metin = 'Fenerler karşıda. Dümene geç' } this.dumenDon() } } else if (m.z < 0) { this.hedef = this.sal(.3, .2); this.metin = 'Fenerler karşıda. Sala dön' }
  }
  /* sal hangi uçta duruyor: 0 iskele, 1 rıhtım, -1 boğazda. Yanaşınca o ucun tahtası yeniden indirilir */
  get ucta() { return abs(this.sv || 0) > .1 ? -1 : abs(this.sz - S1) < .03 ? 1 : abs(this.sz - S0) < .03 ? 0 : -1 }
  kopIndir() {
    const i = this.ucta, q = this.S9.kop[i]; if (!q || q.h) return false
    const y = q.s; this.bakP = this.S9.nokta(.2, 0, y * 3); this.eyl = ['ikiel', this.S9.nokta(.2, 1.5, y * 2.5)]; if (this.is(this.sal(.25, y * 1.6), i ? 'Tahta köprüyü rıhtıma indir' : 'Tahta köprüyü iskeleye indir', .9, 1.1)) { q.h = 1; this.yola = 0; this.iler = 0; snd.play('o_gicirti', .6) } return true
  }
  dumenDon() { const p = this.sal(0, -1.28), m = this.o.me; if (mes(m, p) < 1.1) { this.don21 = this.sz > 0; this.dumenIs() } }
  yak(f) { f.h = 1; snd.play('o_cakmak', .8); }
  bitir21(f) { f.s = 9; f.kapH = 0; f.kapan = this.t; snd.play('e_kapak', .6, 1.3); const n = this.F.filter(q => q.s >= 9).length; this.kutuYaz(FAD[f.i] + ' yandı.\nYanan fenerler: ' + n + '/3', 3.2); this.kaydet() }
  fen0(f, m) {
    const [x, z] = FEN[0], fp = f.g.position, ust = V(x - RUZ[0] * 1.05, RY, z - RUZ[1] * 1.05), d = mes(m, {x, z}), sirt = ((m.x - fp.x) * RUZ[0] + (m.z - fp.z) * RUZ[1]) / (mes(m, fp) || 1) < -.25; this.bakP = fp; this.eyl = ['yak', fp]
    if (d > 2.1 && this.yag > 1) { this.hedef = V(x + .9, RY, z - .6); this.metin = 'Rıhtım fenerine git. Çamaşırlara bak, rüzgâr nereden esiyor?'; return }
    if (this.yag < 2) { if (!this.yag) { this.bakP = this.yagE.position; this.eyl = ['al', this.yagE.position.clone().add(V(0, .3, 0))]; if (this.is(this.yagP, mes(m, this.yagP) < 6 ? 'Yağ kabını al' : 'Rıhtım fenerinin yağı bitmiş. Sandıkların yanından yağ kabını al', .7, 1.3)) { this.yag = 1; this.yagE.visible = false; snd.play('o_canta', .5) } return } const p = V(x + .75, RY, z - .75); this.eyl = ['yagla', fp]; const v = this.is(p, 'Hazneyi yağla doldur', 1.6, 1.3); this.yagE.visible = this.iler > 0; if (this.iler > 0) { this.yagE.position.copy(fp).add(V(.24, .22, -.10)); this.yagE.rotation.set(0, PI, .9) } if (v) { this.yag = 2; this.yagE.visible = false; snd.play('o_su', .5) } return }
    if (f.s === 0) { if (!sirt) { this.hedef = ust; this.metin = 'Rüzgâr fitile vuruyor. Rüzgârın geldiği yana geç, sırtınla kes'; if (this.bas19) { snd.play('o_cakmak', .6); this.o.hint('Rüzgâr alevi söndürdü', 2) } return }
      if (this.esinti) { this.hedef = ust; this.metin = 'Sırtın rüzgâra dönük. Esintinin dinmesini bekle'; if (this.el19 && this.iler > .05) { this.iler = 0; snd.play('ruzgar', .3, 1.4); this.o.hint('Esinti söndürdü. Çamaşırlar inince yak', 2.2) } return }
      if (this.is(V(m.x, m.y, m.z), 'Esinti dindi, şimdi yak!', 1.2)) { this.yak(f); f.s = 1 } this.hedef = ust }
    else if (this.is(V(m.x, m.y, m.z), 'Kapağını kapat, rüzgâr girmesin', .7)) this.bitir21(f)
  }
  fen1(f, m) {
    const fp = f.g.position, b = V(-9.05, this.basY, 36.5), ustte = m.y > this.basY - .2 && mes(m, b) < 1.1; this.bakP = fp
    if (!this.fitil) { const p = V(this.fitYer.x, this.kumY(this.fitYer.x, this.fitYer.z), this.fitYer.z); this.bakP = this.fitKutu.position; this.eyl = ['al', this.fitKutu.position.clone().add(V(0, .2, 0))]; if (this.is(p, mes(m, p) < 7 ? 'Taşın üstündeki kutudan kuru fitil al' : 'Kırmızı fenerin fitili ıslanmış. Meydandaki kutudan kuru fitil bul', .7, 1.2)) { this.fitil = 1; snd.play('o_canta', .5); f.s = 1 } return }
    if (!ustte) { this.hedef = V(-8.9, this.kumY(-8.9, 36.5), 36.5); this.metin = mes(m, b) < 2.2 ? (this.o.touch ? 'Zıpla' : 'Boşluk') + ': sandığın üstüne tırman' : 'Kırmızı fenere git, sandığa tırman'; return }
    const p = V(m.x, m.y, m.z)
    if (f.s < 2) { this.bakP = V(-10.2, 0, 37); this.eyl = ['oluk', V(-10.15, 4.72, 36.75)]; if (this.is(p, 'Damlatan kırık oluğu yana çevir', 1)) { this.olukA = 1; f.s = 2; snd.play('o_gicirti', .6, 1.3) } }
    else if (f.s === 2) { this.eyl = ['yak', fp]; if (this.is(p, 'Islak fitili çıkar, kurusunu tak', 1)) { f.s = 3; snd.play('o_citir', .5) } }
    else if (f.s === 3) { this.eyl = ['yak', fp]; if (this.is(p, 'Feneri yak', 1)) { this.yak(f); f.s = 4 } } else { this.eyl = ['yak', fp]; if (this.is(p, 'Kapağını kapat', .6)) this.bitir21(f) }
    if (this.hedef) this.hedef = V(-9.2, this.basY, 36.5)
  }
  fen2(f, m) {
    const kp = V(-1.72, this.kelY, 59.6), fp = f.g.position, ort = V(FEN[2][0] + .1, this.kumY(FEN[2][0], FEN[2][1] - .75), FEN[2][1] - .75)
    if (f.s === 0) { this.bakP = this.kel; this.eyl = ['ikiel', this.kel]; if (this.is(kp, mes(m, kp) < 6 ? 'İpi kancadan çöz' : 'Yokuş feneri ipte asılı. Duvardaki ipe git', .9, 1.1)) { f.s = 1; snd.play('o_makara', .4, 1.2) } }
    else if (f.s === 1) { this.bakP = this.kel; this.eyl = ['ip']; if (this.ipTut(kp, 'İpi yavaşça salıver, fener insin', 1)) f.s = 2 }
    else if (f.s === 2 || f.s === 3) { this.bakP = fp; this.eyl = ['yak', fp]; if (this.is(ort, f.s === 2 ? 'Sokağa inen feneri yak' : 'Kapağını kapat', f.s === 2 ? 1 : .6, 1.3)) { if (f.s === 2) { this.yak(f); f.s = 3 } else { f.kapH = 0; snd.play('e_kapak', .6, 1.3); f.s = 4 } } }
    else if (f.s === 4) { this.bakP = this.kel; this.eyl = ['ip']; if (this.ipTut(kp, 'İpi çek, feneri yukarı kaldır', 0)) f.s = 5 }
    else { this.bakP = this.kel; this.eyl = ['ikiel', this.kel]; if (this.is(kp, 'İpi kancaya bağla', .8, 1.1)) this.bitir21(f) }
  }
  ipTut(p, yazi, uc) { const f = this.F[2], m = this.o.me; this.hedef = p; if (mes(m, p) > 1.2) { this.metin = yazi; return false } this.metin = this.el(yazi, true); if (this.el19) { m.yaw += wrap(yon(m, this.kel) - m.yaw) * son(9, this.dt19); this.iler = .5; f.in = clamp(f.in + (uc ? 1 : -1) * this.dt19 / 2.4); if ((this.mkT = (this.mkT || 0) - this.dt19) < 0) { this.mkT = .75; snd.play('o_makara', .35, uc ? 1.15 : .95) } } else this.iler = 0; if (f.in === uc) { this.iler = 0; return true } return false }
  f_uc(dt, t) { this.kadBak = V(38, 0, -20); const m = this.o.me; m.yaw += wrap(yon(m, V(34, 0, -18)) - m.yaw) * son(4, dt); if (this.konusma(['k3'], 4.2, 1) && t > 8.6) { this.git('oyna', false, yon(m, V(30, 0, 0))); this.kutuYaz('Sandallar sisten çıktı, kürek çekiyorlar!\nKayaları göremiyorlar, fenerinle yol göster', 5) } }
  /* ---------- 88: dönenler ---------- */
  a88() {
    const n = this.adim21, m = this.o.me, p = V(BAGLA[0], RY, BAGLA[1])
    if (n === 0) this.canIs(m)
    else if (n < 3) this.isikYer(m)
    else if (n === 3) { if (this.is(p, mes(m, p) < 5 ? 'Hazırım, ipi at!' : 'Dış rıhtıma koş, ilk teknenin ipini tut', 0, 1.3)) { this.bitAdim(); this.git('yakala', true); this.atN = 0 } }
    else if (n === 4) this.git('yakala', true)
    else if (n === 5) { this.git('cek', true); this.cekU = 0 }
    else if (n === 6) { this.bakP = V(BABA[0], 0, BABA[1]); this.eyl = ['baba', V(BABA[0], RY + .46, BABA[1])]; this.elIp = 1; if (this.is(p, 'İpi babaya bağla', 1.3, 1.6)) { this.elIp = 0; this.baglandi = 1; snd.play('o_gicirti', .5); this.bitAdim(); this.git('kavus', true) } }
    else { const k = V(KAPI[0], this.kumY(...KAPI), KAPI[1] - 1.6); let h = k; if (m.z < 31 && m.x > 9) h = V(8.5, RY, 27.5); else if (m.z < 41) h = V(-1.5, 1.2, 42); else for (const [x, z] of SOKAK) if (z > m.z + 1.5 && z < 80) { h = V(x, this.kumY(x, z), z); break } this.hedef = h; this.metin = 'Sokaktan üst kapıya çık'; if (mes(m, k) < 2) this.git('son', true) }
  }
  /* ipin havadaki yolu */
  f_yakala(dt, t) {
    const m = this.o.me, p = V(BAGLA[0], RY, BAGLA[1]); m.x += (p.x - m.x) * son(6, dt); m.z += (p.z - m.z) * son(6, dt); m.y = RY; this.sonBos.set(m.x, m.y, m.z); this.o.yurudu(dt, 0); m.yaw += wrap(yon(m, this.tek[0].position) - m.yaw) * son(5, dt); this.eyl = ['bekle']; this.hedef = null
    if (t < 1.1) this.o.bak(this.o.bakis() + wrap(yon(m, {x: YANAS[0], z: YANAS[1]}) - this.o.bakis()) * son(5, dt)) // ip gelecek yana bakılır, sonra fare serbest
    if (!this.tek[0].b.var9 || this.koca.oH > .15) { this.metin = 'Tekne yanaşıyor…'; this.at9 = null; return }
    const a = this.at9 ||= {t: -.9}; a.t += dt; const u = a.t / 1.3, gen = .12 + .05 * (this.atN || 0); if (this.bas19 && u > .05 && u <= .78 - gen) a.erk = a.t; this.metin = u < 0 ? 'İp geliyor, hazır ol' : a.erk && u < .78 - gen ? 'Erken davrandın, ip yaklaşınca yakala' : u < .78 - gen ? 'Bekle…' : u > 1.12 + gen ? 'İp suya düştü, yeniden atıyor…' : this.o.touch ? 'Şimdi! El: yakala' : 'Şimdi! E: yakala'
    if (this.bas19 && u > .05) { if (u > .78 - gen && u < 1.12 + gen) { this.at9 = null; this.elIp = 1; snd.play('k_kapan', .35, 1.6); this.adim21 = 5; this.git('cek', true); this.cekU = 0; return } }
    if (u > 1.15 + gen && !a.d) { a.d = 1; this.atN++; snd.play('su_kabar', .6) } if (u > 2.1) this.at9 = null
  }
  f_cek(dt, t) {
    const m = this.o.me; this.elIp = 1; if (t > .3 && !this.k4) { this.k4 = 1; this.soyle21('k4') } this.ger = clamp((this.ger ?? .2) + (this.el19 ? .62 : -.55) * dt); const g = this.ger, iyi = g > .3 && g < .86; if (iyi) this.cekU = min(1, this.cekU + dt / 7.5); if (g >= .995) { this.ger = .25; this.cekU = max(0, this.cekU - .1); snd.play('o_gicirti', .5, 1.4); this.o.hint('İp elinden kaydı! Gerilince biraz gevşet', 2.2) }
    m.x = BAGLA[0]; m.z = mix(BAGLA[1], BAGLA[1] + .55, this.cekU); m.y = RY; this.sonBos.set(m.x, m.y, m.z); m.yaw += wrap(yon(m, this.tek[0].position) - m.yaw) * son(6, dt); this.eyl = ['cek']; this.gosYaz(g, .3, .86); this.metin = (this.o.touch ? 'El' : 'E') + ': asıl, kırmızıya varmadan bırak   %' + floor(100 * this.cekU); if ((this.gcT = (this.gcT || 0) - dt) < 0 && this.el19) { this.gcT = 1.1; snd.play('o_gicirti', .3, .9 + .2 * g) }
    if (this.cekU >= 1) { this.adim21 = 6; this.kaydet(); this.git('oyna') }
  }
  f_kavus(dt, t) {
    const m = this.o.me, K = this.K, k = this.kad, h = this.koca, l = ['k5', 'm4', 'k6']; this.zamanda('kep', 1.6, () => { this.koy.P.forEach(p => { p.hedef = 0; p.isik = .8 }); snd.play('e_kapak', .5); for (const q of this.kucuk) q.hd = 1 }); this.aydinH = 1
    // koca kıyıya atlar, kadın koşar, sarılırlar
    this.karada = 1; const A = this.tek[0].localToWorld(V(0, .1, -.6)), C = V(29.6, RY, 22.1), q = V(29.1, RY, 23.9), u = us(.5, 1.4, t); if (t < 1.4) { h.pos.lerpVectors(A, C, u); h.pos.y += .55 * sin(PI * u); h.yaw += wrap(-h.yaw) * son(6, dt) } else if (!this.fd.v) { if (mes(h.pos, q) > .1) h.git(dt, q.x, q.z, null, 1.6, .08); else this.fd.v = 1; h.pos.y = RY } else h.dur(dt)
    // kadın koşar, son adımda göğüs göğüse gelirler: iki gövde arasında .30 m, başlar yan yana
    const Y = PI / 2, yer = (d, s) => V(q.x + d * sin(Y) + s * cos(Y), RY, q.z + d * cos(Y) - s * sin(Y)), sar = this.sar9 = us(3.0, 3.8, t) * us(8.2, 7.4, t); this.sal9 = .02 * sin(t * 1.5) * sar
    if (t < 8.3) { const ya = us(2.7, 3.6, t) * us(8.3, 7.4, t), p = yer(mix(.85, .30, ya), .10 * ya); this.kadGit = t > .5 && ya < .02 && t < 4 ? yer(.85, 0) : null; this.kadBak = h.pos; if (t > 2.4) h.yaw += wrap(Y - h.yaw) * son(7, dt); if (ya > 0) { if (!this.fd.k) { this.fd.k = 1; this.ky0 = k.pos.clone() } const w = t < 5 ? us(2.7, 3.5, t) : 1; k.pos.x = mix(this.ky0.x, p.x, w); k.pos.z = mix(this.ky0.z, p.z, w); k.v = t < 3.3 ? 1 : 0; k.yaw += wrap(Y + PI - k.yaw) * son(8, dt) } } else { this.kadGit = t < 10 ? V(30, RY, 24.35) : null; this.kadBak = m; h.don(dt, m.x, m.z, 3) }
    const pm = V(31.5, 0, 22.9); if (this.yuru(dt, pm.x, pm.z, 1.5)) m.yaw += wrap(yon(m, k.pos) - m.yaw) * son(4, dt); m.y = this.zemin(m.x, m.z) ?? this.kumY(m.x, m.z); if (this.gitK(K, dt, pm.x + .5, pm.z - .75, 1.8, .25) < .4) { K.v = 0; K.otur('otur', .5); K.hedef = V(k.pos.x, 2.6, k.pos.z) } void sar
    if (t > 8.7 && this.konusma(l, .3, .55)) { this.git('oyna', false, yon(m, V(8, 0, 30))); this.kutuYaz('GÖREV: Karabaş’la üst kapıdan kara yoluna çık.', 5); this.kadGit = this.kadBak = null; K.hedef = null }
  }
  f_son(dt, t) {
    const m = this.o.me, K = this.K, [x, z] = KAPI, u = this.yuru(dt, x - .35, z + .3, 1.3); m.y = this.kumY(m.x, m.z); if (u) { m.yaw += wrap(-m.yaw) * son(3, dt) } if (this.gitK(K, dt, x + .75, z + .45, 1.9, .2) < .35) { K.v = 0; K.otur(t > 3 ? 'otur' : 'dur', .5); K.yaw += wrap(-K.yaw) * son(3, dt) } this.zamanda('s', 2.4, () => this.soyle21('m5')); this.gozKapak.style.opacity = us(8, 9.6, t); if (t > 9.8 && !this.sonT) { this.sonT = 1; this.adim21 = 9; this.kaydet(); this.B.sonraki() }
  }
  /* ---------- Karabaş: patikada yürür, sala biner, iner ---------- */
  /* Karabaş'ın basabileceği kuru yer: döşeme, sal, tahta ya da su çizgisinin üstü */
  kuru(x, z) { return (this.zemin(x, z) ?? -9) > .3 || this.kumY(x, z) > .12 }
  /* iskeleye yalnız baştan girer, kıyıdan kestirme denize yürümez */
  kopYolu(dt, h) { const K = this.K, ic = (x, z) => abs(x) < 1.35 && z > -37 && z < -25, d = mes(K, h); let p = h; if (ic(h.x, h.z) !== ic(K.x, K.z)) p = ic(K.x, K.z) ? {x: 0, z: -38} : abs(K.x) > .9 && K.z > -37.6 ? {x: 0, z: -38.2} : {x: 0, z: -36}; if (p !== h && mes(K, p) < .35) p = h; this.gitK(K, dt, p.x, p.z, d > 4 ? 6 : 2, .25); return d }
  kopAdim(dt) {
    const K = this.K, m = this.o.me, k = this.B.k, S = this.sz, film = ['karsila', 'kavus', 'son'].includes(this.durum), kop = this.S9.kop
    if (film) this.kBin = 0
    else if (this.durum === 'giris') { K.v = 0; K.otur('otur', .3) }
    else if (this.durum === 'yakala' || this.durum === 'cek') { if (this.gitK(K, dt, 31.2, 23.5, 2, .25) < .4) { K.v = 0; K.otur('otur', .5); K.yaw += wrap(PI - .3 - K.yaw) * son(4, dt); K.hedef = V(28, 1, 14) } }
    else if (this.kBin) { // salda: yerinde oturur, köprü inince ve oyuncu inince iner
      const q = kop[0].a > .9 ? kop[0] : kop[1].a > .9 ? kop[1] : null; if (q && !this.saldaMi) { const z = S + q.s * 4.5; if (this.gitK(K, dt, .1, z, 2, .3) < .7) this.kBin = 0 } else { const d = this.gitK(K, dt, .85, S + .95, 1.3, .12); if (d < .3) { K.v = 0; K.otur('otur', .5); K.yaw += wrap(.0 - K.yaw) * son(3, dt) } K.hedef = this.durum === 'dumen' ? null : V(m.x, m.y + 1.2, m.z) } }
    else if (this.saldaMi) { const q = [...kop].filter(q => q.a > .9).sort((a, b) => abs(K.z - S - a.s * 4) - abs(K.z - S - b.s * 4))[0]; if (q) { const yn = q.s; K.hedef = null; this.kBek = (this.kBek || 0) + dt; if (this.kBek > 9 && !(abs(K.z - S) < 4.4 && abs(K.x) < .6)) { this.kBek = 0; K.koy(0, S + yn * 5, yn < 0 ? 0 : PI); this.kY = undefined } if (abs(K.z - S) < 4.95 && abs(K.x) < .6) { if (this.gitK(K, dt, .1, S + yn * 1, 1.9, .2) < .5) { this.kBin = 1; this.kBek = 0 } } else this.kopYolu(dt, {x: 0, z: S + yn * 4.6}) } else K.otur('dur', .4) }
    else if (this.kIs) { const q = this.kIs; if (this.kopYolu(dt, q) < .5) { K.v = 0; K.otur(q.ad, .4); K.yaw += wrap(q.yaw - K.yaw) * son(4, dt) } K.hedef = null }
    else if (m.z < -28 && m.z > -36.9 && abs(m.x) < 1.6 && (abs(K.x) > 1.1 || K.z < -36.9)) { K.hedef = null; this.kopYolu(dt, {x: m.x > 0 ? -.8 : .8, z: m.z - 1}) }
    else { K.hedef = null; if (k === 83 && this.t < 9 && m.z < -75) { K.v = 0; K.otur('otur', .5); K.hedef = V(0, 7, 20) } else K.takip(dt); if (!this.olur(K.x, K.z)) { const o = this.kSon; if (o) { K.x = o.x; K.z = o.z; if (mes(K, m) > 7) K.koy(m.x - .8 * sin(m.yaw), m.z - .8 * cos(m.yaw)) } } }
    if (!film && this.durum !== 'giris' && !this.kuru(K.x, K.z) && this.kSon) { K.x = this.kSon.x; K.z = this.kSon.z } if (this.kuru(K.x, K.z)) this.kSon = {x: K.x, z: K.z}; if (this.kY < -.1) this.kY = undefined // denize girmez, dipten yürümez
    const y = max(this.zemin(K.x, K.z, (this.kY ?? 99) + .9) ?? -9, this.kumY(K.x, K.z)); this.kY = this.kY === undefined || abs(y - this.kY) > 3 || this.kBin ? y : this.kY + (y - this.kY) * son(13, dt); const n = (a, b) => max(this.zemin(a, b, this.kY + .5) ?? -9, this.kumY(a, b)), s = sin(K.yaw) * .3, c = cos(K.yaw) * .3; K.eg = clamp((n(K.x - s, K.z - c) - n(K.x + s, K.z + c)) / .6, -.5, .5)
  }
  /* ---------- köylüler ---------- */
  kisiAdim(dt) {
    const k = this.kad, m = this.o.me, t = this.t, n = this.B.k, git = (p, v) => { const d = mes(k.pos, p); if (d < .1) { k.v = 0; return true } const h = min(v, d * 3); k.v = h; k.hedefYaw = yon(k.pos, p); k.pos.x += (p.x - k.pos.x) / d * h * dt; k.pos.z += (p.z - k.pos.z) / d * h * dt; return false }
    let isr = null, bak = null
    if (this.durum === 'karsila') { k.v = 0; bak = this.kadBak; isr = this.kadGos } else if (this.durum === 'kavus') { if (this.kadGit) { if (git(this.kadGit, 2.3)) bak = this.kadBak } else { k.v = 0; bak = this.kadBak } } else if (this.durum === 'uc') { k.v = 0; bak = this.kadBak; isr = this.sure > 3.6 ? V(34, 2, -14) : null }
    else if (n < 87) { k.v = 0; k.hedefYaw = yon(k.pos, {x: FEN[1][0], z: FEN[1][1]}); isr = n === 86 ? this.F[1].g.position.clone().add(V(0, -.3 + .1 * sin(t * 3), 0)) : null }
    else if (n === 87) { /* rıhtıma iner, tekneleri gözler */ const Y = [V(-4, 0, 33), V(3, 0, 27.5), V(8.6, 0, 24.4)], q = Y.find(p => p.z < k.pos.z - .3) || Y[2]; if (git(k.pos.z > 24.8 ? q : Y[2], 1.7)) k.hedefYaw = 2.5 }
    else if (this.adim21 < 3) { const p = this.adim21 ? V(28.4, 0, 24.2) : V(22.6, 0, 24.1); if (git(p, 2.2)) k.hedefYaw = yon(k.pos, this.adim21 ? this.tek[0].position : V(30, 0, 0)) }
    else if (this.adim21 < 7) { const p = V(33.3, 0, 23.5), y = V(20, 0, 26); if (git(k.pos.x < 19 ? y : p, 2.6)) k.hedefYaw = yon(k.pos, this.tek[0].position) } else { k.v = 0; bak = mes(m, k.pos) < 9 ? m : this.koca.pos }
    k.pos.y = max(this.zemin(k.pos.x, k.pos.z) ?? -9, this.kumY(k.pos.x, k.pos.z)); k.adim(dt, t, {isaret: isr, bak})
    this.uzakKis(dt)
    this.tekAdim(dt); this.tekKisi(dt)
  }
  /* uzaktaki kişi çizilmez, gölgesi görünmeyecek eşya gölge geçişine girmez (telefonda yükün yarısı gölgeydi) */
  uzakKis(dt) {
    if ((this.ukT = (this.ukT ?? 0) - dt) > 0) return; this.ukT = .4; const m = this.o.me, film = this.tutar && !this.kolTut
    if (!this.gk9) { const ki = new Set([this.kad.e, this.koca.e, ...this.taf.map(a => a.e), this.K.h?.e].filter(Boolean)), L = this.gk9 = [], B = new T.Box3(), gez = e => { if (ki.has(e)) return; if (e.isMesh && e.castShadow && !e.isSkinnedMesh) { if (e.isInstancedMesh && !e.boundingSphere) e.computeBoundingSphere(); B.setFromObject(e); if (!B.isEmpty()) L.push([e, B.getCenter(V()), B.getSize(V()).length() / 2]) } for (const q of e.children) gez(q) }; this.g.updateMatrixWorld(true); for (const e of this.g.children) if (e !== this.S9.g && !this.tek.includes(e)) gez(e) }
    const R9 = HAFIF ? 16 : 34; for (const [e, c, r] of this.gk9) e.castShadow = film || hypot(c.x - m.x, c.z - m.z) < r + R9
    for (const a of [this.kad, this.koca, ...this.taf]) { const d = mes(a.pos, m); if (a !== this.kad && !(a === this.koca && this.karada) && !this.tek[a === this.koca ? 0 : 1 + this.taf.indexOf(a)].visible) { a.goster(false); continue } a.goster(film || d < (HAFIF ? 62 : 95)); a.e.traverse(e => { if (e.isMesh) e.castShadow = film || d < (HAFIF ? 14 : 30) }) }
  }
  kadPoz(J) {
    const t = this.t; if (this.durum === 'cek') { const c = .05 * sin(t * 3); for (const [a, s] of [[7, 1], [11, -1]]) uzan(J, a, V(s * .06, 1.08, .42 - .1 * (this.ger || 0) + c), V(s, -.5, -.3), 1, true); egil(J, -.16 * (this.ger || 0), 0, .1); this.kad.uY.set(1, 1) }
    else if (this.sar9 > 0) this.saril(J, this.sar9, 1, this.kad.boy)
    else if (this.kadOks > 0) { const w = this.kadOks; egil(J, .5 * w, 0, .2); uzan(J, 11, V(-.1 + .05 * sin(t * 4), .74, .5), V(-1, -.3, -.2), w, true) }
  }
  /* gerçek sarılma: kollar karşıdakinin iki yanından dolanır, avuçlar sırtında kapanır, başlar birbirinin omzunda. ust: kadın boynuna sarılır */
  saril(J, w, ust, boy) {
    const n = this.sal9 || 0; egil(J, .07 * w, n, .3); on(J, [4, 5], new T.Quaternion().setFromEuler(new T.Euler(.10 * w, -.16 * w, .13 * w)))
    for (const [a, s] of [[7, 1], [11, -1]]) { const p = ust ? V(.10 + s * .10, 1.34 + (s > 0 ? .02 : -.08), .43) : V(.10 + s * .12, 1.17 + (s > 0 ? .10 : -.05), .44); p.divideScalar(boy); const u = us(0, 1, w); uzan(J, a, V(s * .42, 1.2, .34), V(s, -.2, .1), us(0, .5, w) * (1 - us(.45, .9, w)), true); yasla(J, a, p, V(0, 0, -1), V(-s, ust ? .25 : .12, 0), u * us(.3, .95, w)) }
  }
  kocaPoz(J, k, t) { const a = this.at9, h = this.durum; if (this.sar9 > 0) { this.saril(J, this.sar9, 0, 1); return } if (h === 'yakala' && a) { const u = a.t, g = us(-.9, -.15, u) * us(.35, .05, u), f = us(-.05, .12, u) * us(.9, .4, u); uzan(J, 11, V(-.34, mix(1.2, 1.75, f), mix(.1, -.25, g) + .55 * f), V(-1, .1, -.4), max(g, f), true); egil(J, -.12 * g + .18 * f, 0, .1) } else if (h === 'cek') { for (const [b, s] of [[7, 1], [11, -1]]) uzan(J, b, V(s * .07, 1.05, .4), V(s, -.5, -.3), 1, true); k[0] = k[1] = 1 } }

  /* ---------- oyuncunun duruşu ---------- */
  poz(J) {
    Basamakli.prototype.poz.call(this, J); const m = this.o.me, e = this.eyl, t = this.sure, h = this.durum; this.yum9 = null; gulumse(m.who, h === 'kavus' && t > 3 || h === 'son' ? .8 : 0); if (this.cik9) return
    if (this.sus19 && h !== 'oyna' && SOZ && this.sozBen()) { const w = us(0, .4, this.sz9 ? this.sz9.n : t - 2.4); uzan(J, 11, V(-.2, 1.16 + .03 * sin(this.t * 3.1), .32), V(-1, -.6, -.2), w, true); elCevir(J, 11, V(.5, .45, .6), V(.1, .5, -.8), w); return }
    if (!e) return; const ad = e[0], p = e[1] && this.yerel9(e[1]), w = us(0, .16, this.iler), tuta = this.el19 && this.iler > 0
    const fen = this.o.env.fener && this.o.env.acik // sol elde fener
    if (ad === 'dumen') { const q = this.S9.dum, a = this.yerel9(q.localToWorld(V(0, 0, 1.06))), b = this.yerel9(q.localToWorld(V(0, -.01, .92))); egil(J, .13, 0, .1); yetis(J, [[11, a], [7, b]], 1); const d = V(0, 0, 1).applyQuaternion(q.getWorldQuaternion(new T.Quaternion())).applyAxisAngle(YA, -m.yaw); kavra(J, 11, a, d, 1); kavra(J, 7, b, d, 1); this.yum9 = [1, 1]; if (this.fr > .1 && this.durum === 'dumen') { const f = this.yerel9(this.S9.fren.localToWorld(V(0, .9, 0))); void f } return }
    if (ad === 'isik') { const u = .02 * sin(this.t * 2); uzan(J, 11, V(-.13, 1.42 + u, .46), V(-1, -.5, -.2), us(0, .5, t), true); elCevir(J, 11, V(0, .2, 1), V(0, 1, -.1), us(0, .5, t)); egil(J, .05, 0, .2); this.yum9 = [0, 1]; return }
    if (ad === 'can' || ad === 'canT') { const a = this.t - this.canT, c = ad === 'can' ? sin(PI * clamp(a / .5)) : 0, q = this.yerel9(V(this.canG.position.x, RY + 1.28 - .1 * c, this.canG.position.z)); q.x += .28 * c; yetis(J, [[11, q]], 1); kavra(J, 11, q, YA, 1); this.yum9 = [0, 1]; return }
    if (ad === 'ger') { const g = this.ger || 0, a = V(-.10, 1.05, .46 - .18 * g), b = V(.06, 1.02, .34 - .18 * g); egil(J, .05 - .22 * g, 0, .1); dizCok(J, .1 * g, 0); const y = V(0, .1, 1).normalize(); kavra(J, 11, a, y, 1); kavra(J, 7, b, y, 1); this.yum9 = [1, 1]; return }
    if (ad === 'cek' || ad === 'bekle' && this.at9?.t > .2) { const g = ad === 'cek' ? this.ger : 0, y = this.yerel9(this.ipUcu()).normalize(), a = V(-.06, 1.12, .44 - .16 * g), b = V(.07, 1.1, .30 - .16 * g); if (ad === 'bekle') { const u = us(.2, .9, this.at9.t); uzan(J, 7, V(.16, 1.45, .46), V(1, -.4, -.3), u, true); uzan(J, 11, V(-.16, 1.5, .46), V(-1, -.4, -.3), u, true); return } egil(J, -.06 - .22 * g, 0, .1); dizCok(J, .12 + .12 * g, 0); yetis(J, [[11, a], [7, b]], 1); kavra(J, 11, a, y, 1); kavra(J, 7, b, y, 1); this.yum9 = [1, 1]; return }
    if (ad === 'ip' && tuta) { const u = this.t * 4, g = V(-.06, 1.3 + .16 * sin(u), .34), b = V(.06, 1.3 - .16 * sin(u), .34); kavra(J, 11, g, YA, 1); kavra(J, 7, b, YA, 1); this.yum9 = [1, 1]; return }
    if (!tuta) { if (this.elIp) { uzan(J, 11, V(-.16, 1.02, .3), V(-1, -.5, -.3), 1, true); this.yum9 = [0, 1] } return }
    if (ad === 'yer') { dizCok(J, .75 * w, .3); egil(J, .3 * w, 0, .2); uzan(J, 11, V(-.12, .55 + .03 * sin(this.t * 7), min(.55, max(.3, p.z))), V(-.8, -.3, -.2), w, true); this.yum9 = [0, .5] }
    else if (ad === 'ikiel' || ad === 'baba') { if (ad === 'baba') dizCok(J, .55 * w, .25); egil(J, (ad === 'baba' ? .4 : .2) * w, 0, .2); const a = p.clone().add(V(-.07, .03 * sin(this.t * 9), 0)), b = p.clone().add(V(.07, -.03 * sin(this.t * 9), 0)); yetis(J, [[11, a], ...(fen ? [] : [[7, b]])], w); kavra(J, 11, a, V(1, 0, 0), w); if (!fen) kavra(J, 7, b, V(1, 0, 0), w); this.yum9 = [fen ? 0 : 1, 1] }
    else if (ad === 'yak' || ad === 'al' || ad === 'as' || ad === 'oluk' || ad === 'yagla') { const a = p.clone(); a.y -= ad === 'yak' ? .14 : ad === 'yagla' ? -.34 : .02; if (ad === 'yak') a.z -= .12; a.x += .012 * sin(this.t * 10); yetis(J, [[11, a]], w); uzan(J, 11, a, V(-1, -.4, -.2), w, true); this.yum9 = [0, .8] }
  }
  sozBen() { const e = document.getElementById('kon9'); return e?.className === 'evlat' }
  ipUcu() { return this.koca.pos.clone().add(V(0, 1.1, 0)) }

  /* ---------- görünüş ---------- */
  isikGuncel(dt) {
    this.aydin += ((this.aydinH ?? this.aydin) - this.aydin) * son(.16, dt); const s = this.aydin, F = HAVA17.firtina, A = HAVA17.aksam, H = this.hvA.ust, G = {sis: [.041, .073, .135], te: F.ust.te.map(v => v * .18), br: F.ust.br.map(v => v * .18)}
    for (const k in F.ust) { const g = G[k] ?? F.ust[k], a = A.ust[k]; H[k] = Array.isArray(a) ? a.map((v, i) => mix(g[i], v, s)) : mix(g, a, s) } H.yog = mix(.0075, A.ust.yog, s)
    for (const [k, g, n] of [['uUf', [.083, .14, .22], 'uf'], ['uTe', [.018, .047, .10], 'te'], ['uKo', [.006, .018, .047], 'ko'], ['uAc', [.014, .047, .095], 'ac'], ['uGn', [.61, .78, 1], 'gn']]) this.yuz.u[k].value.set(...A.su[n].map((v, i) => mix(g[i], v, s)))
    const y = this.hvA.su.yon, a = [-.55, .5, -.6], b = [.62, .30, .55]; for (let i = 0; i < 3; i++) y[i] = mix(a[i], b[i], us(.25, .6, s)); this.yuz.u.uYo.value.set(mix(-.675, .8, s), mix(.30, .25, s), mix(-.737, .5, s)).normalize(); if (this.isikAn) { this.hvH = 1; this.isikAn = 0 }
    super.isikGuncel(dt); if (this.dolgu) this.dolgu.intensity = mix(.95, .45, s); if (this.ayIsik) this.ayIsik.intensity = mix(1.35, 0, us(0, .5, s)); this.ay.visible = s < .5; for (const m of this.dag || []) m.material.color.copy(m.c0).lerp(new T.Color(.30, .27, .36), s)
  }
  ipYaz() {
    const I = this.ip, s = this.S9, n = (x, y, z) => s.nokta(x, y, z), k0 = n(1.86, 2.70, -1.75), k1 = n(1.86, 2.70, 1.75); if (!s) return; this.ipS.value.copy(SAY.uSy.value); if (this.elIp || this.eyl?.[0] === 'ip') this.ipS.value.w = 0
    I.sark(this.kabA, k0, .022, .02 + .012 * abs(k0.z - this.kabA.z), 10); I.kos(k0, k1, .022); I.sark(k1, this.kabB, .022, .02 + .012 * abs(k1.z - this.kabB.z), 10)
    I.kos(this.camIp[0], this.camIp[1], .009)
    const F = this.F[2], o = F.g.position.clone().add(V(0, .44, 0)), M = V(FEN[2][0], this.ipW.y - .22, FEN[2][1]); I.sark(this.ipW, M, .012, .02, 4); I.sark(M, this.ipE, .012, .02, 4); I.kos(M, o, .009); if (this.eyl?.[0] === 'ip' && this.iler > 0 && this.J7) { const a = this.J7[0].y > this.J7[1].y ? this.J7 : [this.J7[1], this.J7[0]], y = this.o.me.y + .03; I.kos(this.ipE, a[0], .010); I.kos(a[0], a[1], .010); I.sark(a[1], V(a[1].x - .1, y, a[1].z + .12), .010, .05, 5); I.sark(V(a[1].x - .1, y, a[1].z + .12), this.kel, .010, .25 * (1 - this.F[2].in * .7), 6) } else I.kos(this.ipE, this.kel, .010)
    const g = this.tek[0]; if (this.at9 && this.at9.t > 0) { const A = this.ipUcu().add(V(0, .3, 0)), Bp = V(this.o.me.x, this.o.me.y + 1.35, this.o.me.z), u = min(1.25, this.at9.t / 1.3), q = V().lerpVectors(A, Bp, min(1, u)); q.y += 1.9 * sin(PI * min(1, u)) - (u > 1 ? 9 * (u - 1) : 0); if (this.at9.d) q.y = max(.05, q.y - 3 * (this.at9.t - 1.5)); I.sark(A, q, .014, .22 * (1 - .5 * u), 10) }
    else if (this.elIp && this.J9) { const a = this.J9, uc = g.localToWorld(V(0, .9, 2.6)); I.sark(a, uc, .014, .16 * (1 - (this.ger || .5)), 9); if (this.durum === 'cek') { const k = this.kad, ky = k.yaw, kf = .41 - .1 * (this.ger || 0), e = V(k.pos.x + kf * sin(ky), k.pos.y + 1.07, k.pos.z + kf * cos(ky)); I.sark(a, e, .014, .02, 3); I.sark(e, V(e.x + .15, RY + .03, e.z + .3), .014, .04, 5); I.sark(a, V(a.x - .5, RY + .03, a.z + .9), .014, .05, 5) } }
    else if (this.baglandi) { const b = V(BABA[0], RY + .44, BABA[1]), uc = g.localToWorld(V(0, .9, 2.6)); I.sark(b, uc, .014, .08, 7); for (let i = 0; i < 8; i++) { const a = i / 8 * 2 * PI, c = (i + 1) / 8 * 2 * PI; for (const y of [.40, .44]) I.kos(V(b.x + .145 * sin(a), RY + y, b.z + .145 * cos(a)), V(b.x + .145 * sin(c), RY + y, b.z + .145 * cos(c)), .014) } }
  }
  ciz9(dt, saat, mode, J, root) {
    const m = this.o.me, B = this.B; if (!this.op) return; if (J && root && this.eyl?.[0] === 'ip') this.J7 = [7, 11].map(i => tutus(J, i).p.clone().applyMatrix4(root)); if (J && root && this.elIp) this.J9 = tutus(J, 11).p.applyMatrix4(root)
    B.sakli = this.asili ? 1 : 0; this.asF.g.visible = !!this.asili; if (this.asili) { this.asF.yak(1); this.fenerYeri = this.S9.nokta(-.9, 1.62, 2.05); this.fenerU = 12; this.fenerK = .75 } else this.fenerYeri = null
    // uzaktan bakınca haleler ve pencere ışıkları
    const g = this.goz; if (g) { const d = hypot(g.x - 0, g.z - 40); this.koy.uzak.material.opacity = .9 * us(30, 62, d) * (1 - .8 * this.aydin); this.koy.uzak.visible = d > 30; this.koy.uzak.material.size = mix(1.4, 3.9, us(40, 115, d)); for (const f of this.F) { const q = f.g.position.distanceTo(g); f.hale.scale.setScalar(mix(2, 7, us(15, 115, q))) } for (const f of this.kucuk) f.h.scale.setScalar(mix(1.5, 5, us(12, 115, f.position.distanceTo(g)))) }
    this.koy.P.forEach(p => { void p })
    // kumaşlar
    const k = this.ruzK, kum = (e, tur) => { const P = e.geometry.attributes.position, d = e.duz; for (let i = 0; i < P.count; i++) { const x = d[i * 3], y = d[i * 3 + 1], s = -y, w = k * (.95 + .1 * sin(saat * 5 + x * 3 + e.position.x)) * tur; const a = 1.15 * w * us(0, .5, s), r = s; P.setXYZ(i, x + RUZ[0] * .30 * r * w + .03 * sin(saat * 7 + y * 6 + x * 4) * w, -r * cos(a) , r * sin(a) + .05 * sin(saat * 8 + x * 5 - y * 4) * w * s) } P.needsUpdate = true; e.geometry.computeVertexNormals() }
    if (abs(m.x - 18) < 45 && m.z > -4) { for (const e of this.cam9) kum(e, 1); kum(this.agE, .5) }
    // köpük ve akıntı
    const P = this.kopE.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = this.kopD[i * 3], z = this.kopD[i * 3 + 2] + .55 * sin(x * .31 + saat * .35); P.setXYZ(i, x, dalga(x, z + CIZGI) + .05, z) } P.needsUpdate = true; this.kopM.map.offset.x = saat * .03; this.kopM.color.setScalar(mix(.42, .95, this.aydin) + (this.asili ? .28 * us(14, 4, abs(this.sz - CIZGI)) : 0))
    for (const e of this.akT) { const s = e.position.z < CIZGI ? 1 : -1; e.position.x += s * e.hz * dt; if (abs(e.position.x) > 15) e.position.x = -15 * s; e.position.y = dalga(e.position.x, e.position.z) + .05; e.visible = e.position.z < 19.5 && !(abs(e.position.x) < 2.6 && abs(e.position.z - this.sz) < 3.4) }
    this.ses2 = this.saldaMi || abs(m.x) < 1.7 && m.z > -37.3 && m.z < -28 ? 'tahta' : m.z > 20 ? 'tas' : m.z > -42 ? 'kum' : 'ot'; this.muzS = this.durum === 'kavus' || this.durum === 'son' || this.durum === 'uc' ? 'mz_vefa' : this.B.k === 88 && this.adim21 > 6 ? 'mz_aile' : this.B.k > 84 && this.B.k < 87 ? 'mz_gizli' : 'mz_sakin'; this.mG = this.sus19 ? .14 : .24
  }
  hud() {
    const m = this.o.me, p = this.hedef, l = p ? mes(m, p) : 0, k = this.B.k; let ok = ''; if (l > 2 && (!this.tutar || this.kolTut)) { const t = wrap(this.o.bakis() - yon(m, p)); ok = '  ' + '↑↗→↘↓↙←↖'[(Math.round(t * 4 / PI) + 8) % 8] + ' ' + ceil(l) + ' m' }
    return {a: AD[k - 83] + ok, b: this.metin || '', c: k === 87 ? 'Yanan fenerler: ' + this.F.filter(f => f.s >= 9).length + '/3' : ''}
  }
  gorev() { return this.metin || AD[this.B.k - 83] }
  isYeri() { const p = this.hedef; return p && !this.tutar ? [[p.x, p.z, p.y + .08, .7]] : null }

  /* ---------- film kamerası ---------- */
  cekim(n) { if (this.cekN !== this.durum + n) { this.cekN = this.durum + n; this.o.snap() } }
  kamera() { }
  kam(a, b, dik) {
    if (!this.tutar || this.kolTut || this.cik9) return 0; const h = this.durum, t = this.sure, m = this.o.me, g = dik ? 16 : 0, i = this.szi, k = this.kad.pos, K = this.K, bas = V(m.x, m.y + 1.42, m.z)
    // iki kişinin omuz üstü: kime bakılıyor
    const omuz = (kim, ar, y = 1.5, u = 1.75, yn = .55) => { const A = yon(kim, ar) + yn; b.set(kim.x, (kim.y || m.y) + 1.4, kim.z); a.set(kim.x + u * sin(A), (kim.y || m.y) + y, kim.z + u * cos(A)) }
    if (h === 'giris' && t > 1.5 && t < 8) { this.cekim(1); const u = us(1.5, 7.6, t); a.set(.5, TEPEY + 3.4, TEPE[1] + 1.4); b.set(mix(-2, -3, u), 3.4, 44); return [mix(27, 19, u) + g * .5, 4] }
    if (h === 'giris') { const u = us(8.6, 18, 15.6 + t * .3); a.set(mix(.4, .1, u), TEPEY + mix(1.9, 4.6, u), TEPE[1] + mix(-2.6, -9.5, u)); b.set(.4, TEPEY + mix(1.3, 2.6, u), TEPE[1] + 30); return [mix(50, 46, u) + g, 3] }
    if (h === 'kepenk') { const u = us(0, 6, t); a.set(mix(2.6, 1.2, u), mix(3.2, 4.4, u), mix(22, 26.5, u)); b.set(mix(4, -2, u), 3.1, 44); return [56 + g, 4] }
    if (h === 'karsila') { if (i < 1) { this.cekim(1); omuz(k, m, 1.5, 2.1, .5) } else if (i === 1) { this.cekim(2); omuz(m, k, 1.45, 1.7, -.5) } else if (i === 2) { const n = this.sz9.n; if (n < 2.1) { this.cekim(3); a.set(-5.6, 2.1, 35); b.set(-7.6, 2.05, 36.9); return [44 + g, 4] } if (n > 3.3 && n < 5.2) { this.cekim(5); a.set(-3, 6.2, 34); b.set(20, .6, 6); return [52 + g, 3] } this.cekim(4); omuz(k, m, 1.5, 1.8, .45) } else { this.cekim(6); omuz(m, k, 1.45, 1.6, -.45) } return [44 + g, 4] }
    if (h === 'uc') { if (t < 2.2) { this.cekim(1); a.set(24.6, 2.9, 27.8); b.set(28, 2, 20); return [50 + g, 4] } this.cekim(2); const u = us(2.2, 9, t); a.set(mix(27.5, 28.5, u), mix(4.6, 3.8, u), mix(19.6, 17, u)); b.set(mix(40, 32, u), 1, mix(-24, -20, u)); return [mix(40, 33, u) + g, 3] }
    if (h === 'kavus') { if (t < 2.6) { this.cekim(1); a.set(25.6, 2.9, 25.4); b.set(30.2, 1.9, 21.6); return [50 + g, 4] } if (t < 8.4) { this.cekim(2); const u = us(2.6, 8.4, t); a.set(mix(28.5, 29.9, u), 2.75, mix(21.7, 21.9, u)); b.set(29.28, 2.42, 23.9); return [mix(46, 38, u) + g, 4] } if (i < 1) { this.cekim(3); omuz(k, m, 1.52, 1.75, .45) } else if (i === 1) { this.cekim(4); omuz(m, k, 1.45, 1.6, -.45) } else { this.cekim(5); omuz(k, m, 1.52, 1.9, .4) } return [44 + g, 4] }
    if (h === 'son') { const y = this.kumY(...KAPI); if (t < 4.6) { this.cekim(1); a.set(KAPI[0] + 1.3, y + 1.5, KAPI[1] + 3); b.set(KAPI[0] + .1, y + 1.05, KAPI[1] + .2); return [46 + g, 4] } this.cekim(2); const u = us(4.6, 10, t); a.set(KAPI[0] + .4, y + mix(2.1, 3.4, u), KAPI[1] - mix(3, 6.4, u)); b.set(KAPI[0], y + 1.7, KAPI[1] + 8); return [52 + g, 3] }
    void K; void bas; return 0
  }
  kapat() { this.op = 0; document.body.classList.remove('adaUyanis', 'kiyi21'); this.gozKapak?.remove(); this.plan?.remove(); this.gos?.remove(); this.o.konus(null); snd.anlatKes(); this.o.env.kilit = 0; this.B.sakli = 0; this.fenerYeri = null; super.kapat() }
}
Object.assign(Kiyi.prototype, IS21)
for (let k = 83; k <= 88; k++) sahneEkle(k, Kiyi)
