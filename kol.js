// Kamera kolu: oyuncunun başından kameraya uzanan, boyu değişen tek kol (3. bölümden beri oynanan bütün sahneler).
// Kamera her zaman bu kolun ucundadır: kol bir yüzeye, gövdeye, yere değmeden nereye kadar uzanıyorsa orada durur. Bu yüzden duvarın öbür yanında kalamaz, sonradan itilmez, zıplamaz.
import * as THREE from 'three'
import { clamp } from './dunya.js'
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), us = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) }, TAU = Math.PI * 2, sar = a => a - TAU * Math.round(a / TAU), son = (k, dt) => 1 - Math.exp(-k * dt)
/* yaprak ve ağaç gövdeleri: kamera ile oyuncunun arasına girenler noktalanarak saydamlaşır (orman.js). x, y, z: oyuncunun göğsü, w: çalışıyor mu */
export const SAY = { uSy: { value: new THREE.Vector4(0, 0, 0, 0) } }
const YOK = { g: [[.13, 0, .1], [-.13, 0, .1], [.3, 0, .5], [-.3, 0, .5], [0, .16, .4], [0, -.14, .4]] }, R = .2, KISA = 1.3, AZ = .3
const YON = [.4, -.4, .8, -.8, 1.25, -1.25, 1.75, -1.75, 2.35, -2.35, 3.14], DIK = [0, .4, .8]
export class Kol {
  constructor(B) { this.B = B; this.A = V(); this.p = V(); this.q = V(); this.h = V(); this.sifir() }
  sifir() { this.l = -1; this.y = this.e = this.hy = this.he = 0; this.w = YOK.g.map(() => 99); this.wi = 0; this.n = 0; this.acik = 0; this.f = 0; this.T = null }
  yer(x, z) { const s = this.B.s; return s.kamYer ? s.kamYer(x, z) : this.B.o.W.h(x, z) }
  uc(y, e, l, o = this.p) { const c = Math.cos(e); return o.set(this.A.x + Math.sin(y) * c * l, this.A.y + Math.sin(e) * l, this.A.z + Math.cos(y) * c * l) }
  /* kamera burada durabilir mi: yüzey, yer, ağaç gövdesi, taş insan, kişi ve hayvan */
  temiz(p) {
    if (p.y < this.yer(p.x, p.z) + R || this.engel?.yakin(p, R) || this.dolu?.(p.x, p.y, p.z)) return false
    for (const a of this.agac) { const x = p.x - a.x, z = p.z - a.z, r = a.r + R; if (x * x + z * z < r * r && p.y < a.ust) return false }
    for (const [a, b, r] of this.govde) { const d = this.q.subVectors(b, a), L = d.lengthSq(), u = L > 1e-6 ? clamp(((p.x - a.x) * d.x + (p.y - a.y) * d.y + (p.z - a.z) * d.z) / L) : 0, x = a.x + d.x * u - p.x, y = a.y + d.y * u - p.y, z = a.z + d.z * u - p.z; if (x * x + y * y + z * z < r * r) return false }
    return true
  }
  /* bu yönde kolun uzanabildiği boy. İnce direk üç ışından birini keser, kolu kısaltmaz; yalnız kamera onun içinde duramaz */
  uz(y, e, L) {
    const c = Math.cos(e), dx = Math.sin(y) * c, dy = Math.sin(e), dz = Math.cos(y) * c, A = this.A; let m = L
    if (this.engel?.m.size) { const nx = Math.cos(y) * .2, nz = -Math.sin(y) * .2, V3 = [-1, 0, 1].map(s => this.engel.isin(this.q.set(A.x + nx * s, A.y, A.z + nz * s), this.h.set(dx * L, dy * L, dz * L))).sort((a, b) => a - b); if (V3[1] < 1) m = Math.max(AZ, V3[1] * L - R - .05) }
    /* yer ve sahnenin kendi duvarları */ let var_ = 0; for (let t = .15; t <= m + .1; t += t < 1 ? .12 : .2) { const s = Math.min(t, m), x = A.x + dx * s, Y = A.y + dy * s, z = A.z + dz * s; let k = Y < this.yer(x, z) + .16; if (!k && this.dolu) { const g = Math.min(1, t / .6) * .17, nx = Math.cos(y) * g, nz = -Math.sin(y) * g; k = this.dolu(x, Y, z) || this.dolu(x + nx, Y, z + nz) || this.dolu(x - nx, Y, z - nz); /* oyuncu duvara yaslıyken kolun kökü duvar payının içinde başlar */ if (k && !var_ && t < .5) continue } if (k) { m = Math.max(AZ, s - .28); break } var_ = 1 }
    for (let i = 0; m > AZ && i < 60 && !this.temiz(this.uc(y, e, m)); i++) m -= .1
    return Math.max(AZ, m)
  }
  /* kısa sahne çekimi: b bakılan, p istenen yer. Bakılanla kamera arasına yüzey ya da gövde giriyorsa çekimin başında en yakın açık yöne geçilir ve çekim boyunca orada kalınır; kol sonra da engelin önünde biter */
  film(p, b, kes, govde) {
    const B = this.B; this.engel = B.engel; this.dolu = null; this.govde = govde; const A = this.A.copy(b), dx = p.x - b.x, dy = p.y - b.y, dz = p.z - b.z, L = Math.hypot(dx, dy, dz); if (L < .25) return; const Y = Math.atan2(dx, dz), E = Math.asin(clamp(dy / L, -1, 1)), kisa = Math.min(.5, L * .3)
    this.agac = []; for (const a of B.s.agac?.length ? B.s.yakinAgaclar?.(b.x, b.z, Math.min(L, 30) + 1) || B.ag.l : []) if (!a.gizli && !a.yatik && !(a.tip > 1)) this.agac.push({ x: a.x, z: a.z, r: a.r, ust: a.y + 16 * a.k })
    /* kameradan bakılana: engelin bu yanında kalan boy. İnce parça (kafes çubuğu, ip) engel sayılmaz */
    const bak = (y, e) => {
      const q = this.uc(y, e, L).clone(); let m = L; const c = Math.cos(y) * .13, s = -Math.sin(y) * .13, V3 = [-1, 0, 1].map(k => { const o = V(A.x + c * k, A.y, A.z + s * k), d = V(q.x - A.x, q.y - A.y, q.z - A.z); o.addScaledVector(d, kisa / L); d.multiplyScalar(1 - kisa / L); const t = this.engel?.m.size ? this.engel.isin(o, d) : 2; return t > 1 ? 2 : (kisa + t * (L - kisa)) / L }).sort((a, b) => a - b); if (V3[1] < 1) m = V3[1] * L - R
      for (const a of this.agac) { const X = a.x - A.x, Z = a.z - A.z, u = Math.sin(y), w = Math.cos(y), D = L * Math.cos(e), t = X * u + Z * w, k = Math.abs(X * w - Z * u); const g = k < a.r && t > 0 ? Math.max(.05, t - Math.sqrt(a.r * a.r - k * k)) : -1; if (g > 0 && g < D + R && A.y < a.ust) m = Math.min(m, g / Math.max(.1, Math.cos(e)) - R) }
      for (let t = kisa; t < m; t += Math.max(.25, L / 30)) { const o = this.uc(y, e, t, this.h); if (o.y < this.yer(o.x, o.z) + .05) { m = t - .2; break } } for (let i = 0; i < 24 && m > kisa && !this.temiz(this.uc(y, e, m)); i++) m -= .08; return m
    }
    if (kes || !this.fl) { this.fl = [0, 0]; if (bak(Y, E) < L * .8) { let en = bak(Y, E) / L; for (const e of [0, .3, -.2]) for (const y of [0, ...YON, .2, -.2]) { const s = Math.min(1, bak(Y + y, Math.min(1.35, E + e)) / L) - .09 * Math.abs(y) - .15 * Math.abs(e); if (s > en + .04) { en = s; this.fl = [y, e] } } } }
    const y = Y + this.fl[0], e = this.fl[1] ? Math.min(1.35, E + this.fl[1]) : E, m = Math.max(kisa, bak(y, e)); p.copy(this.uc(y, e, Math.min(L, m)))
  }
  /* p: sahnenin istediği yer, kamerayla değişir. at: bakılan nokta. kes: kamera kesmeyle geldi. Dönüş: görüş açısına eklenecek derece */
  adim(p, at, dt, kes, bas, dolu, govde) {
    const B = this.B, { me } = B.o, A = this.A.set(me.x, me.y + bas, me.z); this.engel = B.engel; this.dolu = dolu; this.govde = govde; this.engel?.adim(dt)
    if (dolu) for (let i = 0; i < 6 && dolu(A.x, A.y, A.z); i++) A.y -= .12
    /* baş kapı pervazına ya da duvara değiyorsa kolun kökü yüzeyden biraz açılır: kol duvarın içinden başlamaz */ if (this.engel?.m.size) { const g = this.g ||= V(); g.copy(A); this.engel.it(g, .24); A.copy(g) }
    const dx = p.x - A.x, dy = p.y - A.y, dz = p.z - A.z, D = Math.hypot(dx, dz), L = Math.hypot(D, dy); if (L < .2) return 0
    const Y = Math.atan2(dx, dz); let E = Math.atan2(dy, D); 
    this.agac = []; for (const a of B.s.agac?.length ? B.s.yakinAgaclar?.(me.x, me.z, L + 1) || B.ag.l : []) if (!a.gizli && !a.yatik && !(a.tip > 1) && Math.abs(a.x - me.x) < L + 1.2 && Math.abs(a.z - me.z) < L + 1.2) this.agac.push({ x: a.x, z: a.z, r: a.r, ust: a.y + 16 * a.k })
    if (kes || this.l < 0) { this.sifir(); kes = true }
    /* yamaç kolu kısaltmaz, kamerayı yukarı kaldırır */ { const sx = Math.sin(Y), sz = Math.cos(Y); let g = E; for (let s = .6; s <= D + .01; s += .45) g = Math.max(g, Math.atan2(this.yer(A.x + sx * s, A.z + sz * s) + .32 - A.y, s)); E += Math.min(.75, g - E) }
    const ust = Math.max(E, 1.12), ac = e => Math.min(ust, E + e), a0 = this.uz(Y, E, L)
    /* fare savruluyor mu: o sırada kamera açık yerinde bekler, savrulma bitince bir kez yer değiştirir */ this.sH = kes ? 0 : (this.sH || 0) + (Math.abs(sar(Y - (this.pY ?? Y))) / Math.max(dt, .004) - (this.sH || 0)) * son(12, dt); this.pY = Y; const sav = this.sH > 2.2
    /* kol çok kısalıyorsa oyuncuyu gösteren en yakın açık yön aranır; yol açılınca geri dönülür */
    this.acik = a0 > Math.min(L, KISA + .5) ? this.acik + dt : 0; if (this.hy || this.he) { if (this.acik > .5) this.hy = this.he = 0 }
    /* dönerken kol duvara geliyorsa kamera açık yerinde bekler: duvara yapışıp geri fırlamaz. Açı büyüyünce aşağıdaki arama daha yakın bir açık yöne geçirir */
    if (!kes && (this.hy || this.he || a0 < KISA) && this.uz(Y + this.hy, ac(this.he), 2.6) < 1.1) { const q = sar(this.oY - Y); if (Math.abs(q) < (sav ? 3.2 : 1.9) && this.uz(this.oY, ac(this.e), 2.6) >= 1.1) { this.hy = this.y = q; this.he = this.e; this.T = null; this.n = Math.max(this.n, 1) } else if (a0 >= KISA) this.hy = this.he = 0; else this.n = 0 }
    if (a0 >= KISA) this.n = 0; const sik = this.l < .95 ? 2 : 6, dur = sav && !kes && this.l >= 1 && this.uz(Y + this.hy, ac(this.he), 2.6) >= 1.1; this.kT = Math.max(0, (this.kT || 0) - dt); if (a0 < KISA && !dur && !(this.kT && !kes && this.l >= .8) && (kes || (this.n = Math.min(this.n, sik) - 1) < 0)) { this.n = sik; const s0 = (this.hy || this.he) ? Math.min(2.2, this.uz(Y + this.hy, ac(this.he), 2.6)) + .35 - .14 * Math.abs(this.hy) : Math.min(2.2, a0) + .3; let b = s0, by = this.hy, be = this.he; for (const e of DIK) for (const y of [0, ...YON]) { if (!y && !e) continue; const s = Math.min(2.2, this.uz(Y + y, ac(e), 2.6)) - .16 * Math.abs(y) - .25 * e - .12 * Math.abs(sar(y - this.y)); if (s > b) { b = s; by = y; be = e } } this.hy = by; this.he = be }
    /* yeni yöne geçiş: kamera oyuncunun çevresinden, gerekirse üstünden açık bir yol bulup dolaşır. Hiçbir yol açık değilse film gibi keser: hiçbir şeyin içinden geçmez */
    let y, e, m; const dF = sar(this.hy - this.y), dE = this.he - this.e, fark = Math.abs(dF) + Math.abs(dE) > .004
    if (kes || !fark) { this.y = this.hy; this.e = this.he; this.T = null }
    else {
      if (!this.T || Math.abs(sar(this.hy - this.T.hy)) + Math.abs(this.he - this.T.he) > .05) { this.T = null; yol: for (const b of [0, .35, .7, 1.1]) for (const w of Math.abs(dF) > 1.9 ? [dF, dF - Math.sign(dF) * TAU] : [dF]) { let t = true; for (let s = .16; t && s < .99; s += .17) t = this.uz(Y + this.y + w * s, Math.min(ust, ac(this.e + dE * s) + b * Math.sin(Math.PI * s)), 1.4) >= .9; if (t) { this.T = { y: this.y, e: this.e, w, d: dE, b, u: 0, t: .2 + .17 * Math.abs(w) + .2 * Math.abs(dE), hy: this.hy, he: this.he }; break yol } } }
      const T = this.T; if (T) { T.u = Math.min(1, T.u + dt / T.t); const s = T.u * T.u * (3 - 2 * T.u); this.y = T.y + T.w * s; this.e = T.e + T.d * s; y = Y + this.y; e = Math.min(ust, ac(this.e) + T.b * Math.sin(Math.PI * s)); m = this.uz(y, e, L); if (T.u >= 1) { this.y = this.hy; this.e = this.he; this.T = null } else if (m < .6) this.T = null }
      if (!this.T && (this.y !== this.hy || this.e !== this.he)) { this.y = this.hy; this.e = this.he; y = undefined; this.kT = .5 /* kestikten sonra hemen bir daha kesmez */; this.l = Math.max(this.l, Math.min(2.2, this.uz(Y + this.y, ac(this.e), L))) }
    }
    if (y === undefined) { y = Y + this.y; e = ac(this.e); m = this.y || this.e ? this.uz(y, e, L) : a0 }
    /* yanlardaki yoklamalar yaklaşan engeli önceden sezer: kol sıçramadan, usulca kısalır */
    const yok = i => { const [a, b, g] = YOK.g[i]; this.w[i] = this.uz(y + a, Math.min(ust, e + b), L) + g }; if (kes) for (let i = 0; i < 6; i++) yok(i); else { yok(this.wi); yok((this.wi + 3) % 6); this.wi = (this.wi + 1) % 6 }
    /* gidişe ve dönüşe göre .22 s sonrası: hızlı farede çadır köşesi kola girmeden kol kısalır */ let on = 99; const S = this.S ||= V(), oA = this.oA ||= V(); if (kes || dt < 1e-4) { S.set(0, 0, 0); this.dy = 0 } else { S.lerp(this.q.subVectors(A, oA).divideScalar(dt).clampLength(0, 8), son(14, dt)); this.dy += (clamp(sar(y - this.oY) / dt, -6, 6) - this.dy) * son(14, dt) } oA.copy(A); this.oY = y
    if (S.length() > .8 || Math.abs(this.dy) > .35) { const g = this.g ||= V(); g.copy(S).multiplyScalar(.22); const u = g.length(); if (u > .05 && this.engel?.m.size) { const t = this.engel.isin(A, this.h.copy(g).multiplyScalar(1 + .35 / u)); if (t < 1) g.multiplyScalar(Math.max(0, t * (1 + .35 / u) - .35 / u)) } A.add(g); if (!dolu?.(A.x, A.y, A.z)) on = this.uz(y + this.dy * .22, e, L) + .1; A.copy(oA) }
    const hedef = Math.min(m, Math.max(1.1, Math.min(on, ...this.w))); if (kes) this.l = Math.min(m, hedef); this.bek = hedef < this.l - .02 ? .3 : Math.max(0, (this.bek || 0) - dt); if (hedef < this.l) this.l += (hedef - this.l) * son(11, dt); else if (!this.bek || this.l < 1.1) this.l += (hedef - this.l) * son(this.l < 1.1 ? 9 : 2.6, dt)
    this.l = Math.min(this.l, m); /* arada kalan boyda bir direk ya da gövde olabilir */ let l = this.l; for (let i = 0; i < 20 && l > AZ && !this.temiz(this.uc(y, e, l)); i++) l -= .08; if (l < .95) /* başın dibinde bir gövde ya da direk varsa onun önünde sıkışıp kalmaz, öbür yanındaki ilk boş yere geçer */ for (let q = Math.max(this.l, .9); q <= m; q += .1) if (this.temiz(this.uc(y, e, q))) { this.l = l = q; break } if (l < this.l - .01) this.l = l = Math.max(AZ, l)
    p.copy(this.uc(y, e, l)); SAY.uSy.value.set(me.x, me.y + bas * .72, me.z, 1)
    /* yaklaşınca ve dönünce oyuncunun gövdesine bakar, görüş açısı açılır */ const k = Math.max(us(2.4, 1.2, l), us(.05, .6, Math.abs(this.y) + Math.abs(this.e))); at.lerp(this.q.set(me.x, me.y + bas * .8, me.z), k); /* yamaç ya da duvar kamerayı yukarı ittiyse oyuncu yine kadrajda kalır */ { const g = this.g ||= V(), h = this.h; g.copy(this.q).sub(p); for (let i = 0; i < 4 && g.angleTo(h.copy(at).sub(p)) > .36; i++) at.lerp(this.q, .3) } this.f += (14 * us(2.4, 1.1, l) - this.f) * (kes ? 1 : son(6, dt)); return this.f
  }
}
