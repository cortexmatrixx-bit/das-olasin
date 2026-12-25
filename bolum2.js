// 2. bölüm, Kuşlar: beyaz güvercin çölde duraktan durağa uçar, peşinden gidilir. Kum tepeleri, fırtına, sıcak, batak, hortum ve ananın serabı. Sonunda bir köy evi. Çölün eşyası 4. seviyeninki (seviye4.js), canavarı yok.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import { FP, titret } from './insan.js';
import { N, HALF, clamp, fbm } from './dunya.js';
import { Col, kumul } from './seviye4.js';
import { KoyEv, KAPI } from './koyev.js';
import * as snd from './ses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), mix = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), us = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) };
/* ayar: tas taşlaşma hızı (saniyede), dur dururken katı, tipi fırtınada açıktayken eklenen, batak batakta eklenen, su kuyunun, kalp kalbin götürdüğü; isi güneşte bunalma hızı, golge serinleme hızı */
export const A8 = { kolay: 1, tas: 1 / 84, dur: 1.5, tipi: .034, batak: .08, su: .45, kalp: .30, dolma: 16, isi: 1 / 46, golge: 1 / 5 };
/* güvercinin konduğu yerler. İlki yolun başı, sonuncusu evin önü */
const YOL = [[-64, -12], [-44, -40], [-12, -57], [22, -52], [52, -30], [38, 3], [6, -13], [-27, 0], [-36, 34], [-2, 45], [33, 45]], SON = YOL.length - 1, EV = { x: 37, z: 49 }, EY = Math.atan2(-39, -4) + .42;
/* kaldığı yerden sürdürme noktaları: kayıttaki k -> kaçıncı durak */
export const TUTAK = [0, 0, 4, 7];
/* yolu kesen büyük kum tepeleri: [x, z, tepeye çıkış yönü (açı), yarım boyu, yüksekliği, çıkılan yüzün eni] */
const SIRT = [[5, -55, 0, 17, 4.6, 11], [47, -14, 1.95, 13, 5.0, 10], [22, -5, 3.6, 14, 5.4, 9.5], [-17, 40, .32, 16, 5.0, 11.5]];
/* serap: hangi durağa giderken, yolun neresinde, yoldan ne kadar yanda */
const SERAP = [[4, .30, 1.6], [7, .80, -1.4]];
const BATAK = [[1, .55, 2.5, 1], [2, .35, 2.7, -1.2], [4, .6, 2.6, .8], [6, .72, 2.4, -1], [7, .28, 2.7, .9], [10, .38, 2.5, -.6]];
const KUYU = [[2, .92, 4.6], [5, .80, -4.8], [8, .20, 4.6]];
const HORT = [[3, .45], [6, .40], [9, .55]];
export class Kuslar extends Col {
  constructor(o) { super(o); this.canavarsiz = true; this.i = 0; this.aks = 0; this.isi = 0; this.zaman = 1; this.sal = 0; this.serap = []; this.k0 = 1; this.golgede = 0; this.ana = null }
  hazirla() {
    if (this.kurulu) return; super.hazirla(); const { scene, ev } = this.o; for (const e of [this.tikac, this.gol, this.cesme, this.hurma, this.ot]) e.visible = false;
    /* ufka kadar tepeler */
    const uf = this.g.children.find(e => e.geometry?.type === 'RingGeometry'); if (uf) { const g = new THREE.RingGeometry(93, 640, HAFIF ? 90 : 160, HAFIF ? 16 : 30).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { let x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z); const q = 93 + 547 * Math.pow(Math.max(0, r - 93) / 547, 2.1); x *= q / r; z *= q / r; r = q; const t = us(94, 150, r); p.setXYZ(i, x, 6.6 - .4 * (1 - t) + t * (6 * (kumul(x * .42 + 9, z * .42) - .35) + 13 * us(110, 420, r) * Math.pow(fbm(x * .011 + 7, z * .011 + 2, 3), 1.3)), z) } g.computeVertexNormals(); uf.geometry.dispose(); uf.geometry = g; uf.position.y = 0; uf.material.color.setHex(0xb48249) }
    this.ev = new KoyEv(scene, ev.mat);
    /* uzaktaki güvercini belli eden sıcak ışık */
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,248,225,.75)'); g.addColorStop(.35, 'rgba(255,226,160,.20)'); g.addColorStop(1, 'rgba(255,210,130,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    this.nur = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, depthTest: false, fog: false, opacity: 0 })); this.nur.renderOrder = 19; scene.add(this.nur);
  }
  goster(v) { super.goster(v); if (!this.kurulu) return; this.nur.visible = v; if (!v) this.ev.g.visible = false; this.tikac.visible = this.gol.visible = this.cesme.visible = this.hurma.visible = this.ot.visible = false }
  kapat() { super.kapat(); if (this.kurulu) { this.o.kus.gizle(); this.o.kus.vardi = null; this.o.ana.uL.value = -9; this.o.ana.goster(true) } this.zaman = 1; this.sal = 0; this.aks = 0 }
  /* k: kaldığı yer (1, 2, 3) */
  kur(k = 1) {
    const { W, me, s2, kus, ana } = this.o; this.hazirla(); this.goster(true); this.iz.sil(); this.faz = 'kus'; this.k0 = k; W.base(true, { kat: [] }); W.pur = .10; const H = W.H, C = { x: EV.x, z: EV.z };
    /* dalga dalga kum: rüzgâra bakan yüz yatık, öbürü dik ve kaygan */
    const D = (x, z) => { const d = (x * .62 + z * .50 + 11 * fbm(x * .028 + 4, z * .028 + 2, 2)) / 27, p = d - Math.floor(d), t = p < .66 ? p / .66 : (1 - p) / .34; return t * t * (3 - 2 * t) };
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i - HALF, z = j - HALF, r = Math.hypot(x, z); let h = 3.2 + 3.9 * D(x, z) * (.55 + .9 * fbm(x * .02 + 3, z * .02 + 8, 2)) + 1.8 * fbm(x * .03 + 11, z * .03, 2);
      for (const [a, b, y, l, u, w] of SIRT) { const dx = x - a, dz = z - b, c = Math.cos(y), s = Math.sin(y), p = dx * c + dz * s + 2.2 * Math.sin((dz * c - dx * s) * .16 + a), q = dz * c - dx * s, e = us(l + 6, l - 5, Math.abs(q)); h += u * e * (p < 0 ? us(-w, 0, p) : us(13, 0, p)) }
      h += 5 * us(76, 96, r); if (r > 90) h = mix(h, 6.4, us(90, 97, r)); H[j * N + i] = h;
    }
    W.st = []; W.ev = { x: 0, z: -400, cx: 0, cz: -400, nx: 0, nz: 1, yaw: 0 }; W.box = [0, 0, N - 1, N - 1]; W.fine(); W.koyDuz(C.x, C.z, 7.5); s2.C = C; s2.y = W.h(C.x, C.z); s2.kati = null; s2.g.visible = false; W.engel = [[C.x, C.z, 0, 1]];
    const uz = [0]; for (let i = 1; i <= SON; i++) uz.push(uz[i - 1] + Math.hypot(YOL[i][0] - YOL[i - 1][0], YOL[i][1] - YOL[i - 1][1])); this.uz = uz; this.uzun = uz[SON]; const l = this.uzun;
    const ara = (d, t, y = 0) => { const a = YOL[d - 1], b = YOL[d], dx = b[0] - a[0], dz = b[1] - a[1], q = Math.hypot(dx, dz); return { x: a[0] + dx * t - dz / q * y, z: a[1] + dz * t + dx / q * y, nx: -dz / q, nz: dx / q } }, nerede = s => { s = Math.max(0, Math.min(l, s)); let d = 1; while (d < SON && uz[d] < s) d++; return ara(d, (s - uz[d - 1]) / (uz[d] - uz[d - 1])) }, egim = (x, z) => Math.hypot(...W.grad(x, z, 1.2)), duz = [];
    this.ara = ara;
    this.kuyu = KUYU.map(([d, t, y]) => { const q = ara(d, t, y); duz.push([q.x, q.z, 1.6, 4.5]); return { x: q.x, z: q.z, dol: 1, ic: 0 } }); this.batak = BATAK.map(([d, t, r, y]) => { const q = ara(d, t, y); duz.push([q.x, q.z, r + .3, r + 4]); return { x: q.x, z: q.z, r } });
    for (const [x, z] of YOL.slice(0, SON)) duz.push([x, z, 1.6, 4.5]); { const g0 = duz.map(([x, z]) => W.h(x, z)); duz.forEach(([x, z, a, b], n) => { for (let j = -8; j <= 8; j++) for (let i = -8; i <= 8; i++) { const X = Math.round(x) + i, Z = Math.round(z) + j, q = (Z + HALF) * N + X + HALF; if (q >= 0 && q < H.length) H[q] = mix(g0[n], H[q], us(a, b, Math.hypot(X - x, Z - z))) } }); W.box = [0, 0, N - 1, N - 1]; W.fine() }
    for (const e of [this.kH, this.kS, this.kC, this.kI, this.kK, this.kP]) e.count = this.kuyu.length; this.kD.count = this.kuyu.length * 2; this.bez.forEach((b, i) => { b.visible = i < this.kuyu.length; b.kok ||= V(0, -50, 0) });
    /* kayalar: hem fırtınada siper hem güneşte gölge */
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(); this.kaya = []; let sd = 77; const R = (a = 1, b) => { sd = sd * 16807 % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a) }, durakta = (x, z, r) => YOL.some(([a, b]) => Math.hypot(a - x, b - z) < r + 2.4) || Math.hypot(x - C.x, z - C.z) < 9 + r, bos = (x, z, r) => !this.kuyu.some(k => Math.hypot(k.x - x, k.z - z) < r + 2) && !this.batak.some(k => Math.hypot(k.x - x, k.z - z) < r + k.r + .6) && !this.kaya.some(k => Math.hypot(k.x - x, k.z - z) < r + k.r + 1.2) && !durakta(x, z, r) && !SERAP.some(([d, t, y]) => { const q = ara(d, t, y); return Math.hypot(q.x - x, q.z - z) < 4.5 });
    for (let s = 14; s < l - 12 && this.kaya.length < 34; s += 11.5) for (let d = 0; d < 6; d++) { const q = nerede(s + R(-3, 3)), y = (R() < .5 ? 1 : -1) * R(3, 5.4), r = R(1.0, 1.55), x = q.x + q.nx * y, z = q.z + q.nz * y; if (egim(x, z) < .55 && bos(x, z, r)) { this.kaya.push({ x, z, r, h: r * R(1.75, 2.2) }); break } }
    this.kaya.forEach((k, i) => { /* yamaçta altı görünmesin: çevresinin en alçak yerine oturur */ k.y = Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map(q => W.h(k.x + Math.cos(q * .785) * k.r * .8, k.z + Math.sin(q * .785) * k.r * .8))); this.kayaM.setMatrixAt(i, M.compose(V(k.x, k.y + k.h * .30, k.z), Q.setFromEuler(E.set(R(-.15, .15), R(6.28), R(-.15, .15))), V(k.r, k.h * .84, k.r * R(.85, 1.1)))) }); this.kayaM.count = this.kaya.length; this.kayaM.instanceMatrix.needsUpdate = true; this.pKaya = [];
    /* taş olmuş insanlar: duraklarda ayakta duran kalpli biri, çevrede dağınık yatanlar */
    const ad = Object.keys(FP), dik = ['yuruyen', 'yardim', 'sendeleyen', 'uzanan', 'siper'], ekle = (x, z, p, kalp, yaw, gom = R(.04, .30)) => W.add({ x, z, y: W.h(x, z) - gom, yaw, k: R(.98, 1.14), p: titret(FP[p], R), who: R() < .5 ? 'w' : 'm', seed: 1, heart: kalp, hg: 0, steps: 0, n: '' });
    this.durak = YOL.map(([x, z], i) => { if (!i || i === SON) return null; const o = YOL[i - 1], s = ekle(x, z, dik[i % dik.length], i % 3 !== 1, Math.atan2(o[0] - x, o[1] - z) + R(-.5, .5), .06); return s });
    for (let i = 0; i < 900 && W.st.length < 120; i++) { const q = nerede(R(6, l - 6)), y = R(-14, 14), x = q.x + q.nx * y, z = q.z + q.nz * y; if (Math.abs(y) < 1.4 || Math.hypot(x, z) > 72 || egim(x, z) > .75 || !bos(x, z, .6) || W.st.some(s => Math.hypot(s.x - x, s.z - z) < 1.6)) continue; ekle(x, z, ad[R(ad.length) | 0], false, R(6.28)) }
    { let son = -20; const H2 = W.st.filter(s => !this.durak.includes(s)).map(s => { let b = 1e9, a = 0; for (let q = 0; q <= l; q += 2) { const p = nerede(q), d = Math.hypot(p.x - s.x, p.z - s.z); if (d < b) { b = d; a = q } } return [s, a, b] }).sort((a, b) => a[1] - b[1]); for (const [s, a, b] of H2) if (a - son > 46 && b < 8 && s.tall > .7 && !this.durak.some(d => d?.heart && Math.hypot(d.x - s.x, d.z - s.z) < 13)) { s.heart = true; son = a } }
    W.oturt();
    this.hortum = HORT.map(([d, t], i) => { const q = ara(d, t); return { cx: q.x, cz: q.z, r: 5.5 + i % 2 * 2, a: i * 2, w: (i % 2 ? -1 : 1) * (.34 + .05 * i), x: q.x, z: q.z } }); this.yerles();
    this.ev.yer(C.x, C.z, EY, s2.y - .02); this.ev.g.visible = false; { const p = this.ev.nokta(KAPI.x, KAPI.z + .62); this.kapi = p }
    this.serap = SERAP.map(([d, t, y]) => { const q = ara(d, t, y); return { d, x: q.x, z: q.z, hal: 0, t: 0 } }); this.anaYer = V(0, -60, 0); ana.goster(false);
    const b = TUTAK[k], p = YOL[b], n = YOL[b + 1]; this.i = b; this.yon = Math.atan2(n[0] - p[0], n[1] - p[1]); Object.assign(me, { x: p[0] - Math.sin(this.yon) * (b ? 2.2 : 0), z: p[1] - Math.cos(this.yon) * (b ? 2.2 : 0), yaw: this.yon }); me.y = W.h(me.x, me.z);
    W.peak = { x: C.x, z: C.z, h: s2.y }; this.hedefe(b + 1, true); W.route(); kus.vardi = () => { this.kondu = this.t }; if (b) kus.kon(this.konak(b + 1), 0); else kus.gizle();
    this.t = 0; this.icti = 0; this.hT = 0; this.bat = 0; this.dedi = {}; this.isi = 0; this.zaman = 1; this.sal = 0; this.aks = this.saat(); this.kT = 2; this.son = false; this.enY = 99; this.kapida = 0; this.bitti = false; W.dirty = true;
  }
  /* güvercinin i. durakta konacağı nokta: ayaktaki taşın başı, sonda evin damı */
  konak(i) { if (i >= SON) return this.ev.nokta(1.1, 2.55, 3.12); const s = this.durak[i], h = s && this.o.W.st.includes(s) ? s.head : null, [x, z] = YOL[i]; return h ? V(h.x, h.y - .01, h.z) : V(x, this.o.W.h(x, z), z) }
  hedefe(i, ilk) { this.i = i; const [x, z] = i >= SON ? [this.kapi?.x ?? YOL[SON][0], this.kapi?.z ?? YOL[SON][1]] : YOL[i]; this.o.W.hedef = { x, z }; this.gelis = ilk ? 0 : this.t }
  /* akşama ne kadar kaldı: yol ilerledikçe güneş alçalır */
  saat() { const { me } = this.o, a = YOL[this.i - 1] || YOL[0], b = YOL[this.i], dx = b[0] - a[0], dz = b[1] - a[1], u = clamp(((me.x - a[0]) * dx + (me.z - a[1]) * dz) / (dx * dx + dz * dz)); return us(.48, .97, (this.uz[this.i - 1] + u * (this.uz[this.i] - this.uz[this.i - 1])) / this.uzun) }
  get kalan() { const { me } = this.o, b = YOL[this.i]; return Math.hypot(b[0] - me.x, b[1] - me.z) + this.uzun - this.uz[this.i] }
  /* güneşin önünü kesen kaya ya da taş var mı */
  golge() { const { me, W } = this.o, g = this.o.gunes(), l = Math.hypot(g.x, g.z), x = g.x / l, z = g.z / l, e = g.y / l, it = (q, r, h) => { const dx = q.x - me.x, dz = q.z - me.z, t = dx * x + dz * z; return t > -r * .4 && t < 6 && Math.abs(dx * z - dz * x) < r * .95 && q.y + h > me.y + .95 + (t - r * .4) * e }; return this.kaya.some(k => it(k, k.r, k.h)) || (this.ev.g.visible && Math.hypot(me.x - EV.x, me.z - EV.z) < 5.5) }
  hiz(still) { const { gust, shelter } = this.o, ac = gust.on > 0 ? (shelter() ? 0 : this.o.me.crouch > .5 ? .4 : 1) * clamp(gust.k) : 0; if (this.zaman < .99) return 0; return A8.kolay * (A8.tas * (still > .5 && !this.golgede ? A8.dur : 1) * (1 + .6 * us(.7, 1, this.isi)) + A8.tipi * ac + (this.batakta ? A8.batak : 0)) }
  /* dik kum yüzünde ayak kayar */
  kayma(x, z) { const { W, me } = this.o; return us(.60, .95, Math.hypot(...W.grad(x, z))) * .62 * (me.crouch > .5 ? .5 : 1) }
  carp(me, r = .28) { const it = (x, z, R) => { const dx = me.x - x, dz = me.z - z, d = Math.hypot(dx, dz); if (d < R && d > .001) { me.x = x + dx / d * R; me.z = z + dz / d * R } }; for (const k of this.kaya) it(k.x, k.z, k.r * .92 + r); for (const k of this.kuyu) it(k.x, k.z, 1.0 + r); this.ev.carp(me) }
  adim(dt, E, bos, still) {
    const { W, me, hint, puff, touch, tumble, isit, kus, yorul, ana, gust } = this.o, tus = touch ? 'El' : 'E'; this.t += dt; this.carp(me); this.koyde = this.ev.g.visible && Math.hypot(me.x - EV.x, me.z - EV.z) < 10; this.aks += (this.saat() - this.aks) * (1 - Math.exp(-dt * .5));
    /* güvercin: yaklaşınca sonraki durağa uçar, arada öter */
    { const d = Math.hypot(kus.pos.x - me.x, kus.pos.z - me.z); this.kusD = d; kus.ilgi = wrap(Math.atan2(me.x - kus.pos.x, me.z - kus.pos.z) - kus.yaw); if (kus.hal === 'dur') { if ((this.kT -= dt) <= 0) { this.kT = rnd(3.5, 6); this.o.kusOt(1.5 / (1 + (d / 13) ** 2)) } if (this.i < SON && d < 7 && gust.k < .75) this.uc() } else this.kT = 1.2 }
    /* gün batarken ev görünür: kuş son durağa kalkınca kum perdesinin arkasından çıkar */
    if (this.i >= SON && !this.son) { this.son = true; this.ev.g.visible = true; hint('Uzakta bir ışık var. Güvercin oraya uçtu', 4) }
    /* sıcak: güneşte bunalırsın, gölge ve su serinletir */
    if ((this.gT2 = (this.gT2 || 0) - dt) <= 0) { this.gT2 = .2; this.golgede = this.golge() ? 1 : 0 } const gunes = (1 - this.aks) * (1 - .9 * clamp(gust.k)); this.isi = clamp(this.isi + dt * (this.golgede || gunes < .15 ? -A8.golge * (this.golgede ? 1 : .3) : A8.isi * gunes * (me.v > 4 ? 1.1 : .8))); if (this.isi > .72) { yorul(dt * .22 * us(.7, 1, this.isi)); if (!this.dedi.s || this.t - this.dedi.s > 16) { this.dedi.s = this.t; hint('Güneş seni bunalttı. Kayanın gölgesinde soluklan ya da su iç', 3.4) } } if (this.golgede && this.isi > .25 && still > .3 && !this.dedi.g) { this.dedi.g = 1; hint('Gölge serin, dinlen', 2) }
    /* batak */
    this.batakta = !me.fly && this.batak.some(k => Math.hypot(k.x - me.x, k.z - me.z) < k.r * .86); this.yavas = (this.batakta ? .42 : 1) * (1 - .22 * us(.75, 1, this.isi)); const hd = this.batakta ? .62 : 0; me.bat = (me.bat || 0) + clamp(hd - (me.bat || 0), -1.3 * dt, .42 * dt); if (me.fly) me.bat = Math.max(0, me.bat - dt * 2); if (this.batakta) { if (!this.dedi.b || this.t - this.dedi.b > 9) { this.dedi.b = this.t; hint(touch ? 'Kum batağı! Zıplayarak çık' : 'Kum batağı! Space ile zıplayarak çık', 2) } if (Math.random() < .3) puff(V(me.x, me.y + .1, me.z), 2, .8, 0xb98a52, 6, .5) }
    /* dik yüzde kayma: kum dökülür, tırmanmak yorar */
    { const k = me.fly ? 0 : this.kayma(me.x, me.z); if (k > .2) { const [gx, gz] = W.grad(me.x, me.z), up = me.vx * gx + me.vz * gz; if (up > .3) { yorul(dt * .10 * k * 1.6); if (!this.dedi.t) { this.dedi.t = 1; hint('Kum kayıyor. Dik yüzü çapraz çık', 3) } } if (Math.random() < k * .8) puff(V(me.x, me.y + .05, me.z), 3, .9, 0xc79a5c, 7, .6) } }
    /* kuyu */
    let y = null, b = 1e9; for (const k of this.kuyu) { k.dol = Math.min(1, k.dol + dt / A8.dolma); const d = Math.hypot(k.x - me.x, k.z - me.z); if (d < b) { b = d; y = k } } this.elde = 0; if (y && b < 2.1 && Math.abs(y.y - me.y) < 1.6 && bos) { if (y.dol < 1) { this.icme = 0; if (still > .4) hint('Kova doluyor, birazdan yine içersin', .3) } else if (E) { this.elde = 1; this.icme = (this.icme || 0) + dt; me.yaw += wrap(Math.atan2(y.x - me.x, y.z - me.z) - me.yaw) * Math.min(1, dt * 8); if (Math.random() < .5) puff(V(mix(me.x, y.x, .4), me.y + 1.3, mix(me.z, y.z, .4)), 3, .5, 0x9fd8ff, 8, .5); if (this.icme > .9) { this.icme = 0; y.dol = 0; if (!y.ic) { y.ic = 1; this.icti++ } this.isi = 0; isit(A8.su, 1); snd.play('kalp_al', .7, 1.2); for (let i = 0; i < 3; i++) puff(V(me.x, me.y + .5 + i * .5, me.z), 18, 1.6, 0x9a948c, 8, 1); hint('Oh, su! Serinledin, taşın geriledi', 2.4) } } else { this.icme = 0; hint(`${tus} tuşunu basılı tut, kuyudan su iç`, .3) } } else this.icme = 0;
    if (this.t > 5 && !this.dedi.k && b < 24) { this.dedi.k = 1; hint('Mavi bezli direk kuyuyu gösterir', 3) }
    /* hortum */
    this.hT = Math.max(0, this.hT - dt); let en = 1e9; for (const h of this.hortum) { h.a += h.w * dt; h.x = h.cx + Math.cos(h.a) * h.r; h.z = h.cz + Math.sin(h.a) * h.r; const dx = h.x - me.x, dz = h.z - me.z, d = Math.hypot(dx, dz) || 1; en = Math.min(en, d); if (d < 4 && !me.fly && this.hT <= 0) { me.x += dx / d * 1.1 * dt; me.z += dz / d * 1.1 * dt } if (d < 1.45 && this.hT <= 0 && !me.mantle && me.tumble <= 0) { this.hT = 3.5; tumble(-dx + rnd(-.4, .4), -dz + rnd(-.4, .4), .05, 'Hortum seni savurdu!', .24, 'Canın bitti, hortum seni savurdu.'); me.vy = 6.2; for (let i = 0; i < 3; i++) puff(V(me.x, me.y + i * .5, me.z), 26, 3.2, 0xc79a5c, 5, 1) } } this.enY = en; if (en < 13 && !this.dedi.h) { this.dedi.h = 1; hint('Hortum! Çevresinden dolan', 2.4) }
    this.serapAdim(dt);
    /* kapı */
    this.kapida = 0; if (this.ev.g.visible && !me.fly && me.tumble <= 0) { const d = Math.hypot(me.x - this.kapi.x, me.z - this.kapi.z); if (d < 1.5) { this.kapida = 1; if (E) { this.o.kapiCal(); return } hint(`${tus} tuşuna bas, kapıyı çal`, .3) } else if (d < 14 && !this.dedi.v) { this.dedi.v = 1; hint('Bir ev! Kapısını çal', 3) } }
  }
  uc() { const { kus, hint, touch } = this.o; this.hedefe(this.i + 1); if (this.i >= SON) this.ev.g.visible = true; const h = this.konak(this.i), d = h.distanceTo(kus.pos); kus.uc(h, clamp(d / 40) * 2.2 + 3.6, 5.5, rnd(-5, 5), true); snd.play('kus_ucus', 1.1); this.o.rota(); const k = TUTAK.lastIndexOf(this.i - 1); if (k > this.k0) { this.k0 = k; this.o.yaz(k) } if (this.i === 2) hint(touch ? 'Güvercin hep bir ileri konuyor. Peşini bırakma' : 'Güvercin hep bir ileri konuyor. Gözden kaçırırsan T ile bak', 4) }
  /* ananın serabı: uzakta durur, yanına varınca her şey ağırlaşır, ana kuma dönüp dağılır, oyun sürer */
  serapAdim(dt) {
    const { me, ana, puff, W, gust, hint } = this.o; let s = this.serap.find(s => s.hal && s.hal < 3); if (!s) { s = this.serap.find(s => !s.hal && s.d === this.i); if (!s) return; const d = Math.hypot(s.x - me.x, s.z - me.z); if (d > 27 || d < 9 || gust.k > .5) return; s.hal = 1; s.t = 0; ana.uL.value = -9; ana.goster(true); this.anaYer.set(s.x, W.h(s.x, s.z), s.z); ana.yaw = Math.atan2(me.x - s.x, me.z - s.z); snd.play('kalp', .9, .7); return }
    s.t += dt / this.zaman; const d = Math.hypot(s.x - me.x, s.z - me.z); if (s.hal === 1) { if (d < 6.2) { s.hal = 2; s.t = 0; snd.play('kalp', 1.1, .6); snd.play('kalp', 1.0, .6, 1.3) } else if (s.d < this.i - 1 || d > 48) { s.hal = 3; ana.goster(false) } return }
    /* hal 2: ağır çekim. İlk saniyede yalnız bakışırlar, sonra ayaklarından başına kum olur, savrulur */
    const t = this.salT = s.t; this.salY = s; this.zaman = t < 3.6 ? mix(1, .30, us(0, .5, t)) : mix(.30, 1, us(3.6, 4.6, t)); this.sal = us(0, .9, t) * us(5.0, 3.6, t); if (t > 1.1) ana.uL.value = mix(-.2, 1.9, us(1.1, 2.7, t)); if (t > 1.6 && t < 3.3 && Math.random() < .8) { const y = mix(.1, 1.6, us(1.4, 3.0, t)); puff(V(s.x + rnd(-.15, .15), this.anaYer.y + y, s.z + rnd(-.15, .15)), 5, 1.0, 0xc79a5c, 1.2, 1.4) }
    if (t > 2.9 && !s.git) { s.git = 1; ana.goster(false); snd.play('dagilma', .5, .7); for (let i = 0; i < 6; i++) puff(V(s.x, this.anaYer.y + .15 + i * .28, s.z), 34, 1.5, i & 1 ? 0xd2a86a : 0xb98a52, 2.2, 1.6) } if (t > 5) { s.hal = 3; this.zaman = 1; this.sal = 0; hint('Serapmış. Güvercini bul, yola devam et', 3) }
  }
  ciz(dt, saat, mode, J, root, kam, uPx) {
    super.ciz(dt, saat, mode, J, root, kam, uPx); if (!this.kurulu) return; const { kus, ana, me } = this.o; if (mode === 'son' || mode === 'tas') { this.zaman = 1; this.sal = 0 } ana.adim(dt, saat, this.anaYer, V(me.x, 0, me.z), null, 0);
    { const d = kam.p.distanceTo(kus.pos), k = kus.g.visible && (mode === 'oyun' || mode === 'tas') ? us(9, 20, d) * (.62 + .16 * Math.sin(saat * 3.1)) * (1 - .55 * clamp(this.o.gust.k)) : 0; this.nur.position.copy(kus.pos); this.nur.position.y += .16; this.nur.scale.setScalar(d * .052 + .2); this.nur.material.opacity = k }
    this.ev.isikM.color.setRGB(2.4, 1.25, .42).multiplyScalar(mix(.35, .72, this.aks) * (1 + .05 * Math.sin(saat * 9) * Math.sin(saat * 5.3)));
  }
  /* evin fenerinin dünyadaki yeri */
  get fener() { const f = this.ev.fener; return this.ev.nokta(f.x, f.z + .25, f.y) }
}
