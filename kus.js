// Beyaz güvercin: tüy tüy kanat, konunca kapanır, uçunca açılıp çırpar. Kendi eksenleri: +z ön, +y yukarı.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, clamp = x => Math.max(0, Math.min(1, x)), us = t => (t = clamp(t), t * t * (3 - 2 * t)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* gövde halkaları: [z, y, yarı en, yarı boy], önce dururken sonra uçarken */
const DUR = [[-.128, -.012, .006, .005], [-.112, -.010, .020, .014], [-.085, -.006, .034, .027], [-.05, -.002, .047, .042], [-.012, .0, .056, .055], [.025, .004, .059, .062], [.06, .014, .053, .061], [.083, .034, .043, .050], [.096, .060, .032, .036], [.102, .084, .0262, .028], [.105, .104, .0243, .025], [.110, .121, .0255, .0255], [.119, .1335, .0265, .0262], [.131, .1395, .0222, .0215], [.141, .1405, .0135, .013], [.147, .1395, .003, .003]];
const UC = [[-.132, .004, .006, .005], [-.115, .004, .020, .013], [-.088, .003, .034, .025], [-.052, .001, .046, .038], [-.012, .0, .055, .049], [.03, .0, .057, .052], [.068, .003, .050, .048], [.099, .010, .040, .040], [.124, .019, .031, .032], [.143, .027, .027, .028], [.157, .033, .027, .028], [.169, .038, .027, .028], [.181, .041, .025, .025], [.193, .041, .019, .018], [.201, .038, .010, .009], [.205, .036, .003, .003]];
const HN = DUR.length, SEG = 14, TUY = [];
/* kanat tüyleri: tur 0 el, 1 kol, 2 el örtüsü, 3 kol örtüsü. u: kemik boyunca yeri */
for (let i = 0; i < 10; i++) TUY.push({ t: 0, u: i / 9, L: .150 - .035 * (i / 9) * (i / 9) + (i > 7 ? -.012 * (i - 7) : 0), g: .019, i });
for (let i = 0; i < 10; i++) TUY.push({ t: 1, u: i / 9, L: .112 + .012 * (i / 9), g: .021, i });
for (let i = 0; i < 8; i++) TUY.push({ t: 2, u: i / 7, L: .062, g: .017, i });
for (let i = 0; i < 9; i++) TUY.push({ t: 3, u: i / 8, L: .064, g: .019, i });
for (let i = 0; i < 8; i++) TUY.push({ t: 4, u: i / 7, L: .034, g: .017, i });
const KN = 5, KV = KN * 3; /* tüy başına 5 sıra, 3 sütun */
export class Guvercin {
  constructor(scene, boy = 1.35) {
    const g = this.g = new THREE.Group(); g.scale.setScalar(boy); g.visible = false; scene.add(g); this.pos = V(); this.yaw = 0; this.k = 1; this.f = 0; this.say = 0; this.bak = 0; this.bakH = 0; this.bakT = 1; this.hiz = V(); this.hal = 'dur'; this.t = 0;
    const m = o => new THREE.MeshStandardMaterial({ roughness: .75, ...o }), ak = this.ak = m({ color: 0xd9d6d0, vertexColors: true, side: THREE.DoubleSide, emissive: 0xaebccc, emissiveIntensity: .05 });
    /* gövde ve baş */
    { const G = this.gG = new THREE.BufferGeometry(), ix = [], c = []; for (let i = 0; i < HN; i++) for (let j = 0; j <= SEG; j++) { const b = i > 7 && i < 10 ? .95 : 1; c.push(b, b, b); if (i && j) { const q = i * (SEG + 1) + j; ix.push(q - SEG - 2, q - 1, q - SEG - 1, q - SEG - 1, q - 1, q) } } G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(HN * (SEG + 1) * 3), 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setIndex(ix); this.govde = new THREE.Mesh(G, ak); g.add(this.govde) }
    /* kanatlar ve kuyruk tek ağda */
    { const n = TUY.length * 2 + 11, P = new Float32Array(n * KV * 3), c = [], ix = []; for (let q = 0; q < n; q++) for (let r = 0; r < KN; r++) for (let s = 0; s < 3; s++) { const e = 1 - .16 * (r / (KN - 1)) - (s !== 1 ? .10 : 0); c.push(e, e * 1.0, e * 1.015); if (r && s) { const k = q * KV + r * 3 + s; ix.push(k - 4, k - 3, k - 1, k - 3, k, k - 1) } } const G = this.kG = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); G.setIndex(ix); this.kanat = new THREE.Mesh(G, ak); g.add(this.kanat) }
    /* baş takımı: gaga, gözler */
    const B = this.bas = new THREE.Group(), pem = m({ color: 0xc98a86, roughness: .5 }), ga = new THREE.ConeGeometry(.0065, .024, 10); ga.rotateX(Math.PI / 2 + .22); const gaga = new THREE.Mesh(ga, m({ color: 0xb98c80, roughness: .45 })); gaga.position.set(0, -.002, .017); const mum = new THREE.Mesh(new THREE.SphereGeometry(.0062, 10, 8), m({ color: 0xefe9e2 })); mum.scale.set(1, .75, 1.1); mum.position.set(0, .0035, .010); B.add(gaga, mum); for (const s of [1, -1]) { const h = new THREE.Mesh(new THREE.SphereGeometry(.0062, 12, 10), m({ color: 0xb4532a, roughness: .3 })), y = new THREE.Mesh(new THREE.SphereGeometry(.0050, 12, 10), m({ color: 0x0b0808, roughness: .08 })); h.position.set(s * .0218, .006, -.010); h.scale.x = .55; y.position.set(s * .0236, .006, -.0098); y.scale.x = .55; B.add(h, y) } g.add(B);
    /* ayaklar */
    const A = this.ayak = new THREE.Group(), tuy = m({ color: 0xd4d0c8 }); for (const s of [1, -1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.0042, .0036, .05, 8), pem); b.position.set(s * .021, -.077, .002); A.add(b); const bt = new THREE.Mesh(new THREE.SphereGeometry(.018, 12, 10), tuy); bt.scale.set(.8, 1.15, .95); bt.position.set(s * .022, -.049, -.001); A.add(bt); for (const [a, l] of [[-.45, .032], [0, .037], [.45, .032], [Math.PI, .018]]) { const p = new THREE.Mesh(new THREE.CapsuleGeometry(.0029, l, 3, 6).rotateX(Math.PI / 2).translate(0, 0, l / 2), pem); p.rotation.y = a; p.position.set(s * .021, -.1005, .004); A.add(p) } } g.add(A);
    g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false } }); this.taban = .104 * boy; this.boy = boy; this.kur(0);
  }
  /* A: kanadın kalkış açısı, k: kapalılık 0-1 */
  kur(A) {
    const k = this.k, u = 1 - k, P = this.gG.attributes.position.array, bob = this.bob || 0; const C = [], ek = Math.sin(this.bak) * .006 * k; let o = 0; for (let i = 0; i < HN; i++) { const a = DUR[i], b = UC[i], w = clamp((i - 6) / 4); C.push([mix(a[0], b[0], u) + bob * w * .012, mix(a[1], b[1], u) - bob * w * .006, mix(a[2], b[2], u), mix(a[3], b[3], u), w * ek]) }
    /* halkalar omurgaya dik durur: boyun yukarı kıvrılınca incelmez */
    for (let i = 0; i < HN; i++) { const a = C[Math.max(0, i - 1)], b = C[Math.min(HN - 1, i + 1)], c = C[i], tz = b[0] - a[0], ty = b[1] - a[1], l = Math.hypot(tz, ty) || 1; for (let j = 0; j <= SEG; j++) { const q = j / SEG * 6.28318, h = Math.cos(q) * c[3] * (Math.cos(q) < 0 ? 1.04 : 1); P[o++] = c[4] + Math.sin(q) * c[2]; P[o++] = c[1] + h * tz / l; P[o++] = c[0] - h * ty / l } } this.gG.attributes.position.needsUpdate = true; this.gG.computeVertexNormals();
    this.bas.position.set(Math.sin(this.bak) * .005 * k, mix(.1375, .040, u) - bob * .006, mix(.1275, .181, u) + bob * .012); this.bas.rotation.set(0, this.bak * k, 0);
    const K = this.kG.attributes.position.array; o = 0; const S = V(.036, .022, .045), y1 = V(), r = V(), d = V(), n = V(), e = V(), p = V(), A2 = A * .72 - .10 + .35 * Math.max(0, -this.Ah || 0);
    for (const sx of [1, -1]) for (const T of TUY) {
      /* açık: omuz, bilek, uç. kapalı: hepsi yanda geriye bakar */
      const ca = Math.cos(A), sa = Math.sin(A), cb = Math.cos(A2), sb = Math.sin(A2), bw = .125, bh = .125, kat = T.t > 3 ? .030 : T.t > 1 ? .015 : 0; let rx, ry, rz, dx, dy, dz;
      if (T.t === 0 || T.t === 2) { const q = T.u; rx = S.x + bw * ca + bh * q * cb; ry = S.y + bw * sa + bh * q * sb; rz = S.z + .030 - .035 * q * q; const h = mix(.30, 1.42, q); dx = Math.sin(h) * cb; dy = Math.sin(h) * sb; dz = -Math.cos(h) } else { const q = T.t === 4 ? T.u * 1.9 : T.u; if (q > 1) { const w = q - 1; rx = S.x + bw * ca + bh * w * cb; ry = S.y + bw * sa + bh * w * sb; rz = S.z + .030 - .035 * w * w } else { rx = S.x + bw * q * ca - .012; ry = S.y + bw * q * sa; rz = S.z + .030 * q } const h = mix(-.06, .28, Math.min(1, q)) + (q > 1 ? (q - 1) * .7 : 0); dx = Math.sin(h) * ca; dy = Math.sin(h) * sa; dz = -Math.cos(h) }
      const nx = T.t === 0 || T.t === 2 ? -sb : -sa, ny = T.t === 0 || T.t === 2 ? cb : ca;
      /* kapalı hal */
      const q = T.u, el = T.t === 0 || T.t === 2, kz = el ? mix(.012, -.030, q) + (T.t === 2 ? .045 : 0) : T.t === 4 ? mix(-.005, .080, q) : mix(-.020, .055, q) + (T.t === 3 ? .022 : 0), ky = el ? mix(-.006, .010, q) - .008 : T.t === 4 ? mix(.040, .016, q) : mix(.040, .000, q), dis = T.t === 4 ? .0078 : T.t === 3 ? .0055 : T.t === 1 ? .0025 : 0;
      const gx = Math.sqrt(Math.max(.0004, 1 - ((ky - .004) / .064) ** 2)) * .058 * (kz > .06 ? 1 - (kz - .06) * 9 : kz < -.03 ? 1 + (kz + .03) * 3.4 : 1) + dis; r.set(mix(rx, gx, k), mix(ry, ky, k), mix(rz, kz, k)); d.set(mix(dx, -.20 - (el ? .10 : 0), k), mix(dy, el ? -.07 : -.10, k), mix(dz, -1, k)).normalize(); n.set(mix(nx, .82, k), mix(ny, .57, k), 0).normalize(); if (kat) r.addScaledVector(n, u * (T.t > 3 ? .006 : .0035)); else if (T.t === 1) r.addScaledVector(n, u * .0012);
      e.crossVectors(n, d).normalize(); const L = T.L * (T.t === 0 ? mix(1, .92, k) : 1), egr = u * (T.t === 0 ? .20 : .06) * -(this.Ah || 0); for (let i = 0; i < KN; i++) { const v = i / (KN - 1), w = T.g * Math.sqrt(Math.max(.02, 1 - Math.pow(v, 5))) * (.72 + .28 * Math.sin(v * 2.6)) * mix(1, .92, k); for (let s = -1; s <= 1; s++) { p.copy(r).addScaledVector(d, L * v).addScaledVector(e, w * s).addScaledVector(n, egr * L * v * v + (s ? 0 : .0016) - k * .10 * L * v * v); K[o++] = p.x * sx; K[o++] = p.y; K[o++] = p.z } }
    }
    /* kuyruk yelpazesi: konarken ve kalkarken açılır */
    const ya = mix(.10, .055, k) + .07 * (this.fren || 0), eg = mix(.02, -.10, k) - .5 * (this.fren || 0); for (let i = 0; i < 11; i++) { const s0 = i - 5, a = s0 * ya, L = .128 - .0009 * s0 * s0; for (let j = 0; j < KN; j++) { const v = j / (KN - 1), w = .0125 * (.75 + .55 * v) * Math.sqrt(Math.max(.03, 1 - Math.pow(v, 7))); for (let s = -1; s <= 1; s++) { const l = L * v, x = Math.sin(a) * l + Math.cos(a) * w * s, z = -.092 - Math.cos(a) * l; K[o++] = x; K[o++] = -.002 - Math.abs(s0) * .0012 + eg * l + (s ? 0 : .001) - .0006 * i * 0; K[o++] = z } } }
    this.kG.attributes.position.needsUpdate = true; this.kG.computeVertexNormals(); this.ayak.rotation.x = u * 1.25; this.ayak.position.set(0, u * -.030, u * -.012); this.ayak.scale.setScalar(1);
  }
  kon(p, yaw) { this.pos.copy(p); this.yaw = yaw; this.hal = 'dur'; this.k = 1; this.g.visible = true; this.t = 0; this.pit = this.rol = 0; this.fren = 0 }
  /* hedefe uçar; varınca konar. yol: [p0, p1, p2, p3] eğrisi, sure: saniye */
  uc(hedef, sure, tepe = 3, yan = 0, konsun = true) { const a = this.pos.clone(), b = hedef.clone(), d = b.clone().sub(a), s = V(-d.z, 0, d.x).normalize().multiplyScalar(yan); this.eg = new THREE.CubicBezierCurve3(a, a.clone().addScaledVector(d, konsun ? .22 : .03).add(V(0, tepe, 0)).add(s), a.clone().addScaledVector(d, .74).add(V(0, tepe * (konsun ? .9 : 1.6), 0)).add(s), b); this.sure = sure; this.t = 0; this.hal = 'uc'; this.konsun = konsun; this.g.visible = true }
  gizle() { this.g.visible = false; this.hal = 'yok' }
  /* konduğu yerin üstünde kanat çırparak döner, uzaktan kuş olduğu belli olur. don(false) yerine indirir */
  don(v) { if (v && this.hal === 'dur') { this.hal = 'don'; this.t = 0; this.e = 0; this.ev = this.pos.clone(); this.da = this.yaw - Math.PI / 2 } this.dn = v }
  adim(dt, saat) {
    if (!this.g.visible) return; this.t += dt; const m = x => 1 - Math.exp(-dt * x);
    if (this.hal === 'don') {
      this.e = clamp(this.e + (this.dn ? dt / 1.3 : -dt / 1.1)); const e = us(this.e); this.da += dt * 1.5 * (.35 + .65 * e); const r = 1.7 * e * (this.buyuk || 1); this.pos.set(this.ev.x + Math.cos(this.da) * r, this.ev.y + e * (1.5 + .35 * Math.sin(this.t * 1.3)) * (this.buyuk || 1), this.ev.z + Math.sin(this.da) * r);
      this.yaw += wrap(-this.da - this.yaw) * m(6); this.rol = mix(this.rol || 0, .42 * e, m(4)); this.pit = mix(this.pit || 0, -.12 * (1 - e), m(6)); this.fren = 1 - e; this.k += ((this.dn || e > .1 ? 0 : 1) - this.k) * m(12); this.f += dt * 4.2; const c = this.f * 6.283; this.Ah = Math.sin(c); this.kur(.18 + Math.cos(c) * .85); if (!this.dn && this.e <= 0) { this.hal = 'dur'; this.t = 0; this.pos.copy(this.ev) }
    } else if (this.hal === 'uc') {
      const u0 = Math.min(1, this.t / this.sure), u = this.konsun ? (u0 < .12 ? u0 * u0 / .24 : u0 > .85 ? 1 - (1 - u0) ** 2 / .3 : u0 - .06) : u0 * (.35 + .65 * u0), uu = this.konsun ? clamp(u / .985) : u, p = this.eg.getPoint(uu), t = this.eg.getTangent(Math.min(.999, uu + .001)), son = this.konsun ? clamp((this.sure - this.t) / .9) : 1, kal = clamp(this.t / .8);
      this.pos.copy(p); if (Math.hypot(t.x, t.z) > .05) { const h = Math.atan2(t.x, t.z), d = wrap(h - this.yaw); this.yaw += d * m(7); this.rol = mix(this.rol || 0, -d * 1.1, m(4)) } this.fren = Math.max(1 - son, (1 - kal) * .8); this.pit = mix(this.pit || 0, -Math.asin(clamp(t.y * .5 + .5) * 2 - 1) * .6 - (1 - son) * .75 - (1 - kal) * .5, m(8)); this.k += ((son < .06 ? 1 : 0) - this.k) * m(son < .06 ? 14 : 16);
      this.f += dt * mix(8.2, 6, kal) * (1 + .25 * (1 - son)); const c = this.f * 6.283, suz = this.konsun ? clamp((Math.sin(this.t * 1.7 - 1) - .72) * 5) * son * kal : 0, gen = mix(.98, .62, kal) * (1 + .35 * (1 - son)) * (1 - suz); this.Ah = Math.sin(c) * (1 - suz); this.kur(mix(.16 + Math.cos(c) * gen, .14, suz)); if (this.konsun && this.t >= this.sure) { this.hal = 'dur'; this.t = 0; this.pos.copy(this.eg.v3); this.vardi?.() }
    } else {
      this.k += (1 - this.k) * m(9); this.pit = mix(this.pit || 0, 0, m(10)); this.rol = mix(this.rol || 0, 0, m(10)); this.fren = mix(this.fren || 0, 0, m(5)); this.Ah = 0; /* başını sık sık, küçük hareketlerle çevirir */
      if ((this.bakT -= dt) <= 0) { this.bakT = .5 + Math.random() * 1.5; this.bakH = this.ilgi !== undefined && Math.random() < .6 ? Math.max(-1.3, Math.min(1.3, this.ilgi)) : (Math.random() - .5) * 2.0 } this.bak += (this.bakH - this.bak) * m(16); this.bob = this.ot > 0 ? .5 + .5 * Math.sin(saat * 9) : (this.bob || 0) * (1 - m(8)); this.ot = Math.max(0, (this.ot || 0) - dt); this.kur(.1 * (1 - this.k));
    }
    const by = this.buyuk || 1; this.g.scale.setScalar(this.boy * by); this.ak.emissiveIntensity = .05 + .42 * clamp((by - 1) / 1.5); this.g.position.copy(this.pos); this.g.position.y += this.taban * by; this.g.rotation.set(this.pit || 0, this.yaw, this.rol || 0, 'YXZ'); if (this.hal === 'dur') this.g.position.y += .0015 * Math.sin(saat * 5);
  }
}
