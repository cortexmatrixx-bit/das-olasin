// 2. seviye, Uyandır Beni: ananın suyuyla taş olanları uyandır, arkandan çöken dağdan köye in.
import * as THREE from 'three';
import { LEN, NB, joints, bones, gait, otur, kar, adimBoyu, tutus } from './insan.js';
import { Yap, disEv } from './ev.js';
import { HAFIF } from './telefon.js';
import { HALF, clamp } from './dunya.js';
import * as snd from './ses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), mix = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* ayar: tas taşlaşma hızı, sifa uyandırınca gerileme, cokus çöküşün iniş süresi (sn), bekle çöküşün kendiliğinden başladığı an */
export const A2 = { tas: 1 / 86, sifa: .4, cokus: 160, bekle: 22, pay: 26, su: 5, hizlan: .03 };
export const ROL = {
  rehber: ['Rehber', 'yolu gösterir', 'Alevli oklar yolu gösterecek'], sifaci: ['Şifacı', 'taşlaşmanı yavaşlatır', 'Artık daha yavaş taş oluyorsun'], guclu: ['Hamal', 'önünü kapatan taşı iter', 'Yolunu kapatan taşın üstüne yürü, kenara itsin'],
  dagci: ['Dağcı', 'düşünce seni tutar', 'Yüksekten düşersen seni tutacak'], koruyucu: ['Çoban', 'üstüne gelen kayayı çevirir', 'Üstüne gelen kayaları çevirecek'] };
const ADLAR = { w: ['Zeynep', 'Elif', 'Hatice', 'Gülsüm', 'Döne', 'Ayşe', 'Sultan', 'Fadime'], m: ['Hasan', 'Yusuf', 'Durmuş', 'Kemal', 'İsmail', 'Satılmış', 'Veli', 'Osman'] };
const SON = ['Çocuklarım bekler beni', 'Tam zirveyi görmüştüm', 'Üşüyorum, kaç yıl oldu', 'Kalbim hâlâ atıyor, duy', 'Köyümün yolunu unutmadım', 'Bir yudum su verseler', 'Anama son sözüm kötüydü', 'Ses ver, kim var orada', 'Bir el uzatan olsa', 'Düğünüme yetişecektim'];
/* ananın sözleri: her satır bir alt yazı, içindeki sayılar o parçanın ses kaydında başladığı an (sn). son: kaydın bittiği an */
export const SOZLER = { ses: 'ana2', son: 20.9, satir: [
  [[0, 'Ben seni affettim yavrum.'], [2.05, 'Ya onlar?']],
  [[3.12, 'Bu dağda nice evlat taş kesildi.'], [5.64, 'Kiminin kalbi hâlâ atıyor.']],
  [[7.95, 'Al şu testiyi.'], [9.02, 'İçindeki su beş kişiye yeter,'], [11.52, 'kimi uyandıracağını iyi seç.']],
  [[13.54, 'Biri uyandıkça dağ kızar,'], [15.42, 'arkandan çöker.'], [16.82, 'Ben önden inip ocağı yakayım.'], [18.72, 'Haydi, durma!']]] };
const MONT = [0xd9a21b, 0x2f9c8a, 0xc85a9a, 0x6b8f2a, 0x7a5bd0], RENKLER = [[0x7b3fa0, 0xe9c46a, 0x3a1f55, 0x2a9d8f], [0x2f6fb0, 0xe76f51, 0x173a63, 0xe9c46a], [0xb03a48, 0x8ecae6, 0x5a1a24, 0x457b9d], [0x4c8a3f, 0xf4a261, 0x22481c, 0x9d4edd], [0xc9762b, 0x4cc9f0, 0x63360d, 0x386641]];
export class Uyandir {
  /* o: oyun.js'in verdiği araçlar */
  constructor(o) { this.o = o; this.k = []; this.toz = []; this.g = new THREE.Group(); this.g.visible = false; o.scene.add(this.g); this.kurulu = false }
  var(r) { return this.k.some(k => k.rol === r) }
  hazirla() { if (this.kurulu) return; this.kurulu = true; const { ev } = this.o, g = this.g;
    const dis = HAFIF && disEv(ev); this.evler = [0, 1, 2, 3].map(i => { const e = dis ? dis.clone(true) : ev.g.clone(true); g.add(e); e.traverse(m => { if (m.isSprite) { m.material = m.material.clone(); m.material.opacity = .22 } }); return e });
    /* meydan: ateş, taş halka, oturaklar, çeşme */
    const tas = new THREE.MeshStandardMaterial({ color: 0x8d857a, roughness: .95 }), odun = new THREE.MeshStandardMaterial({ color: 0x4a2e1a, roughness: .9 }), ekle = (G, m, x, y, z, f) => { const e = new THREE.Mesh(G, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; f?.(e); this.md.add(e); return e };
    this.md = new THREE.Group(); g.add(this.md); for (let i = 0; i < 12; i++) { const a = i * .5236; ekle(o_kaya(), tas, Math.cos(a) * .72, .08, Math.sin(a) * .72, e => { e.scale.set(.2, .14, .17); e.rotation.y = i * 1.7 }) }
    for (let i = 0; i < 5; i++) ekle(new THREE.CylinderGeometry(.055, .07, .95, 8), odun, Math.cos(i * 1.257) * .2, .28, Math.sin(i * 1.257) * .2, e => { e.rotation.set(Math.sin(i * 1.257) * -.75, 0, Math.cos(i * 1.257) * .75) });
    for (const a of [.9, 2.2, 4.1]) ekle(new THREE.CylinderGeometry(.19, .21, 1.7, 14), odun, Math.cos(a) * 3.7, .19, Math.sin(a) * 3.7, e => { e.rotation.set(Math.PI / 2, 0, a) });
    this.alev = [0, 1, 2].map(i => ekle(new THREE.ConeGeometry(.2 - i * .035, .8 - i * .14, 12, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.4 - i * .3, 1.25 + i * .45, .22 + i * .2), transparent: true, opacity: .75, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), (i - 1) * .11, .62, (i & 1) * .1, e => { e.castShadow = e.receiveShadow = false }));
    /* köy çeşmesi: taş duvar, kiremit saçak, içi oyuk yalak, akan su */
    { const C = this.cesme = new THREE.Group(), Y = new Yap(), { tas: T, koyu: K, kir } = ev.mat, S = new THREE.MeshStandardMaterial({ color: 0x35596b, roughness: .06, metalness: .1, transparent: true, opacity: .86 }), D = new THREE.MeshStandardMaterial({ color: 0x35332f, roughness: .9 }), pr = new THREE.MeshStandardMaterial({ color: 0xa5752c, roughness: .35, metalness: .8 });
      Y.kutu(T, 1.7, 1.75, .42, 0, .8, 0, .6); Y.kutu(T, 1.9, .16, .6, 0, 1.72, 0, .6); Y.kutu(D, .8, .85, .04, 0, 1.0, .2); for (const x of [-.47, .47]) Y.kutu(T, .16, .98, .1, x, .98, .24, .7); Y.ekle(T, new THREE.TorusGeometry(.47, .075, 8, 20, Math.PI).translate(0, 1.42, .22));
      for (const q of [1, -1]) { const M = new THREE.Matrix4().makeRotationX(q * .62).setPosition(0, 1.93, q * .24); Y.kutu(kir, 2.1, .05, .62, 0, 0, 0, .8, M) } Y.kutu(K, 2.0, .09, .09, 0, 2.1, 0, .8);
      Y.kutu(T, 1.5, .44, .11, 0, .2, 1.06, .7); for (const x of [-.695, .695]) Y.kutu(T, .11, .44, .86, x, .2, .63, .7); Y.kutu(D, 1.3, .1, .82, 0, .05, .62); Y.kutu(T, 1.58, .055, .19, 0, .445, 1.07, .7); for (const x of [-.71, .71]) Y.kutu(T, .19, .055, .76, x, .445, .6, .7);
      Y.silindir(pr, .032, .038, .26, 0, 1.0, .32, 14, new THREE.Matrix4().makeRotationX(Math.PI / 2)); Y.kur(C); const su = this.su3 = new THREE.Mesh(new THREE.PlaneGeometry(1.28, .82, 24, 16).rotateX(-Math.PI / 2), S); su.position.set(0, .355, .62); su.receiveShadow = true; const E = new THREE.CatmullRomCurve3([V(0, 1.0, .44), V(0, .97, .53), V(0, .80, .61), V(0, .36, .67)]), ak = new THREE.Mesh(new THREE.TubeGeometry(E, 14, .017, 8), new THREE.MeshStandardMaterial({ color: 0xbfe2ee, roughness: .05, transparent: true, opacity: .7 })); C.add(su, ak); C.position.set(-5.2, 0, -1.6); C.rotation.y = .9; this.md.add(C) }
    /* testi: ağzının üstünden geçen kulptan tutulur, sapın ortası grubun merkezi */
    const p = [[.001, 0], [.055, .002], [.095, .06], [.105, .13], [.08, .2], [.038, .245], [.034, .28], [.052, .305]].map(a => new THREE.Vector2(...a)); this.testi = new THREE.Group(); const kil = new THREE.MeshStandardMaterial({ color: 0xb5622f, roughness: .7, side: THREE.DoubleSide }), b = new THREE.Mesh(new THREE.LatheGeometry(p, 28), kil), kulp = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[-.085, -.185], [-.104, -.11], [-.082, -.035], [-.04, -.004], [0, 0], [.04, -.004], [.082, -.035], [.104, -.11], [.085, -.185]].map(a => V(0, a[1], a[0]))), 30, .0125, 9), kil), bant = new THREE.Mesh(new THREE.TorusGeometry(.1045, .006, 8, 30), new THREE.MeshStandardMaterial({ color: 0x6e3216, roughness: .8 })); b.position.y = -.375; bant.rotation.x = Math.PI / 2; bant.position.y = -.245; b.castShadow = kulp.castShadow = true; this.testi.add(b, kulp, bant); this.testi.visible = false; this.o.scene.add(this.testi);
    /* toz bulutları */
    const dm = ev.duman[0].material.map; for (let i = 0; i < 64; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dm, color: 0xc9b08e, transparent: true, depthWrite: false, opacity: 0 })); s.t = 9; s.visible = false; this.o.scene.add(s); this.toz.push(s) }
  }
  /* köyün evleri ve meydanı: C orta, a dağa göre yön */
  yerles(C, a) {
    const { W } = this.o; this.C = C; this.y = W.h(C.x, C.z); this.kati = [];
    this.g.visible = true; this.md.position.set(C.x, this.y, C.z); this.md.rotation.y = -a + Math.PI / 2 + Math.PI;
    this.evler.forEach((e, i) => { const b = a + [-1.62, -.55, .55, 1.62][i], r = 9.6, x = C.x + Math.cos(b) * r, z = C.z + Math.sin(b) * r, yaw = Math.atan2(C.x - x, C.z - z) + [.12, -.1, .08, -.14][i]; e.position.set(x, W.h(x, z) - .06, z); e.rotation.set(0, yaw, 0); this.kati.push([x, z, Math.sin(yaw), Math.cos(yaw)]) });
  }
  /* köy ve uyandırılabilecek insanlar. Dünya burada değişir, seviye bitince eski hali geri yüklenir */
  kur() {
    const { W, me, ev } = this.o; this.hazirla(); this.temizle(); const a = .52, C = { x: Math.round(Math.cos(a) * 66), z: Math.round(Math.sin(a) * 66) }; W.koyDuz(C.x, C.z, 12.5); W.hedef = C; this.yerles(C, a);
    W.route(); const q = ev.nokta(.5, 4.3); Object.assign(me, { x: q.x, z: q.z, y: W.h(q.x, q.z), yaw: W.ev.yaw }); this.kapi = { x: q.x, z: q.z };
    /* kalbi atan taşlar: yol boyunca, iki yanda, ayrı ayrı */
    for (const s of W.st) { s.heart = false; if (s.mine) continue; s.soz = ''; s.rol = null } const P = W.path(me.x, me.z, 320), sec = []; let yol = 0, son = 4; const roller = Object.keys(ROL).sort(() => Math.random() - .5), ad = { w: [...ADLAR.w].sort(() => Math.random() - .5), m: [...ADLAR.m].sort(() => Math.random() - .5) }, sz = [...SON].sort(() => Math.random() - .5);
    const aday = (x, z, en) => { let e = en, t = null; for (const s of W.st) { const d = Math.hypot(s.x - x, s.z - z), u = Math.abs(W.h(s.x, s.z) - W.h(x, z)); if (d < e && u < .5 + .5 * d && s.tall > .8 && !sec.includes(s) && !sec.some(o => Math.hypot(o.x - s.x, o.z - s.z) < 5)) { e = d; t = s } } return t };
    for (let i = 1; i < P.length; i++) { yol += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (yol - son < 13 || Math.hypot(P[i][0] - C.x, P[i][1] - C.z) < 16) continue; const s = aday(P[i][0], P[i][1], 8); if (s) { sec.push(s); son = yol } }
    sec.forEach((s, i) => { s.heart = true; s.rol = roller[i % 5]; s.n = ''; s.mine = false; s.ad2 = `${ROL[s.rol][0]} ${ad[s.who][i % 8]}`; s.soz = sz[i % sz.length] }); this.aday = sec.length; W.dirty = true;
    this.D0 = this.uzak(me.x, me.z); this.cD = this.D0 + A2.pay; this.basladi = false; this.su = A2.su; this.iz = [[me.x, me.z]]; this.tT = 0; this.sT = 1; this.okT = 0; this.kT = 0; this.itT = 0; this.dok = 0; this.sonD = this.D0; this.t = 0; this.koyT = 0; this.bitti = false;
  }
  temizle() { for (const k of this.k) k.e.visible = false; this.k = []; for (const s of this.toz) { s.t = 9; s.visible = false } if (this.testi) this.testi.visible = false }
  kapat() { this.temizle(); this.g.visible = false; this.o.W.hedef = null }
  /* köye kalan yol, yol haritasından */
  yolD(x, z) { const D = this.o.W.D, i = Math.round(x + HALF), j = Math.round(z + HALF); let b = 1e9; for (let r = 0; r < 4 && b >= 1e9; r++) for (let q = -r; q <= r; q++) for (let p = -r; p <= r; p++) { const d = D[(j + q) * 201 + i + p]; if (d < b) b = d } return b }
  uzak(x, z) { const b = this.yolD(x, z); if (b < 1e9) this.sonD = b; return b < 1e9 ? b : this.sonD }
  get ara() { return Math.max(0, this.cD - this.sonD) }
  uyandir(s) {
    const { W, me, puff, hint } = this.o, i = this.k.length, k = this.kisi(s.who, i); this.su--; W.remove(s); W.route(); k.rol = s.rol; k.ad = s.ad2; k.boy = s.k; k.t = 0; k.poz.set(s.p); k.son.set(s.p); k.uL.value = 2.4; Object.assign(k.S, { who: s.who, x: s.x, y: s.y, z: s.z, yaw: s.yaw, v: 0, ph: rnd(), t: rnd(9), up: 0, stone: 0, crouch: 0, gust: 0, air: 0, reach: 0, tumble: 0, mantle: null, tut: 0, on: false, gL: 0, gR: 0, inis: 0 }); k.i = -1; k.e.visible = true; this.k.push(k); this.basladi = true;
    puff(s.heartP, 60, 2.6, 0x9a948c, 8, 1.2); puff(s.head, 30, 1.6, 0x9fd4ff, 6, 1); snd.play('dagilma', .8, 1.1); snd.play('kalp_al', .8); setTimeout(() => snd.play('kaya', .8, .8), 900); hint(`${k.ad} uyandı! ${ROL[k.rol][2]}`, 4);
    return k;
  }
  kisi(who, i) { const c = (this.havuz ||= {}), ad = who + i; if (c[ad]) return c[ad]; const tex = new Float32Array(NB * 12), dt = new THREE.DataTexture(tex, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType), uL = { value: 2.4 }, r = RENKLER[i % 5], e = this.o.govde(who, dt, uL, [0, 0, r[0], r[1], r[2], r[3], 0x14171c, 0xfff3c8], MONT[i % 5]); return c[ad] = { who, e, tex, dt, uL, S: {}, poz: new Float32Array(LEN), tgt: new Float32Array(LEN), son: new Float32Array(LEN) } }
  /* evlere çarpma */
  /* nokta bir evin içinde mi (kamera için) */
  evIci(X, Y, Z) { return !!this.kati && this.g.visible && Y < this.y + 5.4 && Y > this.y - 1 && this.kati.some(([x, z, s, c]) => { const p = X - x, q = Z - z; return Math.abs(p * c - q * s) < 3.9 && Math.abs(p * s + q * c) < 3.3 }) }
  carp(m, r = .3) { if (this.kati && this.cesme) { /* çeşme */ const q = this.cesme.getWorldPosition(V()), dx = m.x - q.x, dz = m.z - q.z, d = Math.hypot(dx, dz); if (d < 1.15 + r && d > .01) { m.x = q.x + dx / d * (1.15 + r); m.z = q.z + dz / d * (1.15 + r) } } if (!this.kati || Math.hypot(m.x - this.C.x, m.z - this.C.z) > 17) return; for (const [x, z, s, c] of this.kati) { const p = m.x - x, q = m.z - z; let a = p * c - q * s, b = p * s + q * c; const A = 3.35 + r, B = 2.65 + r; if (Math.abs(a) < A && Math.abs(b) < B) { if (A - Math.abs(a) < B - Math.abs(b)) a = Math.sign(a) * A; else b = Math.sign(b) * B; m.x = x + a * c + b * s; m.z = z - a * s + b * c } } const p = m.x - this.C.x, q = m.z - this.C.z, d = Math.hypot(p, q); if (d < 1.1 && d > .01) { m.x = this.C.x + p / d * 1.1; m.z = this.C.z + q / d * 1.1 } }
  /* oyuncunun adımından sonra, oyun sürerken */
  adim(dt, E, moving) {
    const { W, me, hint, puff, lightArrows, petrify, cig, syncLand, touch } = this.o; this.t += dt; const son = this.iz.at(-1); if (Math.hypot(me.x - son[0], me.z - son[1]) > .35 && !me.mantle && !me.fly) this.iz.push([me.x, me.z]); this.carp(me);
    const D = this.uzak(me.x, me.z); if (!this.basladi && this.t > A2.bekle) this.basladi = true; if (this.basladi && !this.dedi) { this.dedi = true; setTimeout(() => this.o.oyunda() && hint('Dağ çökmeye başladı! Oyalanma, köye in', 3.5), 4200) }
    if (this.basladi) this.cD -= dt * (this.D0 + A2.pay) / A2.cokus * (1 + A2.hizlan * this.k.length) * mix(.62, 1.4, clamp((this.ara - 10) / 45)); /* uzaktaysa hızlanır, ensendeyse biraz soluk aldırır */
    /* su dökme */
    let hs = null, hb = 1.85; for (const q of W.st) if (q.heart) { const d = Math.hypot(q.x - me.x, q.z - me.z); if (d < hb && Math.abs(q.heartP.y - me.y - 1) < 1.8) { hb = d; hs = q } } this.yakin = hs;
    if (hs && E && this.su > 0) { this.dok += dt; me.yaw += wrap(Math.atan2(hs.x - me.x, hs.z - me.z) - me.yaw) * Math.min(1, dt * 8); if ((this.damla = (this.damla || 0) - dt) <= 0) { this.damla = .05; puff(hs.head, 5, .5, 0x8fc8ff, 9, .5) } if (this.dok > 1.1) { this.dok = 0; this.uyandir(hs); this.o.iyiles(A2.sifa) } } else { this.dok = 0; if (hs) hint(this.su > 0 ? `${touch ? 'El' : 'E'} tuşunu basılı tut, su dök: ${ROL[hs.rol][0]}, ${ROL[hs.rol][1]}` : 'Suyun bitti, onu bırakmak zorundasın', .3) }
    /* yardım edenler */
    if (this.var('rehber') && (this.okT -= dt) <= 0) { this.okT = 8; lightArrows() }
    if (this.var('guclu') && moving) { let e = null, b = .85; const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw); for (const q of W.st) { const dx = q.x - me.x, dz = q.z - me.z, d = Math.hypot(dx, dz); if (!q.heart && !q.kay && d < b && (dx * fx + dz * fz) / d > .6 && W.top(q) > me.y + .5) { b = d; e = q } } this.itT = e ? this.itT + dt : 0; if (e && this.itT > .22) { this.itT = 0; const s = (e.x - me.x) * fz - (e.z - me.z) * fx > 0 ? 1 : -1; e.kay = { t: 0, x: fz * s, z: -fx * s }; snd.play('kaya', .6, 1.2); hint('Hamal taşı kenara itti', 1.6) } }
    for (const q of W.st) if (q.kay) { const v = 3.2 * dt; q.kay.t += dt; q.x += q.kay.x * v; q.z += q.kay.z * v; q.y = W.h(q.x, q.z) - .06; W.rows(q); if (Math.random() < .4) puff(V(q.x, q.y + .1, q.z), 4, .9, 0x7a7068, 6, .5); if (q.kay.t > .42) { q.kay = null; W.route() } }
    /* çöküş: arkadaki toprak iner, taş yağar, toz kalkar */
    const ar = this.cD - D; if (this.basladi) {
      if ((this.tT -= dt) <= 0) { this.tT = HAFIF ? .2 : .07; const p = this.nokta(0, 4, 30); if (p) this.tozla(p, rnd(5, 9.5)) }
      if ((this.sT -= dt) <= 0) { this.sT = rnd(.7, 1.2); const p = this.nokta(3, 8, 34); if (p) { W.sculpt(p.x, p.z, -rnd(60, 110), 3.2); syncLand(); for (let i = 0; i < (HAFIF ? 2 : 3); i++) this.tozla(p, rnd(3, 5.5)); if (this.o.kayaSay() < 34) cig({ x: p.x, y: p.y + 2.4, z: p.z }, 6, [.2, .62], 3.4); const d = Math.hypot(p.x - me.x, p.z - me.z); { const pan = ((p.x - me.x) * -Math.cos(me.yaw) + (p.z - me.z) * Math.sin(me.yaw)) / (d + 3); snd.tasSesi('kaya', d, pan, 1.1, rnd(.74, .92)); snd.tasSesi('vurus', d, pan, 1.1, rnd(.7, .85)) }; if (d < 18) this.o.sars(.28 * (1 - d / 18) + .05) } }
      if (ar < 14 && (this.uy = (this.uy || 0) - dt) <= 0) { this.uy = 7; hint('Çöküş ensende, koş!', 1.8) }
      if (ar < 0) { for (let i = 0; i < 8; i++) this.tozla(V(me.x + rnd(-2, 2), me.y + .5, me.z + rnd(-2, 2)), 4); petrify('Çöken dağ seni yakaladı.'); return }
    } snd.level('taslasma_dongu', this.basladi ? .12 + .7 * clamp(1 - ar / 30) : 0, 420);
    if (Math.hypot(me.x - this.C.x, me.z - this.C.z) < 7 && !me.fly && me.tumble <= 0) this.o.vardi();
  }
  /* çöken bölgeden, oyuncuya yakın bir yer. en: çöküş çizgisinin kaç metre gerisi, uz, son: oyuncuya uzaklık */
  nokta(en, uz, son) { const { W, me } = this.o; for (let i = 0; i < 40; i++) { const a = rnd(6.283), r = uz + (son - uz) * Math.random() ** 1.4, x = me.x + Math.cos(a) * r, z = me.z + Math.sin(a) * r, d = this.yolD(x, z); if (d < 1e9 && d > this.cD + en && W.h(x, z) > 2.5 && (en === 0 || Math.hypot(x - W.ev.cx, z - W.ev.cz) > 9)) return V(x, W.h(x, z), z) } return null }
  tozla(p, b) { const s = this.toz.reduce((a, c) => c.t > a.t ? c : a); s.t = 0; s.b = b; s.position.copy(p).add(V(rnd(-1, 1), rnd(.2, .9), rnd(-1, 1))); s.vx = rnd(-.5, .5); s.vz = rnd(-.5, .5); s.visible = true }
  /* köy meydanı: herkes ateşin çevresinde */
  meydan(n) { const N = this.k.length + 2, a = -.35 + (n - (N - 1) / 2) * Math.min(.62, 3.6 / N), b = Math.atan2(this.C.z, this.C.x) + a; return V(this.C.x + Math.cos(b) * 2.5, 0, this.C.z + Math.sin(b) * 2.5) }
  /* her karede: uyananlar, testi, ateş, toz */
  ciz(dt, saat, mode, J, root, kam) {
    const { W, me } = this.o, koy = mode === 'koy'; if (koy) this.koyT += dt;
    this.k.forEach((k, n) => {
      const S = k.S; k.t += dt; S.t += dt; const uyan = clamp((k.t - .3) / 1.7), px = S.x, pz = S.z; k.uL.value += ((-.3) - k.uL.value) * (k.t > .35 ? 1 - Math.exp(-dt * 1.9) : 0); let hx = null, hz = null, hiz = 0;
      if (k.t > 1.9) { if (koy) { const p = this.meydan(n + 1); hx = p.x; hz = p.z; const d = Math.hypot(hx - S.x, hz - S.z); hiz = d > 12 ? 9 : Math.min(3.4, d * 2.2); if (d < .12) hiz = 0 } else if (mode === 'oyun') {
        const I = this.iz, dur = I.length - 1 - (n + 1) * 4; if (k.i < 0) { let b = 1e9; I.forEach((q, i) => { const d = Math.hypot(q[0] - S.x, q[1] - S.z); if (d < b) { b = d; k.i = i } }) } while (k.i < dur && Math.hypot(I[k.i][0] - S.x, I[k.i][1] - S.z) < .45) k.i++; const h = I[Math.max(0, Math.min(k.i, I.length - 1))], g = dur - k.i, d = Math.hypot(h[0] - S.x, h[1] - S.z); if (g > 0 || d > .6) { hx = h[0]; hz = h[1]; hiz = clamp(1.5 + g * .32, 1.5, 7.2) } } }
      const v = Math.hypot(S.vx || 0, S.vz || 0); if (hx !== null && hiz > 0) { const d = Math.hypot(hx - S.x, hz - S.z) || 1, q = 1 - Math.exp(-dt * 8); S.vx = mix(S.vx || 0, (hx - S.x) / d * hiz, q); S.vz = mix(S.vz || 0, (hz - S.z) / d * hiz, q) } else { const q = Math.exp(-dt * 9); S.vx = (S.vx || 0) * q; S.vz = (S.vz || 0) * q }
      S.x += S.vx * dt; S.z += S.vz * dt; for (const q of W.st) { const dx = S.x - q.x, dz = S.z - q.z, d = Math.hypot(dx, dz) || .01, r = q.r + .2; if (d < r) { S.x = q.x + dx / d * r; S.z = q.z + dz / d * r } } this.carp(S, .25); { /* birbirinin ve oyuncunun içine girmesinler */ const it = (q, r, g) => { let dx = S.x - q.x, dz = S.z - q.z, d = Math.hypot(dx, dz); if (d < .01) { dx = Math.sin(n * 2.4); dz = Math.cos(n * 2.4); d = 1 } if (d < r) { S.x += dx / d * (r - d) * g; S.z += dz / d * (r - d) * g } }; if (k.t > 1.9) { it(me, .6, 1 - Math.exp(-dt * 24)); for (const q of this.k) if (q !== k && q.t > 1) it(q.S, .62, 1 - Math.exp(-dt * 16)) } }
      S.v += (Math.hypot(S.x - px, S.z - pz) / Math.max(dt, .001) - S.v) * (1 - Math.exp(-dt * 10)); S.v = Math.min(S.v, 7); if (S.v > .4 && v > .3) S.yaw += wrap(Math.atan2(S.vx, S.vz) - S.yaw) * Math.min(1, dt * 9); else if (k.t > 1.9) { const b = koy ? this.C : me; S.yaw += wrap(Math.atan2(b.x - S.x, b.z - S.z) - S.yaw) * Math.min(1, dt * 4) }
      S.ph += S.v / adimBoyu(k.who, S.v) * dt; const y = W.h(S.x, S.z), [ex, ez] = W.grad(S.x, S.z); if (k.t >= 1.9) S.y += ex * (S.x - px) + ez * (S.z - pz); S.y = k.t < 1.9 ? mix(S.y, y, 1 - Math.exp(-dt * 2)) : Math.max(y - .05, mix(S.y, y, 1 - Math.exp(-dt * 18))); const [gx, gz] = W.grad(S.x, S.z); S.up += (gx * Math.sin(S.yaw) + gz * Math.cos(S.yaw) - S.up) * (1 - Math.exp(-dt * 7));
      if (uyan < 1) { gait(S, k.tgt); kar(k.poz, k.tgt, uyan > .15 ? 1 - Math.exp(-dt * 3.2 * uyan) : 0); k.son.set(k.poz) } else { gait(S, k.tgt); if (koy && this.koyT > 3 && S.v < .2) S.reach = 0; kar(k.poz, k.tgt, 1 - Math.exp(-dt * 14)); otur(S, k.poz, (x, z) => W.h(x, z), dt, k.son) }
      const JJ = joints(k.son, k.who), b = mix(k.boy, 1, uyan); bones(JJ, k.who, new THREE.Matrix4().compose(V(S.x, S.y, S.z), new THREE.Quaternion().setFromAxisAngle(YA, S.yaw), V(b, b, b)), k.tex); k.dt.needsUpdate = true;
    });
    if (this.testi) { const T = this.testi, gor = !!J && ['oyun', 'anlat', 'acilis'].includes(mode) && this.su > 0 && !me.mantle && me.tumble <= 0; T.visible = gor && !(mode === 'anlat' && this.o.soz() < 2); if (gor) { const y = this.dok > .1 ? 1 : 0; this.eg = mix(this.eg || 0, y, 1 - Math.exp(-dt * 6)); me.dok = this.eg; const g = tutus(J, 11), k = g.k.transformDirection(root).setY(0).normalize(); T.position.copy(g.p.applyMatrix4(root)); T.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(YA.clone().cross(k), YA, k)); T.rotateZ(1.4 * this.eg) } }
    this.alev?.forEach((a, i) => { a.scale.set(1 + .14 * Math.sin(saat * 9 + i * 2), 1 + .22 * Math.sin(saat * 12.3 + i * 1.7), 1 + .14 * Math.sin(saat * 8 + i)); a.rotation.y = saat * (1 + i * .4) });
    this.evler?.forEach(e => e.traverse(m => { if (m.isSprite) { m.t = ((m.t ?? Math.random()) + dt * .1) % 1; m.position.y = 5.3 + m.t * 3; m.position.x = -2.45 + m.t * m.t * 1.6; m.scale.setScalar(.35 + m.t * 1.6); m.material.opacity = .34 * Math.sin(Math.min(1, m.t * 1.15) * Math.PI) } }));
    if (this.su3 && this.g.visible && !(HAFIF && this.cesme && this.cesme.getWorldPosition(V()).distanceTo(me) > 14)) { const p = this.su3.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), d = Math.hypot(x, z - .05); p.setY(i, .010 * Math.sin(d * 34 - saat * 9) * Math.exp(-d * 2.6) + .002 * Math.sin(x * 9 + saat * 2)) } p.needsUpdate = true; this.su3.geometry.computeVertexNormals() }
    for (const s of this.toz) { if (s.t > 3.4) { s.visible = false; s.t = 9; continue } s.t += dt; const a = Math.min(1, s.t / 3.4); /* 1'i aşarsa aşağıdaki kuvvet NaN olur, ekran bir kare kararır */ s.position.x += s.vx * dt; s.position.z += s.vz * dt; s.position.y += (.9 - a * .5) * dt; s.scale.setScalar(s.b * (.45 + a * 1.1)); s.material.opacity = (HAFIF ? 1 : .85) * Math.min(1, s.t * 5) * (1 - a) ** 1.3 * clamp((kam.distanceTo(s.position) - .3 * s.scale.x) / 5) * (this.C ? clamp((Math.hypot(s.position.x - this.C.x, s.position.z - this.C.z) - 13) / 5) : 1) } /* toz köyün içine dolmaz, kameranın burnunda açılmaz */
  }
}
let KG = null; function o_kaya() { return KG ??= new THREE.IcosahedronGeometry(1, 1) }
