// 3. seviye, Buz Kesesin: meşaleyle karlı dağa çık, sönmüş ocakları yakıp ısın, kardeleni al, çığdan kızakla kaç.
import * as THREE from 'three';
import { FP, titret, tutus } from './insan.js';
import { N, HALF, FN, clamp, fbm } from './dunya.js';
import { karli, karYagan, alevMat, camlar, kardelen, kizak, Izler } from './kar.js';
import { HAFIF, birlestir } from './telefon.js';
import * as snd from './ses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), us = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) };
/* ayar: buz donma hızı (saniyede), sonuk meşale sönükken katı, tipi rüzgârda açıktayken katı, isi ateş başında ısınma, kalp kalbin ısıttığı, omur meşalenin kendi ömrü (sn), uf rüzgârın meşaleden götürdüğü, cig çığın hızı (m/sn), pay çığın başlangıç uzaklığı */
export const A3 = { buz: 1 / 46, sonuk: 1.7, tipi: 1.7, isi: .30, kalp: .22, omur: 60, uf: .2, cig: 8.7, pay: 28, ara: 34 };
/* ananın sözleri. Ses kaydı gelince ses alanı ve başlama anları kayda göre yazılır */
export const SOZLER3 = { ses: 'ana3', son: 19.4, cevap: { i: 1, sure: 3, yazi: 'Hava çok soğuk ana, sonra giderim.' }, satir: [
  [[0, 'Yavrum, üşüttüm ben.'], [4.06, 'Dermanım şu karlı dağın tepesinde açan kardelen.']],
  [[7.4, 'Ne demek hava soğuk, sonra giderim?'], [9.32, 'Buz kesesin emi!']],
  [[10.67, 'Tövbe, ağzımdan kaçtı...'], [12.77, 'Al şu meşaleyi, yoldaki ocakları yak, ısın.']],
  [[15.73, 'Tipi çıkarsa bir taşın arkasına sığın.'], [18.16, 'Haydi, tez dön!']]] };
/* karlı dağın kaya katları: 1. seviyeden başka geçitler */
const KAT3 = [{ r: 52, a: 1.75, g: 6, h: 3.8 }, { r: 40, a: 3.6, g: 5, h: 4.2 }, { r: 28.5, a: 5.3, g: 4.4, h: 4.4 }, { r: 17, a: 3.5, g: 3.8, h: 4.2 }], CA = .52, OCAK_N = 9;
/* iniş yolu: S çizen kar oluğu */
const YZ0 = -78, YZ1 = 58, yolX = z => 27 * Math.sin((z - YZ1) * .068) * us(YZ1 + 14, YZ1 - 30, z) * us(YZ0 - 8, YZ0 + 26, z);
/* buz lekesinin içinde ne kadar: kenarı dalgalı yuvarlak */
export function lekede(b, x, z) { const dx = x - b.x, dz = z - b.z, a = Math.atan2(dz, dx); return us(1, .72, Math.hypot(dx, dz) / (b.r * (1 + .22 * Math.sin(a * 3 + b.f) + .12 * Math.sin(a * 5 - b.f)))) }
export class Buz {
  /* o: oyun.js'in verdiği araçlar, s2: köy (evler, ateş, toz) 2. seviyeden */
  constructor(o) { this.o = o; this.kurulu = false; this.faz = ''; this.ocak = []; this.buzlar = []; this.agac = []; this.egim = new THREE.Quaternion() }
  hazirla() {
    if (this.kurulu) return; this.kurulu = true; const { scene, U, W } = this.o, g = this.g = new THREE.Group(); scene.add(g); const taz = (G, m, n) => { const e = new THREE.InstancedMesh(G, m, n); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; g.add(e); return e }, S = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });
    this.kar = karYagan(); scene.add(this.kar); this.cam = camlar(U); scene.add(this.cam); this.iz = new Izler(scene, W);
    const kaya = new THREE.IcosahedronGeometry(1, 2), p = kaya.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = .84 + .34 * fbm(x * 1.4 + z + 5, y * 1.4 + 9 - z * .6, 3); p.setXYZ(i, x * k, y * k, z * k) } kaya.computeVertexNormals();
    this.oTas = taz(kaya, S(0x6f6a66), OCAK_N * 11); this.oOdun = taz(new THREE.CylinderGeometry(.05, .065, .92, 9), S(0x4a2e1a), OCAK_N * 6); this.oDirek = taz(new THREE.CylinderGeometry(.028, .036, 2.5, 8), S(0x5b3a22), OCAK_N); this.oBez = Array.from({ length: OCAK_N }, () => { const e = new THREE.Mesh(new THREE.PlaneGeometry(.78, .34, 12, 3), S(0xc22a24, { side: THREE.DoubleSide })); e.castShadow = true; g.add(e); return e });
    this.alev = Array.from({ length: OCAK_N + 1 }, () => { const e = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), alevMat(U)); e.frustumCulled = false; e.renderOrder = 4; g.add(e); return e });
    for (const G of [g, this.o.s2.g]) G.traverse(e => { if (e.isMesh) karli(e.material, U) });
    /* meşale */
    this.mesale = new THREE.Group(); const sap = new THREE.Mesh(new THREE.CylinderGeometry(.015, .02, .5, 9), S(0x5a371d)), bas = new THREE.Mesh(new THREE.CylinderGeometry(.045, .034, .15, 12), S(0x241710)); sap.position.y = .08; bas.position.y = .36; sap.castShadow = bas.castShadow = true; this.mAlev = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), alevMat(U)); this.mAlev.position.y = .37; this.mAlev.frustumCulled = false; this.mAlev.renderOrder = 6; this.mesale.add(sap, bas, this.mAlev); scene.add(this.mesale);
    /* kardelen: biri alınacak, çevresinde küçükleri */
    this.cicek = kardelen(1.5); this.cicek.scale.setScalar(2.6); scene.add(this.cicek); this.tarla = new THREE.Group(); g.add(this.tarla); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .35 + .1 * i, e = HAFIF ? birlestir(kardelen(.35)) : kardelen(.35); if (HAFIF) e.traverse(o => o.castShadow = false); e.scale.setScalar(.8 + .5 * ((i * 7) % 5) / 5); e.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); e.rotation.y = i * 1.9; this.tarla.add(e) }
    this.kizak = kizak(); scene.add(this.kizak); this.top = S(0xe4ecf7, { roughness: .8 });
    /* çığın önündeki kar bulutu */
    const dm = this.o.s2.toz[0].material.map; this.bulut = Array.from({ length: 70 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: dm, color: 0xdfe8f6, transparent: true, depthWrite: false, opacity: 0 })); s.t = 9; s.visible = false; scene.add(s); return s });
  }
  goster(v) { this.g.visible = v; this.kar.visible = v; this.cam.visible = v; this.mesale.visible = this.cicek.visible = this.kizak.visible = false; this.iz.e.visible = v; if (!v) for (const s of this.bulut) { s.t = 9; s.visible = false } }
  kapat() { this.goster(false); for (const a of this.o.s2.alev) a.visible = true; this.faz = ''; this.iz.sil(); this.agac = []; snd.level('ates', 0); snd.level('kizak', 0) }

  /* ---------- 1. bölüm: dağ ---------- */
  kurDag() {
    const { W, me, s2 } = this.o; this.hazirla(); this.goster(true); this.faz = 'dag'; W.base(true, { kat: KAT3, kay: 23 }); for (let i = 0; i < W.H.length; i++) W.push(i); W.relax(400000); W.box = [0, 0, N - 1, N - 1]; W.fine(); W.crowd(300, 31); W.duz();
    const C = { x: Math.round(Math.cos(CA) * 66), z: Math.round(Math.sin(CA) * 66) }; W.koyDuz(C.x, C.z, 12.5); s2.yerles(C, CA); W.engel = [...s2.kati, [C.x, C.z, 0, 1]]; W.hedef = null; W.route(); this.yon = Math.atan2(C.x, C.z);
    for (const s of W.st) { s.n = ''; s.mine = false; if (Math.hypot(s.x - W.ev.cx, s.z - W.ev.cz) < 7.5) s.heart = false }
    const m = V(Math.cos(CA), 0, Math.sin(CA)); Object.assign(me, { x: C.x + m.x * 3.3 - m.z * .5, z: C.z + m.z * 3.3 + m.x * .5, yaw: this.yon }); me.y = W.h(me.x, me.z);
    /* ocaklar yol boyunca, yolun kenarında */
    const P = W.path(C.x - m.x * 11, C.z - m.z * 11, 420); this.yol = P; let l = 0, son = 6; this.ocak = []; for (let i = 1; i < P.length - 6; i++) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); if (l - son < A3.ara || this.ocak.length >= OCAK_N - 1) continue; const [ax, az] = P[i], [bx, bz] = P[i + 1], dx = bx - ax, dz = bz - az, L = Math.hypot(dx, dz) || 1; let e = null; for (const s of [1, -1]) for (const r of [1.7, 2.3, 1.3]) { const x = ax - dz / L * r * s, z = az + dx / L * r * s, [ga, gb] = W.grad(x, z, 1), g = Math.hypot(ga, gb) + (r === 1.3 ? .2 : 0); if (!e || g < e.g) e = { x, z, g } } if (e.g > .75) continue; son = l; this.ocak.push({ x: e.x, z: e.z, yan: 0, t: 0 }) } this.seki();
    this.uzun = l; this.ocak.push({ x: W.ev.cx - W.ev.nx * 2.6, z: W.ev.cz - W.ev.nz * 2.6, yan: 0, t: 0 });
    for (const o of this.ocak) { for (const s of [...W.st]) if (Math.hypot(s.x - o.x, s.z - o.z) < 1.7) W.remove(s); o.y = W.h(o.x, o.z) } W.route(); W.kalpler(C.x - m.x * 11, C.z - m.z * 11, 0); this.yerOcak();
    /* cam gibi buz: yolun üstünde, iki ocak arasında */
    this.buzlar = []; l = 0; son = 0; for (let i = 1; i < P.length - 10; i++) { l += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); const eg = Math.max(...[-3, 0, 3].map(k => { const p = P[Math.max(0, i + k)]; return Math.hypot(...W.grad(p[0], p[1], 1)) })); if (l - son < 22 || eg > .5 || this.ocak.some(o => Math.hypot(o.x - P[i][0], o.z - P[i][1]) < 6.5)) continue; son = l; this.buzlar.push({ x: P[i][0], z: P[i][1], r: rnd(3.2, 4.6), f: rnd(6) }) } this.boya();
    this.cicekYer = V(W.ev.cx + W.ev.nx * 1.2, 0, W.ev.cz + W.ev.nz * 1.2); this.cicekYer.y = W.h(this.cicekYer.x, this.cicekYer.z); this.cicek.position.copy(this.cicekYer); this.cicek.rotation.set(0, 1, 0); this.cicek.visible = true; this.tarla.visible = true; this.tarla.position.copy(this.cicekYer); for (const e of this.tarla.children) e.position.y = W.h(this.cicekYer.x + e.position.x, this.cicekYer.z + e.position.z) - this.cicekYer.y - .01;
    this.ormanla((x, z) => { const r = Math.hypot(x, z); return r > 22 && Math.hypot(x - C.x, z - C.z) > 15.5 && !this.ocak.some(o => Math.hypot(o.x - x, o.z - z) < 4) && !P.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.4) }, 120, 17);
    this.atesi = 1; this.yakma = 0; this.t = 0; this.dedi = 0; this.kopuk = 0; W.dirty = true;
  }
  /* ocakların dibini küçük bir düzlük yapar */
  seki() { const { W } = this.o, g = W.st.map(s => W.h(s.x, s.z)); for (const o of this.ocak) { const L = W.h(o.x, o.z), ci = Math.round(o.x + HALF), cj = Math.round(o.z + HALF); for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) { const k = (cj + j) * N + ci + i, t = us(1.6, 5, Math.hypot(ci + i - HALF - o.x, cj + j - HALF - o.z)); W.H[k] = L * (1 - t) + W.H[k] * t } } W.box = [0, 0, N - 1, N - 1]; W.fine(); W.st.forEach((s, i) => { const d = W.h(s.x, s.z) - g[i]; if (Math.abs(d) > .01) { s.y += d; W.rows(s) } }) }
  yerOcak() {
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(); let a = 0, b = 0; this.ocak.forEach((o, n) => {
      for (let i = 0; i < 11; i++) { const t = i * .571 + n, x = o.x + Math.cos(t) * .62, z = o.z + Math.sin(t) * .62; this.oTas.setMatrixAt(a++, M.compose(V(x, this.o.W.h(x, z) + .07, z), q.setFromEuler(e.set(i, i * 1.7, n)), V(.19, .15, .17))) }
      for (let i = 0; i < 6; i++) { const t = i * 1.047; this.oOdun.setMatrixAt(b++, M.compose(V(o.x + Math.cos(t) * .17, o.y + .28, o.z + Math.sin(t) * .17), q.setFromEuler(e.set(Math.sin(t) * -.72, 0, Math.cos(t) * .72)), V(1, 1, 1))) }
      const w = o.d = n * 2.1, px = o.x + Math.cos(w) * 1.05, pz = o.z + Math.sin(w) * 1.05, py = this.o.W.h(px, pz); this.oDirek.setMatrixAt(n, M.compose(V(px, py + 1.15, pz), q.setFromEuler(e.set(.03, 0, .05)), V(1, 1, 1))); this.oBez[n].visible = true; this.oBez[n].kok = V(px - .05, py + 2.2, pz); const A = this.alev[n]; A.position.set(o.x, o.y + .12, o.z); A.scale.set(1.5, 2.1, 1); A.visible = false;
    }); this.oTas.count = a; this.oOdun.count = b; this.oDirek.count = this.ocak.length; for (let i = this.ocak.length; i < OCAK_N; i++) { this.oBez[i].visible = this.alev[i].visible = false } for (const i of [this.oTas, this.oOdun, this.oDirek]) i.instanceMatrix.needsUpdate = true;
  }
  /* buz lekelerini zeminin köşelerine boya */
  boya() { const a = this.o.buzA(); a.array.fill(0); for (const b of this.buzlar) { const R = Math.ceil(b.r * 2.6), ci = Math.round((b.x + HALF) * 2), cj = Math.round((b.z + HALF) * 2); for (let j = -R; j <= R; j++) for (let i = -R; i <= R; i++) { const k = (cj + j) * FN + ci + i; if (k >= 0 && k < a.array.length) a.array[k] = Math.max(a.array[k], lekede(b, (ci + i) / 2 - HALF, (cj + j) / 2 - HALF)) } } a.needsUpdate = true }
  buzda(x, z) { let k = 0; for (const b of this.buzlar) if (Math.abs(b.x - x) < 7 && Math.abs(b.z - z) < 7) k = Math.max(k, lekede(b, x, z)); return k }
  ormanla(uygun, n, tohum) {
    const { W } = this.o; let sd = tohum; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, M = new THREE.Matrix4(); this.agac = []; for (let i = 0; i < 6000 && this.agac.length < n; i++) { const a = R() * 6.283, r = Math.sqrt(R()) * 80, x = Math.cos(a) * r, z = Math.sin(a) * r, y = W.h(x, z), [ga, gb] = W.grad(x, z, 1); if (y < 1.2 || Math.hypot(ga, gb) > .95 || fbm(x * .06 + tohum, z * .06, 2) < .30 || !uygun(x, z) || this.agac.some(t => Math.hypot(t.x - x, t.z - z) < 2.6) || W.st.some(s => Math.hypot(s.x - x, s.z - z) < 1.3)) continue; const k = .62 + R() * .75; this.agac.push({ x, z, r: .2 * k + .06, k, y }); this.cam.setMatrixAt(this.agac.length - 1, M.compose(V(x, y - .12, z), new THREE.Quaternion().setFromEuler(new THREE.Euler((R() - .5) * .1, R() * 6.28, (R() - .5) * .1)), V(k, k * (.9 + R() * .25), k))) }
    this.cam.count = this.agac.length; this.cam.instanceMatrix.needsUpdate = true;
  }
  agacCarp(m, r = .25) { let c = null; for (const t of this.agac) { const dx = m.x - t.x, dz = m.z - t.z, q = t.r + r; if (Math.abs(dx) < q && Math.abs(dz) < q) { const d = Math.hypot(dx, dz) || .01; if (d < q) { m.x = t.x + dx / d * q; m.z = t.z + dz / d * q; c = t } } } return c }
  /* donma hızı: meşale yanıyorsa yavaş, tipide açıktaysan hızlı, ateş başında hiç */
  hiz() { if (this.faz === 'kizak') return A3.buz * .35; if (this.isinan) return 0; const { gust } = this.o; return A3.buz * (this.atesi > 0 ? 1 : A3.sonuk) * mix(1, A3.tipi, this.acikta * clamp(gust.k)) }
  yanan() { return this.ocak.filter(o => o.yan).length }
  /* oyuncunun adımından sonra. bos: E o anda kalbe gitmiyorsa true */
  adim(dt, E, bos) {
    const { W, me, hint, puff, gust, touch, isit, shelter } = this.o; this.t += dt; this.agacCarp(me); s2carp(this.o.s2, me); this.acikta = gust.on > 0 ? (shelter() ? .1 : me.crouch > .5 ? .4 : 1) : 0;
    let y = null, b = 1e9; for (const o of this.ocak) { const d = Math.hypot(o.x - me.x, o.z - me.z); if (d < b) { b = d; y = o } } if (b < .85) { me.x = y.x + (me.x - y.x) / b * .85; me.z = y.z + (me.z - y.z) / b * .85 } const koyde = Math.hypot(me.x - this.o.s2.C.x, me.z - this.o.s2.C.z) < 4.2; this.isinan = (y.yan && b < 3.3 && Math.abs(y.y - me.y) < 2) || koyde;
    if (this.isinan) { isit(A3.isi * dt); if (this.atesi < 1) { if (this.atesi <= 0) snd.play('kalp_al', .4, 1.5); this.atesi = Math.min(1, this.atesi + dt * 1.2) } } else if (this.atesi > 0) { this.atesi -= dt * (1 / A3.omur + A3.uf * this.acikta * clamp(gust.k)); if (this.atesi <= 0) { this.atesi = 0; puff(this.mAlev.getWorldPosition(V()), 14, .8, 0x9aa3ad, -.6, 1); snd.play('adim_kar1', .7, .6); hint('Meşalen söndü! Daha çabuk donarsın, bir ocak yak', 3.5) } }
    this.elde = 0; if (!y.yan && b < 2.1 && Math.abs(y.y - me.y) < 1.8) { if (E && bos) { const sur = this.atesi > 0 ? .7 : 2.4; this.elde = 1; this.yakma += dt / sur; me.yaw += wrap(Math.atan2(y.x - me.x, y.z - me.z) - me.yaw) * Math.min(1, dt * 8); if (Math.random() < .4) puff(V(y.x, y.y + .35, y.z), 2, .9, 0xffa040, 5, .5); if (this.yakma >= 1) { this.yakma = 0; y.yan = 1; y.t = 0; puff(V(y.x, y.y + .5, y.z), 40, 2.4, 0xff9a30, -1.5, 1.3); snd.play('kalp_al', .7, .8); snd.play('dagilma', .4, 1.4); this.o.yandi(this.yanan(), this.ocak.length) } } else { this.yakma = 0; if (bos) hint(`${touch ? 'El' : 'E'} tuşunu basılı tut, ${this.atesi > 0 ? 'ocağı yak' : 'çakmak taşıyla ocağı yak'}`, .3) } } else this.yakma = 0;
    if (this.t > 6 && !this.dedi && y && !y.yan && b < 16) { this.dedi = 1; hint('Kırmızı bezli direğin dibinde sönmüş ocak var', 3) }
    /* zirve */
    const d = Math.hypot(me.x - this.cicekYer.x, me.z - this.cicekYer.z); if (d < 9 && !this.gordu) { this.gordu = 1; hint('Kardelen! Karın içinde parlıyor', 3) } if (d < 1.7 && !me.fly && me.tumble <= 0 && bos) { if (E) this.o.kopar(); else hint(`${touch ? 'El' : 'E'} tuşu: kardeleni kopar`, .3) }
  }

  /* ---------- 2. bölüm: çığ ve kızak ---------- */
  kurInis() {
    const { W, me, s2 } = this.o; this.hazirla(); this.goster(true); this.faz = 'kizak'; this.tarla.visible = false; W.base(true); this.yola(); const H = W.H, E = this.egri;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
      const x = i - HALF, z = j - HALF; let sw = 0, sy = 0, dm = 1e9; for (let n = 0; n < E.length; n += 2) { const e = E[n], dz = z - e.z; if (dz > 17 || dz < -17) continue; const dx = x - e.x, d2 = dx * dx + dz * dz; if (d2 < dm) dm = d2; const w = Math.exp(-d2 / 26) + 1e-9; sw += w; sy += w * e.y } const d = Math.sqrt(dm); let y = sw > 0 ? sy / sw : mix(48, 3, clamp((z + 80) / 140)); if (dm > 400) y = mix(48, 3, clamp((z - YZ0) / (YZ1 - YZ0)));
      const t = Math.max(0, d - 2.6), du = 9 * (1 - Math.exp(-(t * t) / 46)) * us(YZ1 + 6, YZ1 - 18, z); y += du * (.9 + .5 * fbm(x * .09 + 3, z * .09, 3)) + .5 * us(3, 9, d) * (fbm(x * .3, z * .3 + 8, 3) - .5) * 2; const r = Math.hypot(x, z), kn = clamp((r - 84) / 11); H[j * N + i] = y * (1 - kn * kn * (3 - 2 * kn)) - 5 * kn;
    }
    W.st = []; W.ev = { x: 0, z: -400, cx: 0, cz: -400, nx: 0, nz: 1, yaw: 0 }; W.box = [0, 0, N - 1, N - 1]; W.fine(); const C = { x: Math.round(yolX(YZ1)), z: YZ1 + 13 }; W.koyDuz(C.x, C.z, 11); s2.yerles(C, Math.PI / 2); W.engel = s2.kati; W.hedef = C; this.ocak = []; this.yerOcak(); this.buzlar = []; this.boya();
    W.peak = { x: E[0].x, z: E[0].z, h: E[0].y }; W.route(); for (const e of E) e.y = W.h(e.x, e.z);
    /* yolun kenarında donanlar ve kalpleri: kalpler oluğun içinde, biri sağda biri solda */
    let sd = 77; const R = (a = 1, b) => { sd = sd * 16807 % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a) }, ad = ['uzanan', 'tasiyan', 'kollar', 'zafer', 'yardim', 'yuruyen', 'siper', 'sendeleyen', 'diz', 'emekleyen'], L = E.at(-1).s; let k = 1;
    for (let s = 24; s < L - 22; s += 7.4) { const e = this.nerede(s), kalpli = (k % 3) === 0, y = (k % 2 ? 1 : -1) * (kalpli ? R(1.2, 2) : R(2.2, 4.4)); k++; const x = e.x + e.nx * y, z = e.z + e.nz * y; W.add({ x, z, y: W.h(x, z) - .08, yaw: R(6.28), k: R(.95, 1.15), p: titret(FP[ad[R(ad.length) | 0]], R), who: R() < .5 ? 'w' : 'm', seed: 1, heart: kalpli, hg: W.h(x, z), steps: 0 }) }
    this.ormanla((x, z) => { const q = this.uzak(x, z); return Math.hypot(x - C.x, z - C.z) > 14.5 && q > 5.2 && (q < 13 || (x * 7 | 0) % 2) && Math.hypot(x - E[0].x, z - E[0].z) > 7 }, 135, 9);
    /* yol boyunca meşaleli değil, kırmızı bezli direkler yönü gösterir */
    const b = E[4], ta = Math.atan2(b.tx, b.tz); Object.assign(me, { x: b.x, z: b.z, y: W.h(b.x, b.z), yaw: ta, vx: b.tx * 4, vz: b.tz * 4 }); this.v = 4; this.s = b.s; this.cs = b.s - A3.pay; this.hava = 0; this.vy = 0; this.carpT = 0; this.izT = 0; this.bT = 0; this.t = 0; this.kizY = me.y; this.egim.identity(); this.kizak.visible = true; this.yat = 0; this.cicek.visible = true; W.dirty = true;
  }
  yola() { const E = this.egri = []; let s = 0, px = yolX(YZ0), pz = YZ0; for (let z = YZ0; z <= YZ1 + 13; z += .5) { const x = yolX(z); s += Math.hypot(x - px, z - pz); E.push({ x, z, s }); px = x; pz = z } const L = s; E.forEach((e, i) => { const a = E[Math.max(0, i - 1)], b = E[Math.min(E.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z); e.tx = (b.x - a.x) / l; e.tz = (b.z - a.z) / l; e.nx = e.tz; e.nz = -e.tx; const q = e.s / L; e.y = 3 + 45 * Math.pow(1 - q, 1.12); /* tümsekler: kızak havalanır */ for (const t of [.27, .52, .74]) { const d = e.s - t * L; e.y += 1.35 * us(-13, -.5, d) * us(2.2, -.2, d) } }) }
  nerede(s) { const E = this.egri; let a = 0, b = E.length - 1; while (a < b) { const m = (a + b) >> 1; if (E[m].s < s) a = m + 1; else b = m } return E[a] }
  uzak(x, z) { let b = 1e9; for (let i = 0; i < this.egri.length; i += 3) { const e = this.egri[i], d = (e.x - x) ** 2 + (e.z - z) ** 2; if (d < b) b = d } return Math.sqrt(b) }
  /* oluktaki yerin: yalnız yakın çevrede arar, komşu kıvrıma atlamaz */
  ilerle(x, z) { let b = 1e9, e = null; for (const q of this.egri) if (Math.abs(q.s - this.s) < 14) { const d = (q.x - x) ** 2 + (q.z - z) ** 2; if (d < b) { b = d; e = q } } this.d = Math.sqrt(b); this.s = e.s; return e }
  kay(dt, ix, iy) {
    const { W, me, hint, puff, sars, calm } = this.o, e = this.ilerle(me.x, me.z), [gx, gz] = W.grad(me.x, me.z), L = this.egri.at(-1).s; this.t += dt; this.carpT = Math.max(0, this.carpT - dt);
    /* yön: oyuncu kıvırır, kızak oluğa kendiliğinden de biraz uyar */
    this.yat += (ix - this.yat) * (1 - Math.exp(-dt * 7)); const on = this.nerede(Math.min(L, this.s + 5)), th = Math.atan2(on.x - me.x, on.z - me.z); if (!this.hava) { me.yaw += -this.yat * 2.1 * dt; me.yaw += wrap(th - me.yaw) * dt * (Math.abs(ix) > .1 ? .7 : 1.5) }
    const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw), eg = gx * fx + gz * fz; if (!this.hava) { this.v += (-eg * 13 + iy * 2.2 - (this.v - 6) * .30 - this.v * Math.abs(this.yat) * .05) * dt; this.v = clamp(this.v, iy < 0 ? 3 : 4.5, 17) }
    const k = 1 - Math.exp(-dt * (this.hava ? .3 : 4.2)); me.vx += (fx * this.v - me.vx) * k; me.vz += (fz * this.v - me.vz) * k; if (!this.hava) { const yx = gx - eg * fx, yz = gz - eg * fz; me.vx -= yx * 6.5 * dt; me.vz -= yz * 6.5 * dt } me.x += me.vx * dt; me.z += me.vz * dt;
    /* oluktan taşma */
    if (this.d > 9.5) { const q = (this.d - 9.5) / this.d; me.x += (e.x - me.x) * q; me.z += (e.z - me.z) * q }
    const y = W.h(me.x, me.z), hz = Math.hypot(me.vx, me.vz), dus = me.vx * gx + me.vz * gz; if (this.hava) { this.vy -= 17 * dt; me.y += this.vy * dt; if (me.y <= y) { me.y = y; const sert = this.vy - dus; this.hava = 0; snd.play('adim_kar2', 1.4, .7); snd.play('dagilma', .35, .7); for (let i = 0; i < 3; i++) puff(V(me.x, y + .1, me.z), 26, 3.4, 0xe4edfa, 7, .8); if (sert < -6) sars(.18) } } else { if (me.y > y + .05 && this.kVy - dus > 3.0) { this.hava = 1; this.vy = this.kVy; hint('Uçuyorsun!', 1) } else me.y = y } this.kVy = this.hava ? this.vy : mix(this.kVy ?? dus, dus, 1 - Math.exp(-dt * 14)); if (!this.hava && me.y - y > .02) me.y = y;
    /* çarpma: donanlar devrilmez, çam da; yavaşlarsın */
    let c = null; for (const s of W.st) { const dx = me.x - s.x, dz = me.z - s.z, r = s.r + .42, d = Math.hypot(dx, dz) || .01; if (s.heart && d < 2.1 && Math.abs(s.y - me.y) < 2) { this.o.kalpAl(s); continue } if (d < r && me.y < W.top(s) - .3) { me.x = s.x + dx / d * r; me.z = s.z + dz / d * r; c = [dx / d, dz / d] } } { const t = this.agacCarp(me, .42); if (t && me.y < t.y + 2) c = [(me.x - t.x) / (t.r + .42), (me.z - t.z) / (t.r + .42)] }
    if (c) { const vn = me.vx * c[0] + me.vz * c[1]; if (vn < 0) { me.vx -= vn * 1.35 * c[0]; me.vz -= vn * 1.35 * c[1] } { /* takılıp kalma: burnunu engelin boş yanına çevir */ const yan = fx * c[1] - fz * c[0] > 0 ? 1 : -1; me.yaw += (yan > 0 ? -1 : 1) * Math.min(.9, 5 * dt + (this.carpT <= 0 ? .35 : 0)) } if (this.carpT <= 0 && vn < -2) { this.carpT = .8; this.v *= .38; this.o.canAl(.16); sars(.4); snd.play('dagilma', .9, 1.1); snd.play('buz1', .5, .9); puff(V(me.x, me.y + .6, me.z), 60, 3.6, 0xe4edfa, 8, 1); hint('Çarptın! Toparlan, çığ yaklaşıyor', 1.4) } }
    /* çığ: uzaktaysa hızlanır, ensendeyse az soluk aldırır */
    const ar = this.s - this.cs; this.cs += A3.cig * dt * mix(.80, 1.5, clamp((ar - 8) / 46)) * us(0, 2.5, this.t + .8); this.ara = ar; if ((this.bT -= dt) <= 0) { this.bT = HAFIF ? .055 : .035; for (let n = 0; n < (HAFIF ? 1 : 2); n++) { const q = this.nerede(clamp(this.cs - rnd(0, 9), 0, L)), w = rnd(-8, 8); this.bulutla(q.x + q.nx * w, q.z + q.nz * w, rnd(5, 10), q) } } if (ar < 16) sars(.05 + .10 * (1 - ar / 16)); snd.level('taslasma_dongu', .25 + .85 * clamp(1 - ar / 40), 520); snd.level('kizak', this.hava ? .05 : .16 + .5 * clamp(hz / 15), 2500 + hz * 260); if (ar < 11 && (this.uy = (this.uy || 0) - dt) <= 0) { this.uy = 5; hint('Çığ ensende!', 1.4) }
    /* görünüş: eğime yatar, iz bırakır, kar savurur */
    const nr = V(-gx, 1, -gz).normalize(), yt = V(0, 1, 0).applyAxisAngle(V(fx, 0, fz), -this.yat * .22); if (this.hava) nr.lerp(V(0, 1, 0), .7).normalize(); this.egim.slerp(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), nr.add(yt).normalize()), 1 - Math.exp(-dt * 9)); if (!this.hava && (this.izT -= hz * dt) <= 0) { this.izT = .42; for (const s of [-.27, .27]) this.iz.bas(me.x + fz * s, me.z - fx * s, me.yaw, .13, .62); puff(V(me.x - fx * .7, me.y + .08, me.z - fz * .7), 3 + Math.abs(this.yat) * 9, 1.4 + hz * .1, 0xe4edfa, 6, .5) }
    me.v = 0; me.fly = false; me.crouch = 1; me.on = true; me.up = 0; me.air = this.hava ? .25 : 0; me.reach = 0; me.tut = 0; me.gust = 0; me.sen = 0; me.tumble = 0;
    if (ar < 0) { for (let i = 0; i < 12; i++) this.bulutla(me.x + rnd(-2, 2), me.z + rnd(-2, 2), 5, e); this.o.petrify('Çığ seni yuttu.'); return } if (this.s > L - 11) this.o.vardi();
  }
  bulutla(x, z, b, q) { const s = this.bulut.reduce((a, c) => c.t > a.t ? c : a); s.t = 0; s.b = b; s.position.set(x, this.o.W.h(x, z) + rnd(.6, 3.2), z); s.vx = q.tx * rnd(5, 10); s.vz = q.tz * rnd(5, 10); s.visible = true }

  /* ---------- her karede ---------- */
  ciz(dt, saat, mode, J, root, kam, uPx) {
    const { me, gust, W } = this.o, U = this.kar.U, T = clamp(gust.k); U.uT.value = saat; const ruz = V(1.3 + .8 * Math.sin(saat * .4) + gust.x * 9 * T, 0, .7 * Math.cos(saat * .31) + gust.z * 9 * T); U.uO.value.x += ruz.x * dt; U.uO.value.z += ruz.z * dt; U.uO.value.y -= (1.5 + T * 1.2) * dt; U.uH.value.set(ruz.x, -1.5 - T, ruz.z).sub(kam.hiz); U.uPx.value = uPx; U.uAm.value = mix(.62, 1.05, T) * (1 - .75 * this.o.gun());
    /* meşale */
    const el = this.faz === 'dag' && !!J && ['oyun', 'tas'].includes(mode) || (mode === 'anlat' && this.o.soz() >= 2), m = this.mesale; m.visible = el && !!J; if (m.visible) { const sirt = me.mantle || me.tumble > 0, g = sirt ? { p: V(-.19, .02, -.24).applyQuaternion(J.Q[3]).add(J.P[3]), k: V(-.12, 1, -.1).normalize().applyQuaternion(J.Q[3]) } : tutus(J, 11); /* iki eli de gerekince çantanın yanına takılır */ m.position.copy(g.p.applyMatrix4(root)); m.quaternion.setFromUnitVectors(V(0, 1, 0), g.k.transformDirection(root)); const k = mode === 'tas' ? 0 : Math.max(0, this.atesi), t = .9 + .1 * Math.sin(saat * 21); this.mAlev.material.uniforms.k.value += ((k > 0 ? .35 + .65 * k : 0) - this.mAlev.material.uniforms.k.value) * (1 - Math.exp(-dt * 8)); this.mAlev.scale.set(.5 * t, .2 + .42 * Math.min(1, k * 1.3), 1); this.mAlev.visible = this.mAlev.material.uniforms.k.value > .03; this.mAlev.getWorldPosition(U.uLP.value) } else U.uLP.value.set(0, -99, 0);
    /* ocaklar */
    let yk = 1e9; this.ocak.forEach((o, i) => { const A = this.alev[i], d = Math.hypot(o.x - me.x, o.z - me.z); if (o.yan) { o.t += dt; const g = Math.min(1, o.t / 1.4), uz = clamp(kam.p.distanceTo(A.position) / 16, 1, 3.2); A.visible = true; A.material.uniforms.k.value = g; A.scale.set(2.1 * g * uz * (.96 + .06 * Math.sin(saat * 13 + i)), 1.9 * g * uz * (.94 + .08 * Math.sin(saat * 9 + i)), 1); yk = Math.min(yk, d) } const B = this.oBez[i], p = B.geometry.attributes.position, a = Math.atan2(ruz.x, ruz.z); B.position.copy(B.kok); B.rotation.y = a - Math.PI / 2; if (d < (HAFIF ? 16 : 40) || saat % 1 < dt * 2) { for (let q = 0; q < p.count; q++) { const u = (q % 13) / 12; p.setXYZ(q, u * .78, .17 - ((q / 13) | 0) * .113 * (1 - u * .45) - u * u * (.34 - .28 * T), .13 * u * Math.sin(saat * (6 + 5 * T) - u * 5 + i)) } p.needsUpdate = true; B.geometry.computeVertexNormals() } });
    { const C = this.o.s2.C, A = this.alev[OCAK_N]; for (const a of this.o.s2.alev) a.visible = false; A.visible = true; A.position.set(C.x, this.o.s2.y + .16, C.z); A.material.uniforms.k.value = 1; const uz = clamp(kam.p.distanceTo(A.position) / 16, 1, 3); A.scale.set(2.3 * uz, 2.1 * uz * (.95 + .07 * Math.sin(saat * 9)), 1) }
    const kd = this.o.s2.C ? Math.hypot(this.o.s2.C.x - me.x, this.o.s2.C.z - me.z) : 99; snd.level('ates', mode === 'harita' ? 0 : .75 * clamp(1 - Math.min(yk, kd) / 11) ** 1.6 + (this.atesi > 0 && el ? .05 : 0));
    /* kızak ve kardelen */
    const K = this.kizak; if (this.faz === 'kizak') { K.visible = true; if (mode === 'oyun' || mode === 'tas') { K.position.set(me.x, me.y, me.z); K.quaternion.copy(this.egim).multiply(new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), me.yaw)) } } const F = this.cicek; if (this.faz === 'dag' && mode !== 'cicek') { F.visible = true; F.scale.setScalar(2.6 + .12 * Math.sin(saat * 2.4)) } else if (J && !(mode === 'koy' && this.verdi)) { const p = tutus(J, mode === 'cicek' || mode === 'koy' ? 11 : 7).p.add(V(0, -.06, 0)).applyMatrix4(root); F.visible = mode !== 'tas'; F.position.copy(p); F.scale.setScalar(1.25); F.rotation.set(0, me.yaw + 1, 0) } else if (this.verdi) { F.position.copy(this.verdi); F.scale.setScalar(1.25) }
    for (const s of this.bulut) { if (s.t > 1.9) { s.visible = false; s.t = 9; continue } s.t += dt; const a = Math.min(1, s.t / 1.9); s.position.x += s.vx * dt; s.position.z += s.vz * dt; s.position.y += (2.2 - a * 2) * dt; s.scale.setScalar(s.b * (.5 + a * .9)); s.material.opacity = .9 * Math.min(1, s.t * 7) * (1 - a) ** 1.1 }
    /* soğukta nefes */
    if (J && mode !== 'tas' && (this.nf = (this.nf || 0) - dt) <= 0) { this.nf = me.v > 3 ? 1.5 : 2.6; const p = J.P[5].clone().add(V(0, -.02, .16)).applyMatrix4(root); this.o.puff(p, 5, .22, 0x9fb2cc, -.15, .9) }
  }
}
const s2carp = (s2, me) => s2.carp(me);
