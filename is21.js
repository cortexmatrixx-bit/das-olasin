// 21. bölümün el işleri: sal onarımı, ışıkla işaret, boğazdaki ağ, sis çanı, kürekli sandallara yol gösterme. bolum21.js bunları Kiyi sınıfına katar.
import * as T from 'three'
import {PI, V, son, mix, wrap, gecici} from './yapi9.js'
import {rasgele, us} from './orman.js'
import {clamp} from './dunya.js'
import {dalga} from './yuzme.js'
import {DOKU} from './bolum8.js'
import {HAFIF} from './telefon.js'
import {uzan, egil, elCevir} from './insan.js'
import {kayik, grup, parca, sirik, ek, haleDoku} from './koy21.js'
import * as snd from './ses.js'
const {sin, cos, abs, hypot, atan2, max, min, floor} = Math
const mes = (p, q) => hypot(p.x - q.x, p.z - q.z), yon = (p, q) => atan2(q.x - p.x, q.z - p.z)
// Yakın kıyıdaki üç parça: kayalardaki pala, kuma gömülü halat, kırık kayıktaki pim
const PALA = [8.5, -35.7], HALAT = [-8.8, -41.2], KIRIK = [9.4, -42.2, 1.75], CEVAP = [-10.4, 2.7, 33.4]
// Dönüş yolu: kayalar [x, z, yarıçap], sandalların çıkış, başlangıç ve bekleme yerleri
export const YENIKAYA = [[29.6, -10, 3.2, 6.5], [22.4, -1.5, 2.6, 6.2]]
const KAYA = [[29.6, -10, 1.6], [17.4, -5, 1.3], [22.4, -1.5, 1.3], [34, 2, 1.7], [31, 7, 1.1], [39, 7, 2]]
const CIKIS = [[43, -26], [52, -28], [61, -26]], BAS = [[26, -19], [31.5, -23.5], [40, -26]], BEKLE = [30, 15.2], BAG = [[30, 19.45], [24, 19.4], [36.9, 19.3]], SON9 = 12.2
export const CAN = [19.4, 25.8], ISIK = [24.6, 22.1]
const isikEsya = (g, renk, b, m = {}) => { const e = ek(g, new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: renk, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false, ...m})))); e.scale.setScalar(b); e.userData.ince = 1; return e }

/* ışık demeti: iç içe koniler, uca ve kenara doğru erir */
function demetGeo() {
  const p = [], c = [], ix = [], n = 18, h = 5; for (let k = 0; k < 6; k++) { const r = .35 + k * .33, o = p.length / 3; for (let j = 0; j <= h; j++) for (let i = 0; i <= n; i++) { const u = j / h, a = i / n * 2 * PI, q = .03 + (r - .03) * u, v = (1 - u) ** 1.5 * .9 + .03 * (1 - u); p.push(q * cos(a), q * sin(a), u); c.push(v, v, v); if (j < h && i < n) { const s = o + j * (n + 1) + i; ix.push(s, s + 1, s + n + 1, s + 1, s + n + 2, s + n + 1) } } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.setIndex(ix); return g
}
export const IS21 = {
  /* ---------- kurulum ---------- */
  isKur() {
    const s = this.S9, g = this.g, R = rasgele(2184), q0 = s.dum.children; this.palaM = [q0[1], q0[2]]
    // dümenin pimi, yan makaralar ve dümen halatı
    const P = this.pimM = grup(s.g, 0, 1.16, -2.38); parca(P, new T.CylinderGeometry(.028, .028, .42, 8), this.dmr); parca(P, new T.TorusGeometry(.05, .012, 6, 12), this.dmr, 0, .24, 0)
    const H = this.halM = grup(s.g), yol = l => parca(H, new T.TubeGeometry(new T.CatmullRomCurve3(l.map(a => V(...a))), 14, .017, 5), this.ipR)
    for (const y of [-1, 1]) { const m = parca(s.g, new T.TorusGeometry(.07, .024, 6, 14), this.dmr, y * 1.56, 1.16, -2.28); m.rotation.y = .5 * y; yol([[y * .03, 1.05, -3.05], [y * .8, 1.10, -2.72], [y * 1.5, 1.14, -2.34]]); yol([[y * 1.5, 1.16, -2.3], [y * 1.1, 1.10, -1.9], [y * .03, 1.13, -1.45]]) }
    // kayaların arasındaki pala ve gelip giden dalga
    { const [x, z] = PALA, y = this.kumY(x, z), a = this.pala9 = grup(g, x, y + .16, z); parca(a, new T.BoxGeometry(.05, .95, 1.1), this.od); sirik(a, V(0, .3, -.45), V(0, .55, -.95), .035, this.odK); a.rotation.set(.25, .9, 1.25); this.palaP = V(x - .4, y, z - .9); this.duvar.push([V(x, y, z), .55, 1])
      const t = DOKU(128, 64, (c, Q) => { c.clearRect(0, 0, 128, 64); for (let i = 0; i < 620; i++) { const b = Q() * Q(), d = Q() * 128, k = us(0, 14, d) * us(128, 114, d); c.fillStyle = `rgba(214,230,242,${(.10 + .34 * Q()) * (1 - b * .9) * k})`; c.beginPath(); c.ellipse(d, 7 + b * 52 + 3 * sin(d * .13), .8 + Q() * 3.4, .5 + Q() * 1.3, 0, 0, 7); c.fill() } }); const e = this.kopuk9 = ek(g, new T.Mesh(new T.PlaneGeometry(6.5, 2.6, 10, 5).rotateX(-PI / 2), gecici(new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, opacity: 0})))); e.renderOrder = 3; e.frustumCulled = false; e.duz = e.geometry.attributes.position.array.slice() }
    // kuma gömülü halat
    { const [x, z] = HALAT, y = this.kumY(x, z), a = this.halat9 = grup(g, x, y, z); this.halatP = V(x + .75, y, z + .2); this.kum9 = parca(a, new T.SphereGeometry(.62, 16, 8), gecici(new T.MeshStandardMaterial({color: 0x9a8a68, roughness: 1}))); this.kum9.scale.set(1, .34, .9); const k = this.kangal9 = grup(a); for (let i = 0; i < 4; i++) { const e = parca(k, new T.TorusGeometry(.26 - .02 * i, .034, 6, 20), this.ipR, 0, .03 + .055 * i, 0); e.rotation.set(PI / 2, 0, i) } sirik(k, V(.25, .04, 0), V(.62, .05, .2), .03, this.ipR) }
    // kırık kayık: kalkan oturak, altında takım kutusu
    { const [x, z, a] = KIRIK, y = this.kumY(x, z), K = this.kirik9 = kayik(g, this.B, {L: 4.6, en: .92, renk: [0xf4ead2, 0xa9a08a, 0x94836c], direk: 0, kurek: 0}); K.position.set(x, y + .42, z); K.rotation.set(.05, a, .34, 'YXZ'); const o = this.otr9 = grup(K, 0, .44, -.55); parca(o, new T.BoxGeometry(1.5, .05, .34), this.od, 0, 0, .17); const k = grup(K, .1, .1, -.3); parca(k, new T.BoxGeometry(.46, .2, .26), this.odK, 0, .08, 0); this.kutK = grup(k, 0, .19, -.13); parca(this.kutK, new T.BoxGeometry(.48, .04, .28), this.od, 0, 0, .14); const p = this.pim9 = parca(k, new T.CylinderGeometry(.028, .028, .36, 8), this.dmr, 0, .2, 0); p.rotation.z = PI / 2; K.updateMatrixWorld(true); this.pimP = null; for (const [u, r] of [[-2, .7], [-1.3, 1.02], [-.5, 1.18], [.4, 1.18], [1.3, 1.02], [2, .7]]) { const w = K.localToWorld(V(0, .3, u)); this.duvar.push([V(w.x, y, w.z), r, 1.1]) } for (const yn of [-1, 1]) { const w = K.localToWorld(V(yn * 1.5, .3, -.35)); if (!this.pimP || w.z > this.pimP.z) this.pimP = V(w.x, this.kumY(w.x, w.z), w.z) } }
    // işaret ışıkları
    this.cakH = isikEsya(g, 0xffc070, 1.6); this.cevH = isikEsya(g, 0xffb860, 6); this.cevH.position.set(...CEVAP)
    // boğazda sürüklenen ağ: su üstünde mantarlı parça, sala asılan parça
    { const t = this.agDoku.clone(); t.repeat.set(20, 9); t.needsUpdate = true; const m = gecici(new T.MeshStandardMaterial({map: t, alphaTest: .4, side: T.DoubleSide, roughness: 1, color: 0xa49c80})), A = this.ag21 = grup(g, .6, 0, 2.2), e = parca(A, new T.PlaneGeometry(4.6, 2.3, 16, 8).rotateX(-PI / 2), m), mn = gecici(new T.MeshStandardMaterial({color: 0x9a6a3c, roughness: 1})); this.agS = e; e.duz = e.geometry.attributes.position.array.slice(); for (let i = 0; i < 12; i++) parca(A, new T.SphereGeometry(.085, 8, 6), mn, -2.3 + .42 * i, .06, i & 1 ? 1.1 : -1.12); const y = this.agY = grup(s.g, -1.74, 1.1, -1.55); const f = parca(y, new T.PlaneGeometry(1.5, 1.2, 8, 6), m); f.rotation.y = PI / 2; { const p = f.geometry.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, .07 * sin(p.getX(i) * 7) + .05 * sin(p.getY(i) * 9)); f.geometry.computeVertexNormals() } for (let i = 0; i < 4; i++) parca(y, new T.SphereGeometry(.08, 8, 6), mn, -.06, .6, -.6 + .4 * i); y.visible = false; const d = this.agP = grup(s.g, 0, .35, -3.35); for (let i = 0; i < 5; i++) { const h = parca(d, new T.TorusGeometry(.2 + .05 * (i % 3), .02, 5, 14), this.ipR, 0, -.25 + .12 * i, -.2 + .12 * i); h.rotation.set(1.2 + .2 * i, .4 * i, 0) } d.visible = false; for (const q of [A, y, d]) q.traverse(o => { o.userData.ince = 1 }); this.agD = this.B.k < 86 ? 0 : 3; A.visible = this.B.k < 86 } // 83'ten beri oynayan da ağa takılır
    // rıhtım fenerinin yağ kabı
    { const a = this.yagE = grup(g, 24.5, RY + .02, 29.4), m = gecici(new T.MeshStandardMaterial({color: 0x9a7436, metalness: .55, roughness: .45})); parca(a, new T.CylinderGeometry(.11, .13, .26, 14), m, 0, .13, 0); parca(a, new T.CylinderGeometry(.03, .11, .09, 14), m, 0, .3, 0); sirik(a, V(.08, .16, 0), V(.27, .36, 0), .016, m); const h = parca(a, new T.TorusGeometry(.08, .011, 6, 14, PI), m, 0, .33, 0); h.rotation.y = PI / 2; this.yagP = V(24.3, RY, 28.5); this.yag = 0 }
    // sis çanı ve yanındaki işaret: iki vuruş, ara, bir vuruş
    { const [x, z] = CAN, a = this.canG = grup(g, x, RY, z); for (const s of [-1, 1]) { sirik(a, V(s * .62, -.2, 0), V(s * .5, 2.5, 0), .075, this.odK); sirik(a, V(s * .6, .1, -.5), V(s * .54, 1.3, 0), .05, this.odK) } sirik(a, V(-.75, 2.42, 0), V(.75, 2.42, 0), .07, this.odK); const B = this.can21 = grup(a, 0, 2.34, 0); parca(B, new T.LatheGeometry([[0, 0], [.1, -.02], [.15, -.1], [.19, -.32], [.25, -.46], [.33, -.55], [.3, -.56], [.2, -.44], [.14, -.2], [.05, -.06]].map(q => new T.Vector2(...q)), 24), gecici(new T.MeshStandardMaterial({color: 0xb58b40, metalness: .75, roughness: .36, side: T.DoubleSide}))); this.dil21 = grup(B, 0, -.1, 0); sirik(this.dil21, V(), V(0, -.42, 0), .014, this.dmr); parca(this.dil21, new T.SphereGeometry(.055, 10, 8), this.dmr, 0, -.44, 0); sirik(this.dil21, V(0, -.46, 0), V(0, -.95, 0), .013, this.ipR)
      const t = DOKU(256, 96, c => { c.fillStyle = '#6b5034'; c.fillRect(0, 0, 256, 96); c.strokeStyle = '#3a2a1a'; c.lineWidth = 5; c.strokeRect(4, 4, 248, 88); c.fillStyle = '#f0e2bc'; for (const q of [48, 100, 208]) { c.beginPath(); c.arc(q, 48, 17, 0, 7); c.fill() } }); const l = parca(a, new T.BoxGeometry(.78, .3, .04), gecici(new T.MeshStandardMaterial({map: t, roughness: .9})), 0, 2.72, -.02); l.castShadow = false; this.duvar.push([V(x - .58, RY, z - .12), .46, 2], [V(x + .58, RY, z - .12), .46, 2]); this.canP = V(x, RY, z - .75); a.traverse(e => { e.userData.ince = 1 }) }
    // sis kümesi
    this.sis21 = []; for (let i = 0, n = HAFIF ? 11 : 20; i < n; i++) { const e = ek(g, new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: 0x5d7088, transparent: true, opacity: .5, depthWrite: false, fog: false})))); e.x0 = 35 + R(24); e.z0 = -33 + R(17); e.fz = R(6.3); e.scale.set(13 + R(8), 6 + R(4), 1); e.position.y = 1.4 + R(2.2); e.renderOrder = 5; e.userData.ince = 1; this.sis21.push(e) }
    // fenerin sudaki ışığı ve demeti
    this.lekeI = ek(g, new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-PI / 2), gecici(new T.MeshBasicMaterial({map: haleDoku(), color: 0xffc271, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, fog: false})))); this.lekeI.scale.set(7.5, 1, 9); this.lekeI.renderOrder = 4
    this.demet = ek(g, new T.Mesh(demetGeo(), gecici(new T.MeshBasicMaterial({color: 0xffb765, vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false})))); this.demet.renderOrder = 4; this.demet.frustumCulled = false; for (const e of [this.lekeI, this.demet]) { e.userData.ince = 1; e.visible = false }
  },
  /* kayıttan ya da bölüm başından: parçaların yeri */
  isBas(kay) {
    const k = this.B.k, n = this.adim21; this.par = k === 84 ? kay?.par || [0, 0, 0] : [1, 1, 1]; if (k > 84 || n > 1) this.par = [1, 1, 1]; if (k < 84) this.par = [0, 0, 0]; this.pimA = 0; this.isaN = 0; this.cevT = 0; this.canN = 0; this.canT = -9
    this.tek.forEach((g, i) => { const [x, z] = k === 88 && n > 0 ? i === 0 ? n > 6 ? BAG[0] : n > 1 ? BEKLE : BAS[0] : n > 2 ? BAG[i] : BAS[i] : CIKIS[i]; g.b = {x, z, yaw: k === 88 && (i ? n > 2 : n > 1) ? PI / 2 : i || n < 1 ? -1.1 : 0, v: 0, ph: i * 1.7, kur: 1, iz: [], yol: null, var9: (i ? n > 2 : n > 1) ? 1 : 0}; if (g.b.var9) g.b.kur = 0 }); if (k === 88 && n > 6) this.baglandi = 1
    if (HAFIF) for (const g of this.tek) g.traverse(e => { e.castShadow = false })
    this.isGor()
  },
  isGor() {
    const k = this.B.k, n = k < 84 ? 0 : k > 84 ? 99 : this.adim21, s = this.par; this.pala9.visible = !s[0]; this.halat9.visible = !s[1]; this.pim9.visible = !s[2]; this.pimM.visible = n > 4; for (const e of this.palaM) e.visible = n > 5; this.halM.visible = n > 6
  },
  /* ---------- her kare ---------- */
  isAdim(dt) {
    const k = this.B.k, m = this.o.me, t = this.t
    { const y = m.z < 6; for (const e of [this.kirik9, this.kum9]) e.visible = y; this.canG.visible = this.B.k > 85 || !HAFIF }
    if (m.z < -20) { // kıyıya vuran dalga
      const f = t / 5.6 % 1, w = this.vur9 = us(0, .16, f) * us(.5, .34, f), [x, z] = PALA, e = this.kopuk9, P = e.geometry.attributes.position; if (f < .05 && !this.vurS && mes(m, {x, z}) < 16) { this.vurS = 1; snd.play('su_kabar', .28, .8) } if (f > .5) this.vurS = 0
      e.visible = true; e.material.opacity = .12 + .5 * w; const zc = mix(-32.6, -35.9, us(0, 1, w)); for (let i = 0; i < P.count; i++) { const a = x + e.duz[i * 3], b = zc + e.duz[i * 3 + 2]; P.setXYZ(i, a, max(this.kumY(a, b) + .05, dalga(a, b) + .05), b) } P.needsUpdate = true
      if (w > .6 && m.y < 1.4 && hypot(m.x - x, m.z - z) < 2.2 && m.z > z - 1.5 && !this.tutar) m.z -= dt * 1.1
    } else this.kopuk9.visible = false
    const u = this.par[1] ? 1 : this.kazU || 0; this.kum9.scale.y = .34 * (1 - .75 * u); this.kangal9.position.y = mix(-.2, .03, u); this.otr9.rotation.x = -1.25 * (this.otU = (this.otU || 0) + ((this.pimA || this.par[2] ? 1 : this.otH || 0) - (this.otU || 0)) * son(7, dt)); this.kutK.rotation.x = -1.5 * us(.6, 1, this.otU)
    { const e = this.cevH.material; e.opacity += ((this.cevV || 0) - e.opacity) * son(16, dt); this.cevH.visible = e.opacity > .02; const c = this.cakH.material; c.opacity += ((this.cakV || 0) - c.opacity) * son(18, dt); this.cakH.visible = c.opacity > .02; this.cakH.position.set(m.x + .36 * sin(m.yaw), m.y + 1.28, m.z + .36 * cos(m.yaw)) }
    if (k > 83 && k < 87) this.agYaz(dt)
    { const q = this.can21, a = t - this.canT; q.rotation.z = .32 * sin(a * 5.2) * Math.exp(-a * .9) * (a < 6 ? 1 : 0); this.dil21.rotation.z = -.7 * sin(a * 5.2 - .8) * Math.exp(-a * .9) * (a < 6 ? 1 : 0) }
    const sis = k > 86 ? 1 - us(.05, .5, this.aydin) : 0; for (const e of this.sis21) { e.visible = sis > .01; if (!e.visible) continue; e.material.opacity = .42 * sis * (.8 + .2 * sin(t * .3 + e.fz)); e.position.x = e.x0 + 2.4 * sin(t * .09 + e.fz); e.position.z = e.z0 + 1.6 * cos(t * .07 + e.fz) }
    if (this.durum !== 'isik') { for (const e of [this.lekeI, this.demet]) { const a = e.material; a.opacity *= Math.exp(-dt * 6); if (a.opacity < .01) e.visible = false } }
  },

  /* ---------- 84: salı onar, işaret ver ---------- */
  a84() {
    const s = this.S9, n = this.adim21, m = this.o.me, pr = this.par, dt = this.dt19; this.gos.hidden = true; this.kIs = null; this.cakV = 0
    if (n < 2 && !this.sanD && mes(m, this.sandik) < 2.6) { this.sanD = 1; this.kutuYaz('Kilitleri zorlanmış, üstünde köyün balık damgası var.\nKorsanlar köyden çaldıklarını bu salla getirmiş', 5) }
    if (n === 0) { const p = V(.5, 1, -30.05); this.bakP = V(0, 0, this.sz - 2.4); this.eyl = ['yer', this.bakP]; if (this.is(p, mes(m, p) < 5 ? 'Salın dümenine bak' : 'İskeleye git, korsanların salına bak', .9, 1.3)) { this.bitAdim('o_gicirti'); this.kutuYaz('Korsanlar salı bozup gitmiş: dümen palası yok,\npimi çekilmiş, halatı boşalmış. Üç parçayı kıyıda ara', 6.5) } return }
    if (n === 1) { this.parcaAra(m, pr, dt); return }
    if (n === 2) { const p = V(.95, 1, -30.1); this.bakP = V(.3, 0, this.sz - 2); this.eyl = ['ikiel', V(.3, 1.9, -29.5)]; if (this.is(p, 'Salın tahta köprüsünü indir', 1, 1.2)) { s.kop[0].h = 1; this.bitAdim('o_gicirti') } return }
    if (n === 3) { this.hedef = this.sal(.3, .5); this.metin = this.saldaMi ? 'Karabaş’ı bekle' : 'Sala bin'; if (this.saldaMi && this.kBin && s.kop[0].a > .9) this.bitAdim(); return }
    if (!this.hazirMi()) return
    const kic = this.sal(.5, -1.72), N = (x, y, z) => s.nokta(x, y, z); this.bakP = N(0, 0, -2.6)
    if (n === 4) { this.eyl = ['ikiel', N(0, 1.42, -2.3)]; if (this.is(kic, 'Yedek pimi dümene oturt', 1, 1)) { this.bitAdim('k_kapan'); this.isGor() } }
    else if (n === 5) { this.eyl = ['ikiel', N(0, .98, -2.45)]; if (this.is(kic, 'Palayı dümene bağla', 1.3, 1)) { this.bitAdim('o_gicirti'); this.isGor() } }
    else if (n === 6) { const p = this.sal(1.05, -1.9); this.bakP = N(1.56, 0, -2.3); this.eyl = ['ikiel', N(1.5, 1.16, -2.26)]; if (this.is(p, 'Dümen halatını makaradan geçir', 1.3, 1.1)) { this.bitAdim('o_makara'); this.isGor() } }
    else if (n === 7) { // halatın boşluğu: yeşilde tut
      const p = this.sal(1.05, -1.9); this.hedef = p; this.bakP = N(1.56, 0, -2.3); if (mes(m, p) > 1.1) { this.metin = 'Halatın boşluğunu al'; return } this.eyl = ['ger']; m.yaw += wrap(yon(m, this.bakP) - m.yaw) * son(8, dt); const g = this.ger = clamp((this.ger ?? 0) + (this.el19 ? .6 : -.5) * dt); this.gos.hidden = false; this.gosYaz(g, .5, .8); this.iler = this.el19 ? .5 : 0; if (g > .5 && g < .8) this.gerS = (this.gerS || 0) + dt; else if (g > .98) { this.ger = .1; snd.play('o_makara', .5, 1.3); this.o.hint('Halat makaradan kaydı! Yeşilde tut', 2) } if ((this.gcT = (this.gcT || 0) - dt) < 0 && this.el19) { this.gcT = .8; snd.play('o_gicirti', .25, 1.1 + .3 * g) }
      this.metin = this.el('halatı ger, yeşilde tut', true) + '  %' + floor(100 * min(1, (this.gerS || 0) / 2.2)); if (this.gerS > 2.2) { this.gerS = 0; this.ger = .2; this.gos.hidden = true; this.bitAdim('o_gicirti'); this.kutuYaz('Dümen çalışıyor!\nŞimdi fenerinle karşıya ses ver: üç kısa ışık', 5) } }
    else if (n === 8) this.isaret(m, dt)
    else if (n === 9) { const p = this.sal(-.55, 1.45); this.bakP = s.nokta(-.9, 0, 2.05); this.eyl = ['as', s.nokta(-.9, 1.9, 2.05)]; if (this.is(p, 'Fenerini kancaya as', .8, 1)) { this.asili = 1; this.fenerAc(); this.bitAdim('o_anahtar') } }
    else { const p = this.sal(.55, -1.75); this.bakP = s.nokta(.72, 0, -2.35); this.eyl = ['al', s.nokta(.72, 1.36, -2.25)]; if (this.is(p, 'Mandalı aç, salı çöz', .8, 1)) { s.kop[0].h = 0; snd.play('k_zincir', .6); this.asamaGec(85) } }
  },
  parcaAra(m, pr, dt) {
    if (!pr[1]) this.kIs = {x: HALAT[0] - .75, z: HALAT[1] - .25, yaw: 1.3, ad: 'kokla'}
    const l = [this.palaP, this.halatP, this.pimP]; let i = -1, e = 1e9; l.forEach((p, j) => { const d = mes(m, p) - (j === this.sonP ? 2 : 0) - (j === 1 ? 1 : 0); if (!pr[j] && d < e) { e = d; i = j } }); this.sonP = i; const p = l[i], yak = mes(m, p) < 5.5, kal = pr.filter(q => !q).length, al = (ses, y) => { pr[i] = 1; this.iler = 0; this.isGor(); this.kaydet(); snd.play(ses, .6); this.kutuYaz(y + '\nBulunan parçalar: ' + (4 - kal) + '/3', 3.5); if (kal === 1) { this.bitAdim(); this.kutuYaz('Üç parça da tamam!\nTahtayı indir, salı onar', 4) } }
    this.otH = 0; if (i === 0) { this.bakP = this.pala9.position; this.eyl = ['yer', this.bakP]; if (mes(m, p) < 1.5 && this.vur9 > .5) { this.hedef = p; this.metin = 'Dalga vuruyor, çekilmesini bekle'; if (this.iler > .05) this.o.hint('Dalga palayı geri aldı', 1.6); this.iler = 0; return } if (this.is(p, yak ? 'Dalga çekildi, palayı kayadan kurtar' : 'Dümen palası kayalara vurmuş, oraya git', 1.5, 1.5)) al('o_gicirti', 'Dümen palası sende!') }
    else if (i === 1) { this.bakP = V(HALAT[0], 0, HALAT[1]); this.eyl = ['yer', this.bakP]; const v = this.is(p, yak ? 'Karabaş’ın bulduğu kumu kaz' : 'Karabaş bir koku aldı, yanına git', 1.8, 1.4); this.kazU = this.iler; if (this.iler > 0 && (this.kzT = (this.kzT || 0) - dt) < 0) { this.kzT = .5; snd.play('o_yosun', .4, .7) } if (v) al('o_canta', 'Kumun altından dümen halatı çıktı!') }
    else if (i === 2) { this.bakP = this.otr9.getWorldPosition(V()); this.eyl = ['ikiel', this.bakP.clone().add(V(0, .25 * this.iler, 0))]; if (!this.pimA) { if (this.is(p, yak ? 'Kırık kayığın oturağını kaldır' : 'Kıyıdaki kırık kayığa bak, yedek pim olabilir', 1.1, 1.7)) { this.pimA = 1; snd.play('e_kapak', .5) } this.otH = this.iler } else if (this.is(p, 'Takım kutusundan yedek pimi al', .7, 1.7)) al('o_anahtar', 'Yedek pimi buldun!') }
  },
  /* üç kısa ışık, sonra karşıdan cevap */
  isaret(m, dt) {
    const p = this.sal(.25, 1.35), E = this.el19; this.hedef = p; this.fenerAc(); this.cevV = 0
    if (this.cevT) { const c = this.cevT += dt; this.hedef = null; this.metin = c < 1 ? 'Karşıya bak…' : c < 4 ? 'Karşıdan cevap veriyorlar!' : ''; if (c < 3.6) this.o.bak(this.o.bakis() + wrap(-.12 - this.o.bakis()) * son(3, dt)); this.cevV = [1, 1.8, 2.6].some(a => c > a && c < a + .42) ? 1 : 0; if (c > 4.2) { this.cevT = 0; this.cevV = 0; this.bitAdim(); this.kutuYaz('Karşıda biri var! Işığını hemen sakladı,\nkorkuyor olmalı. Feneri as, yola çık', 5) } return }
    if (mes(m, p) > 1.1) { this.metin = 'Salın burnuna geç, fenerinle işaret ver'; return } this.eyl = ['isik']; m.yaw += wrap(-.12 - m.yaw) * son(6, dt)
    if (E && (this.isB !== undefined || this.bas19)) { this.isB = (this.isB || 0) + dt; this.cakV = 1; if (this.isB > .8 && !this.isU) { this.isU = 1; this.o.hint('Işığı daha kısa tut', 1.8) } } else if (this.isB !== undefined) { if (!this.isU) { this.isaN++; snd.play('o_cakmak', .45, 1.3) } this.isB = undefined; this.isU = 0; if (this.isaN >= 3) { this.cevT = .01; this.isaN = 0; return } }
    this.metin = this.el('kısa bas, üç kısa ışık ver') + '  ' + this.isaN + '/3'
  },

  /* ---------- 85: palaya dolanan ağ ---------- */
  agYaz(dt) {
    const A = this.ag21, s = this.S9, d = this.agD, t = this.t; if (d === 0 && this.sz > 4.6 && this.yola) { this.agD = 1; this.agV = 0; snd.play('o_gicirti', .8, .7); this.kutuYaz('Sürüklenen bir ağ palaya dolandı, sal durdu!', 3.5) }
    if (this.agD === 1 || this.agD === 2) { A.position.x += (.5 - A.position.x) * son(2, dt); A.position.z += (this.sz - 3.7 - A.position.z) * son(2, dt) } else if (d === 3) { A.position.x -= dt * 1.1; if (A.position.x < -26) A.visible = false } else A.position.x = .6 + .5 * sin(t * .3)
    this.agY.visible = this.agD === 1; this.agP.visible = this.agD === 1 || this.agD === 2; if (!A.visible) return; const P = this.agS.geometry.attributes.position, q = this.agS.duz; for (let i = 0; i < P.count; i++) { const x = q[i * 3], z = q[i * 3 + 2]; P.setXYZ(i, x + .1 * sin(z * 5 + t), dalga(A.position.x + x, A.position.z + z) + .07, z) } P.needsUpdate = true; for (const e of A.children) if (e !== this.agS) e.position.y = dalga(A.position.x + e.position.x, A.position.z + e.position.z) + .07
  },
  agDumen() { const v = this.dum; return abs(v) > .14 ? 'Ağ gergin! Dümeni ' + (v > 0 ? this.o.touch ? 'sola' : 'sola (A)' : this.o.touch ? 'sağa' : 'sağa (D)') + ' topla, düzle' : this.el('Dümeni bırak, ağı kes') },
  agIs() {
    const v = this.o.env, yan = this.agD === 1, m = this.o.me, p = yan ? this.sal(-1.05, -1.75) : this.sal(-.55, -1.85), b = this.S9.nokta(...(yan ? [-1.7, 1.1, -1.8] : [0, .7, -2.9])); if (abs(this.dum) > .2) { const q = this.sal(0, -1.28); if (this.is(q, 'Ağ gergin. Dümene geç, düzelt', 0, 1.15)) this.git('dumen', true); return }
    if (!v.kilicta) { v.kilit = 0; v.kullan(1) } this.hedef = p; if (mes(m, p) > .85) { this.metin = yan ? 'Kılıcınla korkuluğa takılan ağı kes' : 'Şimdi palaya dolanan ipi kes'; return }
    m.yaw += wrap(yon(m, b) - m.yaw) * son(9, this.dt19); this.metin = this.el(yan ? 'korkuluktaki ağı kes' : 'paladaki ipi kes') + '  ' + (this.agV || 0) + '/2'; if (this.bas19 && v.vur()) this.agK = this.t + .34
    if (this.agK && this.t > this.agK) { this.agK = 0; this.agV = (this.agV || 0) + 1; snd.play('o_citir', .6, .8); if (this.agV > 1) { this.agV = 0; this.agD++; snd.play('o_yosun', .6); if (this.agD === 3) { v.kilit = 0; if (v.kilicta) v.kullan(1); this.kutuYaz('Sal kurtuldu! Dümene dön', 3) } } }
  },

  /* ---------- 88: sis çanı ---------- */
  canIs(m) {
    const p = this.canP, d = mes(m, p), a = this.t - this.canT, n = this.canN; this.hedef = p; this.bakP = this.canG.position; this.eyl = null; if (n === 1 && a > 3.2) { this.canN = 0; this.o.hint('İkinci vuruş gecikti, baştan', 2) } if (d > 1.5) { this.metin = d > 6 ? 'Üç ışık da yandı. Dış rıhtımdaki sis çanına git' : 'Çanın işaretini oku'; return }
    if (n < 2 || a < .7) this.metin = this.el('çanı çal. İki vuruş, ara, bir vuruş') + '  ' + n + '/3'; else this.metin = a < 2 ? 'Ara ver…' : this.el('son kez vur') + '  2/3'; if (a < .9) this.eyl = ['can']; else this.eyl = ['canT']
    if (this.bas19 && a > .35) { if (n === 2 && a < 2) { this.o.hint('Biraz ara ver, sonra son kez vur', 1.8); return } this.canT = this.t; this.canN++; snd.play('o_can', 1, .55); if (this.canN >= 3) { this.canN = 0; this.bitAdim(); this.git('uc', true) } }
  },
  /* ---------- sandallar ---------- */
  /* (x, z) yönüne kürek çeker. hiz 0: kürekler havada */
  kurekCek(g, dt, x, z, hiz) {
    const b = g.b, dx = x - b.x, dz = z - b.z, d = hypot(dx, dz), v = min(hiz, d * .8); b.v += (v - b.v) * son(1.1, dt); if (d > .15) { b.yaw += clamp(wrap(atan2(dx, dz) - b.yaw) * son(1.6, dt), -dt * .8, dt * .8); b.x += dx / d * b.v * dt; b.z += dz / d * b.v * dt } this.cekPh(b, dt); return d
  },
  cekPh(b, dt) { const o = b.ph; b.ph += dt * (b.v > .15 ? 1.7 + 1.5 * min(1, b.v / 2) : 0); if (b.kur > .5 && floor(o / (2 * PI)) !== floor(b.ph / (2 * PI))) { const m = this.o.me, d = hypot(b.x - m.x, b.z - m.z); snd.play(['f18_kurek', 'f18_kurek2', 'f18_kurek3'][floor(b.ph / (2 * PI)) % 3], .75 * us(62, 8, d)) } },
  tekAdim(dt) {
    const n = this.B.k === 88 ? this.adim21 : -1, t = this.t, h = this.durum, gor = n > 0 || h === 'uc'
    this.tek.forEach((g, i) => {
      const b = g.b; g.visible = gor; if (!gor) return
      if (this.durum === 'uc') this.kurekCek(g, dt, ...BAS[i], 2.5)
      else if (i === 0 && n > 1 && !b.var9) { b.yol ||= [[26.5, 13.6], BEKLE]; if (this.kurekCek(g, dt, ...b.yol[0], 1.5) < (b.yol.length > 1 ? .8 : .22)) { b.yol.shift(); if (!b.yol.length) { b.var9 = 1; b.v = 0 } } }
      else if (i === 2 && n > 1 && !b.var9 && !b.yol) { const q = this.tek[1].b.iz; while (q.length > 1 && hypot(q[0][0] - b.x, q[0][1] - b.z) < 1) q.shift(); if (q.length > 12 && this.kurekCek(g, dt, ...q[0], 1.7) + 1) { /* ikincinin izinden gelir */ } else { b.v *= Math.exp(-dt); this.cekPh(b, dt) } if (b.z > 9.5) b.yol = [[29.5, 11.3], [35.4, 12.6], [36.4, 16.4], BAG[2]] }
      else if (i && n > 2 && !b.var9) { if (i === 1) b.yol ||= [[24, 14.6], BAG[1]]; if (b.yol && this.kurekCek(g, dt, ...b.yol[0], 1.5) < (b.yol.length > 1 ? .9 : .2)) { b.yol.shift(); if (!b.yol.length) { b.var9 = 1; b.v = 0 } } }
      else if (i && n < 3 && !(i === 1 && h === 'isik' && n === 2)) { b.v *= Math.exp(-dt); this.cekPh(b, dt) }
      if (b.var9) { b.yaw += wrap(PI / 2 - b.yaw) * son(1.5, dt); b.kur += (0 - b.kur) * son(1.5, dt) } if (i === 0 && (this.cekU !== undefined || this.baglandi) && n > 3) { const w = this.baglandi ? 1 : this.cekU; b.x = BAG[0][0]; b.z = mix(BEKLE[1], BAG[0][1], w) }
      g.position.set(b.x, dalga(b.x, b.z) + .13 + .03 * sin(t * 1.2 + i * 2), b.z); g.rotation.set(.02 * sin(t * .9 + i), b.yaw, .03 * sin(t * 1.3 + i * 1.7), 'YXZ'); g.f.material.opacity = .7 * (1 - this.aydin); this.kurekYaz(g)
    })
  },
  /* küreğin sapı adamın elinde, ortası ıskarmozda */
  kurekYaz(g) { const b = g.b, c = cos(b.ph), s = sin(b.ph), A = new T.Vector3(0, 0, 1); g.el9 ||= [V(), V()]; g.kurek.forEach((e, j) => { const y = j ? -1 : 1, E = g.el9[j]; E.set(y * .23, mix(.66, .95 + .09 * s, b.kur), g.otur9 - .50 - .20 * c * b.kur); e.quaternion.setFromUnitVectors(A, e.position.clone().sub(E).normalize()) }) },
  /* teknedeki adam: kürekçi kıça bakarak oturur, koca yanaşınca kalkıp ipi atar */
  tekKisi(dt) {
    const m = this.o.me, t = this.t; for (const [i, a] of [this.koca, ...this.taf].entries()) {
      if (i === 0 && this.karada) { a.q9 = null; a.otur = 0; a.adim(dt, t, {bak: this.durum === 'oyna' && mes(m, a.pos) < 8 ? m : null}); continue }
      const g = this.tek[i]; if (!g.visible) { a.goster(false); continue } const kalk = i === 0 && g.b.var9; a.otur = kalk ? 0 : 1; a.tek9 = g; a.kur9 = kalk ? 0 : g.b.kur
      if (kalk) { a.q9 = null; a.pos.copy(g.localToWorld((this.tv ||= V()).set(.05, .06, mix(-.75, g.otur9, min(1, a.oH * 1.2))))); a.yaw += wrap(yon(a.pos, m) - a.yaw) * son(3, dt) } else { a.pos.copy(g.localToWorld((this.tv ||= V()).set(0, .03, g.otur9))); (a.q9 ||= new T.Quaternion()).copy(g.quaternion).multiply(DON); a.yaw = g.b.yaw + PI } a.v = 0; a.adim(dt, t, {})
    }
  },
  kurekPoz(J, a, k) { const g = a.tek9, w = a.kur9 * a.oH; if (!(w > .02) || !g?.el9) return; const c = cos(g.b.ph); egil(J, (-.12 + .20 * c) * w, 0, .6); for (const [q, y] of [[7, 1], [11, -1]]) { const E = g.el9[y > 0 ? 1 : 0], p = V(-E.x, E.y - .03, g.otur9 - E.z).divideScalar(a.boy || 1); uzan(J, q, p.add(V(0, .03, -.075)), V(y, -.7, -.3), w, true); elCevir(J, q, V(0, -.1, 1), V(0, -1, 0), w) } k[0] = k[1] = w },
  /* ışığı suya tut: bakılan yere düşer, sandal ışığa kürek çeker */
  isikYer(m) { const p = V(ISIK[0], RY, ISIK[1]), i = this.adim21 - 1; if (this.is(p, mes(m, p) < 4 ? i ? 'Işığını ikinci sandala tut' : 'Fenerini denize tut, yol göster' : 'Kürek sesleri! Rıhtımın kenarına geç', 0, 1.4)) { this.fenerAc(); this.git('isik', true); this.isX = this.tek[i].b.x; this.kutuYaz((this.o.touch ? 'Ekranı kaydır ya da çubuğu sağa-sola it: ' : 'Fare ya da A / D: ') + 'ışığı gezdir\n' + (i ? 'Akıntı ikinci sandalı sağa sola atıyor. Işığı açık suya tut' : 'Sandal ışığa kürek çeker. Kayalardan uzak tut'), 6) } },
  f_isik(dt, t, ix) {
    const m = this.o.me, i = this.adim21 - 1, g = this.tek[i], b = g.b; m.x += (ISIK[0] - m.x) * son(7, dt); m.z += (ISIK[1] - m.z) * son(7, dt); m.y = RY; this.sonBos.set(m.x, m.y, m.z); this.o.yurudu(dt, 0); this.eyl = ['isik']; this.fenerAc()
    let y = this.o.bakis(); if (t < 1.1) { y += wrap(yon(ISIKP, {x: b.x, z: b.z + 5}) - y) * son(5, dt); this.o.bak(y) } if (abs(ix) > .15) { y -= ix * dt * .55; this.o.bak(y) } const a = clamp(wrap(y - PI), -1.1, 1.1), lz = min(13.5, b.z + 5.5), lx = clamp(m.x + Math.tan(a) * (lz - m.z), 15, 39); this.isX += (lx - this.isX) * son(9, dt); m.yaw += wrap(yon(m, {x: this.isX, z: lz}) - m.yaw) * son(6, dt)
    // kürek: önü kayaysa durur, yalnız yana kayar
    const on = KAYA.filter(k => k[1] - b.z > -1.6 && k[1] - b.z < 5.2), dar = on.some(k => abs(k[0] - b.x) < k[2] + 1.55), isK = KAYA.find(k => k[1] - b.z > -1.6 && k[1] - b.z < 8 && abs(k[0] - this.isX) < k[2] + .9), ak = i ? us(-15, -11, b.z) * us(8, 4, b.z) * (b.z < -3 ? -.62 : .5) : 0
    const vx = clamp((this.isX - b.x) * .8, -1.05, 1.05); let nx = b.x + (vx + ak) * dt; if (b.z > 3.5) nx = max(nx, 20.4); for (const k of KAYA) if (abs(k[1] - b.z) < 3.4 && abs(nx - k[0]) < k[2] + 1.15) nx = k[0] + (Math.sign(b.x - k[0]) || 1) * (k[2] + 1.15)
    const hv = dar || t < .8 ? 0 : 1.75; b.v += (max(hv, abs(vx) * .5) - b.v) * son(1.3, dt); this.ilV = (this.ilV || 0) + (hv - (this.ilV || 0)) * son(1.1, dt); b.x = nx; b.z += this.ilV * dt; b.yaw += wrap(atan2(vx, 1.5) - b.yaw) * son(1.3, dt); this.cekPh(b, dt); if (!b.iz.length || hypot(b.x - b.iz[b.iz.length - 1][0], b.z - b.iz[b.iz.length - 1][1]) > .5) b.iz.push([b.x, b.z]); g.b = b
    const yl = dalga(this.isX, lz) + .12, L = this.lekeI, D = this.demet; L.visible = D.visible = true; L.position.set(this.isX, yl, lz); L.material.opacity += ((isK ? .35 : .8) - L.material.opacity) * son(6, dt); L.material.color.setHex(isK ? 0xff7a4a : 0xffc271); D.position.set(m.x + .3 * sin(m.yaw), m.y + 1.5, m.z + .3 * cos(m.yaw)); D.lookAt(this.isX, yl, lz); D.scale.set(1, 1, D.position.distanceTo(L.position)); D.material.opacity += (.055 - D.material.opacity) * son(5, dt)
    const kal = max(0, Math.ceil(SON9 - b.z)); this.hedef = null; this.metin = isK ? 'Işık kayayı gösteriyor, kürekler durdu. Açık suya kaydır' : dar ? 'Işığı açıklıkta tut, sandal kayadan açılıyor' : i && abs(ak) > .2 ? 'Akıntı sandalı ' + (ak > 0 ? 'sağa' : 'sola') + ' atıyor, ışığı öbür yana kaydır' : 'Işığı açıklıkta tut, geliyorlar: ' + kal + ' m'
    if (b.z > SON9) { this.ilV = 0; this.bitAdim(); if (i === 0) { this.isX = this.tek[1].b.x; this.sure = 0; this.kutuYaz('İlk sandal geçti! Sıra ikincide.\nAkıntı onu sürüklüyor, ışığı açık suya tut', 4) } else { this.git('oyna'); this.kutuYaz('Hepsi geçidi geçti!\nŞimdi ilk sandalın ipini tut', 4) } }
  }
}
const RY = 1.3, DON = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), PI), ISIKP = {x: ISIK[0], z: ISIK[1]}
