// 22. bölüm "Köy Yolu": balıkçı köyünün üst kapısından at arabasıyla düğün köyüne (89-94 tek dünya).
// 89 yük ve at, 90 yolculuk ve iki geçit, 91 boşta teker, 92 düğün köyü, 93 atla viraj kesme, 94 ilk oyun.
// Dünya koy22.js, araba ve atlar araba22.js, görevler ve filmler is22.js. +z köye bakar, +x oyuncunun SOLUDUR.
import * as T from 'three'
import {Kiyi} from './bolum21.js'
import {Deniz, HAVA17} from './bolum17.js'
import {Basamakli, PI, V, YA, son, mix, wrap, gecici} from './yapi9.js'
import {sahneEkle} from './bolum3.js'
import {us, GazFeneri} from './orman.js'
import {clamp} from './dunya.js'
import {uzan, egil, on, kavra, yetis, elCevir, dizCok, tutus} from './insan.js'
import {gulumse} from './agiz.js'
import {Kadin} from './kadin.js'
import {Adam} from './eskiya.js'
import {atYukle} from './at.js'
import {HAFIF} from './telefon.js'
import {grup, parca, sirik} from './koy21.js'
import {DUNYA22, YOL, GIRIS, COK, sCOK, sKOY, sCESME, MEYDAN, DAM, DAMY, yuk22, iz22, dereZ} from './koy22.js'
import {ARABA22, YUVA, TAB} from './araba22.js'
import {IS22, AD22, sA0, sA1} from './is22.js'
import * as snd from './ses.js'
const {sin, cos, abs, hypot, atan2, max, min, ceil} = Math
const mes = (p, q) => hypot(p.x - q.x, p.z - q.z), yon = (p, q) => atan2(q.x - p.x, q.z - p.z), KY = 18
// Sözler: ses/f22_*.mp3 (kullanıcının kayıtları). Son değer kayıt okunamazsa kullanılan süre.
const SOZ = {
  m1: ['evlat', 'Emmi, köye mi? Karabaş da gelir, olur mu?', 3], m2: ['evlat', 'Ben de anamla küs ayrıldım. Şimdi bulsam... yüzüme bakar mı ki?', 4.4], m3: ['evlat', 'Emmi, dur! Bir şey göstereceğim, sonra gidersin.', 2.9],
  h1: ['halil', 'Atlayın arkaya. Ama baştan deyem, ben köyün içine girmem.', 3.8], h2: ['halil', 'Bi çuval bu yana, bi çuval öbür yana. Yoksa ilk virajda devriliriz.', 4.7], h3: ['halil', 'Bu mu? Bizim gız ilk oyununu böyle öğrendi. Neyse... Yola bak sen.', 4.9], h4: ['halil', 'Su gabarmış. Sen sığ yeri bul evlat. At sana emanet.', 3.7], h5: ['halil', 'Sağa basma! Çuvalları sola gaydır!', 2.4],
  h6: ['halil', 'Bugün evleniyo. Benim gız. İki kere gapıma geldi, açmadım. Dün getirecektim bunu, fırtına yolu gapattı.', 6.8], h7: ['halil', 'Sandığı arka gapıya bırak. Kimden geldiğini de söyleme.', 3], h8: ['halil', 'Ne oldu evlat, niye kestin yolumu?', 1.8], h9: ['halil', 'Bana mı sallıyo o?', 1.1], h10: ['halil', 'Ver şunu. Ters tutuyosun.', 1.6], h11: ['halil', 'Gızım... Geç galdım.', 1.9],
  e1: ['elif', 'Hoş geldin! Şu tokmağı al hele. Ben galdırınca sen vur.', 3.8], e2: ['elif', 'Bu mendilin kenarını ben işlemiştim. Babam hâlâ saklamış.', 3.9], e3: ['elif', 'Çeşmenin başında, daha gitmemiş! Ben dama çıkıyom. Onu açıklığa getir, beni görsün!', 5], e4: ['elif', 'Baba! Yerin boş duruyo!', 3.1], e5: ['elif', 'Geldin ya baba. Geç değil.', 2.4],
  n1: ['balikciK', 'Halil Emmi! Bu oğlan dün gece bizimkileri denizden gurtardı. Köye gadar alıve gari.', 6], d1: ['damat', 'Bu bizim Ahmet’in heybesi! Ahmet nerde?', 2.9]
}
// Havalar: şafak, ikindi, akşam
const SAFAK = {ust: {sis: [.64, .53, .54], yog: .0052, ust: [.66, .70, .88], alt: [.38, .34, .32], hemi: 1.55, gun: [1, .72, .50], guc: 2.5, te: [.25, .36, .60], br: [.86, .60, .50]}, yon: [-.72, .42, .22]}
const IKINDI = {ust: {sis: [.66, .73, .80], yog: .0036, ust: [.76, .86, 1], alt: [.48, .44, .36], hemi: 1.75, gun: [1, .90, .72], guc: 3.3, te: [.20, .40, .72], br: [.93, .93, .94]}, yon: [.52, .62, -.40]}
const AKSAM = {ust: {sis: [.30, .25, .33], yog: .0058, ust: [.44, .44, .64], alt: [.30, .22, .20], hemi: 1.6, gun: [1, .60, .42], guc: 1.4, te: [.07, .10, .25], br: [.58, .36, .34]}, yon: [.72, .20, .40]}
/* 23 yayla yolunun ağzında, şafakta başlar */
export const ESIK22 = {yayla: [-20, 79], yaw: -1.05}

const KAYIT = 'das-olasin-22-koyyolu-v1'
const oku = () => { try { const k = JSON.parse(localStorage.getItem(KAYIT)); return k?.v === 1 ? k : null } catch { return null } }
export function koyYoluSifirla() { try { localStorage.removeItem(KAYIT) } catch {} }
let KISI = null, AT = null
export const yukle22 = async o => {
  const ad = ['n', 'hl', 'ef', 'dm', 'd1', 'd2', 'd3'], [a, ...k] = await Promise.all([atYukle('at', 'at2', 'at3'), ...ad.map(q => o.kisiYukle(q)), snd.sozPaket(Object.keys(SOZ).map(q => 'f22_' + q))]); AT = a; KISI = Object.fromEntries(ad.map((q, i) => [q, k[i]])); snd.paket(['f22_dum', 'f22_tek', 'f22_dugun', 'mz_gizli', 'mz_vefa', 'mz_sakin', 'mz_aile', 'mz_dost', 'at_kos', 'at_teker', 'at_kisne0', 'at_kisne1', 'at_solu', 'f18_islik', 'o_gicirti', 'o_catla', 'o_kir', 'o_agacdus', 'o_canta', 'su_kabar', 'd_sav0', 'd_tas0', 'd_tas1', 'd_tabak', 'e_kapak', 'e_sel'])
}

class KoyYolu extends Kiyi {
  yuk(x, z) { return yuk22(x, z) }
  kur() {
    const B = this.B, k = B.k, m = this.o.me
    this.denizKur(2222, (x, z) => this.yuk(x, z), 'aksam'); this.o.zeminSer(null); B.UO.uKy.value = 999; B.UO.uMg.value = .25; this.salda = true; this.salQ = new T.Quaternion(); this.nefesiz = true; this.dis = -60; this.yuz.e.visible = false
    this.hvA = JSON.parse(JSON.stringify(HAVA17.aksam)); this.hvA.ks = 0; this.hvA.su.yon = [0, 1, 0]; this.hvT = this.hvHed(); this.L.cevre = .5; this.rad = 99; this.duvar = []; this.bar = []; this.cit = []; this.op = 0
    const c = this.o.bz(), N9 = Math.sqrt(c.count) | 0; for (let j = 0; j < N9; j++) for (let i = 0; i < N9; i++) c.array[j * N9 + i] = iz22(i / 2 - 100, j / 2 - 100); c.needsUpdate = true
    this.malz(); this.malz22(); this.arkaIsik(); this.dunyaKur(); this.arKur(AT); this.kisiler(); this.agaclar22(); this.gosKur()
    this.men1 = this.mendilYap(this.g); this.men2 = this.mendilYap(this.g); this.men1.visible = this.men2.visible = false
    /* davul ve zurna */ const d = this.davul = grup(this.g), cy = parca(d, new T.CylinderGeometry(.27, .27, .30, 20).rotateZ(PI / 2), this.od); void cy; for (const s of [-1, 1]) parca(d, new T.CylinderGeometry(.285, .285, .03, 20).rotateZ(PI / 2), this.beyaz, s * .15, 0, 0); this.zurna = parca(this.g, new T.CylinderGeometry(.012, .055, .42, 10).translate(0, -.21, 0), this.od); d.traverse(e => { e.userData.ince = 1 }); this.zurna.userData.ince = 1
    Object.assign(m, {x: GIRIS[0], z: GIRIS[1], yaw: 0})
  }
  gosKur() { const C = 'position:absolute;'; this.gos = document.createElement('div'); this.gos.id = 'gos21'; this.gos.hidden = true; this.gos.style.cssText = 'position:fixed;left:50%;bottom:24%;width:min(50vw,330px);height:16px;transform:translateX(-50%);border:2px solid #f3dcae;border-radius:9px;background:#0d1a25cc;pointer-events:none;z-index:4;overflow:visible'; this.gosI = document.createElement('i'); this.gosI.style.cssText = C + 'top:-5px;width:6px;height:22px;margin-left:-3px;border-radius:3px;background:#fff6d7'; this.gosY = document.createElement('b'); this.gosY.style.cssText = C + 'top:0;height:100%;background:#4fae5acc;border-radius:7px'; this.gos.append(this.gosY, this.gosI); document.getElementById('hud').append(this.gos) }
  kisiler() {
    const {U} = this.o, A = (k, o) => new Adam(this.g, U, KISI[k], k, o), W = k => new Kadin(this.g, U, {govde: KISI[k].govde, doku: KISI[k].doku, kim: k}); this.kad = W('n'); this.hl = A('hl', {konusur: true, boy: 1, sik: true}); this.ef = W('ef'); this.dm = A('dm', {konusur: true, boy: 1.01, sik: true}); this.kon = [A('d1', {boy: 1}), A('d3', {boy: 1.01}), W('d2')]; this.kisi = [this.kad, this.hl, this.ef, this.dm, ...this.kon]
    this.hl.ekPoz = (J, k) => this.halilPoz(J, k); this.ef.ekPoz = J => this.efPoz(J); this.dm.ekPoz = (J, k) => this.konPoz(J, k, this.dm, 0); this.kon.forEach((a, i) => { a.ekPoz = (J, k) => this.konPoz(J, k, a, i + 1) }); this.hlBin = 0
  }
  sonra() { for (const [x, z, poz, yaw] of [[36.6, -63.5, 'siper', -1.2], [1.5, -44, 'yardim', .8], [-24, 3.2, 'sendeleyen', 2.6], [52, 17.2, 'dayanan', -2.2]]) this.heykel(x, z, poz, yaw, true, .04, 1.02, undefined, this.kumY(x, z)) }

  /* ---------- açılış ---------- */
  basla() {
    const kay = oku(), k = this.B.k, m = this.o.me, K = this.K, p = kay?.k === k && kay.adim < 9 ? kay : null, g = this.gozKapak = document.createElement('div'); g.style.cssText = 'position:fixed;inset:0;background:#060914;pointer-events:none;z-index:2;opacity:0'; document.body.append(g)
    this.plan = document.createElement('div'); this.plan.id = 'plan21'; this.plan.className = 'planK'; document.body.classList.add('kiyi21'); this.plan.style.cssText = 'position:fixed;bottom:16%;left:50%;transform:translateX(-50%);text-align:center;white-space:pre-line;color:#fff6d7;padding:.7em 1.3em;max-width:65vw;background:#101b25ed;border:1px solid #c7a068;border-radius:9px;font:600 clamp(12px,1.4vw,20px)/1.45 system-ui;pointer-events:none;z-index:4'; this.plan.hidden = true; document.getElementById('hud').append(this.plan)
    this.damK = this.koy.kutular.pop(); this.koy.P.forEach((q, i) => { q.isik = .12; this.koy.yaz(i) }); let n = this.adim21 = p?.adim || 0; this.iler = this.sure = 0; this.sonBos = V(); this.hedef = null; this.metin = ''; this.kCart = 0; this.cekN9 = 0; K.h.goster(true); this.op = 1; this.isikAn = 1; this.hvH = 1; this.ini9 = null; this.hlGit = 0
    /* ara adımlar en yakın sağlam duruma alınır */ if (k === 90 && n === 2) this.dalE.visible = true; if (k === 91 && n > 0 && n < 6) n = this.adim21 = 1; if (k === 91 && n === 6) n = this.adim21 = 7; if (k === 92 && n === 2) n = this.adim21 = 1; if (k === 92 && n === 4) n = this.adim21 = 3; if (k === 92 && n > 5) n = this.adim21 = 5; if (k === 93 && (n === 2 || n === 3)) n = this.adim21 = 1
    /* araba ve yük */ if (k === 89) { this.arKoy(YOL.A, sA0); if (n < 2) this.cuval.forEach((e, i) => { const [q, r] = this.cuvYer[i]; e.position.copy(q); e.rotation.y = r }); else this.yukDiz(); this.kovaD = n === 3 ? 1 : 0; if (n > 3) this.hlBinSt = 1 }
    else this.yukDiz(); this.hlBin = k === 89 || k === 94 || k === 93 && n > 3 ? 0 : 1
    if (k === 90) this.arKoy(n ? n < 3 ? YOL.A : YOL.B : YOL.A, n ? n < 3 ? sA1 : 6.5 : sA0); if (k === 91) this.arKoy(YOL.B, n > 6 ? sCOK + 6 : sCOK); this.cokH = null; if (k === 92) { this.arKoy(YOL.B, n > 2 ? n > 4 ? sCESME : sCESME : sKOY); if (n > 0) { this.hlGit = n > 1 ? 2 : 1 } if (n > 4) this.alay = 1 } if (k === 93) { this.arKoy(YOL.B, n > 3 ? sCESME + 62 : sCESME); this.alay = 1; this.hlGit = n > 3 ? 5 : 2 }
    if (k > 90 && k < 95 || k === 91 && n) { this.kopuk = k > 91 || n > 0 ? 2 : 0 } if (k === 91 && n > 6) this.kopuk = 2; if (k > 91) { this.sanA.visible = false; for (const e of this.cuval) void e } if (k > 92 || k === 92 && n > 0) { this.san.visible = true; this.san.position.set(this.sanTas.x, KY + .5, this.sanTas.z); this.san.rotation.y = .3 } if (k > 92) { this.sanE = 1; Object.assign(this.elY, {x: 15.3, z: 59.4, yaw: .2}); this.elKoy() } if (k > 92 || k === 92 && n > 3) this.bayU = 1; if (k > 91) this.kopuk = 2
    this.atB.pos.set(21.3, this.kumY(21.3, 46.6), 46.6); this.atB.yaw = -2.5; this.atB.goster(true); this.atS.goster(false); this.insanKoy(k, n); if (k === 94) this.aksamKur()
    const yer = {89: n ? [27, -83, .2] : [30, -89.4, 0], 90: [13.6, -44.5, 0], 91: [0, 0, 0], 92: n > 2 ? [3.5, 54, .5] : [-13.2, 40.9, .5], 93: n > 3 ? [34, 12, 0] : [16.4, 61.2, 2.9], 94: [-9, 54, .5]}[k]; let [x, z, yaw] = yer; if (k === 90 && n === 3) [x, z, yaw] = [17, -25.5, 0]
    const q = p?.oyuncu; if (q && !(k === 89 && n === 4) && k !== 91 && n && [q.x, q.z, q.yaw].every(Number.isFinite) && this.olur(q.x, q.z) && abs(q.y - this.kumY(q.x, q.z)) < .6) ({x, z, yaw} = q)
    Object.assign(m, {x, z, yaw}); m.y = this.kumY(x, z); this.sonBos.set(x, m.y, z); K.koy(x + 1.02 * cos(yaw), z - 1.02 * sin(yaw), yaw); K.otur('dur', 0); this.o.bak(yaw); if (k === 93 && n > 3) { const X = x + 1.6 * sin(yaw), Z = z + 1.6 * cos(yaw); this.hl.pos.set(X, this.kumY(X, Z), Z) } this.git('oyna')
    if (k === 89 && !n) this.git('giris', true); if (k === 90 && (!n || n > 3)) { this.binmis(); this.git('surus', true); this.o.bak(this.arY - .6) } if (k === 91) { this.binmis(n > 6 ? 1 : 0); if (n && n < 6) { this.cekN9 = 0; this.git('kasa', true) } else if (n > 6) this.git('surus', true); else { this.binmis(); this.git('cok', true) } this.o.bak(this.arY - .5) } if (k === 92 && !n) { this.binmis(); this.git('birak', true) } if (k === 93 && !n) this.git('karar', true); if (k === 94) this.a94()
    this.o.snap(); this.gorevAc(); this.adimAna(0, false, 0, 0)
  }
  insanKoy(k, n) {
    const c = a => a.goster(false); this.kisi.forEach(c); this.koyde = k > 91; if (k === 89) { this.kad.pos.set(32.4, 0, -83.6); this.kad.yaw = -2.2; this.hl.pos.set(31, 0, -80.9); this.hl.yaw = -2.9; this.kad.goster(true) } this.hl.goster(true)
    if (k > 91) { this.ef.pos.set(this.dibek.x + .15, KY, this.dibek.z + .95); this.ef.yaw = PI; if (k === 93) { this.ef.pos.set(16.1, KY, 63.1); if (n > 1) this.ef.pos.set(DAM[0], DAMY, DAM[1] - 1.9) } this.dm.pos.set(this.masa.x - 1.05, KY, this.masa.z - .6); this.dm.yaw = PI / 2 } if (k === 93 && n > 3) { this.hl.pos.set(33, 0, 17) }
  }
  aksamKur() {
    this.hlBin = 0; this.hlGit = 9; this.hl.q9 = null; this.hl.otur = 0; this.arKoy(YOL.B, YOL.B.yakin(-26, 41.6)[2]); this.koy.P.forEach((q, i) => { q.isik = i % 5 ? .9 : .3; this.koy.yaz(i) }); this.atB.pos.set(20.6, KY, 46.4); this.atB.yaw = -2.5; this.aksam9 = 1; const e = this.ef; e.pos.set(1.2, KY, 62); e.boy = .97; this.kon.forEach((a, i) => { a.pos.set([3.4, 4.6, 2][i], KY, [64.6, 63, 66][i]); a.yaw = a.hedefYaw = -2.2 }); this.dm.pos.set(2.9, KY, 60.4); this.dm.yaw = -1.7; this.bin9 = null; this.kCart = 0; this.K.koy(-9.8, 53.5, .5); this.kY = undefined; const m = this.o.me; Object.assign(m, {x: -9, z: 54, y: KY, yaw: .5}); this.sonBos.set(-9, KY, 54); this.salQ.identity()
  }
  kaydet() { const {x, y, z, yaw} = this.o.me; try { localStorage.setItem(KAYIT, JSON.stringify({v: 1, k: this.B.k, adim: this.adim21, oyuncu: {x, y, z, yaw}})) } catch {} }
  gorevAc() { const y = {89: 'GÖREV: Arabayı yola hazırla.', 90: 'GÖREV: Düğün köyüne doğru yola çıktınız.', 92: this.adim21 > 4 ? 'GÖREV: Sandığı el arabasıyla arka kapıya götür.' : this.adim21 > 2 ? 'GÖREV: Düğün bayrağını dama dik.' : '', 93: this.adim21 > 3 ? 'GÖREV: Halil Emmi’yi açıklığa götür.' : ''}[this.B.k]; if (y && !this.tutar) this.kutuYaz(y, 5) }
  soyle21(ad) { const [k, y, s] = SOZ[ad], f = 'f22_' + ad; this.o.konus(k, y); snd.anlat(f); const n = snd.kayitBoyu(f) || s; this.sus19 = this.t + n; const K = {halil: this.hl, elif: this.ef, damat: this.dm, balikciK: this.kad}; for (const q in K) K[q].konus = q === k ? 1 : 0; return n }

  /* ---------- yürüme sınırı ---------- */
  olur(x, z) {
    const k = this.B.k, y = this.kumY(x, z); if (y < 1.28) return false; if (k === 89) return x > 19 && x < 38.4 && z > -91 && z < -64.5 && !(z < -88 && abs(x - 30) > 1.7)
    if (k === 90) return x > 4 && x < 31 && z > -50 && z < -12.5; if (k === 91) return hypot(x - COK[0], z - COK[1]) < 9; if (k === 93) return x > 5 && x < 76 && z > -24 && z < 72 && !(z > 47.6 && x < 15.2) && !(z > 46 && x > 21.5) || x > 5.5 && x < 13 && z > 45 && z < 52
    return x > -32 && x < 22.4 && z > 36.3 && z < 80 && !(z < 45 && x < -20 && z > 42.4)
  }
  carp(m) {
    if (this.ini9) return; Basamakli.prototype.carp.call(this, m); this.koy.carp(m, .28); { const d = this.damK; if (d && m.y < DAMY - .35) { const l = this.koy.kutular; this.koy.kutular = [d]; this.koy.carp(m, .28); this.koy.kutular = l } }
    for (const [p, r] of this.duvar) { const d = hypot(m.x - p.x, m.z - p.z); if (d < r && d > 1e-4 && m.y < p.y + 2.2) { m.x = p.x + (m.x - p.x) * r / d; m.z = p.z + (m.z - p.z) * r / d } }
    for (const a of this.kisi) { if (!a.e.visible || a === this.hl && this.hlBin >= 1 || abs(a.pos.y - m.y) > 1.5) continue; const d = mes(m, a.pos); if (d < .48 && d > .01) { m.x = a.pos.x + (m.x - a.pos.x) * .48 / d; m.z = a.pos.z + (m.z - a.pos.z) * .48 / d } }
    for (const b of this.bar) { const d = this.parcaUzak(b, m.x, m.z), r = b[4] + .24; if (d < r) { const X = b[2] - b[0], Z = b[3] - b[1], L = hypot(X, Z), s = Math.sign((m.x - b[0]) * Z - (m.z - b[1]) * X) || 1; m.x += Z / L * s * (r - d); m.z -= X / L * s * (r - d) } } this.arCarp(m)
    const s = this.sonBos; if (!this.olur(m.x, m.z)) { if (this.olur(m.x, s.z)) m.z = s.z; else if (this.olur(s.x, m.z)) m.x = s.x; else { m.x = s.x; m.z = s.z } }
    const N = this.B.engel, u = this.itV ||= V(); if (N) { let it = 0; for (; it < 3 && N.govde(m.x, m.y, m.z, .25, u) > .003; it++) { m.x += u.x; m.z += u.z } if (it && mes(s, m) < .014 || N.govde(m.x, m.y, m.z, .25, u) > .02 && mes(s, m) < .4 && abs(s.y - m.y) < .5 || !this.olur(m.x, m.z)) { m.x = s.x; m.z = s.z } } s.set(m.x, m.y, m.z)
  }
  kamSinir(p) { p.y = max(p.y, this.kamYer(p.x, p.z) + .2) }
  kamYer(x, z) { let y = max(this.kumY(x, z), Basamakli.prototype.zemin.call(this, x, z) ?? -9); if (y < 2.2 && abs(z - dereZ(x)) < 9) y = 2.15; if (this.damK && abs(x - DAM[0]) < 3.3 && abs(z - DAM[1]) < 3) y = max(y, DAMY + .36); return y }
  govdeleri(p, B) { for (const a of this.kisi) if (a.e.visible && a.pos.distanceToSquared(p) < 40) { const s = a === this.hl && this.hlBin >= 1 ? .5 : 0; B.push([V(a.pos.x, a.pos.y + .3 + s, a.pos.z), V(a.pos.x, a.pos.y + 1.6 - s, a.pos.z), .42]) } this.arGovde(p, B) }
  hiz() { return this.tutar || this.B.k > 92 ? 0 : 1 / 720 }

  /* ---------- her kare ---------- */
  git(d, tut = false, yaw) {
    const el = ['surus', 'kasa', 'tokmak', 'atli', 'halay', 'geri'], onc = this.durum; this.durum = d; this.sure = 0; this.iler = 0; this.metin = ''; this.hedef = null; this.sz9 = null; this.eyl = null; this.fd = {}; this.sonZ = 0; document.body.classList.toggle('adaUyanis', tut && !el.includes(d)); void onc
    if (tut) { this.o.yurudu(0, 0); Object.assign(this.o.me, {v: 0, vx: 0, vz: 0, vy: 0, air: 0, fly: false}) } else if (this.tutar) { this.o.snap(); if (yaw !== undefined) this.o.bak(yaw) } this.tutar = tut; this.kolTut = el.includes(d); this.gos.hidden = !['kasa', 'tokmak', 'halay'].includes(d); if (!tut) { this.kIs = null; if (!this.bin9) this.salQ.identity() } if (d === 'halay') this.o.bak(.2); if (['kasa', 'tokmak', 'halay', 'surus'].includes(d)) this.o.egim({surus: .28, kasa: .42, tokmak: .30, halay: .24}[d]); if (d === 'tokmak') this.o.bak(1.25)
  }
  adimAna(dt, E, ix, iy) {
    if (!this.op) return; this.dt19 = dt; this.bas19 = E && !this.el19; this.el19 = E; this.hedef = null; this.metin = ''; this.bakP = null; this.eyl = null; const k = this.B.k, h = this.durum, t = this.sure += dt, C = this.C; this.dengeY = ''
    if (this.sus19 && this.t > this.sus19) { this.o.konus(null); this.sus19 = 0; for (const a of this.kisi) a.konus = 0 }
    this.gozKapak.style.opacity = 0; this.plan.hidden = !(this.planT > this.t) || this.sus19 > 0 || this.tutar && !this.kolTut; this.o.env.kilit = this.tutar && !this.cik9 ? 1 : 0; if (C.batik !== this.btk) { this.btk = C.batik; C.dyH = C.batik ? -.16 : 0 }
    if (this.ini9) { const i = this.ini9, m = this.o.me; i.t = min(1, i.t + dt / .95); const u = us(0, 1, i.t); m.x = mix(i.a.x, i.b.x, u); m.z = mix(i.a.z, i.b.z, u); m.y = mix(i.a.y, i.b.y, us(.35, 1, i.t)) + .18 * sin(PI * i.t); this.sonBos.set(m.x, m.y, m.z); if (i.t >= 1) this.ini9 = null }
    if (h !== 'oyna') this['f_' + h](dt, t, ix, iy); else if (!this.cik9) this['a' + k](dt)
    if (h === 'oyna' && !this.yularda && !(this.hlGit > 0 && this.hlGit < 4)) this.C.v = 0; this.halilGit(dt); C.ek += (C.ekH + (C.batik ? .17 * (this.arYerel({x: 20.4, z: -26.6}).x > 0 ? -1 : 1) : 0) + (k === 89 ? (d => clamp((d[0] - d[1]) * -.016, -.08, .08))(this.denge()) : 0) - C.ek) * son(3.2, dt); C.dy += ((C.dyH || 0) - C.dy) * son(4, dt); this.arYaz(dt); this.atB.adim(dt); this.atS.adim(dt); this.binYaz(dt); this.cevre(dt); this.kopAdim(dt); this.kisiAdim(dt)
    if (!this.tutar && k === 92 && !this.sus19 && !this.bdN && (this.bedT = (this.bedT ?? 40) - dt) < 0) { this.bdN = 1; this.o.beddua() }
  }
  /* Halil ve arabanın oyuncudan bağımsız yolu */
  halilGit(dt) {
    const g = this.hlGit, h = this.hl, C = this.C, d = this.durum; if (this.hlBinSt && this.hlBin < 1) { const q = this.arN(1.5, 0, 1.35); q.y = this.kumY(q.x, q.z); if (!this.hlZ) { if (h.git(dt, q.x, q.z, null, 1.5, .3) < .4) this.hlZ = {t: 0, a: h.pos.clone()}; h.pos.y = this.kumY(h.pos.x, h.pos.z) } else { const z = this.hlZ; z.t = min(1, z.t + dt / 1.1); h.v = 0; h.pos.lerpVectors(z.a, this.arN(-.36, TAB, .92), us(0, 1, z.t)); h.pos.y += .25 * sin(PI * z.t); h.yaw += wrap(this.arY - h.yaw) * son(6, dt); h.otur = us(.5, 1, z.t); if (z.t >= 1) { this.hlBin = 1; this.hlZ = null; this.hlBinSt = 0 } } }
    if (g === 1) { /* köyün önünden alt yola uzaklaşır */ if (C.s < sCESME) this.arSur(dt, C.s > sCESME - 6 ? .8 : 3.2); else this.hlGit = 2 } else if (g === 2) { if (d !== 'damBak' && this.B.k === 92) C.v *= 1 - son(3, dt) } else if (g === 3) { const kal = YOL.B.L - 1 - C.s; this.arSur(dt, kal > .2 ? min(3.5, .3 + kal * .5) : 0) }
    if (this.hlBin >= 1) this.surucu(); else h.q9 = null
  }
  cevre(dt) {
    this.koy.adim(dt); const t = this.t; this.ruzK = .5 + .3 * sin(t * .5); this.rz.set(.5, 0, .3); for (const q of this.kopL) { q.material.opacity = .9; q.scale.setScalar(1 + .12 * sin(t * 2.2 + q.fz)) }
    /* düşen yol parçası */ if (this.kopuk === 1) { const u = this.kpT = (this.kpT || 0) + dt, g = this.kopG; g.visible = u < 1.25; this.kopP.position.y = -3.4 * u * u; g.rotation.x = -.55 * u * u; this.kopT.forEach((e, i) => { const s = max(0, u - .08 * i); e.visible = u < 3; e.position.set(e.x0, max(3.4, 8 - 4.9 * s * s), -6.6 - 1.7 * s - .3 * i); e.rotation.x = -3 * s - i }) } else if (this.kopuk === 2) { this.kopG.visible = false; for (const e of this.kopT) e.visible = false }
    /* bayrak */ const b = this.bay, h = this.bayU ? 1 : this.bayH || 0; if (!this.bayU && this.durum === 'oyna' && !this.iler) this.bayH = max(0, (this.bayH || 0) - dt); this.bayA = (this.bayA ?? h) + (h - (this.bayA ?? h)) * son(5, dt); b.rotation.z = -1.38 * (1 - this.bayA); b.position.y = DAMY + .30 * this.bayA + .05
    const P = this.bayE.geometry.attributes.position, d = this.bayE.duz; for (let i = 0; i < P.count; i++) { const x = d[i * 3], y = d[i * 3 + 1], s = x / 1.5; P.setXYZ(i, x * .97, y - .10 * s * s, .11 * sin(t * 5.2 - x * 5.5 + y) * s * this.bayA + .03 * sin(t * 8 - x * 9) * s) } P.needsUpdate = true; this.bayE.geometry.computeVertexNormals()
    /* ışık dizisi */ const a = this.aksam9 ? 1 : 0; this.ampA = (this.ampA ?? a) + (a - (this.ampA ?? a)) * son(2, dt); this.ampH.material.opacity = .85 * this.ampA; this.ampE.material.color.setRGB(mix(.5, 3, this.ampA), mix(.46, 2.1, this.ampA), mix(.38, 1.1, this.ampA))
    /* sandık */ if (this.sanE) { const E = this.elY; this.san.position.set(E.x, KY + .52, E.z).add(V(sin(E.yaw) * .08, 0, cos(E.yaw) * .08)); this.san.rotation.y = E.yaw + PI / 2 } this.elKoy(); const K = this.san.K, c = -1.5 * (this.sanAc || 0); if (this.san.visible) { K.rotation.x += (c - K.rotation.x) * son(4, dt); this.san.I.visible = K.rotation.x < -.05 }
    /* kova */ const kv = this.kova; if (this.kovaD || this.B.k === 89 && this.adim21 === 2 && this.iler > 0) kv.elde = 1; else { kv.elde = 0; kv.position.copy(this.kovaY).y += kv.b0; kv.rotation.set(0, 0, 0) } this.kovSu.visible = !!this.kovaD
    if (!this.sirikA) { const q = this.sirikYer; this.sirikE.position.set(q.x - .3, q.y, q.z); this.sirikE.rotation.set(.12, 0, -.16) } this.sirikE.visible = this.B.k === 90 && this.adim21 < 2
  }
  /* ---------- Karabaş ---------- */
  kopAdim(dt) {
    const K = this.K, m = this.o.me, k = this.B.k; if (this.kCart && this.kopKasa(dt)) return; if (this.durum === 'giris') { } else if (this.kIs) { const q = this.kIs; if (this.gitK(K, dt, q.x, q.z, 2.4, .2) < .4) { K.v = 0; K.otur(q.ad, .4); K.yaw += wrap(q.yaw - K.yaw) * son(4, dt) } K.hedef = null }
    else if (this.durum === 'atli' || this.durum === 'kes') { const a = this.atB, v = this.as9?.v || 0, x = a.pos.x + 2.1 * cos(a.yaw) - 1.2 * sin(a.yaw), z = a.pos.z - 2.1 * sin(a.yaw) - 1.2 * cos(a.yaw), d = hypot(x - K.x, z - K.z); if (d > 1 || v > 1) this.gitK(K, dt, x, z, min(9.5, v + d * .9), .3); else { K.v = 0; K.otur('dur', .4) } }
    else if (this.yularda || this.elTut) { const s = sin(m.yaw), c = cos(m.yaw); if (this.gitK(K, dt, m.x + 1.5 * c - .2 * s, m.z - 1.5 * s - .2 * c, 2.2, .5) < .6) { K.v = 0; K.otur('dur', .5) } } else { K.hedef = null; K.takip(dt) }
    { /* arabanın ve atların içinden geçmez */ const p = {x: K.x, y: 0, z: K.z}; this.arCarp(p); K.x = p.x; K.z = p.z } const dere = abs(K.z - dereZ(K.x)) < 9 && k === 90; if (!dere && this.kumY(K.x, K.z) < 1.2 && this.kSon) { K.x = this.kSon.x; K.z = this.kSon.z } else this.kSon = {x: K.x, z: K.z}
    const y = max(this.zemin(K.x, K.z, (this.kY ?? 99) + .9) ?? -9, this.kumY(K.x, K.z), dere ? 1.72 : -9); this.kY = this.kY === undefined || abs(y - this.kY) > 3 ? y : this.kY + (y - this.kY) * son(13, dt); const n = (a, b) => this.kumY(a, b), s = sin(K.yaw) * .3, c = cos(K.yaw) * .3; K.eg = clamp((n(K.x - s, K.z - c) - n(K.x + s, K.z + c)) / .6, -.5, .5)
  }
  /* ---------- kişiler ---------- */
  kisiAdim(dt) {
    const m = this.o.me, t = this.t, k = this.B.k, yr = a => { a.pos.y = a === this.hl && this.hlBin >= 1 || this.hlZ && a === this.hl ? a.pos.y : a === this.ef && a.pos.y > DAMY - .5 ? DAMY : this.kumY(a.pos.x, a.pos.z) }
    const h = this.hl; if (k === 89 && this.hlBin < 1 && !this.hlBinSt && this.durum === 'oyna') { const q = this.arN(1.9, 0, 1.9); if (mes(h.pos, q) > .4) h.git(dt, q.x, q.z, null, 1.2, .3); else { h.dur(dt); h.don(dt, m.x, m.z, 2) } } if (this.hlGit === 5 && this.durum === 'oyna') { /* oyuncunun ardından yürür */ const d = mes(h.pos, m); if (d > 1.9) h.git(dt, m.x, m.z, null, d > 5 ? 2.1 : 1.45, 1.8); else { h.dur(dt); h.don(dt, m.x, m.z, 3) } } yr(h); h.adim(dt, t, {bak: this.durum === 'sahipsiz' ? this.herkesBak : this.hlDon ? this.arN(0, 1, -.5) : this.hlBin >= 1 && this.durum !== 'kes' ? null : mes(h.pos, m) < 9 ? m : null})
    const kd = this.kad; if (kd.e.visible) { kd.v = 0; yr(kd); kd.adim(dt, t, {bak: this.durum === 'giris' ? this.kadBak : m}) } if (!this.koyde && !(k === 91 && this.adim21 > 5)) { this.uzakKis(dt); return } this.koyde = 1
    const e = this.ef; e.v = 0; if (this.efYol) { const d = mes(e.pos, this.efYol); if (d > .1) { const v = min(1.7, d * 3); e.v = v; e.hedefYaw = yon(e.pos, this.efYol); e.pos.x += (this.efYol.x - e.pos.x) / d * v * dt; e.pos.z += (this.efYol.z - e.pos.z) / d * v * dt } } yr(e); if (k === 92 && this.adim21 < 3) { if (this.durum === 'tokmak') e.hedefYaw = yon(e.pos, this.dibek) } else if (k === 92 && this.adim21 < 6 || k === 92 && this.durum === 'oyna') { e.hedefYaw = yon(e.pos, this.dibek) } if (this.halU > 0) e.v = .45; e.adim(dt, t, {isaret: this.efGos || null, bak: this.durum === 'sahipsiz' ? this.herkesBak : e.v && !(this.halU > 0) ? null : this.efBak && (this.tutar || this.adim21 < 2) ? this.efBak : null})
    const dm = this.dm; if (k !== 94) { dm.otur = 1; dm.pos.set(this.masa.x - .84, KY, this.masa.z - .6); dm.yaw = PI / 2 } else dm.otur = 0; dm.adim(dt, t, {bak: this.durum === 'sahipsiz' ? this.herkesBak : null}); const A = this.alay ? [[-7.4, 66.9], [-5.6, 67.9], [-9, 65.8]] : [[17.6, 50.5], [18.7, 52], [17.2, 53.4]]; this.kon.forEach((a, i) => { if (k === 94) { yr(a); a.adim(dt, t, {bak: this.durum === 'sahipsiz' ? this.herkesBak : null}); return } const [x, z] = A[i], d = hypot(a.pos.x - x, a.pos.z - z); if (!a.ko9) { a.ko9 = 1; a.pos.set(x, KY, z); a.hedefYaw = a.yaw = PI + (i - 1) * .7 } else if (d > .2) { /* alay arka yoldan meydana yürür */ const W = a.pos.x > 14 && a.pos.z < 68.3 ? [17.4, 68.8] : a.pos.x > 7.5 ? [6.6, 69.6] : [x, z], dx = W[0] - a.pos.x, dz = W[1] - a.pos.z, l = hypot(dx, dz) || 1, v = 1.25; a.v = v; a.pos.x += dx / l * v * dt; a.pos.z += dz / l * v * dt; const y = atan2(dx, dz); if (i === 2) a.hedefYaw = y; else a.yaw += wrap(y - a.yaw) * son(5, dt) } else { a.v = 0; const y = PI + (i - 1) * .6; if (i === 2) a.hedefYaw = y; else a.yaw += wrap(y - a.yaw) * son(3, dt) } yr(a); a.adim(dt, t) })
    this.uzakKis(dt)
  }
  uzakKis(dt) {
    if ((this.ukT = (this.ukT ?? 0) - dt) > 0) return; this.ukT = .4; const g = this.goz || this.o.me, k = this.B.k, film = this.tutar && !this.kolTut
    if (HAFIF && !this.yer9) { /* telefonda yer döşemeleri gölge düşürmez (yalnız alır) */ this.yer9 = this.o.scene.children.filter(e => e.isMesh && e.castShadow && e.geometry.attributes.position?.count === 2601); for (const e of this.yer9) e.castShadow = false }
    if (!this.gk9) { const ki = new Set([...this.kisi.map(a => a.e), this.K.h?.e, this.arb, this.atK.e, this.atB.e, this.atS.e, this.elA, this.san, this.sanA, ...this.cuval, this.kopG].filter(Boolean)), L = this.gk9 = [], B = new T.Box3(), gez = e => { if (ki.has(e)) return; if (e.isMesh && e.castShadow && !e.isSkinnedMesh) { B.setFromObject(e); if (!B.isEmpty()) L.push([e, B.getCenter(V()), B.getSize(V()).length() / 2]) } for (const q of e.children) gez(q) }; this.g.updateMatrixWorld(true); for (const e of this.g.children) gez(e) }
    const R9 = HAFIF ? 16 : 36; for (const [e, c, r] of this.gk9) e.castShadow = hypot(c.x - g.x, c.z - g.z) < r + R9
    for (const a of this.kisi) { const d = hypot(a.pos.x - g.x, a.pos.z - g.z), v = a === this.hl ? 1 : a === this.kad ? k < 91 : k > 91 || k === 91 && this.adim21 > 5; a.goster(!!v && d < (HAFIF ? 60 : 110)); a.e.traverse(e => { if (e.isMesh) e.castShadow = film || d < (HAFIF ? 12 : 28) }) } this.atB.goster(k > 91 && hypot(this.atB.pos.x - g.x, this.atB.pos.z - g.z) < 90 || this.durum === 'atli'); { const d = mes(this.C.a, g), v = d < 130; this.arb.visible = v; this.atK.goster(v); this.cuval.forEach(e => { e.visible = v || k === 89 }); if (v && k < 92) this.sanA.visible = true }
  }
  /* ---------- kişilerin duruşları ---------- */
  efPoz(J) {
    const e = this.ef, t = this.t; if (this.sar9 > 0) { this.saril(J, this.sar9, 1, e.boy); return } if (this.halU > 0 && this.B.k === 94) { this.halayPoz(J, e, this.halU); e.uY.set(.5, .5); return }
    if (this.durum === 'tokmak' && this.tk9) { const h = this.tk9.h || 0; egil(J, .16 - .2 * h, 0, .2); const a = V(-.06, 1.02 + .42 * h, .40), b = V(.07, .80 + .42 * h, .42); uzan(J, 11, a, V(-1, -.3, -.2), 1, true); uzan(J, 7, b, V(1, -.3, -.2), 1, true); e.uY.set(1, 1); this.efE = tutus(J, 11).p.lerp(tutus(J, 7).p, .5).applyMatrix4(e.kok); this.efT = V(0, .30 + .42 * h, .47).multiplyScalar(e.boy).applyMatrix4(new T.Matrix4().compose(e.pos, new T.Quaternion().setFromAxisAngle(YA, e.yaw), V(1, 1, 1))); return } this.efT = null
    if (this.efSal > 0) { const u = sin(t * 5.5), w = this.efSal; uzan(J, 11, V(-.28 + .14 * u, 1.86, .16), V(-1, .1, -.3), w, true); e.uY.set(0, 1); this.menE = tutus(J, 11).p.applyMatrix4(e.kok) } else if (this.efMen > 0) { const w = this.efMen; uzan(J, 11, V(-.10, 1.20, .36), V(-1, -.6, -.2), w, true); uzan(J, 7, V(.10, 1.20, .36), V(1, -.6, -.2), w, true); on(J, [5], new T.Quaternion().setFromAxisAngle(V(1, 0, 0), .28 * w)); e.uY.set(.8, .8); this.menE = tutus(J, 11).p.applyMatrix4(e.kok).lerp(tutus(J, 7).p.applyMatrix4(e.kok), .5) } else this.menE = null
  }
  konPoz(J, k, a, i) {
    const t = this.t; if (this.halU > 0 && this.B.k === 94) { this.halayPoz(J, a, this.halU); if (k) k[0] = k[1] = .5; if (a.uY && i === 3) a.uY.set(.5, .5); return } if (i === 1 && this.B.k < 94) { /* davulcu */ const u = abs(sin(t * 4.2)); uzan(J, 11, V(-.36, 1.02 + .16 * u, .28), V(-1, -.2, -.3), 1, true); uzan(J, 7, V(.36, 1.0 + .08 * abs(sin(t * 8.4)), .26), V(1, -.2, -.3), 1, true); if (k) k[0] = k[1] = 1 } else if (i === 2 && this.B.k < 94) { uzan(J, 11, V(-.05, 1.36, .30), V(-1, -.4, -.1), 1, true); uzan(J, 7, V(.05, 1.26, .36), V(1, -.4, -.1), 1, true); if (k) k[0] = k[1] = .8; this.zurY = tutus(J, 11).p.applyMatrix4(a.kok) } else if (i === 3) { const u = .5 + .5 * sin(t * 4.2); for (const [b, s] of [[7, 1], [11, -1]]) uzan(J, b, V(s * (.03 + .10 * u), 1.22, .34), V(s, -.5, -.2), this.B.k < 94 ? 1 : 0, true) }
  }
  /* ---------- oyuncunun duruşu ---------- */
  poz(J) {
    Basamakli.prototype.poz.call(this, J); const m = this.o.me, e = this.eyl, t = this.sure, h = this.durum, b = this.bin9; this.yum9 = null; gulumse(m.who, h === 'halay' || h === 'salla' && t > 3 || h === 'kavus' && t > 8 ? .8 : 0); if (this.cik9) return; const U = (a, x, y, z, w = 1) => uzan(J, a, V(x, y, z), V(a === 7 ? 1 : -1, -.5, -.3), w, true)
    /* çuvalda oturur */ const o = b?.ot || 0; if (o > .01) { const dy = .50 * o; for (let i = 0; i < 22; i++) { J.P[i].y -= dy; J.P[i].z -= .05 * o } uzan(J, 14, V(.14, .10, .36), V(.25, .4, 1), o); uzan(J, 18, V(-.14, .10, .33), V(-.25, .4, 1), o); egil(J, .20 * o, 0, -.1); U(7, .13, .60, .30, o); if (!(this.vurU > 0) && e?.[0] !== 'vur') U(11, -.13, .60, .30, o); else U(11, -.16, .62 + .14 * (this.vurU || 0), .32) }
    if (this.sus19 && this.sozBen() && h !== 'prova') { const w = us(0, .4, this.sz9 ? this.sz9.n : 1); U(11, -.2, 1.16 - .45 * o + .03 * sin(this.t * 3.1), .32, w); elCevir(J, 11, V(.5, .45, .6), V(.1, .5, -.8), w); return }
    if (h === 'prova' && this.egBas > 0) { on(J, [5, 4], new T.Quaternion().setFromAxisAngle(V(1, 0, 0), .20 * this.egBas)); /* eli anasının atkısında */ uzan(J, 11, V(-.05, 1.34, .17), V(-1, -.6, -.1), this.egBas, true); elCevir(J, 11, V(.55, .8, .1), V(.1, 0, -1), this.egBas); return }
    if (this.elde9) { U(7, .20, .98, .34); U(11, -.20, .98, .34); elCevir(J, 7, V(-.4, .1, 1), V(-.3, .9, 0), 1); elCevir(J, 11, V(.4, .1, 1), V(.3, .9, 0), 1); egil(J, -.08, 0, .2); this.yum9 = [.4, .4]; return } if (this.kovaD || this.kova.elde) { const w = e?.[0] === 'kova' ? us(0, .15, this.iler) : 0; U(7, .14, mix(.86, 1.05, w), mix(.30, .46, w)); U(11, -.14, mix(.86, 1.05, w), mix(.30, .46, w)); this.yum9 = [.7, .7]; return }
    if (this.sirikA) { const w = e?.[0] === 'yokla' ? us(0, .12, this.iler) : 0, d = .28 * sin(PI * clamp(this.iler * 1.4)) * w; U(11, -.12, mix(1.08, 1.26 - d, w), mix(.34, .20, w)); U(7, .03, mix(.80, .98 - d, w), mix(.42, .52, w)); egil(J, .14 * w, 0, .2); this.yum9 = [1, 1]; return }
    if (this.elTut) { egil(J, .12, 0, .2); U(7, .31, .80, .30); U(11, -.31, .80, .30); this.yum9 = [1, 1]; return } if (this.yularda || e?.[0] === 'yular') { U(11, -.30, 1.05, -.05); this.yum9 = [0, 1]; return }
    if (!e) return; const ad = e[0], p = e[1] && this.yerel9(e[1]), w = us(0, .16, this.iler), tuta = this.el19 && this.iler > 0
    if (ad === 'atli') { /* eyerde */ const a = this.atB, dy = .93 + .085 - J.P[0].y, dz = -J.P[0].z; for (let i = 0; i < 22; i++) { J.P[i].y += dy; J.P[i].z += dz } const tq = this.salQ.clone().invert(), y9 = q => this.yerel9(V(m.x, m.y, m.z).add(q.clone().sub(V(m.x, m.y, m.z)).applyQuaternion(tq))); egil(J, .14 + .03 * sin(a.a.t * 6.283) + .10 * us(3, 8, this.as9?.v || 0), 0, .7); for (const [b, s, n] of [[14, 1, 'uzengiL'], [18, -1, 'uzengiR']]) { const q = y9(a.nokta(n)); q.y += .085; q.z -= .05; uzan(J, b, q, V(s * .8, .35, .8), 1) } for (const [b, s] of [[7, 1], [11, -1]]) { uzan(J, b, V(s * .085, 1.36, .40), V(s * .9, -.7, -.4), 1, true); elCevir(J, b, V(-s * .25, -.1, 1), V(-s, -.15, 0), 1) } if (h === 'kes' && this.atBas !== undefined) on(J, [5], new T.Quaternion().setFromAxisAngle(YA, clamp(wrap(this.atBas - m.yaw), -1, 1) * .7)); this.yum9 = [1, 1]; return }
    if (ad === 'tokmak') { const q = this.tk9?.el || 0, y = q > .6 ? mix(.45, 0, (1 - q) / .4) : .45 * us(0, .6, .6 - q); egil(J, .14 - .2 * y, 0, .2); U(11, -.06, 1.0 + y, .40); U(7, .07, .78 + y, .42); this.tokY = .28 + y; this.yum9 = [1, 1]; return }
    if (ad === 'halay') { this.halayPoz(J, null, this.halU || 0); this.yum9 = [.5, .5]; return } if (ad === 'mendil') { const u = sin(this.t * 4); U(11, -.30 + .10 * u, 1.70, .24); this.yum9 = [0, 1]; return } if (ad === 'mendBak') { U(11, -.14, 1.12, .34); U(7, .14, 1.12, .34); on(J, [5], new T.Quaternion().setFromAxisAngle(V(1, 0, 0), this.sure < 5 ? .3 : 0)); this.yum9 = [.8, .8]; return }
    if (!tuta) return; if (ad === 'yer') { dizCok(J, .75 * w, .3); egil(J, .3 * w, 0, .2); uzan(J, 11, V(-.12, .5 + .03 * sin(this.t * 7), min(.55, max(.3, p.z))), V(-.8, -.3, -.2), w, true); uzan(J, 7, V(.14, .48, min(.5, max(.3, p.z))), V(.8, -.3, -.2), w, true); this.yum9 = [.3, .5] } else if (ad === 'koy') { U(7, .2, 1.12, .46, w); U(11, -.2, 1.12, .46, w) }
    else if (ad === 'ikiel') { egil(J, .35 * w, 0, .2); U(7, .22, .78, .46, w); U(11, -.22, .78, .46, w) } else if (ad === 'cekS') { dizCok(J, .45 * w, .2); egil(J, .45 * w, 0, .2); const a = V(-.16, clamp(p.y + .30, .25, .7), clamp(p.z, .3, .6)), c = V(.16, clamp(p.y + .30, .25, .7), clamp(p.z, .3, .6)); yetis(J, [[11, a], [7, c]], w); uzan(J, 11, a, V(-1, -.2, -.2), w, true); uzan(J, 7, c, V(1, -.2, -.2), w, true); this.yum9 = [.7, .7] } else if (ad === 'kenar') { egil(J, .22 * w, .04 * sin(this.t * 3), .2); const a = V(-.20, .58, .42), c = V(.20, .58, .42); kavra(J, 11, a, V(1, 0, 0), w); kavra(J, 7, c, V(1, 0, 0), w); this.yum9 = [1, 1] }
    else if (ad === 'bayrak') { const B = this.bay, n = l => this.yerel9(V(0, l, 0).applyMatrix4(B.matrixWorld)), a = n(1.34), c = n(1.02); B.updateMatrixWorld(); if (a.y < .6) dizCok(J, us(.6, .25, a.y) * .55 * w, .2); yetis(J, [[11, a], [7, c]], w); const d = a.clone().sub(c).normalize(); kavra(J, 11, a, d, w); kavra(J, 7, c, d, w); this.yum9 = [1, 1] }
  }

  /* ---------- görünüş ---------- */
  hvHed() { const k = this.B.k; return this.aksam9 || k === 94 ? AKSAM : k < 91 || k === 91 && !(this.adim21 > 6) ? SAFAK : IKINDI }
  isikGuncel(dt) {
    const h = this.hvHed(), H = this.hvA.ust, y = this.hvA.su.yon, a = this.isikAn || this.aksam9 && !this.aksO ? 1 : son(.10, dt); this.aksO = this.aksam9; for (const k in h.ust) { const v = h.ust[k]; H[k] = Array.isArray(v) ? v.map((q, i) => mix(H[k][i], q, a)) : mix(H[k], v, a) } for (let i = 0; i < 3; i++) y[i] = mix(y[i], h.yon[i], a); if (this.isikAn || a === 1) { this.hvH = 1; this.isikAn = 0 } Deniz.prototype.isikGuncel.call(this, dt); if (this.dolgu) this.dolgu.intensity = .35; this.lamba = .05
  }
  ipYaz() {
    const I = this.ip; this.kosumYaz(); if (this.koyde) for (const [a, b] of this.hat22) I.sark(a, b, .012, .75, 10)
    /* atın bağı */ if (this.koyde && this.durum !== 'atli' && this.B.k === 92) { const p = this.atB.nokta('gemL'); I.sark(p, V(22.6, KY + .9, 46), .01, .1, 5) }
  }
  ciz9(dt, saat, mode, J, root) {
    const m = this.o.me; if (!this.op) return; if (J && root) { this.J7 = [7, 11].map(i => tutus(J, i).p.applyMatrix4(root)); this.J9 = this.J7[1]; const [a, b] = this.J7, or = a.clone().lerp(b, .5), yw = new T.Quaternion().setFromAxisAngle(YA, m.yaw)
      if (this.elde9) { this.elde9.position.copy(or).add(V(0, -.16, .06).applyQuaternion(yw)); this.elde9.quaternion.copy(yw) } if (this.kova.elde) { this.kova.position.copy(or).y -= .20; this.kova.quaternion.copy(yw); this.kovSu.position.copy(this.kova.position).y += .22 } if (this.sirikA) { const d = b.clone().sub(a).normalize(); const w = this.iler > 0 ? 1 : 0; void w; this.sirikE.position.copy(a).addScaledVector(d, -1.15); this.sirikE.quaternion.setFromUnitVectors(YA, d) }
      if (this.eyl?.[0] === 'mendil') { this.men2.position.copy(b); this.men2.quaternion.copy(yw) } if (this.eyl?.[0] === 'mendBak') { this.men1.position.copy(or).add(V(0, .12, .03).applyQuaternion(yw)); this.men1.quaternion.copy(yw); this.men2.position.copy(this.sanA.position).add(V(.1, .56, 0)); this.men2.visible = false } }
    if (this.durum === 'salla') { if (this.menE) { this.men1.position.copy(this.menE); this.men1.rotation.y = this.ef.yaw } if (this.fd.al && this.menH) { this.men2.position.copy(this.menH); this.men2.rotation.set(0, this.hl.yaw, 0) } } else if (this.menE && this.men1.visible && this.efMen > 0) { this.men1.position.copy(this.menE).y += .15; this.men1.rotation.set(0, this.ef.yaw, 0) } for (const q of [this.men1, this.men2]) if (q.visible) this.kumas(q, saat, this.durum === 'salla' ? 1 : .35)
    /* tokmaklar */ const D = this.dibek, yer = (g, y, s) => { g.position.set(D.x + .03 * s, KY + .62 + .5 + y, D.z + .05 * s); g.rotation.set(.10 * s, 0, 0) }; if (this.durum === 'tokmak' && this.tk9) { const bag = (g, el, y, s) => { /* baş havanda, sapı ellerde */ const k = min(.62, y * 1.4), b = V(mix(D.x + .05 * s, el.x, k), KY + .60 + y, mix(D.z + .05 * s, el.z, k)), d = el.clone().sub(b); d.y = max(d.y, .3); d.normalize(); g.quaternion.setFromUnitVectors(YA, d); g.position.copy(b).addScaledVector(d, .5) }; bag(this.tok[0], this.efE || V(D.x + .1, KY + 1.4, D.z + .5), (this.tk9.h || 0) * .42, 1); bag(this.tok[1], this.J7 ? this.J7[0].clone().lerp(this.J7[1], .5) : V(D.x, KY + 1.3, D.z - .4), (this.tokY ?? .28) - .28, -1) } else this.tok.forEach((g, i) => { g.position.set(D.x + (i ? -.5 : .46), KY + .55, D.z + (i ? .2 : .32)); g.rotation.set(-.1, 0, i ? .26 : -.26) })
    { const a = this.kon[0], v = a.e.visible; this.davul.visible = v; if (v) { if (this.B.k === 94) { this.davul.position.set(-12.9, KY + .29, 66.8); this.davul.rotation.set(0, .5, 0) } else { this.davul.position.copy(a.pos).add(V(sin(a.yaw) * .36, 1.0, cos(a.yaw) * .36)); this.davul.rotation.set(0, a.yaw, .1) } } const z = this.zurna; z.visible = this.kon[1].e.visible; if (this.B.k === 94) { z.position.set(-12.6, KY + .62, 66.5); z.rotation.set(0, 0, .2) } else if (this.zurY) { const q = this.kon[1]; z.position.copy(this.zurY).add(V(sin(q.yaw) * -.06, .06, cos(q.yaw) * -.06)); z.rotation.set(-1.15, q.yaw, 0, 'YXZ') } }
    this.heybeYaz(); this.arb.visible && void 0; this.B.sakli = 0; this.fenerYeri = null; const g = this.goz, k = this.B.k; if (g) { const d = hypot(g.x - MEYDAN[0], g.z - MEYDAN[1]); this.koy.uzak.visible = !!this.aksam9; this.koy.uzak.material.opacity = .5 * us(25, 60, d) }
    this.ses2 = this.bin9 || m.y > DAMY - .4 && k > 91 ? 'tahta' : k > 91 && hypot(m.x - MEYDAN[0], m.z - MEYDAN[1]) < 12 ? 'tas' : 'ot'; const su = us(26, 8, abs(m.z + 30)) * us(50, 30, abs(m.x - 16)); snd.dongu('e_sel', mode === 'menu' ? 0 : .20 * su)
    const dg = k > 91 && !this.dugunSus; this.muzS = dg ? 'f22_dugun' : this.durum === 'sahipsiz' ? 'mz_gizli' : k === 91 && this.adim21 < 6 ? 'mz_gizli' : 'mz_sakin'; const uz = k === 94 ? 1 : us(70, 14, hypot(m.x - MEYDAN[0], m.z - MEYDAN[1])); this.mG = (dg ? mix(.05, .20, uz) : .22) * (this.sus19 ? .5 : 1) * (['prova', 'halay', 'tokmak'].includes(this.durum) ? .5 : 1)
  }
  hud() {
    const m = this.o.me, p = this.hedef, l = p ? mes(m, p) : 0; let ok = ''; if (l > 2 && (!this.tutar || this.kolTut)) { const t = wrap(this.o.bakis() - yon(m, p)); ok = '  ' + '↑↗→↘↓↙←↖'[(Math.round(t * 4 / PI) + 8) % 8] + ' ' + ceil(l) + ' m' } return {a: AD22[this.B.k - 89] + ok, b: this.metin || '', c: this.dengeY || ''}
  }
  gorev() { return this.metin || AD22[this.B.k - 89] }
  isYeri() { const p = this.hedef; return p && (!this.tutar || this.durum === 'atli' || this.durum === 'kasa') ? [[p.x, p.z, p.y + .08, this.durum === 'atli' ? 2 : this.durum === 'kasa' ? .3 : .7]] : null }
  kam(a, b, dik) { if (!this.tutar || this.kolTut || this.cik9) return 0; return this['c_' + this.durum]?.(a, b, this.sure, dik ? 16 : 0) || 0 }
  kapat() { for (const e of this.yer9 || []) e.castShadow = true; for (const a of [this.atK, this.atB, this.atS]) a?.at(); snd.dongu('at_teker', 0); snd.dongu('e_sel', 0); super.kapat() }
}
void gecici; void GazFeneri; void sirik; void YUVA; void sA1
Object.assign(KoyYolu.prototype, DUNYA22, ARABA22, IS22)
for (let k = 89; k <= 94; k++) sahneEkle(k, KoyYolu)
