// 21. bölümün parçaları: balıkçı köyünün evleri (kepenkli pencereler), kayıklar, kapaklı büyük fenerler, korsanların kablolu salı.
import * as T from 'three'
import {Yap} from './ev.js'
import {fbm} from './dunya.js'
import {rasgele, us, aradaSaydam} from './orman.js'
import {alevMat} from './kar.js'
import {PI, V, YA, mix, gecici} from './yapi9.js'
import {HAFIF, birlestir} from './telefon.js'
import {DOKU} from './bolum8.js'
import {hazir} from './hazir.js'
const {sin, cos, abs, hypot, max, min} = Math
const M4 = () => new T.Matrix4()
export const ek = (g, e, x = 0, y = 0, z = 0) => { g.add(e); e.position.set(x, y, z); return e }
export const grup = (g, x = 0, y = 0, z = 0) => ek(g, new T.Group(), x, y, z)
export const parca = (g, geo, m, x = 0, y = 0, z = 0) => { const e = ek(g, new T.Mesh(geo, m), x, y, z); e.castShadow = e.receiveShadow = true; return e }
/* a'dan b'ye yuvarlak çubuk */
export const sirik = (g, a, b, r, m, n = HAFIF ? 6 : 9, k = .92) => { const e = parca(g, new T.CylinderGeometry(r * k, r, a.distanceTo(b), n), m); e.position.lerpVectors(a, b, .5); e.quaternion.setFromUnitVectors(YA, b.clone().sub(a).normalize()); return e }
const clampU = v => max(0, min(1, v))
let HD; export const haleDoku = () => HD ||= (() => { const t = DOKU(128, 128, x => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(.35, 'rgba(255,255,255,.3)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128) }); t.kalici = 1; return t })()

/* ---------- köy evleri ---------- */
/* hepsi tek ağda birleşir; pencere camı ve kepenkler ayrı çoğaltılır, tek tek kapanabilir */
export class Koy {
  constructor(g, mat, yer) {
    this.g = grup(g); this.yer = yer; this.Y = new Yap(); this.P = []; this.kutular = []
    const S = o => gecici(new T.MeshStandardMaterial({roughness: .95, ...o}))
    this.siva = ['#cfc4ad', '#b9a98c', '#a9b2ad', '#c2a184'].map(c => S({map: mat.siva.map, bumpMap: HAFIF ? null : mat.siva.map, bumpScale: 3, color: c}))
    this.mat = mat; this.kepM = ['#35586a', '#5d3b2c', '#4c6650'].map(c => S({map: mat.tahta.map, color: c, roughness: .8}))
    this.kir = S({map: mat.kir.map, bumpMap: HAFIF ? null : mat.kir.bumpMap, bumpScale: 2, color: 0xa88c80, side: T.DoubleSide, roughness: .85})
    this.koyu = mat.koyu; this.tas = mat.tas; this.R = rasgele(2121)
  }
  /* x, z: ortası, yaw: ön yüzün baktığı yön, w x d taban, h saçak yüksekliği. kat: pencere sıraları, kapi: kapının yeri */
  ev(x, z, yaw, w, d, h, {renk = 0, kapi = -.2, kat = 1, baca = 1, kep = 0} = {}) {
    const {Y, R} = this, y0 = this.yer(x, z), A = M4().compose(V(x, y0, z), new T.Quaternion().setFromAxisAngle(YA, yaw), V(1, 1, 1)), siva = this.siva[renk], sg = HAFIF ? 1.3 : .6
    const yerine = g => g.applyMatrix4(A)
    /* duvar: elle sıvanmış gibi hafif dalgalı, tabanı toprağa gömülü */
    const duv = (m, W, H, D, X, Q, Z, dal, ol = .4) => { const g = new T.BoxGeometry(W, H, D, max(1, W / sg | 0), max(1, H / sg | 0), max(1, D / sg | 0)), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const a = p.getX(i) + X, b = p.getY(i) + Q, c = p.getZ(i) + Z; u.setXY(i, (abs(n.getX(i)) > .5 ? c : a) * ol, (abs(n.getY(i)) > .5 ? c : b) * ol); const f = k => (fbm(a * .8 + k + x, c * .8 + b * .7 + z, 2) - .5) * dal; p.setXYZ(i, a + f(3), b, c + f(9)) } g.computeVertexNormals(); Y.ekle(m, yerine(g)) }
    duv(siva, w, h, d, 0, h / 2, 0, .10); duv(this.tas, w + .16, 1.9, d + .16, 0, -.42, 0, .14, .5)
    /* üçgen alın ve kiremit dam: mahya ön yüze paralel */
    const cat = d * .36, sac = .42
    for (const s of [1, -1]) { const g = new T.BufferGeometry(), a = [[s * (w / 2 - .02), h - .05, d / 2], [s * (w / 2 - .02), h - .05, -d / 2], [s * (w / 2 - .02), h + cat - .06, 0]]; if (s < 0) a.reverse(); g.setAttribute('position', new T.Float32BufferAttribute(a.flat(), 3)); g.setAttribute('uv', new T.Float32BufferAttribute(a.flatMap(q => [q[2] * .4, q[1] * .4]), 2)); g.computeVertexNormals(); Y.ekle(siva, yerine(g)) }
    const nx = HAFIF ? max(8, w * 3 | 0) : w * 7 | 0, eg = Math.atan2(cat, d / 2), L = hypot(cat, d / 2) + sac
    for (const s of [1, -1]) {
      const g = new T.PlaneGeometry(w + sac * 1.5, L, nx, HAFIF ? 2 : 6), p = g.attributes.position, u = g.attributes.uv
      for (let i = 0; i < p.count; i++) { const a = p.getX(i), t = .5 - p.getY(i) / L, s1 = t * L; p.setXYZ(i, a, h + cat + .07 - s1 * sin(eg) + .035 * abs(sin(a * 9)) + .05 * (fbm(a * .5 + x, s1 * .6 + z, 2) - .5), s * (s1 * cos(eg))); u.setXY(i, a * .5, s1 * .5) }
      if (s < 0) g.index.array.reverse(); g.computeVertexNormals(); Y.ekle(this.kir, yerine(g))
      /* saçak altı kirişleri */
      for (let i = 0, n = HAFIF ? 4 : max(4, w / .8 | 0); i < n; i++) Y.ekle(this.koyu, yerine(new T.BoxGeometry(.09, .11, sac + .34).rotateX(s * eg).translate(-w / 2 + .3 + i * (w - .6) / (n - 1), h - .07 - .5 * sac * sin(eg) + .05, s * (d / 2 + .1))))
    }
    Y.ekle(this.kir, yerine(new T.CylinderGeometry(.1, .1, w + sac * 1.4, 7).rotateZ(PI / 2).translate(0, h + cat + .09, 0)))
    if (baca) { const bx = w * (.18 + .2 * R()) * (R() < .5 ? 1 : -1), by = h + cat * .55; Y.ekle(this.tas, yerine(new T.BoxGeometry(.5, 1.5, .5).translate(bx, by + .55, -d * .2))); Y.ekle(this.tas, yerine(new T.BoxGeometry(.64, .12, .64).translate(bx, by + 1.32, -d * .2))) }
    /* köşe direkleri */
    for (const a of [1, -1]) Y.ekle(this.koyu, yerine(new T.BoxGeometry(.13, h, .13).translate(a * (w / 2 - .02), h / 2, d / 2 - .01)))
    /* kapı: kasa, kuşaklı tahta kanat, halka, eşik taşı */
    const kx = kapi === null ? null : kapi * w, zf = d / 2 + .04
    if (kx !== null) {
      for (const a of [1, -1]) Y.ekle(this.koyu, yerine(new T.BoxGeometry(.11, 2.02, .16).translate(kx + a * .5, 1.01, zf + .02))); Y.ekle(this.koyu, yerine(new T.BoxGeometry(1.24, .14, .2).translate(kx, 2.07, zf + .03)))
      for (let i = 0; i < 5; i++) Y.ekle(this.kepM[kep], yerine(new T.BoxGeometry(.178, 1.96, .06).translate(kx - .36 + i * .18, 1, zf + (i & 1 ? .012 : 0)))); for (const a of [.45, 1.55]) Y.ekle(this.koyu, yerine(new T.BoxGeometry(.88, .1, .04).translate(kx, a, zf + .05)))
      Y.ekle(this.mat.demir, yerine(new T.TorusGeometry(.055, .011, 6, 14).translate(kx + .3, 1.02, zf + .07))); Y.ekle(this.tas, yerine(new T.BoxGeometry(1.4, .2, .6).translate(kx, .0, zf + .26)))
    }
    /* pencereler */
    const pen = (a, b, yn) => { const on = yn === 0, s = yn === 2 ? -1 : 1, X = on ? a : s * (w / 2 + .03), Z = on ? d / 2 + .03 : a, r = on ? 0 : s * PI / 2, B = M4().makeRotationY(r).setPosition(X, b, Z); const k = (gw, gh, gd, ax, ay, az) => Y.ekle(this.koyu, yerine(new T.BoxGeometry(gw, gh, gd).translate(ax, ay, az).applyMatrix4(B))); for (const q of [1, -1]) { k(.07, .98, .1, q * .39, 0, .02); k(.86, .07, .1, 0, q * .46, .02) } k(.035, .9, .05, 0, 0, .04); k(.72, .035, .05, 0, .05, .04); k(1, .07, .2, 0, -.5, .06); this.P.push({M: A.clone().multiply(B), kep, kap: 0, hedef: 0, isik: 1}) }
    for (let q = 0; q < kat; q++) { const b = 1.45 + q * 2.25; for (let i = 0, n = max(1, (w - .8) / 1.9 | 0); i < n; i++) { const a = -w / 2 + (i + .5) * w / n; if (q === 0 && kx !== null && abs(a - kx) < 1.35) continue; pen(a, b, 0) } if (d > 4.4) { pen(-.6, b, 1); pen(.5, b, 2) } }
    this.kutular.push({x, z, y: y0, s: sin(yaw), c: cos(yaw), w: w / 2 + .08, d: d / 2 + .08, h: h + cat}); return {x, z, y: y0, yaw, w, d, h}
  }
  bit() {
    this.Y.kur(this.g); for (const e of this.g.children) if (HAFIF) e.castShadow = false
    const n = this.P.length, cg = new T.PlaneGeometry(.72, .86), km = this.kepM
    this.cam = new T.InstancedMesh(cg, gecici(new T.MeshBasicMaterial({color: 0xffffff})), n); this.cam.userData.ince = 1; this.cam.frustumCulled = false; this.g.add(this.cam)
    /* kepenk kanadı: menteşesi x = 0'da, çıtaları üzerinde */
    const Y = new Yap(), one = new T.Group(); for (let i = 0; i < 3; i++) Y.ekle(km[0], new T.BoxGeometry(.118, .9, .03).translate(.064 + i * .121, 0, 0)); for (const a of [.28, -.28]) Y.ekle(km[0], new T.BoxGeometry(.35, .07, .022).translate(.185, a, .024)); Y.kur(one)
    const kg = one.children[0].geometry; this.kep = new T.InstancedMesh(kg, gecici(new T.MeshStandardMaterial({map: this.mat.tahta.map, roughness: .8})), n * 2); this.kep.castShadow = !HAFIF; this.kep.receiveShadow = true; this.kep.frustumCulled = false; this.kep.userData.ince = 1; this.g.add(this.kep)
    this.P.forEach((p, i) => { const c = km[p.kep].color; this.kep.setColorAt(i * 2, c); this.kep.setColorAt(i * 2 + 1, c); this.cam.setMatrixAt(i, p.M.clone().multiply(M4().makeTranslation(0, 0, .012))); p.p = V().setFromMatrixPosition(p.M); this.yaz(i) })
    /* uzaktan pencere ışıkları */
    const ps = [], cs = []; for (const p of this.P) { const q = V(0, 0, .3).applyMatrix4(p.M); ps.push(q.x, q.y, q.z); cs.push(1, .74, .40) } const pg = new T.BufferGeometry(); pg.setAttribute('position', new T.Float32BufferAttribute(ps, 3)); pg.setAttribute('color', new T.Float32BufferAttribute(cs, 3))
    this.uzak = new T.Points(pg, gecici(new T.PointsMaterial({map: haleDoku(), size: 4.2, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false}))); this.uzak.frustumCulled = false; this.g.add(this.uzak)
  }
  yaz(i) {
    const p = this.P[i], m = M4(), a = p.kap * PI * .985; for (const s of [0, 1]) { /* açıkken duvara yaslı, kapanınca camın önünde */ const q = s ? 1 : -1; m.makeRotationY(s ? a : PI - a).setPosition(q * .385, 0, .075 + .02 * s); this.kep.setMatrixAt(i * 2 + s, p.M.clone().multiply(m)) } this.kep.instanceMatrix.needsUpdate = true
    const k = p.isik * (1 - us(.72, .98, p.kap)); this.cam.setColorAt(i, new T.Color(.018 + 1.25 * k, .022 + .74 * k, .035 + .30 * k)); this.cam.instanceColor.needsUpdate = true; if (this.uzak) { const c = this.uzak.geometry.attributes.color; c.setXYZ(i, k, .74 * k, .40 * k); c.needsUpdate = true }
  }
  adim(dt) { this.P.forEach((p, i) => { if (p.kap === p.hedef) return; const d = p.hedef - p.kap, v = dt * 1.7; p.kap = abs(d) < v ? p.hedef : p.kap + Math.sign(d) * v; this.yaz(i) }) }
  carp(m, r = .3) { for (const k of this.kutular) { const X = m.x - k.x, Z = m.z - k.z; if (abs(X) + abs(Z) > 12) continue; const a = X * k.c - Z * k.s, b = X * k.s + Z * k.c, W = k.w + r, D = k.d + r; if (abs(a) >= W || abs(b) >= D) continue; let p = a, q = b; if (W - abs(a) < D - abs(b)) p = Math.sign(a || 1) * W; else q = Math.sign(b || 1) * D; m.x = k.x + p * k.c + q * k.s; m.z = k.z - p * k.s + q * k.c } }
}

/* ---------- balıkçı kayığı ---------- */
/* boyuna kaburgalardan örülen gövde: bindirme kaplamalı, baş ve kıç yükselir. Burun +z */
export function kayik(g, B, {L = 6.2, en = 1.05, renk = [0xd8d2c0, 0x2f5f7a, 0x8a4a34], direk = 1, kurek = 1} = {}) {
  const K = grup(g), M = (c, o) => gecici(new T.MeshStandardMaterial({roughness: .85, color: c, map: B.T.tahta, ...o})), ns = HAFIF ? 16 : 26, nj = 7, P = [], U = [], C = [], I = [], bo = new T.Color(renk[0]), se = new T.Color(renk[1]), al = new T.Color(renk[2])
  const gen = t => en * Math.pow(max(0, 1 - Math.pow(abs(t), 2.5)), .72), us9 = t => .62 + .34 * t * t + (t > 0 ? .16 * t * t * t : 0), alt = t => -.56 + .66 * Math.pow(abs(t), 5)
  for (let i = 0; i <= ns; i++) { const t = i / ns * 2 - 1, b = gen(t), y1 = us9(t), y0 = alt(t); for (const s of [-1, 1]) for (let j = 0; j <= nj; j++) for (const e of [0, 1]) { const u = min(1, (j + e * .999) / (nj + 1)), q = Math.pow(u, .52) * (.97 + (1 - e) * .035); P.push(s * b * q, mix(y0, y1, Math.pow(u, 1.25)), t * L / 2 + .12 * u * Math.sign(t) * t * t); U.push(t * L * .5, u * 2 + j * .31); const c = j === nj ? se : j === nj - 1 ? bo : j < 3 ? al : bo; C.push(c.r, c.g, c.b) } }
  const sat = (nj + 1) * 2, sut = sat * 2; for (let i = 0; i < ns; i++) for (let s = 0; s < 2; s++) for (let j = 0; j < sat - 1; j++) { const a = i * sut + s * sat + j, b = a + sut; s ? I.push(a, a + 1, b, a + 1, b + 1, b) : I.push(a, b, a + 1, a + 1, b, b + 1) }
  const G = new T.BufferGeometry(); G.setAttribute('position', new T.Float32BufferAttribute(P, 3)); G.setAttribute('uv', new T.Float32BufferAttribute(U, 2)); G.setAttribute('color', new T.Float32BufferAttribute(C, 3)); G.setIndex(I); G.computeVertexNormals(); const gv = parca(K, G, M(0xffffff, {vertexColors: true, side: T.DoubleSide}))
  const tah = M(0x8a6a48), koyu = M(0x4a3626), sus = grup(K)
  for (const s of [-1, 1]) { const c = new T.CatmullRomCurve3(Array.from({length: 13}, (_, i) => { const t = i / 6 - 1; return V(s * gen(t) * 1.01, us9(t) + .01, t * L / 2 + .12 * Math.sign(t) * t * t) })); parca(sus, new T.TubeGeometry(c, HAFIF ? 16 : 30, .035, 6), koyu) }
  for (const t of [-1, 1]) parca(sus, new T.BoxGeometry(.09, us9(t) - alt(t) + .22, .14), koyu, 0, (us9(t) + alt(t)) / 2 + .1, t * (L / 2 + .09))
  { /* döşeme: gövdenin içini uçtan uca kapatan tek yüzey, su görünmez; üstünde derz payları */
    const y = .045, e = t => { const o = (y - alt(t)) / (us9(t) - alt(t)); return gen(t) * Math.pow(clampU(Math.pow(clampU(o), .8)), .52) * .985 }, p = [], u = [], ix = [], n = 30; for (let i = 0; i <= n; i++) { const t = (i / n * 2 - 1) * .985, w = e(t), z = t * L / 2 + .12 * Math.sign(t) * t * t * .3; p.push(-w, y, z, w, y, z); u.push(z * .5, 0, z * .5, w); if (i < n) { const q = i * 2; ix.push(q, q + 2, q + 1, q + 1, q + 2, q + 3) } }
    const d = new T.BufferGeometry(); d.setAttribute('position', new T.Float32BufferAttribute(p, 3)); d.setAttribute('uv', new T.Float32BufferAttribute(u, 2)); d.setIndex(ix); d.computeVertexNormals(); parca(K, d, M(0x6f5439, {side: T.DoubleSide})).castShadow = false
    for (const x of [-.42, -.14, .14, .42]) parca(sus, new T.BoxGeometry(.255 * en, .03, L * .66), tah, x * en, y + .015, 0)
    for (const t of kurek ? [-.5, .05, .55] : [.05, .6]) parca(sus, new T.BoxGeometry(gen(t) * 1.9, .05, .26), tah, 0, .36, t * L / 2)
    for (let i = -4; i <= 4; i++) { const t = i / 5.1; for (const s of [-1, 1]) sirik(sus, V(s * gen(t) * .80, .05, t * L / 2), V(s * gen(t) * .965, us9(t) - .03, t * L / 2), .022, koyu, 5) } }
  /* direk ve sarılmış yelken: dik durur, kürekçinin başına değmez */
  if (direk) { sirik(sus, V(0, 0, L * .2), V(0, 3.1, L * .19), .05, koyu); const y = sirik(sus, V(.09, 1.15, L * .2), V(.06, 2.85, L * .19), .10, M(0x94886f, {map: null}), 9); y.scale.x = 1.2; sirik(sus, V(-.05, 2.9, L * .21), V(.25, 1.0, L * .21), .026, koyu) }
  /* kürekler: ıskarmozda döner, sapı içeride, palası suda */
  K.otur9 = .05 * L / 2; K.kurek = []; if (kurek) for (const s of [1, -1]) { const z = K.otur9 - .52, x = s * (gen(z / (L / 2)) + .03), y = us9(z / (L / 2)) + .07; sirik(sus, V(x, y - .14, z - .05), V(x, y + .05, z - .05), .014, koyu, 5); sirik(sus, V(x, y - .14, z + .05), V(x, y + .05, z + .05), .014, koyu, 5); const o = grup(K, x, y, z); parca(o, new T.CylinderGeometry(.021, .027, 2.75, 8).rotateX(PI / 2), tah, 0, 0, .45); parca(o, new T.BoxGeometry(.15, .022, .62), tah, 0, 0, 1.95); K.kurek.push(o) }
  /* ağ yığını */ { const a = parca(sus, new T.SphereGeometry(.42, 12, 7), M(0x6b6a4c, {map: B.T.kabuk}), .1, .13, -L * .36); a.scale.set(1.1, .5, 1.2) }
  birlestir(sus, () => false); K.userData.ince = 1; K.traverse(e => { e.userData.ince = 1 }); K.boy = L; K.en = en; return K
}

/* ---------- kapaklı büyük fener ---------- */
export class KoyFener {
  constructor(g, {renk = 0xffb050, cam = 0xffe2b0, U, demir, isik = 1}) {
    const G = this.g = grup(g), m = demir, yum = HAFIF ? 8 : 14; this.renk = new T.Color(renk); this.v = 0; this.h = 0; this.kap = 1; this.kapH = 1
    parca(G, new T.CylinderGeometry(.15, .17, .05, 6), m, 0, -.20, 0); parca(G, new T.CylinderGeometry(.05, .07, .09, yum), m, 0, -.14, 0)
    for (let i = 0; i < 6; i++) { const a = i * PI / 3; sirik(G, V(.148 * sin(a), -.18, .148 * cos(a)), V(.138 * sin(a), .17, .138 * cos(a)), .0085, m, 5, 1) } for (const y of [-.05, .09]) { const t = parca(G, new T.TorusGeometry(.145, .006, 4, 6), m, 0, y, 0); t.rotation.set(PI / 2, 0, PI / 6) }
    this.cm = gecici(new T.MeshStandardMaterial({color: cam, transparent: true, opacity: .34, roughness: .15, emissive: renk, emissiveIntensity: 0, depthWrite: false, side: T.DoubleSide})); parca(G, new T.CylinderGeometry(.128, .136, .34, 6, 1, true), this.cm, 0, -.005, 0).castShadow = false
    /* kapak: arka kenarından menteşeli çatı */ const K = this.K = grup(G, 0, .175, -.14); const c = parca(K, new T.ConeGeometry(.185, .15, 6), m, 0, .075, .14); c.rotation.y = PI / 6; parca(K, new T.CylinderGeometry(.03, .045, .06, 8), m, 0, .165, .14); const h = parca(K, new T.TorusGeometry(.045, .009, 6, 14), m, 0, .225, .14); void h; this.dil = parca(K, new T.BoxGeometry(.035, .085, .016), m, 0, -.015, .298)
    this.alev = new T.Mesh(new T.PlaneGeometry(.1, .2).translate(0, .1, 0), alevMat(U)); this.alev.position.y = -.10; this.alev.renderOrder = 7; G.add(this.alev)
    this.fitil = parca(G, new T.CylinderGeometry(.011, .011, .05, 6), gecici(new T.MeshStandardMaterial({color: 0x2a2018})), 0, -.085, 0)
    this.hale = new T.Sprite(gecici(new T.SpriteMaterial({map: haleDoku(), color: renk, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false, opacity: 0}))); this.hale.scale.setScalar(2.4); G.add(this.hale)
    if (isik && !HAFIF) { this.l = new T.PointLight(renk, 0, 17, 1.35); this.l.position.y = .05; G.add(this.l) }
    /* yerdeki ışık lekesi */ this.leke = new T.Mesh(new T.PlaneGeometry(9, 9).rotateX(-PI / 2), gecici(new T.MeshBasicMaterial({map: haleDoku(), color: renk, transparent: true, opacity: 0, depthWrite: false, blending: T.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -3}))); this.leke.renderOrder = 2; g.add(this.leke); G.traverse(e => { e.userData.ince = 1 })
  }
  get p() { return this.g.getWorldPosition(V()) }
  adim(dt, t, yerY) { this.v += (this.h - this.v) * (1 - Math.exp(-dt * (this.h > this.v ? 4 : 9))); this.kap += (this.kapH - this.kap) * (1 - Math.exp(-dt * 7)); this.K.rotation.x = -1.25 * this.kap; const k = this.v * (.93 + .07 * sin(t * 11) * sin(t * 6.3)); this.alev.visible = k > .02; this.alev.material.uniforms.k.value = k; this.cm.emissiveIntensity = .9 * k; this.cm.color.copy(this.c0 ||= this.cm.color.clone()).multiplyScalar(.3 + .7 * min(1, this.v)); this.hale.material.opacity = .62 * k; this.hale.visible = this.leke.visible = k > .01; this.leke.material.opacity = .20 * k; if (this.l) this.l.intensity = 16 * k; const p = this.g.position; this.leke.position.set(p.x, yerY + .05, p.z) }
}

/* ---------- korsanların salı ---------- */
/* ağırlığı tomruklarda, iki ucunda makaralı direk: boğazı geçen kablo makaraların içinden geçer. +z köye bakar */
export class Sal {
  constructor(g, S) {
    const {B} = S, G = this.g = grup(g), R = rasgele(85), M = (c, o) => gecici(new T.MeshStandardMaterial({roughness: .92, color: c, ...o})), kut = M(0x8d7358, {map: B.T.kabuk}), tah = M(0x9a7c56, {map: B.T.tahta, normalMap: HAFIF ? null : B.T.tahta_n}), koyu = M(0x5b4630, {map: B.T.tahta}), ip = M(0xb19a6a), dm = this.dm = M(0x3d3b3a, {metalness: .55, roughness: .5})
    const sb = this.sb = grup(G); this.ust = .62
    for (let i = 0; i < 7; i++) { const x = -1.53 + i * .51, r = .235 + R(.03), g9 = new T.CylinderGeometry(r, r * 1.05, 5.1 + R(.35), HAFIF ? 8 : 14, 6).rotateX(PI / 2), p = g9.attributes.position; for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * (1 + .05 * sin(p.getZ(k) * 3 + i)), p.getY(k) * (1 + .05 * cos(p.getZ(k) * 2.3 + i)), p.getZ(k)); g9.computeVertexNormals(); parca(sb, g9, kut, x, .27, R(-.08, .08)) }
    for (let i = 0; i < 15; i++) { const e = parca(sb, new T.BoxGeometry(3.5 + R(-.08, .1), .05, .30), tah, R(-.03, .03), .595 + R(-.006, .006), -2.24 + i * .32); e.rotation.y = R(-.012, .012) }
    for (const z of [-1.9, 0, 1.9]) for (let i = 0; i < 4; i++) { const t = parca(sb, new T.TorusGeometry(.29, .022, 5, 12), ip, -1.28 + i * .86, .30, z + R(-.1, .1)); t.rotation.y = R(-.1, .1); t.visible = z !== 0 }
    /* korkuluk direkleri ve ipleri; iki uçta tahta köprünün genişliği açık */
    const D = [[-1.66, -2.3], [-1.66, -.8], [-1.66, .8], [-1.66, 2.3], [1.66, -2.3], [1.66, -.8], [1.66, .8], [1.66, 2.3], [-.72, 2.3], [.72, 2.3], [-.72, -2.3], [.72, -2.3]]; for (const [x, z] of D) sirik(sb, V(x, .58, z), V(x, 1.5, z), .045, koyu)
    const ipc = (a, b, s = .05) => { const c = new T.QuadraticBezierCurve3(a, a.clone().add(b).multiplyScalar(.5).add(V(0, -s * 2, 0)), b); parca(sb, new T.TubeGeometry(c, 8, .016, 5), ip) }; for (const y of [1.42, 1.05]) { for (const s of [-1, 1]) { for (const [a, b] of [[-2.3, -.8], [-.8, .8], [.8, 2.3]]) ipc(V(s * 1.66, y, a), V(s * 1.66, y, b)); for (const e of [-2.3, 2.3]) ipc(V(s * 1.66, y, e), V(s * .72, y, e), .02) } }
    /* makara direkleri: kablonun yüksekliği KAB */
    this.makara = []; for (const z of [-1.75, 1.75]) { sirik(sb, V(1.62, .3, z), V(1.66, 2.86, z), .08, koyu); sirik(sb, V(1.60, .62, z - Math.sign(z) * .95), V(1.66, 2.2, z - Math.sign(z) * .06), .05, koyu); parca(sb, new T.BoxGeometry(.34, .09, .14), koyu, 1.76, 2.82, z); const m = grup(G, 1.86, 2.60, z); parca(m, new T.TorusGeometry(.105, .032, 7, 18).rotateY(PI / 2), dm); for (let i = 0; i < 4; i++) { const a = i * PI / 2; sirik(m, V(), V(0, .1 * sin(a), .1 * cos(a)), .012, dm, 5) } for (const s of [-1, 1]) parca(sb, new T.BoxGeometry(.02, .34, .1), dm, 1.86 + s * .07, 2.68, z); this.makara.push(m) }
    /* dümen: kıçta eksenli uzun kürek. kol oyuncuya uzanır */
    this.dum = grup(G, 0, 1.16, -2.38); sirik(this.dum, V(0, -.03, 1.16), V(0, -.14, -.9), .042, tah); parca(this.dum, new T.BoxGeometry(.05, .95, 1.1), tah, 0, -1.06, -1.05); sirik(this.dum, V(0, -.06, -.5), V(0, -.75, -1.0), .035, koyu); sirik(sb, V(0, .55, -2.38), V(0, 1.15, -2.38), .06, koyu)
    /* fren kolu: makarayı sıkan ip */
    this.fren = grup(G, 1.0, .62, -1.35); sirik(this.fren, V(), V(0, .92, 0), .03, koyu); parca(this.fren, new T.SphereGeometry(.05, 10, 8), dm, 0, .94, 0); parca(sb, new T.BoxGeometry(.24, .14, .3), koyu, 1.0, .66, -1.35)
    /* fener kancası, çan */
    sirik(sb, V(-1.3, .58, 2.0), V(-1.3, 2.02, 2.0), .05, koyu); sirik(sb, V(-1.3, 1.95, 2.0), V(-.86, 2.0, 2.05), .03, koyu); this.kanca = V(-.9, 1.94, 2.05)
    sirik(sb, V(1.3, 1.5, 2.3), V(1.3, 2.06, 2.3), .045, koyu); sirik(sb, V(1.3, 2.0, 2.3), V(1.66, 2.0, 2.3), .03, koyu); const C = this.can = grup(G, 1.55, 1.97, 2.3); parca(C, new T.LatheGeometry([[.0, 0], [.04, -.01], [.055, -.06], [.07, -.13], [.1, -.18], [.095, -.185], [.06, -.13], [.03, -.03]].map(a => new T.Vector2(...a)), 16), gecici(new T.MeshStandardMaterial({color: 0xb08a42, metalness: .7, roughness: .4, side: T.DoubleSide}))); parca(C, new T.SphereGeometry(.022, 8, 6), dm, 0, -.17, 0)
    { const v = hazir('wine_barrel_01'), b = new T.Box3().setFromObject(v), k = .78 / (b.max.y - b.min.y); v.scale.setScalar(k); ek(sb, v, -1.18, .62 - b.min.y * k, -.35); const t = parca(sb, new T.TorusGeometry(.19, .035, 6, 18), ip, 1.2, .66, .2); t.rotation.x = PI / 2; const u = parca(sb, new T.TorusGeometry(.15, .034, 6, 18), ip, 1.2, .72, .2); u.rotation.x = PI / 2 }
    birlestir(sb, () => false)
    /* tahta köprüler: [0] kalkış (-z), [1] varış (+z). a = 0 kalkık, 1 inik */
    this.kop = [-1, 1].map(s => { const q = grup(G, 0, .62, s * 2.42); for (let i = 0; i < 4; i++) parca(q, new T.BoxGeometry(.265, .05, 1.5), tah, -.405 + i * .27, 0, s * .75); for (const z of [.25, 1.25]) parca(q, new T.BoxGeometry(1.06, .05, .09), koyu, 0, .045, s * z); q.s = s; q.a = 0; return q })
    this.mandal = grup(G, .72, 1.36, -2.3); parca(this.mandal, new T.BoxGeometry(.07, .07, .34), dm, 0, 0, -.1)
    G.traverse(e => { e.userData.ince = 1; const m = e.material; if (m && (m.userData.birlesik || [koyu, tah, ip, dm].includes(m))) aradaSaydam(m) })
  }
  /* köprünün eğimi: inik ucu kıyının yüksekliğine değer */
  koprü() { }
  nokta(x, y, z) { return V(x, y, z).applyQuaternion(this.g.quaternion).add(this.g.position) }
}
