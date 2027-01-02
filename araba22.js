// 22. bölümün at arabası: atın çektiği kasa (dingil atı izler), yük, kasadaki oyuncu ve Karabaş, sürücü Halil Emmi, binek at. `KoyYolu`na katılır.
// Kasanın sıfırı dingilin altında yerdedir, +z öne, +x sola. C: {yol, s, h at, a dingil, yaw atın yönü}.
import * as T from 'three'
import {PI, V, YA, son, mix, wrap, gecici} from './yapi9.js'
import {rasgele, us, aradaSaydam} from './orman.js'
import {clamp} from './dunya.js'
import {At} from './at.js'
import {HAFIF} from './telefon.js'
import {uzan, egil, elCevir, tutus} from './insan.js'
import {atArabasi, TR, TAB, ARA, KVX} from './bolum13.js'
import {grup, parca} from './koy21.js'
import * as snd from './ses.js'
const {sin, cos, abs, hypot, atan2, max, min} = Math
const mes = (p, q) => hypot(p.x - q.x, p.z - q.z), yon = (p, q) => atan2(q.x - p.x, q.z - p.z)
export {TR, TAB, ARA, KVX}
/* çuvalların kasadaki yerleri: yan (+ sol), boy; üçten sonrası üst üste */
export const YUVA = i => [[-1.05, 0], [-.28, 0], [.48, 0], [-.66, .36], [.10, .36]][min(i, 4)]
export const OTUR = [.50, -1.05], KYER = [0, -.82]

export const ARABA22 = {
  arKur(atV) {
    const B = this.B, s = m => { const q = gecici(m.clone()); q.userData = {}; return aradaSaydam(q) }; this.arb = atArabasi({tk: s(B.tk), tm: s(B.tm)}, rasgele(2213), this.dmr); this.arb.traverse(e => { e.userData.ince = 1 }); this.g.add(this.arb); this.arM = new T.Matrix4(); this.arQ = new T.Quaternion(); this.arY = 0
    this.atK = new At(this.g, atV, {renk: 'at', takim: 'k'}); this.atK.goster(true); this.atB = new At(this.g, atV, {renk: 'at3', takim: 'e', ton: 0xe8e2d8}); this.atS = new At(this.g, atV, {renk: 'at2', takim: 'e'})
    for (const a of [this.atK, this.atB, this.atS]) { a.e.userData.ince = a.s.userData.ince = 1 } this.sanA = this.sandikYap(this.g); this.C = {yol: null, s: 0, h: V(), a: V(), yaw: 0, v: 0, iz: [], rl: 0, pt: 0, ek: 0, ekH: 0, don: 0, dy: 0}; this.yuk = [[], []]; this.sanL = {x: 0, z: .22, y: 0, yaw: PI / 2}
    /* sahipsiz atın heybesi */ const h = this.heybe = grup(this.g), m = gecici(new T.MeshStandardMaterial({map: this.cuvM.map, color: 0xb4564a, roughness: 1})); for (const q of [-1, 1]) { const e = parca(h, new T.BoxGeometry(.12, .36, .42, 2, 3, 3), m, q * .36, -.22, 0); e.rotation.z = q * .12; parca(h, new T.BoxGeometry(.13, .05, .44), this.beyaz, q * .365, -.12, 0) } parca(h, new T.BoxGeometry(.7, .03, .36), m, 0, .0, 0); h.visible = false; h.traverse(e => { e.userData.ince = 1 })
  },
  arN(x, y, z) { return V(x, y, z).applyMatrix4(this.arM) },
  arYerel(p) { return V(p.x, p.y ?? 0, p.z).applyMatrix4(this.arM.clone().invert()) },
  /* arabayı yolun bir yerine koyar, dingil geriden gelir */
  arKoy(yol, s) { const C = this.C, h = yol.at(s), a = yol.at(max(0, s - ARA)); C.yol = yol; C.s = s; C.h.set(h.x, 0, h.z); C.a.set(a.x, 0, a.z); C.yaw = h.yaw; C.v = 0; C.iz = []; C.ek = C.ekH = 0; C.ilk = 1; this.arCek(); this.arYaz(0) },
  /* dingil atın ardından gelir: köşeyi içten keser */
  arCek() { const {h, a} = this.C, X = h.x - a.x, Z = h.z - a.z, d = hypot(X, Z) || 1, k = (d - ARA) / d, yw = atan2(X, Z); a.x += X * k; a.z += Z * k; this.C.don += (X * k * sin(yw) + Z * k * cos(yw)) / TR },
  /* yolda sürüş */
  arSur(dt, v) { const C = this.C; C.v += (v - C.v) * son(1.6, dt); if (C.v < .02) C.v = 0; C.s = min(C.yol.L, C.s + C.v * dt); const p = C.yol.at(C.s), q = C.sap; if (q) { /* yola yumuşak giriş */ const e = Math.exp(-C.v * dt * .45); q.x *= e; q.z *= e; if (hypot(q.x, q.z) < .01) C.sap = null } C.h.set(p.x + (q?.x || 0), 0, p.z + (q?.z || 0)); C.yaw += wrap(p.yaw - C.yaw) * son(7, dt); this.arCek() },
  arYaz(dt) {
    const C = this.C, {h, a} = C, yw = atan2(h.x - a.x, h.z - a.z), c = cos(yw), s = sin(yw), yL = this.kumY(a.x + c * 1.02, a.z - s * 1.02), yR = max(C.sag ?? this.kumY(a.x - c * 1.02, a.z + s * 1.02), this.B.k === 91 ? yL - .1 : -9) /* çöken kenarda yatıklığı C.ek verir */, yh = this.kumY(h.x, h.z), ya = (yL + yR) / 2, k = C.ilk ? 1 : son(9, dt); C.ilk = 0
    const ro = atan2(yL - yR, 2.04) + C.ek, pi = atan2(yh - ya, ARA); C.rl += (ro - C.rl) * k; C.pt += (pi - C.pt) * k; C.yy = C.yy === undefined || k === 1 ? ya : C.yy + (ya - C.yy) * son(14, dt); const sr = C.v > .2 ? .006 * sin(this.t * 9) * min(1, C.v / 3) : 0
    const eski = this.arY; this.arY = yw; this.arQ.setFromEuler(new T.Euler(-C.pt, yw, C.rl + sr, 'YXZ')); this.arM.compose(V(a.x, C.yy + C.dy, a.z), this.arQ, V(1, 1, 1)); this.arb.position.set(a.x, C.yy + C.dy, a.z); this.arb.quaternion.copy(this.arQ); this.arD = dt ? wrap(yw - eski) : 0
    for (const t of this.arb.tk) t.rotation.x = C.don; const H = this.atK, on = H.a.ad, v = abs(C.v); H.pos.set(h.x, yh, h.z); H.yaw = C.yaw; const f = 1.1, e = atan2(this.kumY(h.x + f * sin(C.yaw), h.z + f * cos(C.yaw)) - this.kumY(h.x - f * sin(C.yaw), h.z - f * cos(C.yaw)), 2 * f); H.egim += (-e - H.egim) * k
    if (v > .15) { if (on !== 'kos' && on !== 'yuru') H.oyna(v > 2.6 ? 'kos' : 'yuru', .3); else if (on === 'yuru' && v > 2.8) H.oyna('kos', .3); else if (on === 'kos' && v < 2.1) H.oyna('yuru', .35); H.hiz = H.a.ad === 'kos' ? clamp(v / 5.4, .55, 1.6) : clamp(v / 1.1, .4, 1.9) } else if (on !== 'dur' && !(C.esin > 0)) { H.oyna('dur', .5); H.hiz = 1 } H.adim(dt)
    /* yük kasayla birlikte */ const yer = (e, x, y, z, r) => { e.position.copy(this.arN(x, y, z)); e.quaternion.copy(this.arQ).multiply(new T.Quaternion().setFromAxisAngle(YA, r)) }
    for (const q of [0, 1]) this.yuk[q].forEach((e, i) => { const [z, y] = YUVA(i); const x = e.kx ?? (q ? -.5 : .5), r = PI / 2 + .1 * sin(e.i * 5); if (e.p0) { e.u = min(1, e.u + dt * 2.4); const t = this.arN(x, TAB + y, z); e.position.lerpVectors(e.p0, t, e.u); e.position.y += .5 * sin(PI * e.u); e.quaternion.slerp(new T.Quaternion().copy(this.arQ).multiply(new T.Quaternion().setFromAxisAngle(YA, r)), e.u); if (e.u >= 1) e.p0 = null } else yer(e, x, TAB + y, e.kz ?? z, r) })
    const L = this.sanL; if (this.sanA.visible) yer(this.sanA, L.x, TAB + .01 + L.y, L.z, L.yaw); snd.dongu('at_teker', v > .2 && this.B.k !== 94 ? min(.32, .10 * v) * (this.bin9 ? 1 : us(40, 8, mes(this.o.me, a))) : 0)
    if (v > .5 && (this.nalT = (this.nalT || 0) - dt) < 0) { this.nalT = H.a.ad === 'kos' ? .30 : .52; const g = us(34, 4, mes(this.o.me, h)); if (g > .02) snd.play('adim_tas' + (Math.random() * 4 | 0), .32 * g, .7 + .1 * Math.random()) }
    if (this.bin9) this.salQ.copy(this.arQ).multiply(new T.Quaternion().setFromAxisAngle(YA, -yw))
  },
  /* denge: sol artı, sağ eksi */
  denge() { const t = l => l.reduce((a, e) => a + e.ag, 0); return [t(this.yuk[0]), t(this.yuk[1])] },
  yukDiz() { this.yuk = [[], []]; [[0, 2, 1], [3, 4, 5]].forEach((l, q) => { for (const i of l) { const e = this.cuval[i]; e.kx = e.kz = undefined; e.p0 = null; this.yuk[q].push(e) } }); this.cuval.forEach(e => { e.visible = true }) },
  /* ---------- kasadaki oyuncu ve Karabaş ---------- */
  binYaz(dt) {
    const b = this.bin9, m = this.o.me; if (!b) return; const p = this.arN(b.x, TAB + (b.y || 0), b.z); if (b.u < 1) { b.u = min(1, b.u + dt / 1.15); const q = b.p0.clone().lerp(p, us(.1, .95, b.u)); q.y = mix(b.p0.y, p.y, us(.05, .6, b.u)) + .22 * sin(PI * b.u); p.copy(q) }
    m.x = p.x; m.y = p.y; m.z = p.z; this.sonBos.set(p.x, p.y, p.z); m.yaw += this.arD; if (this.kolTut && this.arD) this.o.bak(this.o.bakis() + this.arD); if (b.yaw !== undefined) m.yaw += wrap(this.arY + b.yaw - m.yaw) * son(5, dt); b.ot = (b.ot || 0) + ((b.otur && b.u > .7 ? 1 : 0) - (b.ot || 0)) * son(5, dt)
  },
  bindir(otur = 1) { const m = this.o.me, [x, z] = otur ? OTUR : [0, -.9]; this.bin9 = {x, z, u: 0, p0: V(m.x, m.y, m.z), yaw: otur ? -1.15 : undefined, otur, y: otur ? .0 : 0} },
  binmis(otur = 1) { const [x, z] = otur ? OTUR : [0, -.9]; this.bin9 = {x, z, u: 1, yaw: otur ? -1.15 : undefined, otur, ot: otur}; this.kCart = 2; this.binYaz(0); this.o.me.yaw = this.arY - (otur ? 1.15 : 0) },
  indir() { const p = this.arN(0, 0, -2.35); this.bin9 = null; const m = this.o.me; this.ini9 = {t: 0, a: V(m.x, m.y, m.z), b: V(p.x, this.kumY(p.x, p.z), p.z)} },
  /* kasadaki Karabaş: zıplayıp çıkar, yerinde oturur */
  kopKasa(dt) {
    const K = this.K, n = this.kCart, p = this.arN(KYER[0], TAB, KYER[1]); if (n === 1) { const d = this.arN(0, 0, -2.3); if (!this.kZ) { K.hedef = null; if (this.gitK(K, dt, d.x, d.z, 3.4, .3) < .45 || (this.kBek = (this.kBek || 0) + dt) > 6) { this.kZ = {t: 0, a: V(K.x, this.kY ?? this.kumY(K.x, K.z), K.z)}; K.h.oyna('atil', .08); K.h.hiz = 1.1 } return 0 } const z = this.kZ; z.t = min(1, z.t + dt / .62); const q = z.a.clone().lerp(p, z.t); K.x = q.x; K.z = q.z; this.kY = q.y + .55 * sin(PI * z.t); K.yaw += wrap(this.arY - K.yaw) * son(9, dt); if (z.t >= 1) { this.kCart = 2; this.kZ = null; this.kBek = 0; K.h.oyna('otur', .25) } return 1 }
    if (n === 2) { K.x = p.x; K.z = p.z; this.kY = p.y; K.v = 0; K.otur('otur', .5); K.yaw += this.arD + wrap(this.arY - K.yaw) * son(3, dt); K.eg = this.C.pt; return 1 }
    if (n === 3) { /* iner */ const z = this.kZ ||= {t: 0, a: p.clone(), b: this.arN(.5, 0, -2.8)}; z.t = min(1, z.t + dt / .6); const y1 = this.kumY(z.b.x, z.b.z), q = z.a.clone().lerp(z.b.clone().setY(y1), z.t); K.x = q.x; K.z = q.z; this.kY = q.y + .3 * sin(PI * z.t); if (z.t < .1) K.h.oyna('atil', .08); if (z.t >= 1) { this.kCart = 0; this.kZ = null; this.kY = undefined } return 1 } return 0
  },
  /* ---------- Halil Emmi ---------- */
  surucu() { const h = this.hl; h.pos.copy(this.arN(KVX, TAB, .92)); h.q9 = this.arQ.clone(); h.yaw = this.arY; h.otur = h.oH = 1; h.v = 0 },
  halilPoz(J, k) {
    const h = this.hl, t = this.t; if (this.hlBin >= 1) { egil(J, -.10, 0, .2); const sag = this.ritEl || 0; for (const [a, s] of [[7, 1], [11, -1]]) { if (a === 11 && sag > 0) { uzan(J, 11, V(-.17, .60 + .12 * (this.ritU || 0), .34), V(-.9, -.3, -.5), sag, true); elCevir(J, 11, V(-.1, -.3, 1), V(0, -1, -.2), sag); continue } uzan(J, a, V(s * .10, .74 + .012 * sin(t * 2), .44), V(s * .9, -.6, -.4), 1, true); elCevir(J, a, V(-s * .15, .05, 1), V(-s, -.1, 0), 1); k[a === 7 ? 0 : 1] = 1 } this.hlEl = [7, 11].map(a => tutus(J, a).p.applyMatrix4(h.kok)); return } this.hlEl = null
    if (this.sar9 > 0) { this.saril(J, this.sar9, 0, 1); return } if (this.halU > 0) { this.halayPoz(J, h, this.halU); k[0] = k[1] = .5; return }
    const w = this.hlEs || 0; if (w > 0) { /* mendil sallar */ const u = sin(t * 5); uzan(J, 11, V(-.30 + .12 * u, 1.88, .22), V(-1, .1, -.3), w, true); k[1] = 1; this.menH = tutus(J, 11).p.applyMatrix4(h.kok) } else if (this.hlIs > 0) { const q = this.hlIs; uzan(J, 11, V(-.16, 1.10, .5), V(-.9, -.5, -.3), q, true); k[1] = .4 }
  },
  /* kayışlar ve dizginler */
  kosumYaz() {
    const I = this.ip, H = this.atK; if (!H.e.visible) return; const ag = (a, b, d) => H.nokta(a).lerp(H.nokta(b), .5).add(V(d, .015, 0).applyQuaternion(H.e.quaternion))
    for (const [n, s, i] of [['L', 1, 0], ['R', -1, 1]]) { const ok = H.nokta('ok' + n); I.kos(ok, this.arN(s * .355, 1.17, ARA + .2), .013); I.sark(H.nokta('cek' + n), this.arN(s * .56, TAB - .06, 1.63), .012, .03, 4); const g = H.nokta('gem' + n), h = H.nokta('halka' + n), m = ag('gem' + n, 'halka' + n, s * .115); I.kos(g, m, .0085); I.kos(m, h, .0085); if (this.hlEl && this.hlBin >= 1 && !(i && this.ritEl > .3)) I.sark(h, this.hlEl[i], .0085, .05, 6); else I.sark(h, this.arN(s * .3, TAB + .47, 1.36), .0085, .06, 5) }
    if (this.yularda && this.J9) I.sark(H.nokta('gemL').lerp(H.nokta('gemR'), .5), this.J9, .010, .08, 6)
    const B = this.atB; if (B.e.visible && this.durum === 'atli' && this.J7) for (const [n, i] of [['L', 0], ['R', 1]]) { const g = B.nokta('gem' + n); I.sark(g, this.J7[i], .0085, .08, 7) }
  },
  /* oyuncu arabanın ve atların içinden geçmez */
  arCarp(m) {
    const q = this.arYerel(m), it = (X, Z, x0, x1, z0, z1, geri) => { if (X <= x0 || X >= x1 || Z <= z0 || Z >= z1) return null; const d = [X - x0, x1 - X, Z - z0, z1 - Z], i = d.indexOf(min(...d)); return geri(i === 0 ? x0 : i === 1 ? x1 : X, i === 2 ? z0 : i === 3 ? z1 : Z) }
    const W = (x, z) => { const p = this.arN(x, q.y, z); m.x = p.x; m.z = p.z; return 1 }; it(q.x, q.z, -1.42, 1.42, -1.85, 2.0, W) || it(q.x, q.z, -.72, .72, 1.9, 3.2, W)
    for (const a of [this.atK, this.atB, this.atS]) if (a.e.visible && !(a === this.atB && this.durum === 'atli')) { const c = cos(a.yaw), s = sin(a.yaw), X = m.x - a.pos.x, Z = m.z - a.pos.z, x = X * c - Z * s, z = X * s + Z * c, G = .66; it(x, z, -G, G, -1.5, a === this.atK && this.yularda ? 1.0 : 1.75, (u, w) => { m.x = a.pos.x + u * c + w * s; m.z = a.pos.z - u * s + w * c; return 1 }) }
  },
  arGovde(p, B) {
    if (this.C.a.distanceToSquared(V(p.x, 0, p.z)) < 180) { if (this.bin9) { /* kasadayken yalnız at ve sürücü engeldir, tahtalar saydamlaşır */ } else B.push([this.arN(0, .95, -1.1), this.arN(0, .95, 1.2), 1.0], [this.arN(0, 1.1, 1.6), this.arN(0, 1.2, 2.6), .42]) }
    for (const a of [this.atK, this.atB, this.atS]) { if (!a.e.visible || a === this.atB && this.durum === 'atli' || a.pos.distanceToSquared(p) > 60) continue; const c = cos(a.yaw), s = sin(a.yaw), n = (y, z) => V(a.pos.x + z * s, a.pos.y + y, a.pos.z + z * c); B.push([n(1.15, -.85), n(1.25, .75), .48], [n(1.35, .9), n(2.0, 1.6), .32], [n(.3, -.6), n(.3, .7), .35]) }
  },
  /* ---------- binek at ---------- */
  atSur(dt, ix, iy) {
    const a = this.atB, m = this.o.me, S = this.as9 ||= {v: 0, z: 0, vy: 0}, L = hypot(ix, iy), by = this.o.bakis(); let hd = 0
    if (L > .15) { const h = by + atan2(-ix, iy), d = wrap(h - a.yaw); a.yaw += clamp(d, -1, 1) * dt * mix(2.7, 1.7, clamp(S.v / 8)); hd = min(1, L) * 8.2 * (abs(d) > 1.9 ? .35 : 1); if (iy < -.5 && abs(d) > 2.4 && S.v > 2) hd = 0 }
    S.v += (hd - S.v) * son(hd > S.v ? 1.1 : 1.9, dt); if (S.v < .05) S.v = 0; const x0 = a.pos.x, z0 = a.pos.z, X = x0 + sin(a.yaw) * S.v * dt, Z = z0 + cos(a.yaw) * S.v * dt
    /* çit: hızlıysa atlar, yavaşsa durur */ let dur = 0; if (!S.zp) for (const b of this.cit) { const d = this.parcaUzak(b, x0 + sin(a.yaw) * 2.3, z0 + cos(a.yaw) * 2.3), e = this.parcaUzak(b, x0, z0); if (d < .9 || e < 1.2) { if (S.v > 3.6 && e > .9) { S.zp = .001; a.oyna('zipla', .1); a.hiz = 1.417 / 1.0; snd.play('d_sav0', .5, .6); S.cit = 1 } else if (e < 1.7) dur = 1 } }
    if (S.zp) { S.zp += dt / 1.0; S.v = max(S.v, 5); if (S.zp >= 1) { S.zp = 0; a.oyna('kos', .15); snd.play('o_agacdus', .2, 1.5) } } const zip = S.zp ? 4 * 1.25 * S.zp * (1 - S.zp) : 0
    const p = {x: X, z: Z, y: a.pos.y}; if (dur) { const b = this.cit.reduce((q, c) => this.parcaUzak(c, x0, z0) < this.parcaUzak(q, x0, z0) ? c : q), e0 = this.parcaUzak(b, x0, z0); if (this.parcaUzak(b, X, Z) < e0) { p.x = x0; p.z = z0; S.v = 0; if (!(this.hT9 > this.t)) { this.hT9 = this.t + 4; this.o.hint(this.o.touch ? 'Biraz geri çekil, hız alınca at çitin üstünden atlar' : 'Biraz geri çekil, hızlı gelince at çitin üstünden atlar', 3) } } }
    this.koy.carp(p, .8); for (const [q, r] of this.duvar) { const d = hypot(p.x - q.x, p.z - q.z), R = r + .7; if (d < R && d > .01) { p.x = q.x + (p.x - q.x) * R / d; p.z = q.z + (p.z - q.z) * R / d } } for (const q of this.B.ag.l || []) if (q.tip < 2 && abs(q.x - p.x) < 2 && abs(q.z - p.z) < 2) { const d = hypot(p.x - q.x, p.z - q.z), R = q.r + .7; if (d < R && d > .01) { p.x = q.x + (p.x - q.x) * R / d; p.z = q.z + (p.z - q.z) * R / d } } const N = this.B.engel, u = this.itV ||= V(); if (N && !S.zp) for (let i = 0; i < 2 && N.govde(p.x, this.kumY(p.x, p.z) + .3, p.z, .62, u) > .003; i++) { p.x += u.x; p.z += u.z }
    if (!this.olur(p.x, p.z)) { if (this.olur(p.x, z0)) p.z = z0; else if (this.olur(x0, p.z)) p.x = x0; else { p.x = x0; p.z = z0 } S.v *= .9 } if (hypot(p.x - x0, p.z - z0) < S.v * dt * .4) S.v *= Math.exp(-dt * 5)
    const y = this.kumY(p.x, p.z), on = a.a.ad, f = 1.1, e = atan2(this.kumY(p.x + f * sin(a.yaw), p.z + f * cos(a.yaw)) - this.kumY(p.x - f * sin(a.yaw), p.z - f * cos(a.yaw)), 2 * f); a.egim += (-e - a.egim) * son(8, dt); S.y = S.y === undefined ? y : S.y + (y - S.y) * son(14, dt); a.pos.set(p.x, S.y + zip, p.z)
    if (!S.zp) { if (S.v > .2) { if (on !== 'kos' && on !== 'yuru') a.oyna(S.v > 2.8 ? 'kos' : 'yuru', .25); else if (on === 'yuru' && S.v > 2.9) a.oyna('kos', .25); else if (on === 'kos' && S.v < 2.3) a.oyna('yuru', .3); a.hiz = a.a.ad === 'kos' ? clamp(S.v / 5.4, .6, 1.6) : clamp(S.v / 1.1, .4, 1.9) } else if (on !== 'dur') { a.oyna('dur', .4); a.hiz = 1 } }
    if (S.v > .8 && !S.zp && (S.n = (S.n || 0) - dt) < 0) { S.n = a.a.ad === 'kos' ? .24 : .5; snd.play('adim_ot' + (Math.random() * 4 | 0), .5, .62) } if (S.v > 5 && Math.random() < dt * .12) snd.play('at_solu', .5); void m; void HAFIF
  },
  parcaUzak([a, b, c, d], x, z) { const X = c - a, Z = d - b, t = clamp(((x - a) * X + (z - b) * Z) / (X * X + Z * Z)); return hypot(x - a - t * X, z - b - t * Z) },
  /* oyuncu eyerde */
  atUst() { const a = this.atB, m = this.o.me; a.yaz(); const e = a.nokta('eyer'), q = a.e.quaternion; const p = e.add(V(0, -.93, 0).applyQuaternion(q)); m.x = p.x; m.y = p.y; m.z = p.z; m.yaw = a.yaw; this.sonBos.set(p.x, p.y, p.z); this.salQ.copy(q).multiply(new T.Quaternion().setFromAxisAngle(YA, -a.yaw)) },
  heybeYaz() { const a = this.atS, h = this.heybe; h.visible = a.e.visible; if (!h.visible) return; h.position.copy(a.nokta('eyer').add(V(0, .03, -.34).applyQuaternion(a.e.quaternion))); h.quaternion.copy(a.e.quaternion) }
}
void yon
