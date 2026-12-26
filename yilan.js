// Üç başlı yılan: model/yilan.bin'deki başlar, her karede yeniden bükülen üç boyun, çöreklenmiş gövde ve kuyruk. Davranışı bolum4.js yönetir.
// Başları kaynak-model/v2/yilan/yap.py yontar.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import { clamp } from './dunya.js';
import { us, rasgele } from './orman.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), mix = (a, b, t) => a + (b - a) * t;
export const BOY = 1.55; /* başın büyüklüğü */

/* üst üste binen pullar; döşenir */
function pulDoku() {
  const n = 256, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), R = rasgele(17), k = 8, s = n / k; x.fillStyle = '#6a6a6a'; x.fillRect(0, 0, n, n);
  for (let j = k * 2 + 1; j >= -1; j--) for (let i = -1; i <= k; i++) { const X = (i + (j & 1 ? .5 : 0) + .5) * s, Y = j * s / 2, t = 190 + ((i + k) % k * 37 + (j + k * 2) % (k * 2) * 53) % 60, g = x.createRadialGradient(X, Y + s * .15, 1, X, Y, s * .72); g.addColorStop(0, `rgb(${t},${t},${t})`); g.addColorStop(.62, `rgb(${t * .82 | 0},${t * .82 | 0},${t * .82 | 0})`); g.addColorStop(1, '#2e2e2e'); x.fillStyle = g; x.beginPath(); x.moveTo(X, Y - s * .62); x.quadraticCurveTo(X + s * .62, Y - s * .2, X + s * .40, Y + s * .34); x.quadraticCurveTo(X, Y + s * .78, X - s * .40, Y + s * .34); x.quadraticCurveTo(X - s * .62, Y - s * .2, X, Y - s * .62); x.fill(); x.strokeStyle = 'rgba(255,255,255,.20)'; x.lineWidth = 1.2; x.beginPath(); x.moveTo(X, Y - s * .25); x.lineTo(X, Y + s * .38); x.stroke() }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t
}
export async function yilanYukle() {
  const b = await (await fetch('model/yilan.bin')).arrayBuffer(), n = new Uint32Array(b, 0, 1)[0], H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), o0 = 4 + n, o = {}, d = v => v + (-v & 3);
  for (const h of H) { if (h.ad[0] !== (HAFIF ? 't' : 'm')) continue; let p = o0 + h.o; const P = new Int16Array(b, p, h.n * 3); p += d(h.n * 6); const T = new Int16Array(b, p, h.n * 2); p += d(h.n * 4); const C = new Uint8Array(b, p, h.n * 3); p += d(h.n * 3); const I = new Uint16Array(b, p, h.t), g = new THREE.BufferGeometry(), c = new THREE.Color(), K = new Float32Array(h.n * 3); for (let i = 0; i < h.n; i++) { c.setRGB(C[i * 3] / 255, C[i * 3 + 1] / 255, C[i * 3 + 2] / 255, THREE.SRGBColorSpace); c.toArray(K, i * 3) } g.setAttribute('position', new THREE.BufferAttribute(Float32Array.from(P, v => v / 16000), 3)); g.setAttribute('uv', new THREE.BufferAttribute(Float32Array.from(T, v => v / 8000), 2)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeVertexNormals(); o[h.ad[1]] = g }
  return o
}
/* taşlaşan deri: uTas 0..1 büyüdükçe renk griye döner, çatlar */
function deriMat(doku, tas, uTas) {
  const m = new THREE.MeshStandardMaterial({ map: doku, bumpMap: HAFIF ? null : doku, bumpScale: 2.2, vertexColors: true, roughness: .46 }); m.gecici = 1; m.onBeforeCompile = s => {
    s.uniforms.uTas = uTas; s.uniforms.tTas = { value: tas }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 yP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nyP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 yP;uniform float uTas;uniform sampler2D tTas;float yK;').replace('#include <color_fragment>', '#include <color_fragment>\n{vec3 q=texture2D(tTas,yP.xy*.22).rgb*.5+texture2D(tTas,yP.zy*.22).rgb*.5;yK=smoothstep(0.,.25,uTas*1.3-q.g*1.2-.02);float ps=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,q*2.1*(.55+1.6*ps),yK);diffuseColor.rgb+=vec3(.9,.45,.12)*yK*(1.-yK)*2.*step(.001,uTas)*step(uTas,.999);}').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.95,yK);')
  }; m.customProgramCacheKey = () => 'yilan'; return m
}
const DUZ = THREE.SRGBColorSpace, SIRT = new THREE.Color().setRGB(.25, .29, .31, DUZ), KOYU = new THREE.Color().setRGB(.13, .15, .17, DUZ), KARIN = new THREE.Color().setRGB(.60, .55, .43, DUZ);
/* boru: P eğrisi boyunca r(t) yarıçaplı, sırtı dikenli, karnı açık. Yer ve yönü her karede yeniden yazılır */
class Boru {
  constructor(mat, n, m, r, uz) {
    this.n = n; this.m = m; this.r = r; const g = this.g = new THREE.BufferGeometry(), k = (n + 1) * (m + 1), u = new Float32Array(k * 2), c = new Float32Array(k * 3), I = [], C = new THREE.Color(); this.p = new Float32Array(k * 3); this.no = new Float32Array(k * 3);
    for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { const o = i * (m + 1) + j, a = j / m * 6.2832, y = Math.cos(a), t = i / n; u[o * 2] = j / m * 6; u[o * 2 + 1] = t * uz * .8; const bant = us(.25, .6, Math.sin(t * uz * 2.1 + Math.sin(a * 2) * .7)); C.copy(SIRT).lerp(KOYU, bant * .75).lerp(KARIN, us(-.15, -.62, y)); C.toArray(c, o * 3); if (i && j) { const q = o - m - 2; I.push(q, q + m + 1, q + 1, q + 1, q + m + 1, q + m + 2) } }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.no, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setIndex(I); this.e = new THREE.Mesh(g, mat); this.e.frustumCulled = false; this.e.castShadow = this.e.receiveShadow = true
  }
  /* f(t, out): eğri */
  yaz(f) {
    const { n, m, p, no } = this, a = V(), b = V(), t = V(), y = V(), x = V(), ust = V(0, 1, 0); for (let i = 0; i <= n; i++) {
      const u = i / n; f(u, a); f(Math.min(1, u + .012), b); f(Math.max(0, u - .012), t); t.subVectors(b, t).normalize(); y.copy(ust).addScaledVector(t, -ust.dot(t)); if (y.lengthSq() < .01) y.set(0, 0, -1).addScaledVector(t, t.z); y.normalize(); ust.lerp(y, .5).normalize(); x.crossVectors(y, t); const r = this.r(u);
      for (let j = 0; j <= m; j++) { const k = j / m * 6.2832, c = Math.cos(k), s = Math.sin(k), R = r * (1 + (j === 0 || j === m ? .16 * (i & 1) + .06 : 0)) * (c < -.5 ? .94 : 1), o = (i * (m + 1) + j) * 3; for (let q = 0; q < 3; q++) { const d = y.getComponent(q) * c + x.getComponent(q) * s; p[o + q] = a.getComponent(q) + d * R; no[o + q] = d } }
    } this.g.attributes.position.needsUpdate = this.g.attributes.normal.needsUpdate = true
  }
}
const bez = (P, t, o) => { const k = 1 - t; return o.set(0, 0, 0).addScaledVector(P[0], k * k * k).addScaledVector(P[1], 3 * k * k * t).addScaledVector(P[2], 3 * k * t * t).addScaledVector(P[3], t * t * t) };
export class Yilan {
  /* x, z yuva; y zemin; yaw ön yüz */
  constructor(G, V0, tas, x, y, z, yaw) {
    const doku = pulDoku(), g = this.g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = yaw; G.add(g); this.yaw = yaw; this.doku = doku; this.uG = { value: 0 }; const gm = deriMat(doku, tas, this.uG), nb = HAFIF ? 22 : 36, nm = HAFIF ? 11 : 18;
    /* çöreklenmiş gövde: iki buçuk halka, içeri doğru yükselir, ucu kuyruk */ const cr = 2.35 * Math.PI * 2; this.coreR = t => mix(3.7, .5, t ** 1.35); this.govde = new Boru(gm, HAFIF ? 60 : 110, nm, t => mix(.62, 1.12, us(0, .3, t)), 30); this.cor = (t, o) => { const a = 2.4 + t * cr, R = this.coreR(t); return o.set(Math.sin(a) * R, .62 + 2.0 * us(.42, 1, t) + .10 * Math.sin(a * 2 + this.t0 * .8), Math.cos(a) * R - .5) }; this.t0 = 0; g.add(this.govde.e);
    this.ky = new Boru(gm, nb, nm, t => mix(.62, .05, t ** 1.1), 9); g.add(this.ky.e); this.kb = V(); this.kuc = V(6.5, .5, 3); this.kH = this.kuc.clone(); this.kk = 0;
    this.b = [-1, 0, 1].map((s, i) => { const u = { value: 0 }, m = deriMat(doku, tas, u), B = { i, s, u, m, G: new THREE.Group(), boyun: new Boru(m, nb, nm, t => mix(.98, .56, us(0, .85, t)), 9), P: V(s * 2.6, 4.6, 2.6), H: V(s * 2.6, 4.6, 2.6), yon: V(0, -.2, 1).normalize(), Hy: V(0, 0, 1), ag: .12, Ha: .12, can: 3, hal: 'bos', t: 0, tas: 0, hiz: 3.2, faz: i * 2.1, k: V(s * .75, 2.2, .1), sars: 0, q: new THREE.Quaternion() };
      const ust = new THREE.Mesh(V0.u, m), c = B.cene = new THREE.Group(), alt = new THREE.Mesh(V0.a, m); alt.position.set(0, .06, .34); c.position.set(0, -.06, -.34); c.add(alt); B.G.add(ust, c); for (const e of [ust, alt]) { e.castShadow = e.receiveShadow = true; e.geometry.kalici = 1 }
      const goz = B.goz = new THREE.MeshStandardMaterial({ color: 0x200400, emissive: [0xa8ff2a, 0xff3a10, 0xffa516][i], emissiveIntensity: 2.6, roughness: .15 }); goz.gecici = 1; const bebek = new THREE.MeshBasicMaterial({ color: 0x050201 }); bebek.gecici = 1; for (const k of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.082, 14, 10), goz); e.position.set(k * .335, .145, .235); const y = new THREE.Mesh(new THREE.SphereGeometry(.05, 8, 8), bebek); y.scale.set(.30, 1.3, .75); y.position.set(k * .392, .146, .265); y.rotation.y = k * .5; B.G.add(e, y) }
      const dm = new THREE.MeshStandardMaterial({ color: 0x6a0f16, roughness: .4 }); dm.gecici = 1; B.dil = new THREE.Group(); { const c0 = [[0, 0, 0], [0, .03, .35], [0, 0, .62]], cz = k => new THREE.CatmullRomCurve3([V(0, 0, .60), V(k * .03, .02, .74), V(k * .10, .06, .90)]); B.dil.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(c0.map(p => V(...p))), 6, .022, 5), dm), new THREE.Mesh(new THREE.TubeGeometry(cz(1), 5, .013, 4), dm), new THREE.Mesh(new THREE.TubeGeometry(cz(-1), 5, .013, 4), dm)); B.dil.position.set(0, .02, .38); c.add(B.dil) }
      B.G.scale.setScalar(BOY); g.add(B.G, B.boyun.e); return B });
    this.adim(0, V(0, 0, 9), 0); for (const B of this.b) { B.P.copy(B.H); this.kaf(B, 1) }
  }
  /* dünya ↔ yuva */
  ic(p, o = V()) { return this.g.worldToLocal(o.copy(p)) }
  dis(p, o = V()) { return this.g.localToWorld(o.copy(p)) }
  yer(B, o = V()) { return this.dis(B.P, o) }
  /* ağzın önü */
  agiz(B, o = V()) { return this.dis(o.copy(B.P).addScaledVector(B.yon, 1.35)) }
  kaf(B, k) { const m = new THREE.Matrix4().lookAt(B.yon, V(), YA), q = new THREE.Quaternion().setFromRotationMatrix(m); B.q.slerp(q, k); B.G.quaternion.copy(B.q); B.G.position.copy(B.P) }
  adim(dt, hedef, saat) {
    this.t0 = saat; const h = this.ic(hedef), g = this.uG.value; for (const B of this.b) {
      const don = B.tas >= 1; if (!don) { const k = 1 - Math.exp(-dt * B.hiz); B.P.lerp(B.H, k); B.yon.lerp(B.Hy, 1 - Math.exp(-dt * Math.max(5, B.hiz * 1.2))).normalize(); B.ag += (B.Ha - B.ag) * (1 - Math.exp(-dt * 11)) }
      B.u.value = B.tas; B.goz.emissiveIntensity = 2.6 * (1 - us(.2, .8, B.tas)) * (B.hal === 'yorgun' || B.hal === 'sapli' ? .35 : 1) * (.85 + .15 * Math.sin(saat * 5 + B.faz)); this.kaf(B, 1 - Math.exp(-dt * 12)); if (B.sars > 0) { B.sars -= dt; B.G.rotateZ(Math.sin(saat * 46) * .16 * B.sars * 2) }
      B.cene.rotation.x = B.ag; const dl = Math.max(0, Math.sin(saat * 1.7 + B.faz * 3)) ** 6 * (B.tas > .1 || B.ag > .5 ? 0 : 1); B.dil.scale.set(1, 1 + .4 * Math.sin(saat * 31), Math.max(.01, dl)); B.dil.visible = dl > .04;
      /* boyun: gövdeden çıkar, S çizerek başın arkasına gelir */ const e = V().copy(B.P).addScaledVector(V(0, 0, 1).applyQuaternion(B.q), -.62 * BOY), geri = V(0, 0, 1).applyQuaternion(B.q), L = e.distanceTo(B.k), P = [B.k, V(B.k.x * 2.0 + e.x * .10, B.k.y + 1.0 + L * .34, B.k.z - .3 - L * .10), V().copy(e).addScaledVector(geri, -L * .42).add(V(0, .25 + .10 * Math.sin(saat * 1.3 + B.faz), 0)), e]; B.eg = P; if (!don || !B.bitti) { B.boyun.yaz((t, o) => bez(P, t, o)); if (don) B.bitti = 1 }
    }
    if (!(g >= 1 && this.dondu)) { this.govde.yaz(this.cor); this.kuc.lerp(this.kH, 1 - Math.exp(-dt * (this.kHiz || 2.5))); this.cor(0, this.kb); const a = this.kb, b = V(); this.cor(.02, b); const d = a.clone().sub(b).normalize(), c = this.kuc, L = a.distanceTo(c), P = [a.clone().addScaledVector(d, -.3), a.clone().addScaledVector(d, L * .35), V(mix(a.x, c.x, .72), mix(a.y, c.y, .55) + .4 * this.kk, mix(a.z, c.z, .72)), c]; this.ky.yaz((t, o) => { bez(P, t, o); o.y = Math.max(o.y, mix(.55, .10, t)); return o }); if (g >= 1) this.dondu = 1 }
  }
  /* taş kesilmiş yılan kırılır: borular dilim dilim ayrılır, kopan yerleri kaya. Dönüş: {e, p dünya yeri, t eksen, r kalınlık, tur bas|boyun|govde|kuyruk} */
  parcala(G) {
    const L = [], az = HAFIF ? .6 : 1, dilim = (B, mat, adet, tur) => {
      const { n, m, p, no, g } = B, C = g.attributes.color.array, U = g.attributes.uv.array, R = rasgele(adet * 7 + L.length), K = Array.from({ length: adet + 1 }, (_, i) => i === 0 ? 0 : i === adet ? n : Math.round(n * (i + R(-.22, .22)) / adet)), dis = K.map((_, i) => Array.from({ length: m + 1 }, (_, j) => i && i < adet ? .16 * Math.sin(j * 2.3 + i * 5) + .12 * Math.sin(j * 5.1 + i) : 0).map((v, j, a) => j === m ? a[0] : v)), ort = i => { const o = V(); for (let j = 0; j < m; j++) o.add(V().fromArray(p, (i * (m + 1) + j) * 3)); return o.divideScalar(m) };
      for (let k = 0; k < adet; k++) {
        const a = K[k], b = K[k + 1], P = [], N = [], T = [], Z = [], I = [], ca = ort(a), cb = ort(b), t = cb.clone().sub(ca).normalize(), r = ca.distanceTo(V().fromArray(p, a * (m + 1) * 3)), q = V(); for (let i = a; i <= b; i++) for (let j = 0; j <= m; j++) { const o = i * (m + 1) + j; q.fromArray(p, o * 3); if (i === a) q.addScaledVector(t, dis[k][j] * r); if (i === b) q.addScaledVector(t, dis[k + 1][j] * r); P.push(q.x, q.y, q.z); N.push(no[o * 3], no[o * 3 + 1], no[o * 3 + 2]); T.push(U[o * 2], U[o * 2 + 1]); Z.push(C[o * 3], C[o * 3 + 1], C[o * 3 + 2]); if (i > a && j) { const s = (i - a) * (m + 1) + j - m - 2; I.push(s, s + m + 1, s + 1, s + 1, s + m + 1, s + m + 2) } }
        for (const [son, c, y] of [[0, ca, -1], [b - a, cb, 1]]) { /* kopan yüz: iki halka, pürüzlü */ const o = P.length / 3, bas = son * (m + 1); for (let h = 0; h < 3; h++) for (let j = 0; j <= m; j++) { q.fromArray(P, (bas + j) * 3).lerp(c, [0, .45, 1][h]); if (h) q.addScaledVector(t, y * r * (h === 2 ? .10 : .14 * Math.sin(j * 3.1 + k) - .05)); P.push(q.x, q.y, q.z); N.push(t.x * y, t.y * y, t.z * y); T.push(j * .3, h * .4); const g = [.36, .42, .30][h]; Z.push(g, g, g); if (h && j) { const s = o + (h - 1) * (m + 1) + j - 1, u = [s, s + 1, s + m + 1, s + 1, s + m + 2, s + m + 1]; I.push(...(y < 0 ? u : u.reverse())) } } }
        const f = new THREE.BufferGeometry(); f.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); f.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); f.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); f.setAttribute('color', new THREE.Float32BufferAttribute(Z, 3)); f.setIndex(I); const c = ca.clone().add(cb).multiplyScalar(.5); f.translate(-c.x, -c.y, -c.z); const e = new THREE.Mesh(f, mat); e.castShadow = e.receiveShadow = true; e.position.copy(c); this.g.add(e); L.push({ e, t: t.clone().applyQuaternion(this.g.quaternion), r, tur })
      } };
    for (const B of this.b) { L.push({ e: B.G, t: V(0, 0, 1).applyQuaternion(B.q).applyQuaternion(this.g.quaternion), r: BOY * .5, tur: 'bas', s: B.s }); dilim(B.boyun, B.m, Math.round(5 * az), 'boyun') } dilim(this.govde, this.govde.e.material, Math.round(15 * az), 'govde'); dilim(this.ky, this.ky.e.material, Math.round(5 * az), 'kuyruk');
    this.g.updateMatrixWorld(true); for (const q of L) { G.attach(q.e); q.p = q.e.position.clone(); q.q0 = q.e.quaternion.clone() } return L
  }
  /* bekleyen baş: sallanır, oyuncuyu gözler. h: oyuncu, yuva eksenlerinde */
  bekle(B, h, saat, dt) { const s = B.s, a = saat * (.8 + .13 * B.i) + B.faz; B.H.set(s * 3.1 + .7 * Math.sin(a) + h.x * .10, 4.5 + (s ? 0 : .9) + .45 * Math.sin(a * 1.6 + 1), 2.7 + .55 * Math.cos(a * .9) - (s ? 0 : .5)); B.Hy.copy(h).setY(h.y + 1).sub(B.P).normalize(); B.Ha = .14 + .08 * Math.sin(a * 2.2); B.hiz = 2.6 }
}
