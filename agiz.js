/* Konuşan ağızlar: sözün harfleri ağız biçimlerine çevrilir, kaydın duraklarına ve yüksekliğine göre zamana yayılır.
   Biçimler model/<k>_agiz.json içindedir (kaynak-model/v2/agiz_bake.mjs üretir). Yeni konuşan biri: veri() ile yükle, malzemesine ...kisi(k) ekle, konus9'daki KIM listesine yaz. */
import * as THREE from 'three';
import * as snd from './ses.js';
/* biçim sırası: a e ı o u | kapalı(b p m) | diş-dudak(f v) | ş ç c j | göz kapağı | gülümseme (yalnız w, m) */
const N = 10, K = {}, HARF = {
  a: [1, [.62]], e: [1, [.1, .85]], 'ı': [1, [.1, .1, .6]], i: [1, [.04, .15, .8]], o: [1, [.12, 0, 0, .85]], 'ö': [1, [.05, 0, 0, .7, .4]], u: [1, [.05, 0, 0, .2, 1]], 'ü': [1, [.03, 0, .1, .1, 1]],
  b: [.6, [0, 0, 0, 0, 0, 1]], p: [.65, [0, 0, 0, 0, 0, 1]], m: [.7, [0, 0, 0, 0, 0, 1]], f: [.7, [0, 0, 0, 0, 0, 0, .75]], v: [.55, [0, 0, 0, 0, 0, 0, .65]],
  'ş': [.75, [0, 0, 0, 0, 0, 0, 0, .85]], 'ç': [.7, [.05, 0, 0, 0, 0, 0, 0, .8]], c: [.6, [.05, 0, 0, 0, 0, 0, 0, .75]], j: [.65, [0, 0, 0, 0, 0, 0, 0, .8]], 'ğ': [.25, null]
}, DUZ = { 'â': 'a', 'î': 'i', 'û': 'u' }, SESSIZ = [.55, [.12, .06, .22]], ARA = [.12, null];
const coz = b => { const s = atob(b), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer };
const bos = new THREE.DataTexture(new Float32Array(4), 1, 1, THREE.RGBAFormat, THREE.FloatType); bos.needsUpdate = true;
/* kişinin malzemesine eklenen iki değer; verisi gelmemiş kişide ağız kıpırdamaz */
export const kisi = k => { const a = K[k] ||= { w: { value: new Float32Array(N) }, t: { value: bos }, goz: 2, kirp: 0 }; return { uAg: a.w, tAg: a.t } };
export const sessiz = () => ({ uAg: { value: new Float32Array(N) }, tAg: { value: bos } });
/* köşe kaymalarını doku, köşe numaralarını öznitelik yapar. Dosya gelmezse oyun ağızsız sürer */
export async function veri(k, g) {
  try {
    const r = await fetch(`model/${k}_agiz.json`); if (!r.ok) return; const j = await r.json(), d = new Int8Array(coz(j.d)), ix = new Uint16Array(coz(j.i)), v = new Float32Array(j.n * N * 4), no = new Float32Array(g.attributes.position.count);
    for (let i = 0; i < j.n * j.s; i++) for (let c = 0; c < 3; c++) v[i * 4 + c] = d[i * 3 + c] * j.o; for (let i = 0; i < ix.length; i += 2) no[ix[i]] = ix[i + 1];
    const t = new THREE.DataTexture(v, j.n, N, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; kisi(k); K[k].t.value = t; g.setAttribute('ag', new THREE.BufferAttribute(no, 1));
    const n = j.ic.length / 3, q = new THREE.BufferGeometry(), b = new Uint8Array(n * 4), w = new Uint8Array(n * 4), z = [], X = 9; for (let i = 0; i < n; i++) { b[i * 4] = 5; w[i * 4] = 255; if (i % X < X - 1 && i + X < n) z.push(i, i + X, i + 1, i + 1, i + X, i + X + 1) }
    q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(j.ic), 3)); q.setAttribute('bI', new THREE.BufferAttribute(b, 4)); q.setAttribute('bW', new THREE.BufferAttribute(w, 4, true)); q.setAttribute('tg', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); q.setIndex(z); q.computeVertexNormals(); q.kalici = 1; K[k].ic = q
  } catch (e) { console.warn('ağız', k, e) }
}
/* ağız içini kişinin gövdesine bağlar (gövdeyle görünür, gövdeyle kaybolur) */
export function icEkle(k, govde, malzeme) { if (!K[k]?.ic) return; const e = K[k].e = new THREE.Mesh(K[k].ic, malzeme); e.frustumCulled = false; e.visible = false; govde.add(e) }
/* metin: harflerin [baş, son, biçim] listesi (0..1) ve noktalama yerleri */
function harfler(yazi) {
  const l = [], d = []; let t = 0; for (let h of yazi.toLocaleLowerCase('tr')) { h = DUZ[h] || h; if (/[.,;:!?…]/.test(h)) { if (l.length && d.at(-1) !== t) d.push(t); continue } const [s, b] = HARF[h] || (/\p{L}/u.test(h) ? SESSIZ : ARA); if (b) l.push([t, t + s, b]); t += s }
  return { l: l.map(([a, b, c]) => [a / t, b / t, c]), d: d.filter(x => x < t).map(x => x / t) }
}
/* kayıt: saniyede 100 yükseklik değeri; sessiz yerler konuşma süresine sayılmaz, uzun duraklar virgül ve noktalarla eşlenir */
const olc = new Map(); function kayit(ad) {
  if (olc.has(ad)) return olc.get(ad); const b = snd.kayitVeri(ad); if (!b) return null; const x = b.getChannelData(0), a = b.sampleRate / 100, n = Math.floor(x.length / a), y = new Float32Array(n), s = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) { let q = 0, m = 0; for (let k = i * a | 0; k < (i + 1) * a; k += 3) { q += x[k] * x[k]; m++ } y[i] = Math.sqrt(q / m) } const tep = [...y].sort((p, q) => p - q)[n * .93 | 0] || 1; for (let i = 0; i < n; i++) y[i] = Math.min(1.2, y[i] / tep);
  const ses = [...y].map((_, i) => { for (let k = Math.max(0, i - 4); k <= Math.min(n - 1, i + 4); k++) if (y[k] > .1) return 1; return 0 }); for (let i = 0; i < n; i++) s[i + 1] = s[i] + ses[i]; const top = s[n] || 1, dur = []; for (let i = 0; i < n;) { if (ses[i]) { i++; continue } let k = i; while (k < n && !ses[k]) k++; if (i && k < n && k - i > 6) dur.push([s[i] / top, k - i]); i = k }
  const o = { n, y, ses, s, top, dur }; olc.set(ad, o); return o
}
/* noktalama ile durakları sırayla eşler: [metindeki yer, kayıttaki yer] */
function esle(d, dur) { const p = [[0, 0]]; for (const x of d) { let e = .13, r; for (const [g, u] of dur) { const f = Math.abs(g - x) - Math.min(.05, u * .001); if (g > p.at(-1)[1] + .02 && f < e) { e = f; r = g } } if (r !== undefined && x > p.at(-1)[0] + .02) p.push([x, r]) } p.push([1, 1]); return p }
let S = null;
/* yeni söz: k konuşanın model adı (yoksa null). Kaydı ilk karede kendisi bulur; kayıt yoksa yazının uzunluğuna göre oynar */
export function soyle(k, yazi) { S = k && K[k] && yazi ? { k, m: harfler(yazi), sure: yazi.length * .068 + .3, t: 0, ad: null, ilk: 1 } : null }
/* 0..1 gülümseme; yüz yumuşakça geçer */
export const gulumse = (k, v) => { if (K[k]) K[k].gul = v };
const hedef = new Float32Array(N);
export function adim(dt) {
  hedef.fill(0); if (S) { S.t += dt; let t = S.t, guc = 1, p = -1; const an = snd.anlatAn();
    if (S.ilk && an >= 0) { S.ad = snd.anlatAd(); S.r = kayit(S.ad); if (S.r) S.e = esle(S.m.d, S.r.dur) } S.ilk = 0;
    if (S.r) { t = an >= 0 && snd.anlatAd() === S.ad ? an + .05 : 1e9; const i = t * 100 | 0; if (i < S.r.n) { if (S.r.ses[i]) guc = .45 + .6 * Math.max(S.r.y[i], S.r.y[Math.max(0, i - 4)]); else guc = 0; const q = (S.r.s[i] + (t * 100 - i) * S.r.ses[i]) / S.r.top, e = S.e; let k = 1; while (k < e.length - 1 && q > e[k][1]) k++; p = e[k - 1][0] + (q - e[k - 1][1]) / (e[k][1] - e[k - 1][1]) * (e[k][0] - e[k - 1][0]) } }
    else if (t < S.sure) { p = t / S.sure; guc = S.m.d.some(x => p > x && p < x + .035) ? 0 : .9 }
    if (p >= 0 && guc) for (const [a, b, c] of S.m.l) { if (b < p - .1) continue; if (a > p + .1) break; const o = (a + b) / 2, g = (b - a) * .95, u = 1 - Math.abs(p - o) / g; if (u > 0) { const v = u * u * (3 - 2 * u); for (let i = 0; i < c.length; i++) hedef[i] += c[i] * v * (i === 5 ? 1 : guc) } }
    /* dudaklar kapanırken çene açık kalmaz */ const kp = 1 - .85 * Math.min(1, hedef[5]); for (let i = 0; i < 5; i++) hedef[i] = Math.min(1, hedef[i]) * kp;
  }
  for (const k in K) { const a = K[k], w = a.w.value, ben = S?.k === k; for (let i = 0; i < 8; i++) w[i] += ((ben ? hedef[i] : 0) - w[i]) * (1 - Math.exp(-dt * (i === 5 ? 38 : 26))); if (ben) { if ((a.goz -= dt) < 0) { a.goz = 1.8 + Math.random() * 3; a.kirp = .2 } } a.kirp = Math.max(0, a.kirp - dt); w[8] = Math.max(0, 1 - Math.abs(a.kirp - .1) / .08) * (a.kirp > 0 ? 1 : 0); w[9] += ((a.gul || 0) - w[9]) * (1 - Math.exp(-dt * 5)); w[8] = Math.max(w[8], .12 * w[9]); if (a.e) a.e.visible = w[0] + w[1] + w[2] + w[3] + w[4] + w[6] + w[7] > .03 }
}
