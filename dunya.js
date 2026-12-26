// Dağın kendisi: yığılıp kayan yükseklik alanı ve içindeki taş insanlar.
import * as THREE from 'three';
import { FP, joints, bones, pack, unpack, titret, NB } from './insan.js';
export const N = 201, HALF = 100, FN = 401, CAP = 760;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const hash = (i, k) => { const s = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return s - Math.floor(s) };
const n2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let a = x - i, b = z - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return (hash(i, j) * (1 - a) + hash(i + 1, j) * a) * (1 - b) + (hash(i, j + 1) * (1 - a) + hash(i + 1, j + 1) * a) * b };
export const fbm = (x, z, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * n2(x, z); x = x * 2.03 + 17; z = z * 2.03 + 5; a *= .5 } return s };
const NBR = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]].map(([a, b, d]) => [a + b * N, d]);

const SOZ = ['Az kalmıştı be', 'Annem haklıymış', 'Şuraya bir otursam dedim', 'Ben iyiyim siz devam edin', 'Çorap değişecektim daha', 'Üstüme basma kardeşim', 'Zirve nerede ya', 'Yarın diyete başlıyordum', 'Yağmur dinince çıkarız dediler', 'Dizim tutmuyor dedim, tuttu', 'Kahvem soğudu', 'Selfi çekiyordum'];
/* Dağın kat kat kaya duvarları: her duvarın geçidi başka yönde, yol dağı dolana dolana çıkar. r yarıçap, a geçit açısı, g geçidin yarı genişliği (m), h duvar yüksekliği */
export const KATLAR = [{ r: 51, a: .4, g: 6, h: 3.6 }, { r: 41, a: 2.9, g: 5, h: 4 }, { r: 31, a: 5.6, g: 4.4, h: 4.2 }, { r: 21.5, a: 2.1, g: 3.8, h: 4.2 }, { r: 12.5, a: 5.0, g: 3.2, h: 3.8 }];
const aci = v => Math.atan2(Math.sin(v), Math.cos(v)), gecit = (k, an) => { let m = Math.abs(aci(an - k.a)); if (k.b) for (const b of k.b) m = Math.min(m, Math.abs(aci(an - b))); return m }; /* en yakın geçide açı */
export const duvarR = (k, an) => k.r + 1.6 * Math.sin(an * 3 + k.a * 5) + .8 * Math.sin(an * 7 + k.a);
export const DIK = 2.1, YOL = 1.6; // DIK'ten dik yere yürünmez; yol haritası YOL'dan dik yere hiç girmez
/* parça parça hesabı bir kerede sonuna kadar yürütür */
const bitir = g => { let r; do r = g.next(); while (!r.done); return r.value };
export class World {
  constructor() {
    this.H = new Float32Array(N * N); this.F = new Float32Array(FN * FN); this.det = new Float32Array(FN * FN); this.moss = new Float32Array(FN * FN); this.tal = new Float32Array(N * N);
    this.inQ = new Uint8Array(N * N); this.q = []; this.st = []; this.peak = { x: 0, z: 0, h: 0 }; this.box = null; this.ev = null; this.sab = new Uint8Array(N * N);
    this.tex = new Float32Array(NB * 3 * 4 * CAP); this.free = [];
    for (let j = 0; j < FN; j++) for (let i = 0; i < FN; i++) {
      const x = i / 2 - HALF, z = j / 2 - HALF, r = 1 - Math.abs(2 * n2(x * .24 + 40, z * .24 + 9) - 1), r2 = 1 - Math.abs(2 * n2(x * .7 + 3, z * .7) - 1);
      this.det[j * FN + i] = .95 * (r * r - .45) * fbm(x * .1 + 5, z * .1, 2) * 1.5 + .16 * (r2 * r2 - .4) + .12 * (n2(x * 1.6, z * 1.6) - .5); this.moss[j * FN + i] = fbm(x * .16 + 30, z * .16 + 12, 3) * 2 - .95;
    }
  }
  /* kat: kaya katları (b: aynı duvardaki öbür geçitlerin açıları), kay: dağın biçimini değiştiren kayma, boy/us/gen: koninin yüksekliği, sivriliği, yarıçapı */
  base(big, { kat = KATLAR, kay = 0, boy = 30, us = 1.2, gen = 58 } = {}) { this.kat = big ? kat : []; this.kay = kay; this.bic = boy === 30 && us === 1.2 && gen === 58 ? null : { boy, us, gen };
    this.ev = this.koy = this.hedef = this.engel = null; this.pur = 1; /* pur: ince pürüz, çölde az */ this.sab.fill(0); this.big = big; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = i - HALF, z = j - HALF; this.tal[j * N + i] = .86 + .34 * n2(x * .13 + 7, z * .13) + .12 * Math.sin(Math.atan2(z, x) * 5) }
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i - HALF, z = j - HALF, r = Math.hypot(x, z), an = Math.atan2(z, x), sea = clamp((r - 80 - 5 * Math.sin(an * 3) - 4 * n2(an * 4 + 9, 1)) / 11);
      let h = 1.6 + .8 * n2(x * .08, z * .08) - 6 * sea * sea;
      if (big) { const w = gen + 5 * Math.sin(an * 3 + 1) + 3 * Math.sin(an * 7), u = clamp(1 - r / w); h += boy * Math.pow(u, us) + 2.4 * Math.sin(u * 3.14) * (fbm(x * .07 + 3 + kay, z * .07) * 2 - 1) } else { const u = clamp(1 - r / 11); h += 3.4 * u * u * (3 - 2 * u) }
      if (big) for (const k of kat) { const R = duvarR(k, an), y = gecit(k, an) * R; /* geçide yaklaşınca duvar rampaya yatar */ const ac = clamp((y - k.g) / 5), w = 1.1 + 13 * (1 - ac * ac * (3 - 2 * ac)), t = clamp((R + w * .5 - r) / w); h += k.h * t * t * (3 - 2 * t); if (Math.abs(r - R) < 2.6 && ac > .25) this.tal[j * N + i] = 9 }
      this.H[j * N + i] = h;
    }
    this.st = []; this.free = Array.from({ length: CAP }, (_, i) => CAP - 1 - i); this.box = [0, 0, N - 1, N - 1];
  }
  touch(k) { const i = k % N, j = (k / N) | 0, b = this.box; if (!b) this.box = [i, j, i, j]; else { if (i < b[0]) b[0] = i; if (j < b[1]) b[1] = j; if (i > b[2]) b[2] = i; if (j > b[3]) b[3] = j } }
  push(k) { if (!this.inQ[k]) { this.inQ[k] = 1; this.q.push(k) } }
  relax(max = 60000) {
    const { H, q, tal } = this; let c = 0;
    for (; c < q.length && c < max; c++) {
      const k = q[c], i = k % N, j = (k / N) | 0; this.inQ[k] = 0; if (i < 3 || j < 3 || i > N - 4 || j > N - 4) continue;
      if (this.sab[k]) continue; let best = .04, to = -1; for (const [o, d] of NBR) { if (this.sab[k + o]) continue; const e = H[k] - H[k + o] - tal[k] * d; if (e > best) { best = e; to = k + o } }
      if (to >= 0) { const m = best * .42; H[k] -= m; H[to] += m; this.touch(k); this.touch(to); this.push(k); this.push(to); for (const [o] of NBR) this.push(k + o) }
    }
    this.q = q.slice(c);
  }
  /* toprağı kabart (vol>0) ya da çökert (vol<0) */
  /* her ölen bütün dağı biraz büyütür: hacim yükseklikle orantılı dağılır, sivri bir çıkıntı oluşmaz */
  grow(k) { return bitir(this.growG(k)) }
  *growG(k = 1) {
    const f = 1 + k * (.0025 + .06 / (1 + (this.peak.h / 4) ** 2)), g = this.st.map(s => this.h(s.x, s.z));
    for (let k = 0; k < this.H.length; k++) if (this.H[k] > 0) { this.H[k] *= f; this.push(k) } this.box = [0, 0, N - 1, N - 1]; yield; for (let n = 0; n < 400000 && this.q.length; n += 4000) { this.relax(4000); yield } const b = yield* this.fineG();
    for (const [i, s] of this.st.entries()) { s.y += (this.h(s.x, s.z) - g[i]) * .92; this.rows(s); if (i % 40 === 39) yield } return b;
  }
  sculpt(x, z, vol, s = 1.9) {
    const A = vol / (2 * Math.PI * s * s), ci = Math.round(x + HALF), cj = Math.round(z + HALF), R = Math.ceil(s * 3.2);
    for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const a = ci + i, b = cj + j; if (a < 3 || b < 3 || a > N - 4 || b > N - 4 || this.sab[b * N + a]) continue; const d = A * Math.exp(-((a - HALF - x) ** 2 + (b - HALF - z) ** 2) / (2 * s * s)); if (Math.abs(d) > .004) { const k = b * N + a; this.H[k] = Math.max(-5, this.H[k] + d); this.touch(k); this.push(k); for (const [o] of NBR) this.push(k + o) } }
    this.relax();
  }
  /* değişen bölgenin ince yüzeyini tazele, fine kutuyu döndür */
  fine() { return bitir(this.fineG()) }
  *fineG() {
    if (!this.box) return null; const { H, F } = this, b = this.box, i0 = Math.max(0, b[0] * 2 - 3), j0 = Math.max(0, b[1] * 2 - 3), i1 = Math.min(FN - 1, b[2] * 2 + 3), j1 = Math.min(FN - 1, b[3] * 2 + 3); this.box = null;
    const at = (i, j) => H[clamp(j, 0, N - 1) * N + clamp(i, 0, N - 1)], cr = (a, b, c, d) => (9 * (b + c) - a - d) / 16;
    const row = (i, jj) => i & 1 ? cr(at((i >> 1) - 1, jj), at(i >> 1, jj), at((i >> 1) + 1, jj), at((i >> 1) + 2, jj)) : at(i >> 1, jj);
    for (let j = j0; j <= j1; j++) { if ((j - j0) % 12 === 11) yield; for (let i = i0; i <= i1; i++) { const h = j & 1 ? cr(row(i, (j >> 1) - 1), row(i, j >> 1), row(i, (j >> 1) + 1), row(i, (j >> 1) + 2)) : row(i, j >> 1); const e = this.ev, c = this.koy, k = (e ? clamp((Math.hypot(i / 2 - HALF - e.cx, j / 2 - HALF - e.cz) - 7) / 3) : 1) * (c ? clamp((Math.hypot(i / 2 - HALF - c.x, j / 2 - HALF - c.z) - c.r) / 3) : 1); let pu = this.pur; if (pu < 1) { const a = i >> 1, b = j >> 1; pu = Math.max(pu, clamp(Math.hypot(at(a + 1, b) - at(a - 1, b), at(a, b + 1) - at(a, b - 1)) / 2 - .9)) } F[j * FN + i] = h + this.det[j * FN + i] * clamp((h - .5) / 3) * k * pu } }
    let m = -9, k = 0; for (let i = 0; i < F.length; i++) if (F[i] > m) { m = F[i]; k = i } this.peak = this.ev ? { x: this.ev.x - 1.35 * this.ev.nx, z: this.ev.z - 1.35 * this.ev.nz, h: this.h(this.ev.cx, this.ev.cz) } : { x: (k % FN) / 2 - HALF, z: ((k / FN) | 0) / 2 - HALF, h: m };
    return [i0, j0, i1, j1];
  }
  /* zirveyi düzler: ana evinin oturduğu küçük avlu. ev: {cx, cz} avlunun ortası, {x, z, yaw} evin ortası ve kapısının baktığı yön */
  duz() {
    const a = 5, nx = Math.cos(a), nz = Math.sin(a), cx = Math.round(this.peak.x), cz = Math.round(this.peak.z), g = this.st.map(s => this.h(s.x, s.z)); let L = 0; for (let i = 0; i < 24; i++) L += this.h(cx + 6.6 * Math.cos(i * .2618), cz + 6.6 * Math.sin(i * .2618)) / 24; L += .2;
    this.ev = { cx, cz, nx, nz, x: cx - nx * 1.4, z: cz - nz * 1.4, yaw: Math.atan2(nx, nz) }; this.avlu(); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const d = Math.hypot(i - HALF - cx, j - HALF - cz), k = clamp((d - 7.6) / 5), t = k * k * (3 - 2 * k); if (d < 12.6) { const q = j * N + i; this.H[q] = L * (1 - t) + this.H[q] * t } }
    this.box = [0, 0, N - 1, N - 1]; this.fine(); this.st.forEach((s, i) => { s.y += this.h(s.x, s.z) - g[i]; this.rows(s) }); this.zirveAc(); this.oturt();
  }
  /* 2. seviyenin köyü: dağın eteğinde düz meydan, içi boş */
  koyDuz(cx, cz, r) {
    let L = 0; for (let i = 0; i < 24; i++) L += this.h(cx + r * .8 * Math.cos(i * .2618), cz + r * .8 * Math.sin(i * .2618)) / 24; L = Math.max(L, 1.5); this.koy = { x: cx, z: cz, r }; for (const s of [...this.st]) if (Math.hypot(s.x - cx, s.z - cz) < r + 1.5) this.remove(s); const g = this.st.map(s => this.h(s.x, s.z));
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = clamp((Math.hypot(i - HALF - cx, j - HALF - cz) - r) / 6), t = k * k * (3 - 2 * k); if (k < 1) this.H[j * N + i] = L * (1 - t) + this.H[j * N + i] * t } this.box = [0, 0, N - 1, N - 1]; this.fine(); this.box = [0, 0, N - 1, N - 1]; this.st.forEach((s, i) => { const d = this.h(s.x, s.z) - g[i]; if (Math.abs(d) > .01) { s.y += d; this.rows(s) } }); this.oturt();
  }
  /* eğimde toprağa fazla gömülen taş insanı eğime uygun çevir, gerekirse biraz kaldır */
  oturt(l = this.st) {
    for (const s of l) { if (s.gold || s.mine) continue; const N0 = [0, 5, 9, 13, 15, 16, 19, 20], v = new THREE.Vector3(), [ga, gb] = this.grad(s.x, s.z, 1), yat = s.tall < .95 ? 1 : .3; /* yatan ve çömelen eğime yatar, ayakta duran az eğilir */ s.egik = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-ga * yat, 1, -gb * yat).normalize()); const olc = y => { const c = Math.cos(y) * s.k, q = Math.sin(y) * s.k; let m = 0; for (const b of N0) { const p = s.J.P[b]; v.set(p.x * c + p.z * q, p.y * s.k, -p.x * q + p.z * c).applyQuaternion(s.egik); const g = this.h(s.x + v.x, s.z + v.z) - s.y - v.y; if (g > m) m = g } return m };
      let b = olc(s.yaw); if (b < .4) { this.rows(s); continue } let y = s.yaw; for (const d of [.5, -.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.14]) { const m = olc(s.yaw + d) + Math.abs(d) * .03; if (m < b - .02) { b = m; y = s.yaw + d } } s.yaw = y; const m = olc(y); if (m > .4) { const k = Math.min(m - .4, .55); s.y += k; s.kalk = Math.max(0, s.y - this.h(s.x, s.z)) } this.rows(s) }
  }
  avlu() { this.sab.fill(0); const e = this.ev; if (e) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (Math.hypot(i - HALF - e.cx, j - HALF - e.cz) < 7.7) this.sab[j * N + i] = 1 }
  h(x, z) { const F = this.F, u = clamp((x + HALF) * 2, 0, FN - 1.001), v = clamp((z + HALF) * 2, 0, FN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * FN + i; return a + b <= 1 ? F[k] + (F[k + 1] - F[k]) * a + (F[k + FN] - F[k]) * b : F[k + FN + 1] + (F[k + FN] - F[k + FN + 1]) * (1 - a) + (F[k + 1] - F[k + FN + 1]) * (1 - b) }
  mossAt(x, z) { const i = clamp(Math.round((x + HALF) * 2), 0, FN - 1), j = clamp(Math.round((z + HALF) * 2), 0, FN - 1); return this.moss[j * FN + i] }
  grad(x, z, e = .6) { return [(this.h(x + e, z) - this.h(x - e, z)) / (2 * e), (this.h(x, z + e) - this.h(x, z - e)) / (2 * e)] }

  /* ---- taş insanlar ---- */
  rows(s) {
    const root = new THREE.Matrix4().compose(new THREE.Vector3(s.x, s.y - s.wear * s.tall * .8, s.z), s.egik ? s.egik.clone().multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw)) : new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), s.yaw), new THREE.Vector3(s.k, s.k, s.k));
    bones(s.J, s.who, root, this.tex, s.row * NB * 12); s.head = s.J.ht.clone().applyMatrix4(root); s.heartP = s.J.chest.clone().applyMatrix4(root); this.dirty = true;
  }
  add(o) {
    if (!this.free.length) { const i = this.st.findIndex(s => !s.gold && !s.mine); this.remove(this.st[i < 0 ? 0 : i]) }
    const s = { k: 1, wear: 0, steps: 0, glow: 0, n: '', hg: 0, ...o }; s.J = joints(s.p, s.who);
    s.tall = (Math.max(s.J.ht.y, s.J.neck.y) + .03) * s.k; s.row = this.free.pop(); s.r = .3 * s.k + (s.tall < .8 ? .22 : 0); this.st.push(s); this.rows(s); return s;
  }
  remove(s) { const i = this.st.indexOf(s); if (i >= 0) { this.st.splice(i, 1); this.free.push(s.row); this.dirty = true } }
  /* iç içe geçmiş taşları ayıkla; zirvede yalnız lider kalır */
  ayikla() { const g = this.st.find(s => s.gold); for (const s of [...this.st]) if (g && s !== g && Math.hypot(s.x - g.x, s.z - g.z) < .95) this.remove(s) }
  /* evin avlusu ve kapıya gelen yer boş kalsın */
  zirveAc() { const e = this.ev; if (e) for (const s of [...this.st]) if (Math.hypot(s.x - e.cx, s.z - e.cz) < 6.3 || Math.hypot(s.x - e.cx - e.nx * 7, s.z - e.cz - e.nz * 7) < 2.4) this.remove(s) }
  /* avlu kenarında boş bir yer: evde donan buraya konur */
  avluYeri() { const e = this.ev, y = Math.atan2(e.nx, e.nz); let b = -1, o = null; for (let i = 0; i < 40; i++) { const a = y + (i & 1 ? -1 : 1) * (.62 + (i >> 1) * .125), x = e.cx + Math.sin(a) * 6.7, z = e.cz + Math.cos(a) * 6.7, d = Math.min(3, ...this.st.map(s => Math.hypot(s.x - x, s.z - z))) - i * .02; if (d > b) { b = d; o = { x, z, yaw: a } } } return o }
  top(s) { return s.y + s.tall * (1 - .8 * s.wear) }
  /* toprak değişince taşlar iner; tamamen gömülen kaybolur */
  settle() { for (const s of [...this.st]) { if (s.sabit) continue; const g = this.h(s.x, s.z); let ch = false; if (s.y > g + .02 + (s.kalk || 0)) { s.y = g - .06; s.kalk = 0; ch = true } if (this.top(s) < g + .1) { this.remove(s); continue } if (ch) this.rows(s) } }
  /* örnek kalabalık: dağınık taşlar ve yolu kesen barikatlar */
  crowd(n, seed = 7) {
    let sd = seed; const R = (a = 1, b) => { sd = sd * 16807 % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a) }, names = Object.keys(FP), stand = ['uzanan', 'tasiyan', 'dayanan', 'kollar', 'zafer', 'tirmanan', 'diz', 'yardim', 'yuruyen', 'siper', 'sendeleyen'];
    const put = (x, z, pose, k, face) => { if (Math.hypot(x, z) > 74) return; if (this.st.some(s => Math.hypot(s.x - x, s.z - z) < .62)) return; const g = this.h(x, z), [ga, gb] = this.grad(x, z); if (g < .8 || Math.hypot(ga, gb) > 1.35) return; const p = titret(FP[pose], R), yaw = Math.atan2(-x, -z) + (face ?? R(-1, 1)), low = Math.min(g, this.h(x + Math.sin(yaw) * -.35, z + Math.cos(yaw) * -.35)); this.add({ x, z, y: low - R(.02, .16), yaw, k, p, who: R() < .5 ? 'w' : 'm', seed: 1, heart: R() < .13, hg: g, steps: R(40) | 0, soz: R() < .22 ? SOZ[R(SOZ.length) | 0] : '' }) };
    for (let b = 0; b < 17; b++) { const a0 = R(6.283), r = R(12, 50), m = 7 + R(7) | 0, w = .82 / r; for (let i = 0; i < m; i++) { if (R() < .1) continue; const a = a0 + (i - m / 2) * w, rr = r + R(-.35, .35); put(Math.cos(a) * rr, Math.sin(a) * rr, stand[R(stand.length) | 0], R(.98, 1.16), R(-.5, .5)) } }
    let t = 0; while (this.st.length < n && t++ < 9000) { const a = R(6.283), r = Math.pow(R(), .7) * 62; put(Math.cos(a) * r, Math.sin(a) * r, names[R(names.length) | 0], R(.95, 1.25)) }
  }
  /* Zirveden aşağı yayılan yol haritası. Taşlar kapalı sayılır; hiç açık yol kalmadıysa yolu tıkayan taş gömülür. */
  route() { this.arka = null; return bitir(this.routeG()) }
  *routeG() {
    const M = 201, W = 1, big = 1e9, blk = new Uint8Array(M * M);
    const mark = (s, v) => { if (this.top(s) - this.h(s.x, s.z) < .55) return; const R = s.r + .42; for (let j = Math.ceil(s.z - R); j <= s.z + R; j++) for (let i = Math.ceil(s.x - R); i <= s.x + R; i++) if (Math.hypot(i - s.x, j - s.z) < R) { const k = (j + HALF) * M + i + HALF; if (k >= 0 && k < M * M) blk[k] = v } };
    for (const s of this.st) if (!s.gold) mark(s, 1);
    const h = new Float32Array(M * M); for (let j = 0; j < M; j++) for (let i = 0; i < M; i++)h[j * M + i] = this.F[j * 2 * FN + i * 2];
    const dik = this.dik = new Uint8Array(M * M); for (let j = 2; j < M - 2; j++) { if (j % 24 === 0) yield; for (let i = 2; i < M - 2; i++) { const [a, b] = this.grad(i - HALF, j - HALF); if (a * a + b * b > YOL * YOL && Math.hypot(i - HALF - this.peak.x, j - HALF - this.peak.z) > 2.5) dik[j * M + i] = 1 } }
    const E = this.ev; if (E) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const x = Math.round(E.x) + i, z = Math.round(E.z) + j, a = (x - E.x) * E.nz - (z - E.z) * E.nx, b = (x - E.x) * E.nx + (z - E.z) * E.nz; if (Math.abs(a) < 3.8 && Math.abs(b) < 3.0) dik[(z + HALF) * M + x + HALF] = 1 }
    for (const [x, z, s, c] of this.engel || []) for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const X = Math.round(x) + i, Z = Math.round(z) + j, p = X - x, q = Z - z; if (Math.abs(p * c - q * s) < 3.9 && Math.abs(p * s + q * c) < 3.2) dik[(Z + HALF) * M + X + HALF] = 1 } /* köy evleri */
    const yan = new Float32Array(M * M); for (let k = 2 * M; k < M * (M - 2); k++) if (dik[k]) for (const [o] of NBR) yan[k + o] = 5; // duvar dibinden uzak dur
    const T = this.hedef, kapi = Math.round((E ? E.z + E.nz * 3.9 : this.peak.z) + HALF) * M + Math.round((E ? E.x + E.nx * 3.9 : this.peak.x) + HALF); /* hedef varsa harita ona iner, yoksa zirveye çıkar */
    const run = function* (soft) {
      let say = 0;
      const D = new Float64Array(M * M).fill(big), heap = [], up = (k, d) => { let i = heap.length; heap.push([d, k]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= d) break; heap[i] = heap[p]; i = p } heap[i] = [d, k] };
      const pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= l[0]) break; heap[i] = heap[c]; i = c } heap[i] = l } return r };
      const p0 = T ? Math.round(T.z + HALF) * M + Math.round(T.x + HALF) : kapi; D[p0] = 0; up(p0, 0);
      while (heap.length) { if (++say % 1500 === 0) yield; const [d, k] = pop(); if (d > D[k]) continue; const i = k % M, j = (k / M) | 0; if (i < 2 || j < 2 || i > M - 3 || j > M - 3) continue; for (const [o, l] of NBR) { const q = k + o; if (blk[q] && !soft) continue; if (h[q] < .3) continue; if (dik[q]) continue; const c = d + l * (1 + .8 * Math.max(0, h[k] - h[q])) + yan[q] + (blk[q] ? 45 : 0); if (c < D[q]) { D[q] = c; up(q, c) } } }
      return D };
    let D = yield* run(false); this.blk = blk;
    const open = () => { if (T) return D[kapi] < big ? 24 : 0; let c = 0; for (let a = 0; a < 24; a++) { const r = this.big ? 62 : 14; if (D[Math.round(Math.sin(a * .2618) * r + HALF) * M + Math.round(Math.cos(a * .2618) * r + HALF)] < big) c++ } return c };
    this.opened = 0;
    for (let g = 0; g < 6 && open() < 12; g++) {
      const S = yield* run(true), r = this.big ? 62 : 14; let k = 0, b = big; for (let a = 0; a < 24; a++) { const q = Math.round(Math.sin(a * .2618) * r + HALF) * M + Math.round(Math.cos(a * .2618) * r + HALF); if (S[q] < b) { b = S[q]; k = q } } if (T) k = kapi;
      for (let n = 0; n < 400 && S[k] > 0; n++) { if (blk[k]) { const x = k % M - HALF, z = ((k / M) | 0) - HALF; for (const s of [...this.st]) if (!s.gold && Math.hypot(s.x - x, s.z - z) < s.r + .42) { this.remove(s); this.opened++ } } const t = this.inis(S, k); if (t === k) break; k = t }
      blk.fill(0); for (const s of this.st) if (!s.gold) mark(s, 1); D = yield* run(false);
    }
    return this.D = D;
  }
  /* yol haritasında bir adım: duvardan atlamaz */
  inis(D, k) { let t = k; for (const [o] of NBR) if (D[k + o] < D[t]) t = k + o; return t }
  /* bir noktadan zirveye giden açık yol */
  path(x, z, n = 60) {
    const M = 201, D = this.D; if (!D) return []; let k = Math.round(z + HALF) * M + Math.round(x + HALF);
    if (D[k] >= 1e9) { /* taşın dibinde: duvarın öbür yanındaki değil, oradan yürünebilen en yakın kare */ const y = this.h(x, z); let b = 1e9, c = k, bu = 1e9, cu = k; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = k + j * M + i; if (!(D[q] < 1e9)) continue; const a = q % M - HALF, e = ((q / M) | 0) - HALF, d = Math.hypot(a - x, e - z), f = Math.abs(this.h(a, e) - y), u = D[q] + 10 * Math.max(0, this.h(a, e) - y - .5); if (u < bu) { bu = u; cu = q } if (f > .4 + .95 * d || Math.abs(this.h((a + x) / 2, (e + z) / 2) - y) > .4 + .55 * d || d > 1.3 && [.45, .6, .8].some(t => !(D[Math.round(z + (e - z) * t + HALF) * M + Math.round(x + (a - x) * t + HALF)] < 1e9))) continue; const v = D[q] + d * 2.5; if (v < b) { b = v; c = q } } k = b < 1e9 ? c : cu }
    const o = []; for (let i = 0; i < n; i++) { o.push([k % M - HALF, ((k / M) | 0) - HALF]); const t = this.inis(D, k); if (t === k) break; k = t } return o;
  }
  /* oyuncunun yolunda hep yetişilebilir kalp olsun: kalpsiz kalan her uzun aralıkta yola en yakın taşın kalbi yanar (uzak: oyuncunun dibinde birden yanmasın) */
  kalpler(x, z, uzak = 4) {
    const P = this.path(x, z, 200), ARA = this.kalpAra || 13, YAKIN = 6; /* duvarın üstünde kalan kalp sayılmaz */ const ulas = (s, a, b) => { const d = Math.hypot(s.x - a, s.z - b); return Math.abs(this.h(s.x, s.z) - this.h(a, b)) > .5 + .6 * d ? 99 : d }; let bos = 0, n = 0; for (let i = 1; i < P.length; i++) {
      const [a, b] = P[i]; bos += Math.hypot(a - P[i - 1][0], b - P[i - 1][1]); if (this.st.some(s => s.heart && ulas(s, a, b) < YAKIN)) { bos = 0; continue } if (bos < ARA) continue;
      let e = YAKIN + 3, t = null; for (const s of this.st) { const d = ulas(s, a, b); if (!s.gold && !s.mine && d < e && Math.hypot(s.x - x, s.z - z) > uzak) { e = d; t = s } } if (t) { t.heart = true; bos = 0; n++ }
    } return n;
  }
  /* çok oyunculu odanın taş ve kalp ayarı (0 az, 1 bugünkü, 2 çok). Aynı tohum herkeste aynı dağı verir. yer: başlangıç noktaları.
     Eklenen taş yolların, geçitlerin ve başlangıcın uzağında durur: açık olan hiçbir yol kapanmaz */
  yogunluk({ tas = 1, kalp = 1 }, tohum, yer) {
    let sd = tohum | 0; const R = () => { sd = sd + 0x6D2B79F5 | 0; let t = Math.imul(sd ^ sd >>> 15, 1 | sd); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
    if (tas === 0) { for (const s of [...this.st]) if (R() < .45 && !s.gold && !s.heart) this.remove(s) }
    else if (tas === 2) {
      this.route(); const uz = [...yer.map(p => [p.x, p.z, 4])], ilk = [...this.st], son = Math.min(CAP - 60, Math.round(ilk.length * 1.45)), yeni = []; for (const p of yer) for (const [x, z] of this.path(p.x, p.z, 400)) uz.push([x, z, 1.6]);
      for (const k of this.kat || []) for (const a of [k.a, ...(k.b || [])]) { const c = Math.cos(a), s = Math.sin(a); for (let r = -8; r <= 10; r += 2) uz.push([c * (k.r + r), s * (k.r + r), 3]); for (const [x, z] of this.path(c * (k.r + 8), s * (k.r + 8), 400)) uz.push([x, z, 1.6]) }
      for (let t = 0; t < 6000 && this.st.length < son; t++) {
        const a = R() * 6.2832, r = R() ** .7 * 66, o = ilk[R() * ilk.length | 0], yaw = R() * 6.2832, k = .95 + R() * .25, who = R() < .5 ? 'w' : 'm', x = Math.cos(a) * r, z = Math.sin(a) * r, y = this.h(x, z); if (y < .8 || o.gold || Math.hypot(...this.grad(x, z)) > .9 || Math.hypot(x - this.ev.cx, z - this.ev.cz) < 9) continue;
        if (this.st.some(s => Math.hypot(s.x - x, s.z - z) < 1) || uz.some(u => Math.hypot(u[0] - x, u[1] - z) < u[2])) continue; yeni.push(this.add({ x, z, y: y - .1, yaw, k, p: o.p, who, seed: 1, hg: y, steps: 9 }))
      } this.oturt(yeni);
    }
    this.kalpAra = [21, 0, 8][kalp]; if (kalp !== 1) for (const s of this.st) { const q = R(); if (s.gold) continue; if (kalp ? q < .13 : q < .5) s.heart = !!kalp }
  }
  king(o) { const p = this.peak; for (const s of this.st) if (s.gold) { s.gold = false; s.glow = 0 } return this.add({ x: p.x, z: p.z, y: p.h - .08, gold: true, ...o }) }
}
const KEY = 'das-olasin-v3'; let bellek = null; // tarayıcı kaydı kapalıysa dağ yine de geri gelsin
export const store = {
  load() { try { return JSON.parse(localStorage.getItem(KEY)) || {} } catch { return {} } },
  save(o) { try { localStorage.setItem(KEY, JSON.stringify({ ...store.load(), ...o })) } catch { } }
};
const q3 = v => Math.round(v * 1000) / 1000;
export function dagYaz(w) {
  const h = new Int16Array(N * N); for (let i = 0; i < h.length; i++)h[i] = Math.round(w.H[i] * 200); let s = ''; const b = new Uint8Array(h.buffer); for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192));
  return { big: w.big, ev: w.ev, ...(w.kat === KATLAR ? {} : { kat: w.kat.map(k => ({ r: q3(k.r), a: q3(k.a), g: q3(k.g), h: k.h, ...(k.b ? { b: k.b.map(q3) } : {}) })), kay: q3(w.kay), ...w.bic }), h: btoa(s), st: w.st.map(s => [q3(s.x), q3(s.y), q3(s.z), q3(s.yaw), q3(s.k), pack(s.p), s.who, s.n, q3(s.hg), s.steps, q3(s.wear), s.heart ? 1 : 0, s.gold ? 1 : 0, s.mine ? 1 : 0, s.seed ? 1 : 0, s.soz || '']) };
}
export function saveWorld(w) { store.save({ world: bellek = dagYaz(w) }) }
export const loadWorld = w => dagOku(w, store.load().world || bellek);
export function dagOku(w, d) {
  if (!d || !d.h) return false;
  try {
    const b = atob(d.h), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++)u[i] = b.charCodeAt(i); const h = new Int16Array(u.buffer); if (h.length !== N * N) return false;
    w.base(d.big, d.kat ? { kat: d.kat, kay: d.kay, boy: d.boy, us: d.us, gen: d.gen } : {}); for (let i = 0; i < h.length; i++)w.H[i] = h[i] / 200; if (d.ev) { w.ev = d.ev; w.avlu(); w.box = [0, 0, N - 1, N - 1] } w.fine(); for (const a of d.st) w.add({ x: a[0], y: a[1], z: a[2], yaw: a[3], k: a[4], p: unpack(a[5]), who: a[6], n: a[7], hg: a[8], steps: a[9], wear: a[10], heart: !!a[11], gold: !!a[12], mine: !!a[13], seed: a[14], soz: a[15] || '' }); w.ayikla(); if (!w.ev) w.duz(); else w.oturt(); return true;
  } catch { return false }
}
