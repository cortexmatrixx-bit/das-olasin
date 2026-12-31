import {filmKare} from "./portre.js";import * as mimik from "./agiz.js";
// Açılış filmi: çizilmiş sahneler, yavaş kamera, kayıtlı sesler ve alt yazı. Dokunan sonraki sahneye geçer, "Hikâyeyi geç" hepsini atlar.
import * as snd from './ses.js';
/* ad: hikaye/<ad>.webp ({k} varsa kız w, oğlan m), sn: sahnenin boyu, ses: bu sahnede başlayan kayıt (ses/ac_*.mp3) ve bas: kaçıncı saniyede başladığı (yoksa önceki kayıt sürer),
   yazi: [kaydın başından sn, alt yazı, konuşan], kam: başta ve sonda görüntünün merkezi ve yakınlığı, gur: [ses, yükseklik, sahnenin kaçıncı saniyesi, hız], yagmur: 1 her yerde, 2 yalnız kapı aralığında,
   ilk: [kaçıncı saniyeye kadar, resim] sahnenin başındaki kısa resimler, cak: şimşek anı */
const ACILIS = [
  { ad: '01-koy', sn: 7.2, ses: 'dis1', bas: 1.4, yazi: [[0, 'Dağın eteğinde bir köy varmış.', 'dis'], [2.2, 'Köyde bir ana, bir de söz dinlemez evladı yaşarmış.', 'dis']], kam: [.5, .44, 1.16, .5, .5, 1.02], gur: [['gok_deep_roll_a', .2, .2]] },
  { ad: '02{k}-ev-disi', sn: 8.05, yazi: [[-.05, 'Derler ki ana sözü ağızdan bir kere çıktı mı, dağ onu duyarmış.', 'dis'], [5.05, 'O akşam da duymuş…', 'dis']], kam: [.42, .5, 1.03, .65, .56, 1.34], gur: [['gok_deep_roll_b', .35, 6.6]], yagmur: 1 },
  { ad: '03{k}-evlat', sn: 5.5, ses: '{k}1', bas: .4, yazi: [[0, 'Ana, ben yarın gidecem, gezecem.', 'evlat'], [3.1, 'Kimse bana karışamaz!', 'evlat']], kam: [.5, .5, 1.02, .63, .38, 1.22] },
  { ad: '04-ana-uzgun', sn: 6.1, ses: 'ana1', bas: .35, yazi: [[0, 'Yapma evladım… gitme.', 'ana'], [2.6, 'Ana sözü dinle, içimde kötü bir his var.', 'ana']], kam: [.5, .5, 1.02, .57, .36, 1.32] },
  { ad: '05{k}-bagiran', sn: 3.2, ses: '{k}2', bas: .25, yazi: [[0, 'Bana karışma ana! İstediğimi yaparım!', 'evlat']], kam: [.52, .45, 1.16, .52, .45, 1.02] },
  { ad: '06-beddua', sn: 5.2, ses: 'ana2', bas: .3, yazi: [[0, 'Sözümü dinlemiyorsun ya…', 'ana'], [1.62, 'Daş olasın emi!', 'ana']], kam: [.5, .5, 1.02, .54, .5, 1.2], gur: [['gok_crack_tail_a', .5, 3]], cak: 3 },
  { ad: '07-gece-gidis', sn: 3.75, ses: 'dis2', bas: 1, yazi: [[0, 'Ana, gece yarısı çıkıp gitmiş.', 'dis']], kam: [.5, .5, 1.03, .52, .5, 1.22], gur: [['vurus1', .4, .15, .7], ['gok_deep_roll_b', .2, .5]], yagmur: 2 },
  { ad: '08{k}-uyuyan', sn: 2, yazi: [[-.1, 'Evlat umursamamış…', 'dis']], kam: [.5, .5, 1.03, .7, .55, 1.25] },
  { ad: '09{k}-bos-sandalye', sn: 4, ses: 'dis3', bas: .5, yazi: [[0, 'Ta ki sabah olana kadar.', 'dis']], kam: [.58, .56, 1.2, .5, .48, 1.03] },
  { ad: '10{k}-kapi-ana', sn: 3.4, ses: '{k}3', bas: .55, yazi: [[0, 'Anaaa!', 'evlat']], kam: [.5, .5, 1.02, .49, .36, 1.34], gur: [['vurus1', .5, .27, .8]], ilk: [[.28, '10{k}a-kapali'], [.47, '10{k}b-aralik']] },
  { ad: '11{k}-atki-mektup', sn: 3.6, ses: 'ana3', bas: 2, yazi: [[0, 'Sevgili evladım,', 'ana']], kam: [.4, .5, 1.16, .6, .5, 1.1] },
  { ad: '12-mektup-yazan', sn: 7.6, yazi: [[0, 'Biliyorum, büyük beddua ettim. Geri dönüşü zor.', 'ana'], [4.4, 'Evden çıkma… çıkarsan daş olmaya başlarsın.', 'ana']], kam: [.55, .5, 1.03, .58, .4, 1.3] },
  { ad: '13{k}-son-bakis', sn: 8.8, yazi: [[0, 'Olur da arkamdan çıkarsan, bil ki seni çok sevdim.', 'ana'], [3.6, 'Acını biraz olsun dindirsin diye, geçtiğim her yere sevgimi bıraktım.', 'ana']], kam: [.5, .5, 1.02, .6, .36, 1.34] },
  { ad: '14{k}-atkiyla-cikis', sn: 2.6, yazi: [], kam: [.5, .5, 1.03, .52, .46, 1.14], gur: [['adim_tas0', .4, .6], ['adim_tas1', .4, 1.15], ['adim_tas2', .4, 1.7]] },
  { ad: '15{k}-tas-ayak', sn: 4.8, ses: 'dis4', bas: .6, yazi: [[0, 'Beddua tutmuş.', 'dis'], [1.35, 'Taş, ayaklarından yukarı tırmanıyormuş.', 'dis']], kam: [.5, .72, 1.28, .5, .47, 1.03], gur: [['taslasma', .4, .1]] },
  { ad: '16-ana-dokunan', sn: 6.7, ses: 'dis5', bas: .75, yazi: [[0, 'Ama anası, yol boyunca taş kesilmiş insanlara dokunmuş,', 'dis'], [3.75, 'sevgisini onların içine bırakmış.', 'dis']], kam: [.55, .5, 1.02, .65, .45, 1.26], gur: [['kalp', .3, 4.7], ['kalp', .3, 5.9]] },
  { ad: '17-kalp', sn: 6.35, yazi: [[.05, 'Göğsünde kalp atan bir heykel görürsen, durma, o kalbi al.', 'dis'], [3.9, 'Taşı ancak ana sevgisi geriletir.', 'dis']], kam: [.5, .5, 1.02, .56, .5, 1.28], gur: [.3, 1.45, 2.6, 3.75, 4.9].map(t => ['kalp', .36, t]) },
  { ad: '18{k}-yola-cikan', sn: 7.2, yazi: [[.05, 'Yol zorlu, gece karanlık. Ananı bul, helalliğini al.', 'dis'], [4.4, 'Yoksa… daş olursun.', 'dis']], kam: [.5, .6, 1.18, .5, .46, 1.02], gur: [['gok_deep_roll_a', .3, 5.2]], yagmur: 1 }];
export { ACILIS };
/* oynayan film: sahneler ve toplam boyu. on: kayıt adlarının önü */
let SAHNE = ACILIS, SURE = 0, on = 'ac_'; const kurFilm = L => { let t = 0; for (const s of L) { s.t = t; t += s.sn; for (const y of s.yazi) y.t = s.t + (s.bas || 0) + y[0] } SAHNE = L; SURE = t }; kurFilm(ACILIS);
let bitir = null, who = 'w', no = -1, t = 0, gurN = 0, soz = null, onceki = 0, kare = {}, el = null; const $ = i => document.getElementById(i), yer = a => a.replace('{k}', who);
const DAMLA = Array.from({ length: 150 }, () => [Math.random(), Math.random(), .6 + Math.random() * .8]);
/* Bitince ekran yavaşça kararır, oyun karanlıkta kurulur, sonra gece açılır. Geçilirse kararma daha kısa. */
const KARAR = 1.5, AC = 1.8;
export function hikayeGec(e) {
  if(bitir)mimik.soyle(null);
  if (!bitir) return; const f = bitir, sure = e === 'bitti' ? KARAR : .5, p = $('perde'); bitir = null; no = -1; snd.anlatKes(sure);
  p.style.transition = `opacity ${sure}s ease-in`; p.style.opacity = 1;
  setTimeout(() => { f(); $('sayfa').replaceChildren(); kare = {}; el = null; setTimeout(() => { p.style.transition = `opacity ${AC}s ease-out`; p.style.opacity = 0 }, 250) }, sure * 1000 + 60);
}
export function hikayeIleri() { if (!bitir || no < 0) return; if (no + 1 < SAHNE.length) sahne(no + 1, 1); else hikayeGec('bitti') }
export const hikayeAn = () => ({ no, t, toplam: SAHNE.length, yazi: el?.alt.textContent || '' });
/* bu sahnede duyulması gereken kayıt ve filmdeki başlangıcı */
function kayit(i) { while (i > 0 && !SAHNE[i].ses) i--; if (!SAHNE[i].ses) return null; return { ad: on + yer(SAHNE[i].ses), t: SAHNE[i].t + SAHNE[i].bas } }
function resim(a) { return kare[a] ??= (() => { const r = new Image(); r.alt = ''; r.src = `hikaye/${yer(a)}.webp`; r.hazir = r.decode().catch(() => { }); return filmKare(yer(a),r) })() }
/* sahneyi aç. atla: dokunarak geçildi, ses de o yere atlar */
function sahne(i, atla) {
  if(el.replik){mimik.soyle(null);el.replik=null}
  if(i>1){const s=SAHNE[i-2];for(const a of [s.ad,...(s.ilk||[]).map(x=>x[1])])delete kare[a]}
  no = i; gurN = 0; const s = SAHNE[i], k = kayit(i); if (atla) { t = s.t; soz = null; snd.anlatKes(.08); if (!s.ses && k) { if (snd.anlat(k.ad, t - k.t)) soz = k } }
  const eski = el.kutu.lastElementChild, r = resim(s.ad); r.className = ''; el.kutu.append(...(s.ilk || []).map(x => resim(x[1])).reverse(), r); if (s.ilk) for (const x of s.ilk) el.kutu.append(resim(x[1]));
  for (const c of [...el.kutu.children]) if (c !== eski && c !== r && !(s.ilk || []).some(x => resim(x[1]) === c)) c.remove(); if (eski && eski !== r) el.kutu.prepend(eski);
  r.style.opacity = 0; if (SAHNE[i + 1]) resim(SAHNE[i + 1].ad); for (const x of SAHNE[i + 1]?.ilk || []) resim(x[1]);
}
function ciz(dt) {
  const s = SAHNE[no], q = t - s.t, u0 = Math.min(1, Math.max(0, q / s.sn)), u = u0 * u0 * (3 - 2 * u0) * .5 + u0 * .5, K = s.kam, z = K[2] + (K[5] - K[2]) * u, sik = v => Math.min(Math.max(v, .5 / z), 1 - .5 / z), x = sik(K[0] + (K[3] - K[0]) * u), y = sik(K[1] + (K[4] - K[1]) * u), d = `translate(${((.5 - x) * z * 100).toFixed(3)}%,${((.5 - y) * z * 100).toFixed(3)}%) scale(${z.toFixed(4)})`, r = resim(s.ad);
  r.style.transform = d; r.style.opacity = no ? Math.min(1, q / .3) : 1; for (const [n, a] of s.ilk || []) { const g = resim(a); g.style.transform = d; g.style.opacity = q < n ? 1 : 0; r.style.opacity = 1 }
  if (q > .35) while (el.kutu.firstElementChild !== r && !(s.ilk || []).some(x => resim(x[1]) === el.kutu.firstElementChild)) el.kutu.firstElementChild.remove();
  /* alt yazı */
  let w = null; for (const a of s.yazi) if (t >= a.t) w = a; if (t > s.t + s.sn - .12) w = null; if (el.w !== w) { el.w = w; el.alt.textContent = w ? w[1].replace('{hitap}', who === 'w' ? 'Abla' : 'Amca') : ''; el.alt.className = w ? w[2] : '' }
  if(r.oynat){const soz=w?.[2]==="evlat"?w:null;if(el.replik!==soz){el.replik=soz;mimik.soyle("m",soz?.[1])}r.oynat(soz?Math.floor(q*18):-2,!!soz)}
  const c = s.cak ? q - s.cak : -1; el.cak.style.opacity = c >= 0 && c < .5 ? .7 * (1 - c / .5) : 0; el.kutu.parentElement.style.opacity = Math.min(1, t / .9);
  /* yağmur */
  const Y = el.yag, g = el.g; if (Y.hidden !== !s.yagmur) Y.hidden = !s.yagmur; if (!s.yagmur) return; const W = Y.width, H = Y.height; g.clearRect(0, 0, W, H); g.save();
  if (s.yagmur === 2) { g.beginPath(); for (const [a, b] of [[.402, .115], [.63, .115], [.637, 1.02], [.436, 1.02]]) g.lineTo(((a - x) * z + .5) * W, ((b - y) * z + .5) * H); g.clip() }
  g.strokeStyle = '#cfe0ea'; g.lineWidth = 1; g.globalAlpha = .26; g.beginPath(); for (const [a, b, v] of DAMLA) { const yy = ((b + t * 1.39 * v) % 1.1 - .05) * H, xx = (((a - t * .09 * v) % 1 + 1) % 1) * W; g.moveTo(xx, yy); g.lineTo(xx - .003 * v * W, yy + .043 * v * H) } g.stroke(); g.restore();
}
function kos(z) {
  if (!bitir || no < 0) return; requestAnimationFrame(kos); const dt = Math.min(1, (z - onceki) / 1000); onceki = z; if (document.hidden || !$('cevir').hidden || $('hikaye').hidden) return;
  t += dt; /* kayıt çalıyorsa film onun saatine bakar */ const an = soz ? snd.anlatAn() : -1; if (an >= 0 && an < snd.kayitBoyu(soz.ad)) t = soz.t + an;
  if (t >= SURE) { hikayeGec('bitti'); return } while (no + 1 < SAHNE.length && t >= SAHNE[no + 1].t) sahne(no + 1);
  const s = SAHNE[no], k = kayit(no); if (s.ses && soz?.ad !== k.ad && t >= k.t) { const n = t - k.t; if (snd.anlat(k.ad, n < .25 ? 0 : n)) soz = k; else soz = { ad: k.ad, t: 1e9 } }
  while (s.gur && gurN < s.gur.length && t - s.t >= s.gur[gurN][2]) { const [a, g, , h] = s.gur[gurN++]; snd.play(a, g, h || 1) }
  ciz(dt);
}
/* liste: başka bir film, onu: kayıt adlarının önü */
export async function hikayeAc(w, son, liste = ACILIS, onu = 'ac_') {
  kurFilm(liste); on = onu; bitir = son; who = w; no = -1; t = 0; soz = null; kare = {}; const E = (a, c) => { const e = document.createElement(a); if (c) e.className = c; return e }, film = E('div', 'film'), kutu = E('div', 'kutu'), yag = E('canvas'), cak = E('i', 'cak'), alt = E('p'); yag.width = 960; yag.height = 540; yag.hidden = true;
  film.append(kutu, yag, cak, alt); film.style.opacity = 0; $('sayfa').replaceChildren(film); el = { kutu, yag, cak, alt, g: yag.getContext('2d'), w: null };
  for (const i of [0, 1, 2]) if (SAHNE[i]) resim(SAHNE[i].ad); await Promise.race([Promise.all([resim(SAHNE[0].ad).hazir, snd.hazir()]), new Promise(r => setTimeout(r, 6000))]); if (bitir !== son) return;
  for (const s of SAHNE) for (const a of [s.ad, ...(s.ilk || []).map(x => x[1])]) if (!kare[a]) new Image().src = `hikaye/${yer(a)}.webp`;
  snd.level('ruzgar', .1, 2500); snd.level('yagmur', .05); onceki = performance.now(); sahne(0); requestAnimationFrame(kos);
}
