// Yamaçtan sarkan ipler (6. bölüm). Her ip bağlandığı kirişten başlayan bir zincirdir: tutulan yerin üstü gergin durur, altı serbest sallanır.
// Yıpranan ip önce gıcırdar, telleri açılır, sarkar; süresi bitince kopar ve alt parçası oyuncuyla düşer.
import * as THREE from 'three';
import { HAFIF, birlestir } from './telefon.js';
import { clamp } from './dunya.js';
import { us, kirisE, ipMat } from './orman.js';
import * as snd from './ses.js';
import { sik } from './insan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, rnd = (a, b) => a + Math.random() * (b - a), son = (h, dt) => 1 - Math.exp(-dt * h), YA = V(0, 1, 0), t1 = V(), t2 = V(), tQ = new THREE.Quaternion(), tM = new THREE.Matrix4();
const N = 16, TEL = 7, YER = 11, EL = 1.45, ARKA = .27;

class Ip {
  constructor(A, alt, sure) { this.A = A; this.L = A.y - alt; this.sure = sure; this.p = Array.from({ length: N + 1 }, () => V()); this.o = Array.from({ length: N + 1 }, () => V()); this.f0 = rnd(0, 6); this.yenile() }
  yenile() { this.y = 0; this.kop = 0; this.uz = 0; this.uzH = 0; this.adet = 0; this.p.forEach((q, i) => { q.set(this.A.x, this.A.y - this.L * i / N, this.A.z); this.o[i].copy(q) }) }
  /* y yüksekliğinde ipin yeri; ip o yükseklikte yoksa null */
  bul(y, out) { const n = this.kop || N; for (let i = 1; i <= n; i++) { const a = this.p[i - 1], b = this.p[i]; if (y <= a.y && y >= b.y) return out.lerpVectors(a, b, (a.y - y) / Math.max(1e-4, a.y - b.y)) } return null }
  adim(dt, saat, tut, yerY) {
    this.uz += (this.uzH - this.uz) * son(16, dt); const l = (this.L + this.uz) / N, h = Math.min(dt, .034), P = this.p, O = this.o, k = tut ? Math.min(N, Math.floor(tut.s / l)) : 0, ru = .30 * Math.sin(saat * .7 + this.f0) + .2 * Math.sin(saat * 1.9 + this.f0 * 2);
    for (let i = 1; i <= N; i++) { const p = P[i], o = O[i]; if (i <= k) { o.copy(p); p.lerpVectors(this.A, tut.p, i * l / tut.s); continue } t1.copy(p).sub(o).multiplyScalar(.992); o.copy(p); p.add(t1); p.y -= YER * h * h; p.x += ru * h * h; p.z += .12 * Math.sin(saat * 1.1 + this.f0) * h * h }
    const kis = (a, b, m, w) => { t1.copy(b).sub(a); const d = t1.length() || 1e-4; t1.multiplyScalar((d - m) / d); if (w) { a.addScaledVector(t1, .5); b.addScaledVector(t1, -.5) } else b.sub(t1) };
    for (let q = 0; q < 10; q++) for (let i = k + 1; i <= N; i++) { if (this.kop && i === this.kop + 1) continue; if (i === k + 1 && tut) kis(tut.p, P[i], i * l - tut.s, 0); else kis(P[i - 1], P[i], l, i - 1 > k) }
    /* ip uzamaz: hiçbir düğüm bağlandığı yerden boyundan uzağa gidemez */ const A = tut ? tut.p : this.A, s0 = tut ? tut.s : 0; for (let i = k + 1; i <= (this.kop || N); i++) { t1.copy(P[i]).sub(A); const d = t1.length(), m = i * l - s0; if (d > m) P[i].copy(A).addScaledVector(t1, m / d) }
    for (let i = this.kop ? this.kop + 1 : k + 1; i <= N; i++) { const g = yerY(P[i].x, P[i].z) + .03; if (P[i].y < g) { P[i].y = g; O[i].lerp(P[i], .5) } }
  }
}

export class IpYolu {
  /* S sahne, yer: [x, alt uç yüksekliği, dayanma süresi], z iplerin düzlemi, kenar yamacın üst kenarı, dinlen: {x, y, z, once} ara çıkıntı */
  constructor(S, yer, { z, kenar, ust, dinlen, dip }) {
    this.S = S; this.z = z; this.kenar = kenar; this.ust = ust; this.din = dinlen; this.dip = dip; this.ip = yer.map(([x, alt, sure]) => new Ip(V(x, ust + 2.12, z), alt, sure)); this.hal = 'yok'; this.i = -1; this.bas = 0; this.son = -1; const g = S.g, B = S.B, R = S.R6;
    /* taşıyıcı: kenardaki dikmeler, üstlerinden geçen uzun kiriş ve her ip için dışarı uzanan kol. Kolların arkası kazıkla yere bağlı */
    const T = new THREE.Group(), kr = (a, b, e, m = B.tk) => T.add(kirisE(a, b, e, m, R)), X = yer.map(q => q[0]), h = (x, zz) => S.o.W.h(x, zz), zd = kenar + .55, yk = ust + 2.0;
    for (const [a, b] of [[0, 2], [3, 5]]) { const D = [X[a] - 1.15, (X[a] + X[a + 1]) / 2, (X[b - 1] + X[b]) / 2, X[b] + 1.15]; for (const x of D) { kr(V(x, h(x, zd) - .7, zd), V(x, yk, zd), .19); kr(V(x, h(x, zd + 1.7) - .3, zd + 1.7), V(x, yk - .35, zd + .05), .12) } kr(V(D[0] - .3, yk + .02, zd), V(D[3] + .3, yk + .02, zd), .2) }
    for (const p of this.ip) { const x = p.A.x, y = p.A.y + .11; kr(V(x, y, z - .42), V(x, y + .04, zd + 1.9), .17); kr(V(x, h(x, zd + 1.8) - .4, zd + 1.8), V(x, y + .1, zd + 1.8), .12); for (let i = 0; i < 4; i++) { const e = new THREE.Mesh(new THREE.TorusGeometry(.125, .03, 6, 14), ipMat); e.position.set(x + rnd(-.01, .01), y - .005, z - .09 + i * .058); T.add(e) } }
    birlestir(T); g.add(T); this.e = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, HAFIF ? 5 : 8, 1), ipMat, this.ip.length * (N + TEL * 2)); this.e.frustumCulled = false; this.e.castShadow = true; g.add(this.e); this.p = V(); this.kay = V(); this.sal = 0; this.tir = 0; this.acik = 0
  }
  get tutuyor() { return this.hal !== 'yok' }
  yenile(b = 0) { this.ip.forEach((p, i) => { if (i >= b) p.yenile() }) }
  /* uzaklaşan ya da düşen eli yakalar: yerden E ile, havadayken kendiliğinden */
  yakala(E) {
    const { me, hint, touch } = this.S.o; for (let i = 0; i < this.ip.length; i++) { const p = this.ip[i], y = me.y + EL; if (p.kop || i === this.son && this.sT > 0) continue; const q = p.bul(y, t2) || p.bul(y + .45, t2); if (!q) continue; const dx = Math.abs(q.x - me.x), dz = Math.abs(q.z - ARKA - me.z); if (dx > .75 || dz > 1) continue; if (me.fly || E) { this.tut(i); return true } hint(touch ? 'İpe tutunmak için El tuşuna bas' : 'İpe tutunmak için E tuşuna bas', .3); return false } return false
  }
  tut(i) {
    const { me, hint, touch, env } = this.S.o, p = this.ip[i], y = clamp(me.y + EL, p.A.y - p.L + .12, p.A.y - .6), q = p.bul(y, V()) || V(p.A.x, y, p.A.z); this.hal = 'ip'; this.S.tutar = true; this.i = i; this.s = Math.max(.6, q.distanceTo(p.A)); this.th = Math.asin(clamp((q.x - p.A.x) / this.s, -.5, .5)); this.w = clamp((this.vx ?? me.vx) / this.s, -.45, .45) * .7; this.p.copy(p.A).add(t1.set(Math.sin(this.th) * this.s, -Math.cos(this.th) * this.s, 0)); this.kay.set(me.x - this.p.x, me.y + EL - this.p.y, me.z + ARKA - this.p.z); me.fly = false; me.vx = me.vy = me.vz = 0; this.vx = undefined; if (env.kilicta) env.kullan(1);
    snd.play('o_gicirti', .7, 1.25); snd.play('adim_ot1', .6, .8); if (!p.adet++) p.y = Math.max(p.y, .001); if (!this.S.dedi.ipk) { this.S.dedi.ipk = 1; hint(touch ? 'Yukarı it, tırman. İp yıpranınca Zıpla ile soldaki ipe atla' : 'W ile tırman. İp yıpranınca Space ile soldaki ipe atla', 5) }
  }
  hedef() { return this.din && this.i === this.din.once ? 'soldaki çıkıntıya' : 'soldaki ipe' }
  birak(vx, vy) { this.son = this.i; this.sT = .45; this.hal = 'uc'; this.vx = vx; this.vy = vy; this.uy = this.S.o.me.y; this.i = -1 }
  dustu() { const S = this.S, b = this.bas, me = S.o.me; if (S.ge) return; S.geri(...(b ? [this.din.x, this.din.z] : this.dip), b ? 'Çıkıntıdan yeniden dene. İp yıpranmadan öbürüne atla' : 'İp yıpranmadan yandakine atla', () => { this.hal = 'yok'; S.tutar = false; this.i = this.son = -1; this.vx = undefined; this.yenile(b ? this.din.once + 1 : 0); me.yaw = 0; S.o.bak(0) }) }
  bitti() { this.hal = 'yok'; this.S.tutar = false; this.i = -1; this.vx = undefined }
  /* sahne oyuncuyu tutarken her kare */
  adim(dt, ix, iy, zip) {
    const S = this.S, { me, hint, touch, puff, bak } = S.o, zt = touch ? 'Zıpla' : 'Space'; this.sT = Math.max(0, (this.sT || 0) - dt); this.zT = zip ? .22 : Math.max(0, (this.zT || 0) - dt); me.v = 0; bak(0, son(3.5, dt)); if (S.ge) return;
    if (this.hal === 'ip') {
      const p = this.ip[this.i], yv = Math.abs(iy) > .2 ? Math.sign(iy) * (iy > 0 ? 1.18 : 2) * (1 - .3 * S.o.stone()) : 0, s0 = this.s; this.s = clamp(this.s - yv * dt, this.i === this.ip.length - 1 ? .62 : 2.3, p.L - .1); const v = (s0 - this.s) / Math.max(dt, 1e-4); this.tir += v * dt; me.fly = false; me.air = 0; me.yaw += Math.atan2(Math.sin(-me.yaw), Math.cos(-me.yaw)) * son(9, dt);
      /* sarkaç: A ve D ile hız kazanır */ this.w += (-YER / this.s * Math.sin(this.th) - .32 * this.w + 2 * v / this.s * this.w * .4 - ix * 2.3 / this.s * Math.cos(this.th)) * dt; this.th += this.w * dt; const m = Math.min(.5, 1.25 / this.s); if (Math.abs(this.th) > m) { this.th = Math.sign(this.th) * m; this.w *= -.1 }
      this.p.copy(p.A).add(t1.set(Math.sin(this.th) * (this.s + p.uz * this.s / p.L), -Math.cos(this.th) * (this.s + p.uz * this.s / p.L), 0)); this.kay.multiplyScalar(1 - son(11, dt)); me.x = this.p.x + this.kay.x; me.y = this.p.y - EL + this.kay.y; me.z = this.p.z - ARKA + this.kay.z; if (Math.floor(this.tir / .42) !== Math.floor((this.tir - v * dt) / .42)) snd.play('adim_ot' + (Math.random() * 4 | 0), .4, rnd(.8, 1));
      /* yıpranma */ const o = p.y; p.y += dt / p.sure; for (const [u, g, h] of [[.36, .55, 1.15], [.55, .8, 1], [.70, .9, 1.1], [.82, 1, 1.2], [.91, 1.1, 1.3]]) if (o < u && p.y >= u) { snd.play(u < .5 ? 'o_gicirti' : 'o_catla', g, h); if (u > .5) { p.uzH += .13; S.o.sars(.07); puff(this.fy(p), 7, .5, 0x9a7d50, 3, .8) } }
      const sonuncu = this.i === this.ip.length - 1; if (p.y > .55) hint(sonuncu ? 'İp kopuyor! Durma, tepeye tırman' : `İp kopuyor! ${zt} ile ${this.hedef()} atla`, .25);
      if (this.zT > 0) { this.zT = 0; const d = Math.abs(ix) > .25 ? -Math.sign(ix) : 1; snd.play('o_gicirti', .5, 1.4); this.birak(d * 3.35 + this.w * this.s * .8, 3.7); return }
      if (p.y >= 1) { p.kop = this.fk(p); snd.play('o_kir', 1, 1.25); puff(this.fy(p), 22, 1.4, 0x9a7d50, 4, 1); S.o.sars(.3); hint('İp koptu!', 1.4); this.birak(this.w * this.s, -.4); return }
      if (me.y > this.ust - .55 && iy > .2) { this.hal = 'cek'; this.cT = 0; this.c0 = V(me.x, me.y, me.z); snd.play('adim_tas1', .8) } else if (iy < -.2 && !this.bas && me.y < S.o.W.h(me.x, me.z) + .12) this.bitti(); return
    }
    if (this.hal === 'cek') { /* kenardan yukarı çekilir */ this.cT += dt / .95; const u = Math.min(1, this.cT), z = this.kenar + 1.25; me.y = mix(this.c0.y, this.ust, us(0, .62, u)) + .10 * Math.sin(Math.PI * u); me.z = mix(this.c0.z, z, us(.38, 1, u)); me.x = mix(this.c0.x, this.ip.at(-1).A.x, u); if (u >= 1) { this.bitti(); me.y = S.zemin(me.x, me.z, me.y) ?? S.o.W.h(me.x, me.z); S.ipTamam() } return }
    /* havada */ me.fly = true; me.air += (1 - me.air) * son(10, dt); this.vy -= YER * 1.32 * dt; if (Math.abs(ix) > .2) this.vx += clamp(-ix * 3.6 - this.vx, -3, 3) * 1.6 * dt; me.x += this.vx * dt; me.y += this.vy * dt; if (Math.abs(this.vx) > 1) me.yaw += Math.atan2(Math.sin(Math.sign(this.vx) * 1.0 - me.yaw), Math.cos(Math.sign(this.vx) * 1.0 - me.yaw)) * son(8, dt); me.vx = this.vx;
    if (this.yakala(0)) return; const g = Math.max(S.zemin(me.x, me.z, me.y + .3) ?? -99, S.o.W.h(me.x, me.z)); if (me.y <= g && this.vy <= 0) { me.y = g; const vy = this.vy; this.bitti(); me.fly = false; me.vx *= .3; me.vy = 0; snd.play('adim_tas2', .9); if (vy < -14.5) this.dustu(); return } if (me.y < this.uy - 4.2) this.dustu()
  }
  fk(p) { return clamp(Math.floor((this.ust - .9 - (this.din && this.ip.indexOf(p) <= this.din.once ? this.ust - this.din.y - 2.6 : 0) - p.A.y) / -p.L * N), 1, N - 3) }
  fy(p) { return p.p[this.fk(p)] }
  /* eller ve ayaklar ipin üstünde */
  poz(J, uzan) {
    if (this.hal === 'cek') { const u = Math.min(1, this.cT), w = 1 - us(.6, 1, u), y = this.ust - this.S.o.me.y + .04, z = this.kenar + .35 - this.S.o.me.z; uzan(J, 7, V(.24, y, z), V(.8, -.3, -.5), w, true); uzan(J, 11, V(-.24, y, z), V(-.8, -.3, -.5), w, true); return }
    if (this.hal !== 'ip') return; const g = (c, a, b) => { const u = c - Math.floor(c); return u < .6 ? mix(a, b, u / .6) : mix(b, a, us(.6, 1, u)) }, c = this.tir / .7, tg = Math.tan(this.th), n = 1 - clamp(this.kay.length() * .8), ip = (y, z = 0) => V(-(y - EL) * tg - this.kay.x, y - this.kay.y * 0, ARKA + z - this.kay.z);
    /* gövde ipe asılı: bacaklar toplanır, ayaklar ipi sarar */ uzan(J, 14, ip(g(c + .25, .36, .12), -.035).add(V(.055, 0, 0)), V(.55, .1, 1), n); uzan(J, 18, ip(g(c + .75, .36, .12), .045).add(V(-.055, 0, 0)), V(-.55, .1, 1), n); uzan(J, 7, ip(g(c, 1.94, 1.52), -.05).add(V(.035, 0, 0)), V(.9, -.7, -.1), 1, true); uzan(J, 11, ip(g(c + .5, 1.94, 1.52), -.05).add(V(-.035, 0, 0)), V(-.9, -.7, -.1), 1, true); sik(J)
  }
  kam(a, b, dik) { const { me } = this.S.o, k = dik ? 7.4 : 5.6; a.set(me.x - (dik ? .2 : .5), me.y + 1.9, me.z - k); b.set(me.x + (dik ? .7 : 1.1), me.y + 1.75, me.z + .4); return [dik ? 70 : 62, 5] }
  ciz(dt, saat) {
    const W = this.S.o.W, me = this.S.o.me; let c = 0; const kos = (A, B, r) => { t1.copy(B).sub(A); const l = t1.length() || .001; tQ.setFromUnitVectors(YA, t1.divideScalar(l)); this.e.setMatrixAt(c++, tM.compose(t2.copy(A).add(B).multiplyScalar(.5), tQ, V(r, l * 1.03, r))) }; if (Math.hypot(me.x + 12, me.z - this.z) > 60) return; dt = Math.min(dt, .05);
    this.ip.forEach((p, j) => { p.adim(dt, saat, this.hal === 'ip' && this.i === j ? { s: this.s, p: this.p } : null, (x, z) => W.h(x, z)); const f = this.fk(p), a = us(.32, 1, p.y); for (let i = 1; i <= N; i++) { if (p.kop && i === p.kop + 1) continue; kos(p.p[i - 1], p.p[i], .032 * (i === f + 1 || i === f ? 1 - .62 * a : 1)) }
      /* açılan teller */ if (a > .02) for (const y of p.kop ? [1, -1] : [1]) { const A = y > 0 ? p.p[f] : p.p[f + 1]; for (let i = 0; i < TEL; i++) { const w = i * 2.4 + j, r = .05 + .17 * a * (.6 + .4 * Math.sin(i * 3.1)), u = y * (.16 + .08 * Math.sin(i * 5)); kos(A, V(A.x + Math.cos(w) * r, A.y - u * (p.kop ? 1.4 : 1 - 2 * (i % 2)), A.z + Math.sin(w) * r), .007) } } }); this.e.count = c; this.e.instanceMatrix.needsUpdate = true
  }
}
