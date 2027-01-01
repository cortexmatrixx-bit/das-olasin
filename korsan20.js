// 20. bölümün devriyesi: yol ızgarası, görüş, şüphe, kovalama ve fener ışığı.
import * as T from 'three'
import {HAFIF} from './telefon.js'
import {clamp} from './dunya.js'
import {us} from './orman.js'
import {V, PI, son, mix, wrap, gecici} from './yapi9.js'
import {DOKU} from './bolum8.js'
const {sin, cos, hypot, abs, min, max} = Math
const mes = (p, q) => hypot(p.x - q.x, p.z - q.z), yon = (p, q) => Math.atan2(q.x - p.x, q.z - p.z)

// Kampın çevresinde yürünebilir kareler. Engeller bir kez işaretlenir, yol A* ile bulunur.
export class Izgara {
  constructor(o, R, a) { this.a = a; this.n = Math.ceil(2 * R / a); this.x0 = o.x - R; this.z0 = o.z - R; this.b = new Uint8Array(this.n ** 2); this.u = new Uint8Array(this.n ** 2) }
  no(x, z) { const i = Math.floor((x - this.x0) / this.a), j = Math.floor((z - this.z0) / this.a); return i < 0 || j < 0 || i >= this.n || j >= this.n ? -1 : j * this.n + i }
  yer(k) { return V(this.x0 + (k % this.n + .5) * this.a, 0, this.z0 + (Math.floor(k / this.n) + .5) * this.a) }
  daire(x, z, r) { const q = Math.ceil(r / this.a); for (let j = -q; j <= q; j++) for (let i = -q; i <= q; i++) { const k = this.no(x + i * this.a, z + j * this.a); if (k < 0) continue; const p = this.yer(k); if (hypot(p.x - x, p.z - z) < r) this.b[k] = 1 } }
  ucuz(x, z, v) { const k = this.no(x, z); if (k >= 0 && v) this.u[k] = 1 }
  bos(k) { if (k < 0) return -1; if (!this.b[k]) return k; const n = this.n, x = k % n, z = Math.floor(k / n); for (let r = 1; r < 7; r++) { let e = -1, d = 99; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const X = x + i, Z = z + j; if (X < 0 || Z < 0 || X >= n || Z >= n || this.b[Z * n + X]) continue; const l = hypot(i, j); if (l < d) { d = l; e = Z * n + X } } if (e >= 0) return e } return -1 }
  yol(a, b) {
    const n = this.n, s = this.bos(this.no(a.x, a.z)), e = this.bos(this.no(b.x, b.z)); if (s < 0 || e < 0) return [b]
    const G = new Float32Array(n * n).fill(1e9), P = new Int32Array(n * n).fill(-1), K = new Uint8Array(n * n), h = [[0, s]], ex = e % n, ez = Math.floor(e / n); G[s] = 0
    const it = v => { let i = h.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (h[p][0] <= v[0]) break; h[i] = h[p]; i = p } h[i] = v }
    const al = () => { const r = h[0], v = h.pop(); if (h.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1][0] < h[c][0]) c++; if (h[c][0] >= v[0]) break; h[i] = h[c]; i = c } h[i] = v } return r }
    while (h.length) {
      const [, k] = al(); if (K[k]) continue; if (k === e) break; K[k] = 1; const x = k % n, z = Math.floor(k / n)
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { if (!i && !j) continue; const X = x + i, Z = z + j, q = Z * n + X; if (X < 0 || Z < 0 || X >= n || Z >= n || this.b[q] || K[q] || i && j && (this.b[z * n + X] || this.b[Z * n + x])) continue; const g = G[k] + (i && j ? 1.414 : 1) * (this.u[q] ? 1 : 1.7); if (g < G[q]) { G[q] = g; P[q] = k; it([g + hypot(X - ex, Z - ez), q]) } }
    }
    if (P[e] < 0 && e !== s) return []
    const l = []; for (let k = e; k >= 0; k = P[k]) l.push(this.yer(k)); l.reverse()
    // Köşeleri yuvarla: her nokta komşularının ortasına çekilir.
    for (let t = 0; t < 2; t++) for (let i = 1; i < l.length - 1; i++) { const x = (l[i - 1].x + 2 * l[i].x + l[i + 1].x) / 4, z = (l[i - 1].z + 2 * l[i].z + l[i + 1].z) / 4; if (!this.b[this.no(x, z)]) { l[i].x = x; l[i].z = z } }
    return l
  }
}

let isaretDoku, yelpaze
const isaretKur = () => isaretDoku ||= ['?', '!'].map(h => DOKU(128, 128, x => { x.clearRect(0, 0, 128, 128); x.font = '900 104px system-ui,sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 16; x.lineJoin = 'round'; x.strokeStyle = 'rgba(20,10,0,.85)'; x.strokeText(h, 64, 68); x.fillStyle = '#fff'; x.fillText(h, 64, 68) }))
// Fenerin önüne düşen ışık: görüş alanını yerde gösterir.
function isikGeo() {
  if (yelpaze) return yelpaze
  const n = 22, m = 6, p = [], a = [], ix = []
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const u = i / n * 2 - 1, r = .35 + j / m * .65; p.push(r * sin(u * ACI), 0, r * cos(u * ACI)); a.push(1, 1, 1, us(1, .1, abs(u)) * us(1.02, .4, r) * us(.35, .5, r) * .4); if (i < n && j < m) { const k = i * (m + 1) + j; ix.push(k, k + 1, k + m + 1, k + m + 1, k + 1, k + m + 2) } }
  const g = yelpaze = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('color', new T.Float32BufferAttribute(a, 4)); g.setIndex(ix); g.kalici = 1; return g
}
const ACI = .66, UZAK = 11
const TUZ = {devriye: 1.22, gel: 1.42, don: 1.28, kovala: 3.05, ara: 1.3}

export class Devriye {
  constructor(S, q, i, n, dik) {
    Object.assign(this, {S, q, i, n, dik, p: q.p, hal: 'devriye', sup: 0, bek: 0, sira: 0, yol: null, v: 0, t: 0, don: 0, kayip: 0, sonGor: V(), tutuk: 0, ses: 0})
    const y = (x, z) => S.yer20(i, x, z)
    this.rota = i === 4 ? [y(0, -4.6), y(7, -7.2), y(3.5, -10.6), y(-4, -11.4), y(-7.4, -7.6), y(-3, -4.8)] : [y(-2.4, -4.7), y(-7, -7.6), y(-4.4, -12.6), y(4.4, -11.2), y(6.6, -7)]
    const g = q.g, a = this.rota[i % this.rota.length]; this.sira = i % this.rota.length; this.yaw = yon(a, S.merkez); q.p.set(a.x, S.kumY(a.x, a.z), a.z); g.rotation.set(0, this.yaw, 0)
    this.fener = n ? q.f.luz.parent : S.fener19; this.fener.visible = true; for (const h of this.fener.children) h.visible = true
    this.isik = new T.Mesh(isikGeo(), gecici(new T.MeshBasicMaterial({color: 0xffa64a, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, fog: false}))); this.isik.renderOrder = 3; S.g.add(this.isik)
    this.leke = new T.Mesh(new T.PlaneGeometry(4.6, 4.6).rotateX(-PI / 2), S.lekeMat); this.leke.renderOrder = 2; S.g.add(this.leke)
    this.im = new T.Sprite(gecici(new T.SpriteMaterial({map: isaretKur()[0], transparent: true, depthWrite: false, depthTest: false, fog: false}))); this.im.scale.setScalar(.42); this.im.renderOrder = 9; this.im.visible = false; S.g.add(this.im)
    const asil = q.f.adam.ekPoz; q.f.adam.ekPoz = (J, k, t) => { asil(J, k, t); S.korsanPoz(this, J, k, t) }
  }
  get tuzakta() { return this.hal === 'tutuldu' }
  // Kafes içi, kovuk ve kulübede duracağı yer. Ağ ve çamurda tuzağın ortası.
  get ic() { return this.S.yer20(this.i, this.i === 4 ? -.6 : 0, [0, .15, 0, -.1, -.05][this.i]) }
  // Yakalanınca kapının önünde durduğu yer: elleri parmaklığa yetişir.
  get dip() { return this.S.yer20(this.i, this.i === 4 ? -.66 : 0, [0, -.56, 0, -.9, -.5][this.i]) }
  get on() { return this.S.yer20(this.i, this.i === 4 ? -.7 : 0, [-2.5, -2.6, -2.7, -2.9, -3.1][this.i]) }
  tut(hazir = false) { this.hal = 'tutuldu'; this.sup = 0; this.v = 0; this.t = hazir ? 9 : 0; const p = this.dip; if (hazir) { this.p.set(p.x, this.S.kumY(p.x, p.z), p.z); this.yaw = this.S.tuzak[this.i].a + PI } }
  // Dikkatini çeken ses ya da ışık. yer verilmezse tuzağın içine gelir.
  cagir(disarida = false) { if (this.tuzakta || this.hal === 'kovala') return false; this.hal = 'sasir'; this.disarida = disarida; this.t = 0; this.yol = null; return true }
  devriyeye() { if (this.tuzakta) return; this.hal = this.icerde ? 'cik' : 'devriye'; this.yol = null; this.t = 0; this.bek = .6 }
  get icerde() { return mes(this.p, this.ic) < [1, 1.25, 1.1, 1.6, 1.4][this.i] }
  // Gövdenin baktığı yöne yürür: ayak kaymaz, dönüş ani olmaz.
  yuru(dt, p, v) {
    const a = yon(this.p, p), d = mes(this.p, p), f = wrap(a - this.yaw); this.yaw += clamp(f, -1, 1) * son(v > 2 ? 9 : 5.5, dt)
    const h = d < .05 ? 0 : v * us(1.5, .5, abs(f)) * min(1, .3 + d); this.v += (h - this.v) * son(6, dt); const s = min(d, this.v * dt); this.p.x += sin(this.yaw) * s; this.p.z += cos(this.yaw) * s; return mes(this.p, p)
  }
  dur(dt) { this.v *= 1 - son(7, dt) }
  // Izgaradan bulduğu yolu izler. true: vardı
  git(dt, hedef, v) {
    if (!this.yol || this.hdf !== hedef && mes(this.hdfP, hedef) > 1.2) { this.yol = this.S.izgara.yol(this.p, hedef); this.hdf = hedef; this.hdfP = hedef.clone(); this.yi = 0 }
    const y = this.yol; while (this.yi < y.length - 1 && mes(this.p, y[this.yi]) < .75) this.yi++
    if (this.yi >= y.length) return true
    const d = this.yuru(dt, y[this.yi], v); return this.yi === y.length - 1 && d < .45
  }
  // Oyuncuyu görüyor mu: 0..1 dolma hızı. Kaya, ağaç, çadır ve çalı görüşü keser.
  gorus() {
    const S = this.S, m = S.o.me, d = mes(this.p, m), e = clamp(m.crouch), cali = e > .5 && S.calida(); if (d > UZAK * this.dik + 1) return 0
    const a = abs(wrap(yon(this.p, m) - this.yaw - (this.bas || 0) * .8)), uz = (cali ? 1.5 : UZAK * this.dik * mix(1, .6, e)) * (a < ACI ? 1 : a < 1.35 ? .36 : .14)
    if (d > uz || S.perde20(this.p, m, e)) return 0
    return .5 + 1.9 * (1 - d / uz)
  }
  adim(dt) {
    const S = this.S, m = S.o.me, T9 = TUZ; this.t += dt; if (this.tuzakta) { this.yer(); return }
    const g = S.avda ? this.gorus() : 0, kacik = this.hal === 'kovala'
    if (g) { this.sup = min(1, this.sup + g * dt * (kacik ? 2 : .5)); this.sonGor.set(m.x, 0, m.z) } else this.sup = max(0, this.sup - dt * (kacik ? .26 : .34))
    if (!kacik && this.sup >= 1) { this.once9 = this.hal; this.hal = 'kovala'; this.yol = null; this.t = 0; S.alarm(this) }
    else if (!kacik && this.sup > .4 && this.hal === 'devriye') { this.hal = 'kuskulu'; this.t = 0 }
    this.bas = 0
    if (this.hal === 'devriye') {
      if (this.bek > 0) { this.bek -= dt; this.dur(dt); this.bas = .75 * sin(this.t * 1.5); this.yaw += .5 * cos(this.t * 1.5) * dt } else if (this.git(dt, this.rota[this.sira], T9.devriye)) { this.sira = (this.sira + 1) % this.rota.length; this.bek = this.i === 4 ? 1.5 + this.sira % 3 : 1.7 + this.sira % 2 * 1.5; this.t = 0; this.yol = null }
    } else if (this.hal === 'kuskulu') { // durur, ışığı gördüğünü sandığı yere tutar
      this.dur(dt); this.yaw += wrap(yon(this.p, this.sonGor) - this.yaw) * son(3.2, dt); this.bas = .25 * sin(this.t * 2.2); if (this.sup < .06 && this.t > 2) this.devriyeye()
    } else if (this.hal === 'sasir') { this.dur(dt); this.yaw += wrap(yon(this.p, this.ic) - this.yaw) * son(4, dt); if (this.t > 1) { this.hal = 'gel'; this.yol = null; this.t = 0 } }
    else if (this.hal === 'gel') { if (this.git(dt, this.on, T9.gel)) { this.hal = this.disarida ? 'bak' : 'gir'; this.t = 0; this.yol = null } }
    else if (this.hal === 'bak') { this.dur(dt); this.yaw += wrap(S.tuzak[this.i].a + .75 * sin(this.t * .9) - this.yaw) * son(3, dt); this.bas = .5 * sin(this.t * 1.7); if (this.t > 13) { this.devriyeye(); S.kacirdi(this) } }
    else if (this.hal === 'gir') { if (this.yuru(dt, this.ic, this.i === 3 ? .8 : 1.05) < .16) { this.hal = 'incele'; this.t = 0 } }
    else if (this.hal === 'incele') { this.dur(dt); this.bas = .7 * sin(this.t * 1.9); this.yaw += wrap(S.tuzak[this.i].a + .5 * sin(this.t * 1.1) - this.yaw) * son(2.5, dt); if (this.t > (this.i === 4 ? 5 : 6)) { this.hal = 'cik'; this.t = 0; S.kacirdi(this) } }
    else if (this.hal === 'cik') { if (this.yuru(dt, this.on, 1.1) < .3) this.devriyeye() }
    else if (this.hal === 'kovala') {
      if (this.cikis9()) this.yuru(dt, this.on, 1.8); else if ((g || this.t < .6) && mes(this.p, S.tuzak[this.i].p) < 24) { this.kayip = 0; if ((this.yy = (this.yy || 0) - dt) < 0) { this.yy = .45; this.yol = null } this.git(dt, S.perde20(this.p, m, 0) ? this.sonGor.clone() : V(m.x, 0, m.z), T9.kovala) } else { this.kayip += dt; if (this.git(dt, this.sonGor, T9.kovala * .8)) { this.dur(dt); this.bas = .8 * sin(this.t * 2.4) } if (this.kayip > 4.2) { this.sup = .1; this.devriyeye(); S.alarmBit(this) } }
      if (this.t > .8 && mes(this.p, m) < 1.15 && S.avda && !S.perde20(this.p, m, 0)) S.yakalandi(this)
    }
    // Yol arkadaşına ve oyuncuya çarpmaz.
    for (const c of S.kor || []) if (c !== this) { const d = mes(c.p, this.p); if (d < .9 && d > .01) { this.p.x += (this.p.x - c.p.x) / d * (.9 - d) * .5; this.p.z += (this.p.z - c.p.z) / d * (.9 - d) * .5 } }
    if (!this.icten()) for (const [p, r] of S.duvar) { const d = mes(p, this.p); if (d < r + .2 && d > .01 && p !== S.tuzak[this.i].p) { this.p.x += (this.p.x - p.x) / d * (r + .2 - d); this.p.z += (this.p.z - p.z) / d * (r + .2 - d) } }
    this.yer()
  }
  icten() { return ['gir', 'incele', 'cik'].includes(this.hal) }
  cikis9() { return ['gir', 'incele', 'cik'].includes(this.once9) && !this.ckt && !(this.ckt = mes(this.p, this.on) < .4) }
  yer() { this.p.y = this.S.kumY(this.p.x, this.p.z) - (this.bat || 0); this.q.g.rotation.y = this.yaw; if (this.hal !== 'kovala') this.ckt = 0 }
  ciz(dt, saat, uzak) {
    const S = this.S, q = this.q, a = this.hal === 'kovala', acik = uzak < 46; q.g.visible = acik; this.isik.visible = acik && !this.tuzakta; this.leke.visible = acik; this.im.visible = false; if (!acik) return
    this.isik.position.set(this.p.x, S.kumY(this.p.x, this.p.z) + .075, this.p.z); this.isik.rotation.y = this.yaw + (this.bas || 0) * .55; this.isik.scale.set(UZAK * this.dik * .92, 1, UZAK * this.dik * .92)
    const k = clamp(this.sup); this.isik.material.color.setRGB(1, mix(.62, .16, a ? 1 : k), mix(.27, .06, a ? 1 : k)); this.leke.position.set(this.p.x + .2 * sin(this.yaw), S.kumY(this.p.x, this.p.z) + .06, this.p.z + .2 * cos(this.yaw))
    const mr = a || k > .05 || ['sasir', 'gel', 'gir', 'incele', 'bak'].includes(this.hal) && !this.tuzakta; this.im.visible = mr
    if (mr) { const M = this.im.material, d = isaretKur()[a ? 1 : 0]; if (M.map !== d) { M.map = d; M.needsUpdate = true } M.color.setRGB(1, a ? .25 : mix(.9, .35, k), a ? .15 : mix(.5, .12, k)); this.im.position.set(this.p.x, this.p.y + 2.18 + .04 * sin(saat * 5), this.p.z); this.im.scale.setScalar(a ? .52 : .4) }
    if (HAFIF) { q.f.adam.e.castShadow = uzak < 14; if (uzak > 19 && !S.tutar && saat - (this.sonPoz || 0) < .076) return; this.sonPoz = saat }
    q.f.adim(saat, 0, 0, false, this.v)
  }
}
