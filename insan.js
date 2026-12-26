// İnsan: gerçek kişiden kaydedilmiş hareketler (Rocketbox, Universal Animation Library) + araziye basan ayaklar ve tutunan eller.
// Poz = 22 kemiğin dinlenme pozuna göre dönüşü (dörtlük) + kalça kayması. Taş olan kişi son pozunu aynen saklar.
import * as THREE from 'three';
export const NB = 22, LEN = 91; // 0 kalça, 1-3 bel/sırt, 4 boyun, 5 baş, 6-9 sol kol, 10-13 sağ kol, 14-17 sol bacak, 18-21 sağ bacak
const PAR = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20], V = (x, y, z) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ss = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x) };
export const REST = {}, FP = {}, OP = {}; let KL = {};
const coz = b => { const s = atob(b), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++)u[i] = s.charCodeAt(i); return new Int16Array(u.buffer) };
/* kayıttan bir an: t 0..1 */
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
/* iki kemikli uzanma: a üst, a+1 alt, a+2 uç */
const va = V(), vb = V(), vc = V(), vd = V(), ve = V();
export function uzan(J, a, hedef, kutup, w = 1, ucDon = false) {
  if (w <= 0) return; const A = J.P[a], B = J.P[a + 1], C = J.P[a + 2], T = va.copy(C).lerp(hedef, w), l1 = A.distanceTo(B), l2 = B.distanceTo(C), d = vb.copy(T).sub(A), L = cl(d.length(), Math.abs(l1 - l2) + .02, l1 + l2 - .004); d.normalize();
  const x = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), dog = vc.copy(B).sub(A); dog.addScaledVector(d, -dog.dot(d)); const kt = vd.copy(kutup); kt.addScaledVector(d, -kt.dot(d)).normalize(); if (dog.lengthSq() < 1e-5) dog.copy(kt); dog.normalize().lerp(kt, w * .85).normalize();
  const nB = ve.copy(A).addScaledVector(d, x).addScaledVector(dog, h), q1 = Q().setFromUnitVectors(t1.copy(B).sub(A).normalize(), nB.clone().sub(A).normalize()); J.Q[a].premultiply(q1); const eC = C.clone().sub(B).applyQuaternion(q1).normalize(); J.Q[a + 1].premultiply(q1); const son = A.clone().addScaledVector(d, L), q2 = Q().setFromUnitVectors(eC, son.clone().sub(nB).normalize()); J.Q[a + 1].premultiply(q2); if (ucDon) { J.Q[a + 2].premultiply(q1).premultiply(q2); if (a > 13) J.Q[a + 3].premultiply(q1).premultiply(q2) } B.copy(nB); C.copy(son); if (a > 13) { const r = REST[J.who].j; J.P[a + 3].copy(r[a + 3]).sub(r[a + 2]).applyQuaternion(J.Q[a + 2]).add(C) }
}
/* el: d bilekten parmaklara, a avucun baktığı yön, k kapalı elin içinden geçen sapın yönü (başparmak tarafı) */
const elE = {}; export function elEks(who, a) { return elE[who + a] ||= (() => { const r = REST[who].j, s = a === 7 ? 1 : -1, d = r[a + 2].clone().sub(r[a + 1]).normalize(), av = V(-s * .55, -.62, -.5); av.addScaledVector(d, -av.dot(d)).normalize(); return { d, a: av, k: d.clone().cross(av).multiplyScalar(-s) } })() }
const taban = (d, a) => { const x = d.clone().normalize(), y = a.clone().addScaledVector(x, -a.dot(x)).normalize(); return new THREE.Matrix4().makeBasis(x, y, x.clone().cross(y)) };
/* eli çevir: parmaklar yon'e, avuç avuc'a bakar. w: ne kadar */
export function elCevir(J, a, yon, avuc, w = 1) { const e = elEks(J.who, a); J.Q[a + 2].slerp(Q().setFromRotationMatrix(taban(yon, avuc).multiply(taban(e.d, e.a).transpose())), w) }
/* kapalı elin içindeki sapın yeri ve yönü, gövde eksenlerinde */
export const TUT = { t: .068, h: .055 };
export function tutus(J, a) { const e = elEks(J.who, a), q = J.Q[a + 2]; return { p: e.d.clone().multiplyScalar(TUT.t).addScaledVector(e.a, TUT.h).applyQuaternion(q).add(J.P[a + 2]), k: e.k.clone().applyQuaternion(q) } }
/* yumruk: parmak uçları sapın üstünden dolanır, başparmak karşıdan kapanır. Her köşenin açık elden farkı */
export function yumruk(P, bi, bw, tg, ix, who) {
  const n = P.length / 4, F = new Float32Array(n * 3), r = REST[who].j;
  for (const a of [7, 11]) {
    const e = elEks(who, a), b = a + 2, T = new Float32Array(n), H = new Float32Array(n), L = new Float32Array(n), el = new Uint8Array(n), q = V(), bas = i => ss(.034, .055, L[i]) * (T[i] < .092 && T[i] > .03 ? 1 : 0);
    for (let i = 0; i < n; i++) { let w = 0; for (let c = 0; c < 4; c++) if (bi[i * 4 + c] === b) w += bw[i * 4 + c]; if (w < 128 || tg[i * 4]) continue; q.set(P[i * 4] / 16000, P[i * 4 + 1] / 16000, P[i * 4 + 2] / 16000).sub(r[b]); el[i] = 1; T[i] = q.dot(e.d); H[i] = q.dot(e.a); L[i] = q.dot(e.k) }
    /* parmakları ayır: birbirine bağlı köşe kümeleri */
    const ust = new Map(), an = i => P[i * 4] + ',' + P[i * 4 + 1] + ',' + P[i * 4 + 2], bul = k => { while (ust.get(k) !== k) k = ust.get(k); return k }, uc = i => el[i] && H[i] > .05 && T[i] > .076 && bas(i) < .3;
    for (let t = 0; t < ix.length; t += 3) { const u = [ix[t], ix[t + 1], ix[t + 2]]; if (!u.every(uc)) continue; const k = u.map(an); for (const x of k) if (!ust.has(x)) ust.set(x, x); const c = bul(k[0]); ust.set(bul(k[1]), c); ust.set(bul(k[2]), bul(c)) }
    const kume = new Map(); for (let i = 0; i < n; i++) if (uc(i) && ust.has(an(i))) { const k = bul(an(i)), c = kume.get(k) || kume.set(k, { t: 0, l: 0, n: 0, l0: 0, n0: 0 }).get(k); c.t += T[i]; c.l += L[i]; c.n++; if (H[i] < .062) { c.l0 += L[i]; c.n0++ } } const par = [...kume.values()].filter(c => c.n > 12).map(c => ({ t: c.t / c.n, l: c.n0 ? c.l0 / c.n0 : c.l / c.n })), hangi = new Map([...kume].map(([k, c]) => [k, c.t / c.n]));
    for (let i = 0; i < n; i++) if (el[i]) {
      let t = T[i], h = H[i], l = L[i]; const wb = bas(i);
      if (wb > 0) { /* başparmak */
        const p = V(t - .05, l - .04, h - .03), dn = Q().setFromUnitVectors(V(.03, .045, .045).normalize(), V(-.12, .02, .99).normalize()); p.applyQuaternion(dn); let t2 = .034 + p.x, l2 = .032 + p.y, h2 = .036 + p.z; if (h2 > .068) { const o = Math.min((h2 - .068) / .024, 1.5), ro = .060 - t2; t2 = .060 - ro * Math.cos(o); h2 = .068 + ro * Math.sin(o) } t += (t2 - t) * wb; l += (l2 - l) * wb; h += (h2 - h) * wb
      } else if (t > .074 && h > -.01 && par.length) {
        let tc = ust.has(an(i)) && uc(i) ? hangi.get(bul(an(i))) : null; if (tc == null) { let m = 9; for (const c of par) if (Math.abs(c.l - l) < m) { m = Math.abs(c.l - l); tc = c.t } } const w = ss(0, .045, h) * ss(.072, .088, t); t += w * (TUT.t + .027 - tc); if (h > TUT.h) { const o = Math.min((h - TUT.h) / .023, 2) * w, ro = Math.max(.012, t - TUT.t); t = TUT.t + ro * Math.cos(o); h = TUT.h + ro * Math.sin(o) }
      }
      q.set(0, 0, 0).addScaledVector(e.d, t - T[i]).addScaledVector(e.a, h - H[i]).addScaledVector(e.k, l - L[i]); F[i * 3] = q.x; F[i * 3 + 1] = q.y; F[i * 3 + 2] = q.z
    }
  }
  return F;
}
/* gövdeyi öne/yana eğ: her omur biraz katılır */
export function egil(J, x, z = 0, bas = .6) { if (Math.abs(x) + Math.abs(z) < .002) return; const e = new THREE.Euler(); const k = f => Q().setFromEuler(e.set(x * f, 0, z * f)); on(J, [1], k(.35)); on(J, [2], k(.7)); on(J, [3, 6, 7, 8, 9, 10, 11, 12, 13], k(1)); on(J, [4], k(1 - bas * .4)); on(J, [5], k(1 - bas)); fk(J, 1, 13) }
export function bones(J, who, root, out, off = 0) { const r = REST[who].j, m = new THREE.Matrix4(), one = V(1, 1, 1); for (let b = 0; b < 22; b++) { const p = t1.copy(r[b]).negate().applyQuaternion(J.Q[b]).add(J.P[b]); m.compose(p, J.Q[b], one).premultiply(root); const e = m.elements, o = off + b * 12; for (let i = 0; i < 3; i++) { out[o + i * 4] = e[i]; out[o + i * 4 + 1] = e[4 + i]; out[o + i * 4 + 2] = e[8 + i]; out[o + i * 4 + 3] = e[12 + i] } } return J.Q }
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
export function gait(S, out) {
  const w = S.who, v = S.v; klip(w + '_dur', S.t / 2.7, out); const g = cl(v / .9); if (g > 0) kar(out, yuru(w, v * (1 - .22 * cl(S.up)), S.ph, A), g);
  if (S.crouch > .01) { klip('comel', S.t / 2, A); if (g > 0) kar(A, klip('comel_yuru', S.ph, B), g); kar(out, A, S.crouch) }
  if (S.air > .01) kar(out, klip('havada', S.t * .5, A), S.air);
  if (S.reach > .01) kar(out, klip('topla', .45, A), S.reach * .8);
  if (S.itis > .01) kar(out, klip('it', .2 + .06 * Math.sin(S.t * 5), A), S.itis);
  if (S.tumble > 0) S.sirt ? klip('sendele', cl(1 - S.tumble / 1.15), out) : klip('yuvarlan', cl(1 - S.tumble / 1.15), out); /* sırtında anası varken yuvarlanmaz, sendeler */
  if (S.mantle) klip('m_dur', 0, out); return out;
}
/* Pozu dünyaya oturt: eğim, ayaklar, eller. ground(x,z) dünya yüksekliği */
const YA = V(0, 1, 0), nr = V(), fp = V(), up1 = V(); 
export function otur(S, f, ground, dt, out) {
  const J = joints(f, S.who), r = REST[S.who].j, sy = Math.sin(S.yaw), cy = Math.cos(S.yaw), gz = (x, z) => ground(S.x + x * cy + z * sy, S.z - x * sy + z * cy) - S.y, k = 1 - Math.exp(-dt * 22), ka = 1 - Math.exp(-dt * 70);
  if (S.mantle) { tirman(J, S); return uc(cik(J, out)) }
  const act = S.tumble > 0 ? 0 : 1 - S.air, up = cl(S.up, -.8, 1.3); egil(J, .30 * (S.sirt || 0) * (1 - .5 * S.crouch) + act * ((up > 0 ? .42 : .16) * up + .10 * S.stone + .22 * S.gust * cl(S.onRuzgar ?? 0, -.4, 1)), act * .16 * S.gust * (S.yanRuzgar || 0), .75);
  if (act > .02 && !S.on) {
    /* ayaklar gerçek zemine basar, kalça alttaki ayağa göre iner */
    const hL = gz(J.P[16].x, J.P[16].z), hR = gz(J.P[20].x, J.P[20].z); const gL = S.gL = (S.gL || 0) + (cl(hL, -.5, .6) - (S.gL || 0)) * ka, gR = S.gR = (S.gR || 0) + (cl(hR, -.5, .6) - (S.gR || 0)) * ka; const lo = Math.min(gL, gR, 0) * .92 + Math.max(0, Math.min(gL, gR)) * .8; S.inis = (S.inis || 0) + (lo - (S.inis || 0)) * k; const dn = (S.inis - .035 * cl(up)) * act; J.P[0].y += dn; fk(J, 1);
    for (const [a, g] of [[14, gL], [18, gR]]) { const e = J.P[a + 2], yer = r[a + 2].y, h0 = e.y - dn - yer, T = fp.set(e.x, e.y - dn + g * act + .05 * cl(up) * cl(h0 / .12), e.z); T.y = Math.max(T.y, g + yer * .92); uzan(J, a, T.clone(), V(a === 14 ? .12 : -.12, .1, 1), 1); const bas = act * (1 - cl((h0 - .02) / .14)); if (bas > 0) { const x = e.x, z = e.z; nr.set(gz(x - .1, z) - gz(x + .1, z), .2, gz(x, z - .1) - gz(x, z + .1)).normalize(); const q = Q().setFromUnitVectors(YA, nr), q0 = Q().slerp(q, bas); J.Q[a + 2].premultiply(q0); J.Q[a + 3].premultiply(q0); J.P[a + 3].copy(r[a + 3]).sub(r[a + 2]).applyQuaternion(J.Q[a + 2]).add(J.P[a + 2]) } }
  }
  /* fırtınada kolunu yüzüne siper eder; taşın yanındaysa taşa tutunur */
  if (S.tut > .02 && S.tutYer && !S.sirt) { for (const [a, s] of S.mesale > .02 ? [[7, 1]] : [[7, 1], [11, -1]]) { const h = S.tutYer, lx = (h.x - S.x) * cy - (h.z - S.z) * sy, lz = (h.x - S.x) * sy + (h.z - S.z) * cy, n = Math.hypot(lx, lz) || 1; /* arkasında kalan taşa el uzatmaz */ const on = S.tut * cl(lz / n * 2.5 + 1); if (on > .01) uzan(J, a, V(lx - lx / n * .24 + s * .15 * lz / n, 1.18 + s * .1, lz - lz / n * .24 - s * .15 * lx / n), V(s * .6, -.6, -.3), on, true) } }
  if (S.mesale > .02 && act > .5) { uzan(J, 11, V(-.06, -.17, .38).add(J.P[11]), V(-.8, -.5, -.3), S.mesale * (1 - Math.min(1, S.reach * 1.2)), true); elCevir(J, 11, V(.30, -.16, 1), V(1, .12, -.25), S.mesale) } /* meşaleyi önünde tutar */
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
  egil(J, -.10 * (1 - cek) * ss(0, .14, u) + .28 * cek * (1 - bas) + .95 * bas * (1 - kalk), Math.sin(u * 9) * .05 * (1 - kalk), .8);
  /* eller kenarı bırakmaz, ta ki gövde üste geçene kadar */
  const hw = ss(0, .13, u) * (1 - ss(.72, .9, u)); for (const [a, s, g] of [[7, 1, 0], [11, -1, .035]]) { const gec = ss(g, .13 + g, u); uzan(J, a, V(s * .19, ta + .03 + .10 * Math.sin(gec * 3.14) * (1 - cek), Math.max(on1 + .05, .08)), V(s * .8, mix(-.6, .25, bas), mix(-.3, -.8, bas)), hw * gec, true) }
  /* ayaklar taşın yüzüne basarak çıkar; sağ diz tepeye atılır */
  const yz = Math.max(.06, on1 - .06), sol = ss(.1, .24, u) * (1 - ss(.72, .92, u)), sag = ss(.18, .32, u), adim = ss(.44, .68, u), son = 1 - ss(.82, .98, u);
  uzan(J, 14, V(.12, mix(Math.min(ta - .75, .12) + .28 * ss(.3, .5, u), ta - .55, bas) + .1, mix(yz, on1 - .12, bas)), V(.35, .2, 1), sol); uzan(J, 18, V(-.13, mix(Math.min(ta - .55, .34), ta + r[20].y, adim) + .16 * Math.sin(adim * 3.14), mix(yz, on1 + .1, adim)), V(-.45, .35, 1), sag * son);
}
