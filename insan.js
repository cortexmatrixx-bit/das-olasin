// İnsan: gerçek kişiden kaydedilmiş hareketler (Rocketbox, Universal Animation Library) + araziye basan ayaklar ve tutunan eller.
// Poz = 22 kemiğin dinlenme pozuna göre dönüşü (dörtlük) + kalça kayması. Taş olan kişi son pozunu aynen saklar.
import * as THREE from 'three';
export const NB = 22, LEN = 91; // 0 kalça, 1-3 bel/sırt, 4 boyun, 5 baş, 6-9 sol kol, 10-13 sağ kol, 14-17 sol bacak, 18-21 sağ bacak
const PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20], V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) };
export const REST = {}, FP = {}, OP = {}; let KL = {};
const coz = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++)u[i] = s.charCodeAt(i); return new Int16Array(u.buffer) };
/* kayıttan bir an: t 0..1 */
export const klipEkle = (ad, k) => { KL[ad] ||= { ...k, q: coz(k.q), p: coz(k.p) } };
export function klip(ad, t, out) { const k = KL[ad], n = k.n, f = k.loop ? ((t % 1) + 1) % 1 * n : cl(t) * (n - 1), i = Math.min(n - 1, f | 0), j = k.loop ? (i + 1) % n : Math.min(n - 1, i + 1), a = f - i; for (let b = 0; b < 22; b++) { const x = (i * 22 + b) * 4, y = (j * 22 + b) * 4, s = k.q[x] * k.q[y] + k.q[x + 1] * k.q[y + 1] + k.q[x + 2] * k.q[y + 2] + k.q[x + 3] * k.q[y + 3] < 0 ? -1 : 1; for (let c = 0; c < 4; c++)out[b * 4 + c] = (k.q[x + c] * (1 - a) + k.q[y + c] * s * a) / 32000 } for (let c = 0; c < 3; c++)out[88 + c] = (k.p[i * 3 + c] * (1 - a) + k.p[j * 3 + c] * a) / 10000; return out }
/* iki pozu karıştır (dörtlükler kısa yoldan) */
export function kar(a, b, t, out = a) { if (t <= 0) { if (out !== a) out.set(a); return out } for (let i = 0; i < 88; i += 4) { const s = a[i] * b[i] + a[i + 1] * b[i + 1] + a[i + 2] * b[i + 2] + a[i + 3] * b[i + 3] < 0 ? -1 : 1; let l = 0; for (let c = 0; c < 4; c++) { const v = a[i + c] * (1 - t) + b[i + c] * s * t; out[i + c] = v; l += v * v } l = 1 / Math.sqrt(l || 1); for (let c = 0; c < 4; c++)out[i + c] *= l } for (let i = 88; i < 91; i++)out[i] = a[i] * (1 - t) + b[i] * t; return out }
/* sonradan yüklenen kişi (3. bölümün yaşlısı): erkeğin hareketleriyle oynar */
export function kisiEkle(who, d) { REST[who] = { ...REST.m, j: d.j.map(p => V(...p)), boy: d.boy, lamp: V(...d.lamp), ense: V(...d.ense) } }
/* poz -> eklem konumları */
export function joints(f, who) { const r = REST[who], J = { P: [], Q: [], who }; for (let b = 0; b < 22; b++)J.Q.push(Q().set(f[b * 4], f[b * 4 + 1], f[b * 4 + 2], f[b * 4 + 3]).normalize()); J.P[0] = r.j[0].clone().add(V(f[88], f[89], f[90])); for (let b = 1; b < 22; b++)J.P[b] = V(0, 0, 0); fk(J, 1); return uc(J) }
const t1 = V(), qa = Q(); function fk(J, from, to = 21) { const r = REST[J.who].j; for (let b = from; b <= to; b++)J.P[b].copy(r[b]).sub(r[PAR[b]]).applyQuaternion(J.Q[PAR[b]]).add(J.P[PAR[b]]) }
function uc(J) { const r = REST[J.who]; J.ht = V(0, r.boy - r.j[5].y, .02).applyQuaternion(J.Q[5]).add(J.P[5]); J.neck = J.P[4]; J.chest = V(0, 1.3 - r.j[3].y, .1).applyQuaternion(J.Q[3]).add(J.P[3]); return J }
export function yaz(J, f) { for (let b = 0; b < 22; b++) { const q = J.Q[b]; f[b * 4] = q.x; f[b * 4 + 1] = q.y; f[b * 4 + 2] = q.z; f[b * 4 + 3] = q.w } const r = REST[J.who].j[0]; f[88] = J.P[0].x - r.x; f[89] = J.P[0].y - r.y; f[90] = J.P[0].z - r.z; return f }
export const on = (J, bs, q) => { for (const b of bs) J.Q[b].premultiply(q) };
/* hedef kolun boyundan uzaksa omuz ona doğru gider (en çok 24 derece). Omuzun ilk duruşu J.om'da göğse göre saklanır: aynı karede yinelenen uzanma üst üste binmez */
function omuz(J, a, hedef, w) {
  const boy = J.P[a].distanceTo(J.P[a + 1]) + J.P[a + 1].distanceTo(J.P[a + 2]), K = J.P[a - 1], g = J.Q[3], om = J.om ||= {}, q0 = om[a] ||= g.clone().invert().multiply(J.Q[a - 1]), ilk = g.clone().multiply(q0), r = REST[J.who].j, kol = r[a].clone().sub(r[a - 1]).applyQuaternion(ilk), eksik = kol.clone().add(K).distanceTo(hedef) - boy * .985;
  if (eksik <= 0 && !om['k' + a]) return; om['k' + a] = 1; const yon = hedef.clone().sub(K).normalize(), u = kol.clone().normalize(), aci = Math.min(u.angleTo(yon), .42, Math.max(0, eksik) / kol.length() * 1.15) * w; J.Q[a - 1].copy(ilk); if (aci > 1e-4) J.Q[a - 1].premultiply(Q().setFromAxisAngle(u.cross(yon).normalize(), aci));
  const d = V(0, 0, 0).copy(r[a]).sub(r[a - 1]).applyQuaternion(J.Q[a - 1]).add(K).sub(J.P[a]); for (let b = a; b < a + 3; b++) J.P[b].add(d);
}
/* iki kemikli uzanma: a üst, a+1 alt, a+2 uç */
const va = V(), vb = V(), vc = V(), vd = V(), ve = V();
export function uzan(J, a, hedef, kutup, w = 1, ucDon = false) {
  if (w > 0 && a < 14) omuz(J, a, hedef, w);
  if (w <= 0) return; const A = J.P[a], B = J.P[a + 1], C = J.P[a + 2], T = va.copy(C).lerp(hedef, w), l1 = A.distanceTo(B), l2 = B.distanceTo(C), d = vb.copy(T).sub(A), L = cl(d.length(), Math.abs(l1 - l2) + .02, l1 + l2 - .004); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), dog = vc.copy(B).sub(A); dog.addScaledVector(d, -dog.dot(d)); const kt = vd.copy(kutup); kt.addScaledVector(d, -kt.dot(d)).normalize(); if (dog.lengthSq() < 1e-5) dog.copy(kt); dog.normalize().lerp(kt, w * .85).normalize();
  const nB = ve.copy(A).addScaledVector(d, x).addScaledVector(dog, h), q1 = Q().setFromUnitVectors(t1.copy(B).sub(A).normalize(), nB.clone().sub(A).normalize()); J.Q[a].premultiply(q1); const eC = C.clone().sub(B).applyQuaternion(q1).normalize(); J.Q[a + 1].premultiply(q1); const son = A.clone().addScaledVector(d, L), q2 = Q().setFromUnitVectors(eC, son.clone().sub(nB).normalize()); J.Q[a + 1].premultiply(q2); if (ucDon) { J.Q[a + 2].premultiply(q1).premultiply(q2); if (a > 13) J.Q[a + 3].premultiply(q1).premultiply(q2) } B.copy(nB); C.copy(son); if (a > 13) { const r = REST[J.who].j; J.P[a + 3].copy(r[a + 3]).sub(r[a + 2]).applyQuaternion(J.Q[a + 2]).add(C) }
}
/* el: d bilekten parmaklara, a avucun baktığı yön, k kapalı elin içinden geçen sapın yönü (başparmak tarafı) */
const elE = {}; export function elEks(who, a) { return elE[who + a] ||= (() => { const r = REST[who].j, s = a === 7 ? 1 : -1, d = r[a + 2].clone().sub(r[a + 1]).normalize(), av = V(-s * .80, -.60, .03); /* parmak dibi sırasından ölçüldü, bütün gövdelerde aynı */ av.addScaledVector(d, -av.dot(d)).normalize(); return { d, a: av, k: d.clone().cross(av).multiplyScalar(-s), y: .027 } })() }
const taban = (d, a) => { const x = d.clone().normalize(), y = a.clone().addScaledVector(x, -a.dot(x)).normalize(); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)) };
/* eli çevir: parmaklar yon'e, avuç avuc'a bakar. w: ne kadar */
export function elCevir(J, a, yon, avuc, w = 1) { const e = elEks(J.who, a); J.Q[a + 2].slerp(Q().setFromRotationMatrix(taban(yon, avuc).multiply(taban(e.d, e.a).transpose())), w); burul(J, a) }
/* bilek kendi ekseninde dönmez, önkol döner: elin önkol eksenindeki dönüşünün yarısından çoğunu önkol, birazını üst kol üstlenir. Eklemlerin yeri değişmez, yalnız kol kendi ekseninde döner. J.bu bu karede verilen payı tutar */
const PAY = [.18, .62];
function burul(J, a) {
  const r = REST[J.who].j, x = r[a + 2].clone().sub(r[a + 1]).normalize(), bu = J.bu ||= {}, o = bu[a] || 0, q = J.Q[a + 1].clone().invert().multiply(J.Q[a + 2]); let t = 2 * Math.atan2(q.x * x.x + q.y * x.y + q.z * x.z, q.w); t = Math.atan2(Math.sin(t), Math.cos(t)) + o; t = Math.atan2(Math.sin(t), Math.cos(t));
  const n = t * PAY[1] * (1 - ss(2.5, 3.1, Math.abs(t))), d = n - o; bu[a] = n; J.Q[a + 1].premultiply(Q().setFromAxisAngle(x.applyQuaternion(J.Q[a + 1]), d)); const v = d * PAY[0] / PAY[1]; J.Q[a].premultiply(Q().setFromAxisAngle(t1.copy(J.P[a + 1]).sub(J.P[a]).normalize(), v))
}
/* kapalı elin içindeki sapın yeri ve yönü, gövde eksenlerinde. e.y avuç yüzünün bilek kemiğinden derinliği (parmak() ölçer), h sap ekseninin avuçtan uzaklığı */
export const TUT = { t: .074, h: .021 };
export function tutus(J, a) { const e = elEks(J.who, a), q = J.Q[a + 2]; return { p: e.d.clone().multiplyScalar(TUT.t).addScaledVector(e.a, e.y + TUT.h).applyQuaternion(q).add(J.P[a + 2]), k: e.k.clone().applyQuaternion(q) } }
/* ---------- temas: el bir şeye değerken hep bunlar kullanılır. J.yum: elin parmakları o temasa göre kapanır (0 serbest, 1 kavramış, eksi düz), dokunmayan el boş kalır ---------- */
export const parmakla = (J, a, v, w = 1) => { const y = J.yum ||= [null, null], i = a === 7 ? 0 : 1, o = y[i] ?? 0; y[i] = o + (v - o) * cl(w) };
/* yalnız uzan ile konan iki el de tuttuğunu kavrar */
export const sik = (J, w = 1, v = 1) => { parmakla(J, 7, v, w); parmakla(J, 11, v, w) };
/* sahne bir şey söylemezse parmaklar: taşa yaslanınca düz, meşale ve matarada kapalı, koşarken hafif bükük */
export const elHal = S => { const k = cl(((S.v || 0) - 2) / 3) * .4 * (1 - (S.tut || 0)), d = -.15 * Math.max(S.tut || 0, S.mantle ? 1 : 0); return [k + d, S.mesale > .02 || S.testi > .02 ? 1 : Math.max(k + d, .8 * (S.al || 0))] };
/* avuç p noktasına yaslanır: n dokunulan yüzün içine, d parmakların yönü (hepsi gövde ekseninde) */
export function yasla(J, a, p, n, d, w) {
  if (w <= 0) return; const s = a === 7 ? 1 : -1, e = elEks(J.who, a), y = d.clone().addScaledVector(n, -d.dot(n)).normalize(), h = p.clone().addScaledVector(n, -e.y).addScaledVector(y, -.085);
  for (let i = 0; i < 3; i++) { uzan(J, a, h, V(s * .75, -.75, -.15), w, true); elCevir(J, a, y, n, w); h.add(p).sub(e.d.clone().multiplyScalar(.085).addScaledVector(e.a, e.y).applyQuaternion(J.Q[a + 2]).add(J.P[a + 2])) } parmakla(J, a, -.12, w)
}
/* yumruk p noktasındaki sırığı kavrar; başparmak yb ucuna bakar */
export function kavra(J, a, p, yb, w, ic = V(a === 7 ? -1 : 1, 0, 0)) {
  if (w <= 0) return; const s = a === 7 ? 1 : -1, av = ic.clone().addScaledVector(yb, -ic.dot(yb)).normalize(), d = av.clone().cross(yb).multiplyScalar(-s), h = p.clone();
  for (let i = 0; i < 4; i++) { uzan(J, a, h, V(s * .8, -.6, -.2), w, true); elCevir(J, a, d, av, w); if (w > .98) h.add(p).sub(tutus(J, a).p) } parmakla(J, a, 1, w)
}
/* ellerden önce: hedefler kolun boyundan uzaksa gövde öne eğilir (en çok 28 derece) */
export function yetis(J, hedefler, w = 1) {
  let g = 0; for (const [a, p] of hedefler) { const boy = J.P[a].distanceTo(J.P[a + 1]) + J.P[a + 1].distanceTo(J.P[a + 2]); if (p.z > J.P[a].z) g = Math.max(g, J.P[a].distanceTo(p) + .06 - boy - .04) } if (g > 0) egil(J, Math.min(.49, g * 2.2) * w, 0, .8); return g
}
/* gerçek diz çöküş: iki diz yerde, uyluklar dik (mont ve pantolon birbirine girmez), baldırlar geride yatar, ayak sırtı yerde, sırt düz. egik: arkaya oturuş */
export function dizCok(J, w, egik = 0) {
  if (w <= 0) return; const l1 = J.P[14].distanceTo(J.P[15]), l2 = J.P[15].distanceTo(J.P[16]), kx = .075, r = REST[J.who].j, ay = [[14, 1], [18, -1]].map(([a, s]) => ({ a, s, p: J.P[a + 2].clone() })), kalca = (J.P[14].y + J.P[18].y) / 2, hed = kx + l1 * Math.cos(egik) - .004, u = ss(0, 1, w), D = (kalca - hed) * u, dz = -l1 * Math.sin(egik) * u, q = Q().setFromAxisAngle(V(1, 0, 0), 2.86); for (let i = 0; i < 22; i++) { J.P[i].y -= D; J.P[i].z += dz }
  for (const { a, s, p } of ay) { const K = V(s * .115, kx, J.P[a].z + l1 * Math.sin(egik) + .02), c = p.lerp(V(s * .10, .072, K.z - l2 * .999), u); c.y += .10 * Math.sin(u * Math.PI); uzan(J, a, c, V(s * .12, -.25 * u, 1), 1); for (const b of [a + 2, a + 3]) J.Q[b].slerp(q, u); J.P[a + 3].copy(r[a + 3]).sub(r[a + 2]).applyQuaternion(J.Q[a + 2]).add(J.P[a + 2]) }
}
/* sahne duruşları arasında yumuşak geçiş: bir karede sıçrayan poz, ekrandaki son pozdan .26 saniyede yenisine varır. Hikâye bölümlerinde oynarken hep, kısa sahnelerde yalnız yumusak = 1 olan sahnede (oyun.js) */
export function gecir(S, J, dt) {
  const G = S.ge ||= { son: new Float32Array(LEN), eski: new Float32Array(LEN), t: 9, v: 0 }, f = yaz(J, new Float32Array(LEN)); if (G.v && dt > 0) { let m = 0; for (let b = 0; b < 88; b += 4) m = Math.max(m, 2 * Math.acos(Math.min(1, Math.abs(f[b] * G.hd[b] + f[b + 1] * G.hd[b + 1] + f[b + 2] * G.hd[b + 2] + f[b + 3] * G.hd[b + 3])))); if (m > .35 && m > dt * 22) { G.eski.set(G.son); G.t = 0 } }
  G.hd = f; G.v = 1; G.t += dt; if (G.t < .26) { const o = kar(G.eski, f, ss(0, .26, G.t), new Float32Array(LEN)), N = joints(o, J.who); for (let b = 0; b < 22; b++) { J.P[b].copy(N.P[b]); J.Q[b].copy(N.Q[b]) } uc(J); G.son.set(o) } else G.son.set(f)
}
/* parmaklar: model/<k>_el.json (kaynak-model/v2/el_bake.mjs) her köşenin hangi parmakta ve kaçıncı boğumda olduğunu, boğumların yerini ve bükülme eksenini verir.
   Bükme golge.js'te (yum) yapılır. Bütün kişiler tek dokuda (EL): kişi başına 10 satır (sol 5, sağ 5 parmak), satırda 3 boğumun yeri + kapanma açısı ve ekseni + açılma açısı, sonda serbest duruş.
   yu köşe özniteliği: [satır + 1, boğum 0..3]. Parmak değeri: -1 dümdüz, 0 modeldeki duruş, 1 sapı kavramış, 1.5 yumruk */
const KISI = 16; export const EL = new THREE.DataTexture(new Float32Array(7 * 10 * KISI * 4), 7, 10 * KISI, THREE.RGBAFormat, THREE.FloatType); const elSira = {};
/* parmakları kişinin gövdesine bağlar; dosya gelmezse el modeldeki duruşunda kalır */
export async function elVeri(k, g) {
  try {
    const r = await fetch(`model/${k}_el.json`); if (!r.ok) return; const j = await r.json(), s = elSira[k] ??= Object.keys(elSira).length; if (s >= KISI) return;
    const { yu, el } = parmak(j, g.attributes.position.count, new Uint16Array(coz(j.i).buffer), k, s * 10); EL.image.data.set(el, s * 280); EL.needsUpdate = true; g.setAttribute('yu', new THREE.BufferAttribute(yu, 2))
  } catch (e) { console.warn('el', k, e) }
}
export function parmak(e, n, ix, who, sira = 0) {
  const yu = new Float32Array(n * 2), el = new Float32Array(280), r = REST[who].j, D = (a, b) => V(...e.e.slice(a, b)), don = (p, o, x, t) => p.sub(o).applyAxisAngle(x, t).add(o); for (let i = 0; i < ix.length; i += 2) { yu[ix[i] * 2] = (ix[i + 1] >> 12) + 1 + sira; yu[ix[i] * 2 + 1] = (ix[i + 1] & 4095) / 1000 }
  for (let f = 0; f < 10; f++) {
    const p = f % 5, a = f < 5 ? 7 : 11, h = elEks(who, a), O = r[a + 2]; if (!p) { h.y = .010; for (const c of [1, 2, 3, 4]) h.y += D((f + c) * 18, (f + c) * 18 + 3).sub(O).dot(h.a) / 4 } const sap = O.clone().addScaledVector(h.d, TUT.t).addScaledVector(h.a, h.y + TUT.h), P = [0, 1, 2].map(j => D((f * 3 + j) * 6, (f * 3 + j) * 6 + 3)), X = [0, 1, 2].map(j => D((f * 3 + j) * 6 + 3, (f * 3 + j) * 6 + 6)), kap = [0, 0, 0], ac = [0, 1, 2].map(j => (j ? e.k[2] : e.k[0] + e.k[1] * p) + [.05, .25, .2][j]);
    const uz = P[2].distanceTo(P[1]) * .8, G = [P[0], P[1], P[2], P[2].clone().add(P[2].clone().sub(P[1]).setLength(uz).applyAxisAngle(X[2], p ? e.k[2] : .1))].map(v => v.clone());
    if (p === 4) for (let j = 0; j < 3; j++) kap[j] = el[((f - 1) * 7 + j * 2) * 4 + 3] + [.22, .15, .15][j]; /* serçe, yüzük parmağına uyar */
    else if (p) for (let j = 0; j < 3; j++) { /* her boğum sapa değene kadar kapanır */ const ek = X[j], uc = G[j + 1].clone(), duz = v => v.sub(sap).addScaledVector(h.k, -v.dot(h.k)), A = duz(G[j].clone()), uzak = t => { const u = duz(don(uc.clone(), G[j], ek, t)).sub(A), k = cl(-A.dot(u) / u.lengthSq()); return u.multiplyScalar(k).add(A).length() }; let t = -.25; while (t < 1.45 && uzak(t) > SAP * (1 - .2 * j)) t += .02;  kap[j] = t; for (let q = j + 1; q < 4; q++) don(G[q], G[j], ek, t) }
    else { /* başparmak karşıdan gelip parmakların üstüne yatar */ const T = sap.clone().addScaledVector(h.d, BAS[0]).addScaledVector(h.a, BAS[1]).addScaledVector(h.k, BAS[2]), L = T.distanceTo(G[0]), ek = G[3].clone().sub(G[0]).cross(T.clone().sub(G[0])).normalize(); let t = 0; for (; t < .9; t += .03) { const u = G[3].clone(); don(u, G[2], ek, t * 1.3); don(u, G[1], ek, t); if (u.distanceTo(G[0]) < L) break } don(G[3], G[2], ek, t * 1.3); for (const q of [2, 3]) don(G[q], G[1], ek, t); const y = Q().setFromUnitVectors(G[3].sub(G[0]).normalize(), T.sub(G[0]).normalize()), g = Math.hypot(y.x, y.y, y.z); X[0].set(y.x, y.y, y.z).divideScalar(g || 1); X[1] = X[2] = ek; kap[0] = 2 * Math.atan2(g, y.w); kap[1] = t; kap[2] = t * 1.3; ac[0] = .2; ac[1] = ac[2] = .12 }
    for (let j = 0; j < 3; j++) el.set([...P[j].toArray(), kap[j], ...X[j].toArray(), ac[j]], (f * 7 + j * 2) * 4); el[(f * 7 + 6) * 4] = (e.k[0] > .2 ? [-.2, -.5, -.42, -.36, -.3] : [.1, .1, .16, .22, .28])[p]
  }
  return { yu, el };
}
const SAP = .027, BAS = [-.004, .029, .030]; /* kapalı elde parmak ortasının sap eksenine uzaklığı; başparmak ucunun saptan kayması */
/* gövdeyi öne/yana eğ: her omur biraz katılır */
export function egil(J, x, z = 0, bas = .6) { if (Math.abs(x) + Math.abs(z) < .002) return; const e = new THREE.Euler(); const k = f => Q().setFromEuler(e.set(x * f, 0, z * f)); on(J, [1], k(.35)); on(J, [2], k(.7)); on(J, [3, 6, 7, 8, 9, 10, 11, 12, 13], k(1)); on(J, [4], k(1 - bas * .4)); on(J, [5], k(1 - bas)); fk(J, 1, 13) }

/* son bakış: el önkoldan en çok 70 derece ayrılır. Fazlası varsa bilek açılır, tutulan yer aynı kalsın diye kol yeniden uzanır.
   Elin kendi ekseninde dönüşünün fazlasını önkol üstlenir (gerçek kolda da önkol döner), bilek burkulmaz */
const BIL = 1.22, BUR = 1.15;
function bilek(J) {
  const r = REST[J.who].j; for (const a of [7, 11]) {
    const x = r[a + 2].clone().sub(r[a + 1]).normalize(), yon = () => x.clone().applyQuaternion(J.Q[a + 2]), kol = () => J.P[a + 2].clone().sub(J.P[a + 1]).normalize(); if (yon().angleTo(kol()) > BIL) {
      const G = J.P[a + 2].clone().addScaledVector(yon(), .085); for (let i = 0; i < 4; i++) { const d = yon(), f = kol(), k = d.angleTo(f); if (k > BIL) { const e = d.clone().cross(f); if (e.lengthSq() < 1e-5) e.copy(J.P[a + 1]).sub(J.P[a]).cross(f); J.Q[a + 2].premultiply(Q().setFromAxisAngle(e.normalize(), k - BIL)) } const h = G.clone().addScaledVector(yon(), -.085); if (h.distanceTo(J.P[a + 2]) < .004) break; uzan(J, a, h, J.P[a + 1].clone().multiplyScalar(2).sub(J.P[a]).sub(J.P[a + 2]), 1, true) }
    }
    const q = J.Q[a + 1].clone().invert().multiply(J.Q[a + 2]); let w = 2 * Math.atan2(q.x * x.x + q.y * x.y + q.z * x.z, q.w); if (w > Math.PI) w -= 2 * Math.PI; if (w < -Math.PI) w += 2 * Math.PI; const e = w - cl(w, -BUR, BUR); if (e) J.Q[a + 1].premultiply(Q().setFromAxisAngle(kol(), cl(e, -1.6, 1.6)))
  }
}
export function bones(J, who, root, out, off = 0) { if (J.P[13]) bilek(J); const r = REST[who].j, m = new THREE.Matrix4(), one = V(1, 1, 1); for (let b = 0; b < 22; b++) { const p = t1.copy(r[b]).negate().applyQuaternion(J.Q[b]).add(J.P[b]); m.compose(p, J.Q[b], one).premultiply(root); const e = m.elements, o = off + b * 12; for (let i = 0; i < 3; i++) { out[o + i * 4] = e[i]; out[o + i * 4 + 1] = e[4 + i]; out[o + i * 4 + 2] = e[8 + i]; out[o + i * 4 + 3] = e[12 + i] } } return J.Q }
export const pack = f => { let s = ''; for (let i = 0; i < LEN; i++)s += String.fromCharCode(cl(Math.round(f[i] * (i < 88 ? 127 : 100)), -127, 127) + 128); return btoa(s) };
export const unpack = s => { const b = atob(s); if (b.length !== LEN) { const k = Object.keys(FP); return new Float32Array(FP[k[b.charCodeAt(3) % k.length]]) } const o = new Float32Array(LEN); for (let i = 0; i < LEN; i++)o[i] = (b.charCodeAt(i) - 128) / (i < 88 ? 127 : 100); return o };
/* taşlar birbirinin kopyası olmasın */
export function titret(f, R) { const o = new Float32Array(f), q = Q(), e = new THREE.Euler(); for (const b of [3, 5, 7, 8, 11, 12]) { q.setFromEuler(e.set(R(-.14, .14), R(-.16, .16), R(-.14, .14))); qa.set(o[b * 4], o[b * 4 + 1], o[b * 4 + 2], o[b * 4 + 3]).premultiply(q); o[b * 4] = qa.x; o[b * 4 + 1] = qa.y; o[b * 4 + 2] = qa.z; o[b * 4 + 3] = qa.w } return o }

export function kur(w, m, h, a) {
  for (const [k, d] of [['w', w], ['m', m], ['a', a]]) REST[k] = { j: d.j.map(p => V(...p)), boy: d.boy, lamp: V(...d.lamp), ense: V(...d.ense), sac: d.sac };
  KL = {}; for (const k in h) KL[k] = { ...h[k], q: coz(h[k].q), p: coz(h[k].p) };
  /* donma pozları: kayıttan bir an, eller ve dizler hedefe uzatılır */
  const poz = (ad, t, fn) => { const J = joints(klip(ad, t, new Float32Array(LEN)), 'm'); fn?.(J); return yaz(J, new Float32Array(LEN)) }, el = (J, L, R, k = [0, -.4, -.6]) => { if (L) uzan(J, 7, V(...L), V(.7, k[1], k[2]), 1, true); if (R) uzan(J, 11, V(...R), V(-.7, k[1], k[2]), 1, true) }, cok = (J, y, z = 0) => { J.P[0].y += y; J.P[0].z += z; fk(J, 1) }, ayak = (J, L, R) => { if (L) uzan(J, 14, V(...L), V(.1, .1, 1), 1); if (R) uzan(J, 18, V(...R), V(-.1, .1, 1), 1) }, bak = (J, x) => { on(J, [4], Q().setFromAxisAngle(V(1, 0, 0), x * .4)); on(J, [5], Q().setFromAxisAngle(V(1, 0, 0), x)); fk(J, 1, 13) };
  /* el öpme: öne eğilir, iki eliyle anasının elini tutar */
  OP.op = poz('m_dur', 0, J => { cok(J, -.07, -.06); ayak(J, [.10, .1, .10], [-.10, .1, -.12]); egil(J, .72, 0, .55); bak(J, .1); const b = J.P[5]; el(J, [.07, b.y - .19, b.z + .16], [-.07, b.y - .19, b.z + .16]) });
  Object.assign(FP, {
    zafer: poz('m_dur', 0, J => { egil(J, -.08); bak(J, -.28); el(J, [.36, 1.02, .08], [-.26, 2.12, .1]) }),
    kollar: poz('m_dur', .2, J => { egil(J, -.16); bak(J, -.4); el(J, [.68, 1.82, .02], [-.68, 1.82, .02]) }),
    uzanan: poz('m_yuru', .08, J => { egil(J, .1); bak(J, -.45); el(J, [.18, 1.98, .42], [-.24, 1.86, .3]) }),
    diz: poz('m_dur', 0, J => { cok(J, -.44, .02); ayak(J, [.12, .1, .34], [-.12, .13, -.4]); on(J, [20, 21], Q().setFromAxisAngle(V(1, 0, 0), 1.1)); egil(J, .3, 0, .2); bak(J, .25); el(J, [.14, .62, .36], [-.2, .5, .3]) }),
    comelen: poz('comel', .3), kosan: poz('m_kos2', .1), kosan2: poz('w_kos3', .55), yuruyen: poz('m_hizli', .05), devrilen: poz('devril', .3), sendeleyen: poz('sendele', .4), emekleyen: poz('comel_yuru', .3),
    tasiyan: poz('m_dur', .1, J => { cok(J, -.1); ayak(J, [.16, .1, .06], [-.16, .1, -.1]); egil(J, .06); bak(J, -.2); el(J, [.24, 2.02, .1], [-.24, 2.02, .1], [0, -.2, .3]) }),
    dayanan: poz('it', .2), yardim: poz('m_yuru', .55, J => { egil(J, .42, 0, .8); el(J, [.12, .95, .78], null) }),
    yatan: poz('devril', 1), siper: poz('m_hizli', .3, J => { egil(J, .3); el(J, [-.02, 1.62, .4], [-.3, 1.0, .2]) }),
    tirmanan: poz('m_kos', .15, J => { egil(J, .35); bak(J, -.4); el(J, [.2, 1.92, .5], [-.22, 1.4, .52]) }),
  });
}

/* ---------- canlı oyuncu ---------- */
const A = new Float32Array(LEN), B = new Float32Array(LEN), hizlar = who => ['yuru', 'hizli', 'kos', 'kos2', 'kos3'].map(a => [who + '_' + a, KL[who + '_' + a]]);
/* hıza göre iki kaydı karıştırır; S.ph adım evresidir ve gerçek adım boyuna göre ilerler, ayak kaymaz */
export function adimBoyu(who, v) { const H = hizlar(who); let i = 0; while (i < H.length - 2 && v > H[i + 1][1].hiz) i++; const a = H[i][1], b = H[i + 1][1], t = cl((v - a.hiz) / (b.hiz - a.hiz)); return mix(a.hiz * a.sure, b.hiz * b.sure, t) * (v < H[0][1].hiz ? mix(.62, 1, v / H[0][1].hiz) : 1) }
function yuru(who, v, ph, out) { const H = hizlar(who); let i = 0; while (i < H.length - 2 && v > H[i + 1][1].hiz) i++; const t = cl((v - H[i][1].hiz) / (H[i + 1][1].hiz - H[i][1].hiz)); klip(H[i][0], ph, out); if (t > 0) kar(out, klip(H[i + 1][0], ph, B), t); return out }
/* hareket durumu: yer, kalkis (zıplayış), hava, konus (yere iniş), tirman, dus. S.fly ve S.vy'den çıkar; hv havada, kn inişten beri geçen süre */
function durumBul(S) {
  const dt = cl(S.t - (S.dT ?? S.t), 0, .07); S.dT = S.t; const o = S.durum || 'yer'; let d = S.tumble > 0 ? 'dus' : S.mantle ? 'tirman' : S.fly ? o === 'kalkis' || o === 'hava' ? o : S.vy > 2 ? 'kalkis' : 'hava' : o === 'kalkis' || o === 'hava' ? S.hv > .22 ? 'konus' : 'yer' : o === 'konus' ? o : 'yer';
  if (d !== o) { if (d === 'kalkis' || d === 'hava' && o !== 'kalkis') S.hv = 0; if (d === 'konus') { S.kn = 0; S.kg = cl(S.hv / .9, .35, 1) } } if (d === 'kalkis' || d === 'hava') { S.hv += dt; if (d === 'kalkis' && S.hv > 1.1) d = 'hava' } if (d === 'konus' && (S.kn += dt) > .55) d = 'yer'; return S.durum = d
}
export function gait(S, out) {
  const D = durumBul(S);
  const w = S.who, v = S.v; klip(w + '_dur', S.t / 2.7, out); const g = cl(v / .9); if (g > 0) kar(out, yuru(w, v * (1 - .22 * cl(S.up)), S.ph, A), g);
  if (S.crouch > .01) { klip('comel', S.t / 2, A); if (g > 0) kar(A, klip('comel_yuru', S.ph, B), g); kar(out, A, S.crouch) }
  if (S.fly && !(S.tumble > 0) && S.vy !== undefined) { if (!S.zp) S.zp = { h: cl((v - 1) / 2) }; S.zp.s = cl((5.4 - S.vy) / 10.8, 0, 2.2); S.zp.y = 0 } else if (S.zp) { if (!S.zp.y) { S.zp.y = 1; if (v > 1.5 && S.zp.on) S.ph = Math.floor(S.ph) + basma(w, S.zp.on) } if (S.air < .02 || S.tumble > 0 || S.mantle) S.zp = null }
  if (S.air > .01) kar(out, S.zp ? klip(w + '_dur', S.t / 2.7, A) : klip('havada', S.t * .5, A), S.air * (S.zp ? .75 : 1));
  if (D === 'konus') kar(out, klip('konma', .04 + S.kn * .85, A), .5 * S.kg * (1 - cl(v / 2)) * ss(0, .06, S.kn) * (1 - ss(.22, .55, S.kn)));
  if (S.reach > .01) kar(out, klip('topla', .45, A), S.reach * .8);
  if (S.itis > .01) kar(out, klip('it', .2 + .06 * Math.sin(S.t * 5), A), S.itis);
  if (S.tumble > 0) S.sirt ? klip('sendele', cl(1 - S.tumble / 1.15), out) : klip('yuvarlan', cl(1 - S.tumble / 1.15), out); /* sırtında anası varken yuvarlanmaz, sendeler */
  if (S.mantle) klip('m_dur', 0, out); return out;
}
/* koşuda a bacağının yere bastığı an (adım evresi): atlayıştan inen ayak koşuya oradan girer */
const BASMA = {}; function basma(who, a) { return BASMA[who + a] ??= (() => { let e = -9, u = 0; for (let i = 0; i < 40; i++) { const J = joints(yuru(who, 4.6, i / 40, new Float32Array(LEN)), who), k = J.P[a + 2].z - 3 * Math.max(0, J.P[a + 2].y - REST[who].j[a + 2].y - .05); if (k > e) { e = k; u = i / 40 } } return u })() }
/* zıplayış. S.zp: s çıkıştan inişe 0..1 (düşey hızdan çıkar, uzun düşüşte 1'i geçer), h koşarak mı, on öndeki bacak.
   Koşarken öndeki diz yukarı atılır, itiş bacağı geride uzar, inerken ön bacak yere uzanır. Yerinde iki bacak birden toplanır ve açılır */
const ANAHTAR = [0, .25, .5, .8, 1, 2.2], es = (K, s) => { let i = 0; while (i < 4 && s > ANAHTAR[i + 1]) i++; const t = ss(0, 1, (s - ANAHTAR[i]) / (ANAHTAR[i + 1] - ANAHTAR[i])); return mix(K[i], K[i + 1], t) };
/* uyluk açısı (öne +), diz büküğü, ayak ucu (aşağı +) */
const ZB = { on: [[.55, 1.18, 1.12, .78, .46, .30], [.95, 1.45, 1.12, .48, .16, .35], [.15, .35, .20, -.12, -.10, .25]], ark: [[-.50, -.62, -.50, -.12, .10, -.10], [.12, .50, .95, 1.05, .80, .55], [.95, .85, .70, .40, .15, .35]], cift: [[.02, .25, .62, .50, .30, .32], [.05, .35, 1.05, .72, .40, .50], [.85, .60, .30, .05, -.05, .25]] };
function sicra(J, S) {
  const Z = S.zp, duv = S.duv < 1 && Math.abs(S.t - S.duvT) < .15 ? S.duv - .13 : 9, w = ss(0, .8, S.air), s = Z.s, sal = s > 1 ? Math.sin((S.hv || 0) * 9) * ss(1, 1.5, s) : 0; Z.on ||= J.P[16].z > J.P[20].z ? 14 : 18;
  egil(J, w * mix(es([.10, .02, .16, .12, .16, .05], s), es([.16, .06, .10, .10, .18, .06], s), Z.h), 0, .8);
  for (const a of [14, 18]) {
    const on1 = a === Z.on, K = on1 ? ZB.on : ZB.ark, l = i => mix(es(ZB.cift[i], s) + (on1 ? .10 : -.06) * (i < 2 ? 1 : 0), es(K[i], s), Z.h), th = l(0) + sal * (on1 ? .22 : -.22), kn = Math.max(.04, l(1)), A = J.P[a], l1 = A.distanceTo(J.P[a + 1]), l2 = J.P[a + 1].distanceTo(J.P[a + 2]), x = a === 14 ? .06 : -.06;
    uzan(J, a, V(A.x + x * (l1 + l2) * .5, A.y - l1 * Math.cos(th) - l2 * Math.cos(th - kn), Math.min(duv, A.z + l1 * Math.sin(th) + l2 * Math.sin(th - kn))), duv < .5 ? V(Math.sign(x), .2, .1) : V(x, -Math.cos(th) + .02, Math.sin(th) + .02 + (kn < .3 ? 1 : 0)), w);
    on(J, [a + 2, a + 3], Q().setFromAxisAngle(V(1, 0, 0), w * l(2))); const r = REST[J.who].j; J.P[a + 3].copy(r[a + 3]).sub(r[a + 2]).applyQuaternion(J.Q[a + 2]).add(J.P[a + 2])
  }
  /* kollar: koşarken ön bacağın karşısındaki kol önde, öteki geride açık; yerinde ikisi yukarı savrulur, inerken dengeye açılır */
  for (const a of [7, 11]) { const d = a === 7 ? 1 : -1, one = (a === 7) !== (Z.on === 14), y = V(d * es([.10, .16, .30, .36, .30, .40], s), es([-.18, .10, -.06, -.16, -.24, .02], s) + sal * .06 * d, es([.30, .36, .24, .20, .24, .16], s)), k = one ? V(d * es([-.02, .02, .08, .16, .16, .36], s), es([-.20, -.06, -.10, -.20, -.26, 0], s), es([.32, .40, .38, .30, .18, .16], s)) : V(d * es([.16, .26, .34, .34, .24, .38], s), es([-.34, -.24, -.18, -.24, -.32, .04], s), es([-.24, -.28, -.20, -.06, .10, .10], s)); uzan(J, a, y.lerp(k, Z.h).add(J.P[a]), V(d * .7, -.5, -.6), w, true) }
}
/* Pozu dünyaya oturt: eğim, ayaklar, eller. ground(x,z) dünya yüksekliği */
const YA = V(0, 1, 0), nr = V(), fp = V(), up1 = V(); 
export function otur(S, f, ground, dt, out) {
  const J = joints(f, S.who), r = REST[S.who].j, sy = Math.sin(S.yaw), cy = Math.cos(S.yaw), gz = (x, z) => ground(S.x + x * cy + z * sy, S.z - x * sy + z * cy) - S.y, k = 1 - Math.exp(-dt * 22), ka = 1 - Math.exp(-dt * 70);
  if (S.mantle) { tirman(J, S); return uc(cik(J, out)) }
  if (S.zp && S.air > .01) sicra(J, S);
  if (S.durum === 'konus') { /* iniş: dizler yükü alır, sonra doğrulur */ const c = S.kg * mix(.17, .09, cl(S.v / 3)) * (1 - .8 * (S.crouch || 0)) * ss(0, .08, S.kn) * (1 - ss(.10, .44, S.kn)), e = [J.P[16].clone(), J.P[20].clone()]; if (c > .002) { J.P[0].y -= c; J.P[0].z -= c * .25; fk(J, 1); uzan(J, 14, e[0], V(.12, 0, 1), 1); uzan(J, 18, e[1], V(-.12, 0, 1), 1); egil(J, c * 1.7, 0, .75) } }
  const act = S.tumble > 0 ? 0 : 1 - S.air, up = cl(S.up, -.8, 1.3); egil(J, .30 * (S.sirt || 0) * (1 - .5 * S.crouch) + act * ((up > 0 ? .42 : .16) * up + .10 * S.stone + .22 * S.gust * cl(S.onRuzgar ?? 0, -.4, 1)), act * .16 * S.gust * (S.yanRuzgar || 0), .75);
  if (act > .02 && !S.on) {
    /* ayaklar gerçek zemine basar, kalça alttaki ayağa göre iner */
    const hL = gz(J.P[16].x, J.P[16].z), hR = gz(J.P[20].x, J.P[20].z); const gL = S.gL = (S.gL || 0) + (cl(hL, -.5, .6) - (S.gL || 0)) * ka, gR = S.gR = (S.gR || 0) + (cl(hR, -.5, .6) - (S.gR || 0)) * ka; const lo = Math.min(gL, gR, 0) * .92 + Math.max(0, Math.min(gL, gR)) * .8; S.inis = (S.inis || 0) + (lo - (S.inis || 0)) * k; const dn = (S.inis - .035 * cl(up)) * act; J.P[0].y += dn; fk(J, 1);
    for (const [a, g] of [[14, gL], [18, gR]]) { const e = J.P[a + 2], yer = r[a + 2].y, h0 = e.y - dn - yer, T = fp.set(e.x, e.y - dn + g * act + .05 * cl(up) * cl(h0 / .12), e.z); T.y = Math.max(T.y, g + yer * .92); uzan(J, a, T.clone(), V(a === 14 ? .12 : -.12, .1, 1), 1); const bas = act * (1 - cl((h0 - .02) / .14)); if (bas > 0) { const x = e.x, z = e.z; nr.set(gz(x - .1, z) - gz(x + .1, z), .2, gz(x, z - .1) - gz(x, z + .1)).normalize(); const q = Q().setFromUnitVectors(YA, nr), q0 = Q().slerp(q, bas); J.Q[a + 2].premultiply(q0); J.Q[a + 3].premultiply(q0); J.P[a + 3].copy(r[a + 3]).sub(r[a + 2]).applyQuaternion(J.Q[a + 2]).add(J.P[a + 2]) } }
  }
  /* fırtınada kolunu yüzüne siper eder; taşın yanındaysa taşa tutunur */
  if (S.tut > .02 && S.tutYer && !S.sirt) { for (const [a, s] of S.mesale > .02 ? [[7, 1]] : [[7, 1], [11, -1]]) { const h = S.tutYer, lx = (h.x - S.x) * cy - (h.z - S.z) * sy, lz = (h.x - S.x) * sy + (h.z - S.z) * cy, n = Math.hypot(lx, lz) || 1; /* arkasında kalan taşa el uzatmaz */ const on = S.tut * cl(lz / n * 2.5 + 1); if (on > .01) uzan(J, a, V(lx - lx / n * .24 + s * .15 * lz / n, 1.18 + s * .1, lz - lz / n * .24 - s * .15 * lx / n), V(s * .6, -.6, -.3), on, true) } }
  if (S.mesale > .02 && (act > .5 || S.zp)) { uzan(J, 11, V(-.06, -.17, .38).add(J.P[11]), V(-.8, -.5, -.3), S.mesale * (1 - Math.min(1, S.reach * 1.2)), true); elCevir(J, 11, V(.30, -.16, 1), V(1, .12, -.25), S.mesale) } /* meşaleyi önünde tutar */
  if (S.oksa > .02) { /* eğilip güvercine uzanır, gözü onda */ egil(J, (.42 + .46 * (S.crouch || 0)) * S.oksa, 0, .7); on(J, [5], Q().setFromAxisAngle(V(1, 0, 0), .28 * S.oksa)); fk(J, 1, 13); uzan(J, 11, S.okYer.clone(), V(-.8, -.35, -.5), S.oksa, true); elCevir(J, 11, V(.1, -.28, 1), V(.25, -1, -.2), S.oksa) }
  if (S.al > .02) { /* uzatılan matarayı sağ eliyle alır */ uzan(J, 11, S.alYer.clone(), V(-.8, -.55, -.35), S.al, true); elCevir(J, 11, V(.12, .05, 1), V(1, -.1, .1), S.al) }
  if (S.testi > .02) { /* testi: kolu yanda sarkar, dökerken öne uzanır */ const d = cl(S.dok || 0), y = J.P[13].z - J.P[11].z, w = S.testi * mix(.85, 1, d); uzan(J, 11, V(mix(S.who === 'm' ? -.19 : -.15, -.03, d), mix(-.49, -.10, d), mix(.05 + .42 * y, .53, d)).add(J.P[11]), V(-.7, -.4, -.8), w, true); elCevir(J, 11, V(.05, mix(-1, -.1, d), mix(.12, 1, d)), V(mix(1, .05, d), mix(0, -1, d), 0), S.testi) }

  if (S.sirt > .02) { /* anasını sırtında taşır: kollar geriden bacaklarının altına girer */ for (const [a, s] of [[7, 1], [11, -1]]) { uzan(J, a, V(s * .245, .02, -.02).applyQuaternion(J.Q[1]).add(J.P[1]), V(s * .55, -.35, -1), S.sirt, true); elCevir(J, a, V(-s * .25, .25, 1), V(-s * .5, 1, 0), S.sirt) } }
  const rk = S.sirt ? 0 : (S.gust || 0) * .9 * (1 - cl((S.tut || 0) * 1.1)) * (1 - cl((S.dok || 0) * 3)) * (1 - cl(((S.crouch || 0) - .2) * 2.5)) * act; if (rk > .01) uzan(J, 7, t1.copy(J.P[5]).add(V(.02, .10, .30)).clone(), V(.8, -.35, .1), rk, true);
  return uc(cik(J, out));
}
const cik = (J, out) => { yaz(J, out); return J };
/* Yığına tırmanma: uzan, çek, dizini at, doğrul. m.top ayaklardan taşın tepesine yükseklik, m.on kenara yatay uzaklık */
export const tirYol = (u, on) => ({ y: ss(.13, .68, u), ileri: ss(.02, .22, u) * Math.max(0, on - .30), ust: ss(.50, .92, u) });
function tirman(J, S) {
  const m = S.mantle, u = m.u, r = REST[S.who].j, cek = ss(.12, .52, u), bas = ss(.46, .74, u), kalk = ss(.74, .99, u), ta = m.tepe, on1 = Math.max(.1, m.on);
  J.P[0].y += -.10 * (1 - ss(0, .14, u)) - .16 * cek * (1 - bas) - .34 * bas * (1 - kalk); J.P[0].z += -.10 * cek * (1 - bas) - .06 * bas * (1 - kalk); fk(J, 1);
  egil(J, -.10 * (1 - cek) * ss(0, .14, u) + .42 * cek * (1 - bas) + .98 * bas * (1 - kalk), Math.sin(u * 9) * .05 * (1 - kalk), .8);
  /* eller kenarı bırakmaz, ta ki gövde üste geçene kadar */
  const hw = ss(0, .13, u) * (1 - ss(.72, .9, u)); for (const [a, s, g] of [[7, 1, 0], [11, -1, .035]]) { const gec = ss(g, .13 + g, u); uzan(J, a, V(s * .19, ta + .03 + .10 * Math.sin(gec * 3.14) * (1 - cek), Math.max(on1 + .05, .08)), V(s * .8, mix(-.6, .25, bas), mix(-.3, -.8, bas)), hw * gec, true) }
  /* ayaklar taşın yüzüne basarak çıkar; sağ diz tepeye atılır */
/* diz taşın içine değil yana açılır; ayak önce yükselir, sonra ileri gider */
  const yz = Math.max(.02, on1 - .15), ar = m.on - .17, sol = ss(.1, .24, u) * (1 - ss(.84, .97, u)), sag = ss(.18, .32, u), adim = ss(.42, .60, u), ile = ss(.54, .68, u), kal = ss(.62, .80, u), gir = ss(.76, .88, u), son = 1 - ss(.82, .98, u);
  uzan(J, 14, V(.14, mix(mix(Math.min(ta - .75, .12) + .28 * ss(.3, .5, u), ta - .55, bas), ta + r[16].y, kal) + .1, mix(mix(yz, ar, bas), 0, gir)), V(.9, .2, .45), sol); uzan(J, 18, V(-.15, mix(Math.min(ta - .55, .34), ta + r[20].y, adim) + .14 * Math.sin(adim * 3.14), mix(yz, m.on + .12, ile)), V(-1, .35, mix(.35, .9, ile)), sag * son);
}
