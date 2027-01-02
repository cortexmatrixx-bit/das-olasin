// Sesler. Gök gürültüsü, yağmur, rüzgâr ve ayak sesleri gerçek kayıt; kaya düşmesi ve çarpması da dağda kaydedilmiş gerçek taşlar (kaya0-4, vurus0-5); kum canavarının sesi yaratık, viyolonsel ve kayan taş kayıtlarından kuruldu (canavar_*); taşlaşma sesi üretildi.
let ac, master, sozY, buf = {}, loops = {}, vol = .8, rv;
const SOZ = 1; // teyzenin fırtınaya göre yüksekliği
const TEYZE = 8; // ses/teyzeN.mp3 sayısı. teyzea-c ananın kendi bedduaları: daş, buz, kum
const NAMES = ['yagmur', 'ruzgar', 'gok_crack_tail_a', 'gok_crack_tail_b', 'gok_deep_roll_a', 'gok_deep_roll_b', 'taslasma', 'taslasma_dongu', 'ates', 'kizak', ...['ot', 'tas', 'top', 'kar'].flatMap(k => [0, 1, 2, 3].map(i => 'adim_' + k + i)), 'kalp', 'dagilma', 'kalp_al', 'canavar_yer', 'canavar_cik', 'canavar_kukre', 'canavar_firlat', 'canavar_bos', ...[0, 1, 2, 3, 4].map(i => 'kaya' + i), ...[0, 1, 2, 3, 4, 5].map(i => 'vurus' + i), 'buz0', 'buz1', ...['ana1', 'ana2', 'ana3', 'dis1', 'dis2', 'dis3', 'dis4', 'dis5', 'w1', 'w2', 'w3', 'm1', 'm2', 'm3'].map(n => 'ac_' + n), ...Array.from({ length: TEYZE }, (_, i) => 'teyze' + i), 'teyzea', 'teyzeb', 'teyzec'], raw = {};
/* konuşmalar ve türkü oyunun açılışını bekletmez, arkadan iner */
export const SES18 = 'm1 m2 m3 m4 m5 p1 k1 k2 k3 k4 k5 k6 marti top islik cin yaril kurek bat'.split(' ').map(n => 'f18_' + n);
const EK = [...['e1', 'e2', ...['w', 'm'].flatMap(k => [1, 2, 3, 4, 5].map(i => k + i)), 'y1', 'y2', 'y3', 'y4', 'y5', 'y6', 'y7'].map(n => 'b3_' + n), ...['yosun', 'su', 'geyik', 'yavru', 'gicirti', 'catla', 'kir', 'dal', 'agac', 'agacdus', 'nefes_al', 'nefes_ver', 'kukre', 'yarasa', 'baston', 'cakmak', 'canta', 'anahtar', 'citir', 'makara', 'can'].map(n => 'o_' + n), ...[0, 1, 2, 3].map(i => 'adim_tah' + i), 'kus0', 'kus1', 'kus_ucus', 'kapi_cal', 'kapi_ac', 'sofra', ...['kus_m', 'kus_w', 'ad1', 'm1', 'w1', 'ad2', 'm2', 'w2', 'ad3', 'ad4', 'ad5'].map(n => 'ev_' + n), 'hik1', 'hik2', 'ana2', 'hik3', 'ana3', 'evlat3w', 'evlat3m', 'hik4', 'ana4', 'evlat4w', 'evlat4m', 'hik5', 'ana5', 'evlat5w', 'evlat5m', 'ana9', 'turku'];
export async function ekler() { for (const n of EK) if (!raw[n]) try { const r = await fetch(`ses/${n}.mp3`); if (r.ok) { raw[n] = await r.arrayBuffer(); if (ac) await coz(n) } } catch { } }
const coz = async n => { if (raw[n] && !buf[n]) { const d = raw[n]; raw[n] = true; try { buf[n] = await ac.decodeAudioData(d) } catch { } } };
export const fetchAll = () => Promise.all(NAMES.map(async n => { try { const r = await fetch(`ses/${n}.mp3`); if (r.ok) raw[n] = await r.arrayBuffer() } catch { } }));
/* mp3'ün başındaki boşluk duyulmasın diye döngünün ucunu başına karıştır */
function loopable(b) { const sr = b.sampleRate, cut = Math.floor(sr * .06), f = Math.min(sr * 1.2 | 0, b.length / 4 | 0), n = b.length - 2 * cut - f, o = ac.createBuffer(b.numberOfChannels, n, sr); for (let c = 0; c < b.numberOfChannels; c++) { const s = b.getChannelData(c), d = o.getChannelData(c); for (let i = 0; i < n; i++)d[i] = s[cut + i]; for (let i = 0; i < f; i++) { const t = i / f; d[i] = s[cut + i] * Math.sqrt(t) + s[cut + n + i] * Math.sqrt(1 - t) } } return o }
let bekle = null; export function start() { return bekle ??= ac ? Promise.resolve() : ac0() }
async function ac0() {
  if (ac) { ac.resume?.(); return } try { ac = new (window.AudioContext || window.webkitAudioContext)() } catch { return }
  master = ac.createGain(); master.gain.value = vol; const cp = ac.createDynamicsCompressor(); cp.threshold.value = -14; cp.ratio.value = 5; master.connect(cp).connect(ac.destination); sozY = ac.createGain(); sozY.gain.value = vol * SOZ; const sl = ac.createDynamicsCompressor(); sl.threshold.value = -6; sl.ratio.value = 12; sozY.connect(sl).connect(ac.destination); /* söz ayrı yoldan gider, fırtınayla birlikte ezilmez */
  cikislar = [cp, sl];
  if (fenerde) fenerCikis(true);
  yanki(ac); GUR ??= gurultu(ac); await Promise.all(Object.keys(raw).map(coz));
  for (const [n, g] of [['yagmur', .5], ['ruzgar', .35], ['taslasma_dongu', 0], ['ates', 0], ['kizak', 0], ['canavar_yer', 0]]) if (buf[n]) { const s = ac.createBufferSource(), G = ac.createGain(), F = ac.createBiquadFilter(); s.buffer = loopable(buf[n]); s.loop = true; F.type = 'lowpass'; F.frequency.value = 9000; G.gain.value = g; s.connect(F).connect(G).connect(master); s.start(); loops[n] = { G, F, s } }
}
export function setVol(v) { vol = v; if (master) { master.gain.setTargetAtTime(v * kisK * sohK, ac.currentTime, .05); sozY.gain.setTargetAtTime(v * SOZ * sohK, ac.currentTime, .05) } }
/* yarışta biri mikrofondan konuşurken oyunun bütün sesi kısılır (sohbet.js) */
let sohK = 1; export function sohbetKis(v) { const k = v ? .35 : 1; if (k === sohK) return; sohK = k; if (!master) return; const t = ac.currentTime; for (const [g, d] of [[master.gain, vol * kisK * k], [sozY.gain, vol * SOZ * k]]) { g.cancelScheduledValues(t); g.setTargetAtTime(d, t, v ? .1 : .5) } }
/* 'kaya' (yuvarlanıp düşme) ve 'vurus' (tek çarpma) her seferinde başka bir kayıt çalar, üst üste aynısı gelmez */
const CESIT = { kaya: 5, vurus: 6 }, sonC = {}; let vurT = 0;
function cesit(n) { const k = CESIT[n]; let i = Math.random() * (k - 1) | 0; if (i >= (sonC[n] ?? k)) i++; sonC[n] = i; return n + i }
/* taş sesi: d oyuncuya uzaklık (m), pan -1..1. Uzaktaki kısık ve boğuk, yakındaki tok gelir. Aynı anda çarpan bir sürü taş için saniyede en çok 14 ses */
export function tasSesi(n, d, pan = 0, guc = 1, hiz = 1) { if (!ac) return; const g = guc / (1 + (d / (n === 'kaya' ? 20 : 9)) ** 2); if (g < .05) return; if (n === 'vurus') { if (ac.currentTime - vurT < .07) return; vurT = ac.currentTime } return play(n, g, hiz, 0, 16000 / (1 + d / 7), pan * .8) }
export function play(n, g = 1, rate = 1, delay = 0, lp = 0, pan = 0) { if (CESIT[n]) { n = cesit(n); g *= 1.25; rate *= .94 + Math.random() * .12 } if (!ac || !buf[n]) return; const s = ac.createBufferSource(), G = ac.createGain(); s.buffer = buf[n]; s.playbackRate.value = rate; G.gain.value = g; let o = s; if (lp) { const F = ac.createBiquadFilter(); F.type = 'lowpass'; F.frequency.value = lp; o = o.connect(F) } if (pan && ac.createStereoPanner) { const P = ac.createStereoPanner(); P.pan.value = Math.max(-1, Math.min(1, pan)); o = o.connect(P) } o.connect(G).connect(master); s.start(ac.currentTime + delay); return s }
/* taşın içinde atan kalp: aynı kayıt, küçük hoparlörde de duyulsun diye üst tınılar eklenir; oyuncunun kendi kalbinden ince */
let yurekEgri = null;
export function yurekKur(c, b, cikis, g, lp, pan, t) {
  yurekEgri ??= Float32Array.from({ length: 1024 }, (_, i) => { const x = i / 511.5 - 1; return Math.tanh(4 * x + .6) - Math.tanh(.6) }); const s = c.createBufferSource(), w = c.createWaveShaper(), F = c.createBiquadFilter(), P = c.createStereoPanner(), G = c.createGain();
  s.buffer = b; s.playbackRate.value = 1.5; w.curve = yurekEgri; F.type = 'lowpass'; F.frequency.value = lp; P.pan.value = Math.max(-1, Math.min(1, pan)); G.gain.value = g * .8; s.connect(w).connect(F).connect(P).connect(G).connect(cikis); s.start(t);
}
export function yurek(g, lp, pan) { if (ac && buf.kalp) yurekKur(ac, buf.kalp, master, g, lp, pan, ac.currentTime) }
/* konuşmaların ortak yüksekliği: bütün bölümlerin sözleri ve anlatıcı buradan (beddualar teyze() yolundan gelir, buna bağlı değildir) */ const KONUS = 1.7;
/* ananın konuşması: söz yolundan çalar, alt yazı bu saate bakar. bas: kaydın neresinden başlayacağı */
let an = null;
export function anlat(n, bas = 0) { anlatKes(.05); if (!ac || !buf[n] || bas >= buf[n].duration) return false; const s = ac.createBufferSource(), G = ac.createGain(); s.buffer = buf[n]; G.gain.value = KONUS; s.connect(G).connect(sozY); s.start(0, bas); an = { s, G, ad: n, t0: ac.currentTime - bas }; kis(.5); s.onended = () => { if (!an || an.s === s) kis(1) }; return true }
/* konuşma sürerken müzik, su ve rüzgâr geri çekilir */ function kis(k) { kisK = k; if (fenerSus) return; mzY && mzY.gain.setTargetAtTime(k < 1 ? .45 : 1, ac.currentTime, k < 1 ? .12 : .7); master.gain.cancelScheduledValues(ac.currentTime); master.gain.setTargetAtTime(vol * k * sohK, ac.currentTime, k < 1 ? .12 : .5) } let kisK = 1, mzY = null; /* müzik kendi yolundan geçer: söz sürerken öteki seslerden de çok kısılır */ const mzYol = () => { if (!mzY) { mzY = ac.createGain(); mzY.gain.value = kisK < 1 ? .45 : 1; mzY.connect(master) } return mzY };
/* finalin türküsü */
let tu = null; export function turku(bas = 0) { turkuKes(.05); if (!ac || !buf.turku || bas >= buf.turku.duration) return false; const s = ac.createBufferSource(), G = ac.createGain(); s.buffer = buf.turku; G.gain.value = 1.1; s.connect(G).connect(sozY); s.start(0, bas); tu = { s, G, t0: ac.currentTime - bas }; return true }
export const turkuAn = () => tu && ac.state === 'running' ? ac.currentTime - tu.t0 : -1;
export function turkuKes(sn = .8) { if (!tu) return; const a = tu, t = ac.currentTime; tu = null; a.G.gain.setValueAtTime(a.G.gain.value, t); a.G.gain.linearRampToValueAtTime(0, t + sn); a.s.stop(t + sn + .05) }
export const kayitBoyu = n => buf[n]?.duration || 0;
export const anlatAd = () => an?.ad, kayitVeri = n => buf[n];
export const anlatAn = () => an && ac.state === 'running' ? ac.currentTime - an.t0 : -1;
export function anlatKes(sn = .25) { if (!an) return; const a = an, t = ac.currentTime; an = null; a.G.gain.setValueAtTime(a.G.gain.value, t); a.G.gain.linearRampToValueAtTime(0, t + sn); a.s.stop(t + sn + .05) }
/* her karede çağrılır; olaylar birikmesin diye yalnız değer değişince yazar (en sık 0,1 sn, en geç 1 sn, sıfıra inerken hemen) */
export function level(n, g, f) { const l = loops[n]; if (!l) return; const t = ac.currentTime, yaz = (p, k, v) => { const o = l[k]; if (o && v === o.v) return; if (o && !(v === 0) && (t - o.t < .1 || (Math.abs(v - o.v) < .02 * Math.max(Math.abs(o.v), .01) && t - o.t < 1))) return; p.cancelScheduledValues(t); p.setTargetAtTime(v, t, .15); l[k] = { v, t } }; yaz(l.G.gain, 'yg', g); if (f) yaz(l.F.frequency, 'yf', f) }
/* bölümün kendi sesleri: ancak o bölüm açılınca iner */
/* sözler sahne açılmadan inmiş olsun; çok yavaş bağlantıda en çok 12 sn beklenir */ export const sozPaket = L => Promise.race([paket(L), new Promise(r => setTimeout(r, 12000))]);
export async function paket(L) { await Promise.all(L.map(async n => { if (raw[n] || buf[n]) return; try { const r = await fetch(`ses/${n}.mp3`); if (r.ok) { raw[n] = await r.arrayBuffer(); if (ac) await coz(n) } } catch { } })) }
/* sonradan inen döngüler: ilk çağrıda kurulur. dongu(null) hepsini susturur */
const DN = {}; export function dongu(n, g = 0) {
  if (!ac) return; if (n === null) { for (const k in DN) dongu(k, 0); return } let d = DN[n]; if (!d) { if (g <= 0 || !buf[n]) return; const s = ac.createBufferSource(), G = ac.createGain(); s.buffer = loopable(buf[n]); s.loop = true; G.gain.value = 0; s.connect(G).connect(master); s.start(); d = DN[n] = { s, G, g: 0 } }
  if (Math.abs(g - d.g) < .012 && !(g === 0 && d.g)) return; if (g === d.g) return; d.g = g; d.G.gain.setTargetAtTime(g, ac.currentTime, g ? .3 : .15); if (g === 0) { d.s.stop(ac.currentTime + 1.2); delete DN[n] }
}
/* bölüm müziği: biri biterken öteki yavaşça girer. Döngüler başı sonu birleşik yazıldı */
/* sahnelerin ortak aksiyon müziği; yapi9.js aksiyon() seçer. Beste özgün, çalgılar VSCO 2 CE (CC0): kaynak-model/v2/bolum12-ses/muzik.py */ export const AKS_MUZ = ['mz_aksiyon', 'mz_gizli', 'mz_sakin']; const MZ_DON = new Set(['mz_savas', 'mz_aksiyon', 'mz_gizli', 'f22_dugun']);
let mz = null; export function muzik(n, g = .35) {
  if (!ac || (mz?.n === n && Math.abs(mz.g - g) < .01) || (!mz && !n)) return; const t = ac.currentTime; if (mz?.n === n) { mz.g = g; mz.G.gain.setTargetAtTime(g, t, .5); return } if (mz) { mz.G.gain.cancelScheduledValues(t); mz.G.gain.setTargetAtTime(0, t, .55); mz.s.stop(t + 3); mz = null } if (!n || !buf[n]) return
  const s = ac.createBufferSource(), G = ac.createGain(); s.buffer = buf[n]; s.loop = MZ_DON.has(n); G.gain.value = 0; G.gain.setTargetAtTime(g, t, n === 'mz_savas' || n === 'mz_aksiyon' ? .35 : 1.2); s.connect(G).connect(mzYol()); s.start(); mz = { n, g, s, G }
}
export function thunder(dist, pan) { const near = dist < 1, k = near ? ['gok_crack_tail_a', 'gok_crack_tail_b'] : ['gok_deep_roll_a', 'gok_deep_roll_b']; play(k[Math.random() * 2 | 0], near ? 1.5 : 1.1 - .15 * dist, .92 + Math.random() * .14, .15 + dist * 1.1, 0, pan * .5) }

/* Teyze: rüzgârda uzaktan gelir, soldan sağa geçer ve uzaklaşır; taş olunca yakından söyler */
export const kayit = []; let tz = null; const TZ = () => Object.keys(buf).filter(k => k.startsWith('teyze')).sort();
export const teyzeSayi = () => TZ().length;
export function teyzeSus() { if (tz && ac) { tz.G.gain.cancelScheduledValues(ac.currentTime); tz.G.gain.setTargetAtTime(0, ac.currentTime, .08); try { tz.s.stop(ac.currentTime + .4) } catch { } tz = null } }
/* Dosyalar temizdir, pus burada eklenir: uzun yankı, dalgalanan ses yüksekliği ve perdesi, sesin arkasından esen uğultu.
   Efekti değiştirmek için yalnız PUS sayılarıyla oyna. */
export const PUS = { ruzgar: { kuru: .62, yanki: .95, tiz: 2900, bas: 230, ugultu: .34, perde: 22 }, yakin: { kuru: .85, yanki: .62, tiz: 3900, bas: 180, ugultu: .22, perde: 12 } };
let IR = null, GUR = null; function yankiYap(c) { const n = c.sampleRate * 2.6 | 0, b = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = b.getChannelData(k); let y = 0; for (let i = 0; i < n; i++) { const t = i / n, a = .5 - .42 * t; y += ((Math.random() * 2 - 1) - y) * a; d[i] = y * Math.min(1, i / (c.sampleRate * .035)) * (1 - t) ** 2.6 } } return b }
/* yankı bir kez kurulur, bütün cümleler onu kullanır: kurmak telefonda oyunu yarım saniyeye yakın durduruyordu */
const YK = new WeakMap(); function yanki(c) { let v = YK.get(c); if (!v) { v = c.createConvolver(); v.buffer = IR ??= yankiYap(c); YK.set(c, v) } return v }
function gurultu(c) { const n = c.sampleRate * 3 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++)d[i] = Math.random() * 2 - 1; return b }
/* Her cümlenin kendi hali: hız/incelik başı ve sonu, titreme hızı, titreme derinliği, tırmalama, tizlik */
export const HAL = [
  { ad: 'ağlayan', h: [.94, .84], tt: 5.2, td: 55, cizik: 0, tiz: .9 }, { ad: 'tıslayan lanet', h: [.86, .82], tt: 1.2, td: 10, cizik: .35, tiz: 1.25 },
  { ad: 'sızlanan', h: [1.1, 1.0], tt: 4.4, td: 38, cizik: 0, tiz: 1 }, { ad: 'öfkeli', h: [1.0, 1.06], tt: 1, td: 8, cizik: .8, tiz: 1.35 },
  { ad: 'kıkırdayan', h: [1.17, 1.24], tt: 7.5, td: 48, cizik: 0, tiz: 1.1 }, { ad: 'azarlayan', h: [1.2, 1.13], tt: 1, td: 6, cizik: .3, tiz: 1.3 },
  { ad: 'dalga geçen', h: [.97, 1.2], tt: 2.6, td: 30, cizik: 0, tiz: 1.05 }, { ad: 'şaşıran', h: [1.22, .92], tt: 6, td: 28, cizik: 0, tiz: 1.1 },
  ...['daş', 'buz', 'kum'].map(ad => ({ ad: 'ana, ' + ad, h: [1, .97], tt: 2.2, td: 12, cizik: 0, tiz: 1.15 }))];
const cizikYap = k => { const n = 1024, a = new Float32Array(n), g = 1 + k * 9; for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; a[i] = Math.tanh(x * g) / Math.tanh(g) * (1 - .35 * k) } return a };
export function teyzeKur(c, b, cikis, yakin, t, yon, hal = { h: [1, 1], tt: 3.1, td: 0, cizik: 0, tiz: 1 }) {
  const oyna = Math.random() * .06 + .97, h0 = hal.h[0] * oyna, h1 = hal.h[1] * oyna, p0 = yakin ? PUS.yakin : PUS.ruzgar, p = { ...p0, tiz: p0.tiz * hal.tiz }, n = b.duration * 2 / (h0 + h1), ws = c.createWaveShaper(), y = yon < 0 ? -1 : 1, s = c.createBufferSource(), hp = c.createBiquadFilter(), lp = c.createBiquadFilter(), tr = c.createGain(), kuru = c.createGain(), ya = c.createGain(), G = c.createGain(), P = c.createStereoPanner(), o1 = c.createOscillator(), g1 = c.createGain(), o2 = c.createOscillator(), g2 = c.createGain(), u = c.createBufferSource(), bp = c.createBiquadFilter(), ug = c.createGain(), son = t + n + 2.4;
  s.buffer = b; hp.type = 'highpass'; hp.frequency.value = p.bas; lp.type = 'lowpass'; lp.Q.value = .4; const cv = yanki(c);
  if (yakin) lp.frequency.value = p.tiz; else { lp.frequency.setValueAtTime(p.tiz * .5, t); lp.frequency.linearRampToValueAtTime(p.tiz, t + n * .35); lp.frequency.setValueAtTime(p.tiz, t + n * .6); lp.frequency.linearRampToValueAtTime(p.tiz * .45, t + n) }
  o1.frequency.value = 3.1; g1.gain.value = .13; o1.connect(g1).connect(tr.gain); tr.gain.value = .87; o2.frequency.value = hal.td ? hal.tt : .8; g2.gain.value = Math.max(p.perde, hal.td); s.playbackRate.setValueAtTime(h0, t); s.playbackRate.linearRampToValueAtTime(h1, t + n); if (hal.cizik) ws.curve = cizikYap(hal.cizik); o2.connect(g2).connect(s.detune); /* rüzgârda sallanan ses */
  kuru.gain.value = p.kuru; ya.gain.value = p.yanki; if (yakin) G.gain.value = 1.1; else { G.gain.setValueAtTime(.3, t); G.gain.linearRampToValueAtTime(1, t + n * .35); G.gain.setValueAtTime(1, t + n * .65); G.gain.linearRampToValueAtTime(.35, t + n); G.gain.linearRampToValueAtTime(.05, son) }
  P.pan.setValueAtTime(yakin ? -.15 * y : -.75 * y, t); P.pan.linearRampToValueAtTime(yakin ? .15 * y : .75 * y, son);
  u.buffer = GUR ??= gurultu(c); u.loop = true; bp.type = 'bandpass'; bp.Q.value = 5; bp.frequency.setValueAtTime(320, t - .6); bp.frequency.linearRampToValueAtTime(720, t + n * .5); bp.frequency.linearRampToValueAtTime(280, son); ug.gain.setValueAtTime(0, t - .6); ug.gain.linearRampToValueAtTime(p.ugultu, t + .3); ug.gain.linearRampToValueAtTime(p.ugultu * .7, t + n); ug.gain.linearRampToValueAtTime(0, son);
  s.connect(hp).connect(ws).connect(lp).connect(tr); tr.connect(kuru).connect(G); tr.connect(cv).connect(ya).connect(G); u.connect(bp).connect(ug).connect(G); G.connect(P).connect(cikis);
  s.start(t); u.start(Math.max(0, t - .6)); o1.start(t); o2.start(t); for (const q of [u, o1, o2]) q.stop(son); return { G, P, s, u, son: n + 2.4, bitir() { P.disconnect(); try { cv.disconnect(ya) } catch { } } };
}
export function teyze(i, yakin, gec, yon) { const b = buf[TZ()[i]]; if (!ac || !b) return 0; ac.state === 'suspended' && ac.resume(); const g = Math.max(.65, gec), o = teyzeKur(ac, b, sozY, yakin, ac.currentTime + g, yon, HAL[i]); tz = o; kayit.push([+(ac.currentTime + g).toFixed(1), +o.son.toFixed(1), i]); setTimeout(() => { o.bitir(); if (tz === o) tz = null }, (g + o.son + .3) * 1000); return o.son }
/* akıldan geçen ses: boğuk ve yankılı, bir kulaktan öbürüne geçer, arkasından iki soluk tekrarı gelir */
export function zihin(n) {
  if (!ac || !buf[n]) return 0; const t = ac.currentTime + .05, d = buf[n].duration, cv = yanki(ac), G = ac.createGain(); G.gain.value = .95 * KONUS / 1.3; G.connect(sozY);
  for (const [g, hiz, tiz, kuru, p0, p1, k] of [[0, .95, 2300, .42, -.55, .55, 1], [.62, .90, 1400, .16, .7, -.4, .55], [1.34, .85, 900, .06, -.7, .2, .34]]) {
    const s = ac.createBufferSource(), hp = ac.createBiquadFilter(), lp = ac.createBiquadFilter(), a = ac.createGain(), K = ac.createGain(), P = ac.createStereoPanner(), n2 = d / hiz; s.buffer = buf[n]; s.playbackRate.value = hiz; hp.type = 'highpass'; hp.frequency.value = 210; lp.type = 'lowpass'; lp.frequency.setValueAtTime(tiz * .5, t + g); lp.frequency.linearRampToValueAtTime(tiz, t + g + n2 * .4); lp.frequency.linearRampToValueAtTime(tiz * .4, t + g + n2);
    a.gain.setValueAtTime(0, t + g); a.gain.linearRampToValueAtTime(k, t + g + n2 * .22); a.gain.setValueAtTime(k, t + g + n2 * .7); a.gain.linearRampToValueAtTime(0, t + g + n2); P.pan.setValueAtTime(p0, t + g); P.pan.linearRampToValueAtTime(p1, t + g + n2); K.gain.value = kuru; s.connect(hp).connect(lp).connect(a); a.connect(K).connect(P); a.connect(cv); P.connect(G); s.start(t + g);
  }
  const Y = ac.createGain(); Y.gain.value = .9; cv.connect(Y).connect(G); setTimeout(() => { try { cv.disconnect(Y); G.disconnect() } catch { } }, (d * 1.2 + 4.6) * 1000); return d + 1.4;
}
export const sure = n => buf[n]?.duration || 0, hazir = () => bekle;

/* duraklatınca bütün sesler olduğu yerde bekler */
export function dondur(v) { if (!ac) return; try { if (v) { if (ac.state === 'running') ac.suspend() } else if (ac.state !== 'running' && ac.state !== 'closed') ac.resume() } catch { } }

// Kaptanın iki emri arasındaki sessizlik. Sözlerin ayrı kanalı açık kalır.
let fenerSus = false;
export function fenerSes(k) {
  fenerSus = k === 0;
  if (!master) return;
  const t = ac.currentTime;
  master.gain.cancelScheduledValues(t);
  master.gain.setValueAtTime(vol * sohK * k, t)
}

// Yalnız Fener'de iki kanalın toplamını sınırla. Normal düzeydeki sözü değiştirme.
let cikislar, sinir, fenerde = false;
export function fenerCikis(acik) {
  fenerde = acik;
  if (!cikislar || !!sinir === acik) return;
  for (const k of cikislar) k.disconnect();
  if (acik) {
    const giris = ac.createGain(), egri = ac.createWaveShaper();
    giris.gain.value = .25;
    egri.curve = Float32Array.from({length:4097}, (_, j) => {
      const x = (j - 2048) / 512, a = Math.abs(x);
      return a <= .8 ? x : Math.sign(x) * (.8 + .18 * Math.tanh((a - .8) / .18));
    });
    giris.connect(egri).connect(ac.destination);
    sinir = {giris, egri};
  } else {
    sinir.giris.disconnect();
    sinir.egri.disconnect();
    sinir = null;
  }
  for (const k of cikislar) k.connect(sinir?.giris || ac.destination);
}
