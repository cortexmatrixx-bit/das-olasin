// Açılış hikâyesi: karikatür kareleri konuşmalarla birlikte ilerler. Dokunan bir sonraki adıma geçer, "Hikâyeyi geç" hepsini atlar.
import * as snd from './ses.js';
/* Her adım bir kareyi açar ve bir kaydı çalar. s: sayfa, k: kare, w: kız ve erkek için ayrı çizim, ses: ses/ac_<ses>.mp3 ('evlat' seçilen karaktere göre), sure: kaydın boyu (dosya inmezse yazılar buna göre akar),
   on: konuşmadan önceki boşluk, ara: konuşmadan sonraki, satir: [kaydın kaçıncı saniyesi, yazı], tur: yazının biçimi, gur: [ses, yükseklik, adımın kaçıncı saniyesi, hız] */
const ADIM = [
  { s: 0, k: 0, ses: 'dis1', sure: 12.85, on: 1.2, ara: .7, tur: 'alt', gur: [['gok_deep_roll_a', .22, .1], ['gok_deep_roll_b', .4, 12.6]], satir: [[0, 'Dağın eteğinde bir köy varmış.'], [2.2, 'Köyde bir ana, bir de söz dinlemez evladı yaşarmış.'], [5.8, 'Derler ki ana sözü ağızdan bir kere çıktı mı, dağ onu duyarmış.'], [10.85, 'O akşam da duymuş…']] },
  { s: 1, k: 1, w: 1, ses: 'evlat1', sure: 4.68, on: .5, ara: .35, tur: 'balon', satir: [[0, 'Ana, ben yarın gidecem, gezecem.'], [3.1, 'Kimse bana karışamaz!']] },
  { s: 1, k: 2, w: 1, ses: 'ana1', sure: 5.32, on: .35, ara: .35, tur: 'balon', satir: [[0, 'Yapma evladım… gitme.'], [2.6, 'Ana sözü dinle, içimde kötü bir his var.']] },
  { s: 1, k: 3, w: 1, ses: 'evlat2', sure: 2.55, on: .3, ara: .3, tur: 'balon', satir: [[0, 'Bana karışma ana! İstediğimi yaparım!']] },
  { s: 1, k: 4, ses: 'ana2', sure: 2.8, on: .35, ara: 1.9, tur: 'balon', gur: [['gok_crack_tail_a', .55, 3.05]], satir: [[0, 'Sözümü dinlemiyorsun ya…'], [1.62, 'Daş olasın emi!', 'lanet']] },
  { s: 2, k: 5, w: 1, ses: 'dis2', sure: 4.06, on: 1, ara: .5, tur: 'alt', gur: [['vurus1', .5, .15, .7], ['gok_deep_roll_b', .25, .5]], satir: [[0, 'Ana, gece yarısı çıkıp gitmiş.'], [2.65, 'Evlat umursamamış…']] },
  { s: 2, k: 6, w: 1, ses: 'dis3', sure: 2.22, on: .25, ara: 1.1, tur: 'alt', satir: [[0, 'Ta ki sabah olana kadar.']] },
  { s: 2, k: 7, ses: 'ana3', sure: 17.24, on: .6, ara: 1.2, tur: 'mektup', satir: [[0, 'Sevgili evladım,'], [1.6, 'Biliyorum, büyük beddua ettim.'], [4.6, 'Geri dönüşü zor.'], [6, 'Evden çıkma…'], [7.15, 'çıkarsan daş olmaya başlarsın.'], [9.25, 'Olur da arkamdan çıkarsan,'], [11.2, 'bil ki seni çok sevdim.'], [12.8, 'Acını biraz olsun dindirsin diye,'], [15.15, 'geçtiğim her yere sevgimi bıraktım.']] },
  { s: 3, k: 8, w: 1, ses: 'evlat3', sure: 1.85, on: .3, ara: .9, tur: 'balon', gur: [['taslasma', .4, 1.7]], satir: [[0, 'Anaaa!', 'lanet']] },
  { s: 3, k: 8, w: 1, ses: 'dis4', sure: 3.76, on: .1, ara: .7, tur: 'alt', satir: [[0, 'Beddua tutmuş.'], [1.35, 'Taş, ayaklarından yukarı tırmanıyormuş.']] },
  { s: 4, k: 9, w: 1, ses: 'dis5', sure: 18.42, on: .7, ara: 1.4, tur: 'alt', kalp: 1, satir: [[0, 'Ama anası, yol boyunca taş kesilmiş insanlara dokunmuş,'], [3.75, 'sevgisini onların içine bırakmış.'], [6, 'Göğsünde kalp atan bir heykel görürsen,'], [8.2, 'durma, o kalbi al.'], [9.85, 'Taşı ancak ana sevgisi geriletir.'], [12.35, 'Yol zorlu, gece karanlık.'], [14.55, 'Ananı bul, helalliğini al.'], [16.7, 'Yoksa… daş olursun.']] }];
export const SURE = ADIM.reduce((t, a) => t + a.on + a.sure + a.ara, 0);
let bitir = null, who = 'w', no = -1, t = 0, soz = -1, satirN = 0, gurN = 0, kalpT = 0, onceki = 0, kare = {}, kap = null; const $ = i => document.getElementById(i);
const evde = a => a.w ? who + a.k : '' + a.k, dosya = a => 'ac_' + a.ses.replace('evlat', who), boy = a => snd.kayitBoyu(dosya(a)) || a.sure;
/* Bitince ekran yavaşça kararır, oyun karanlıkta kurulur, sonra gece açılır. Geçilirse kararma daha kısa. */
const KARAR = 1.5, AC = 1.8;
export function hikayeGec(e) {
  if (!bitir) return; const f = bitir, sure = e === 'bitti' ? KARAR : .5, p = $('perde'); bitir = null; no = -1; snd.anlatKes(sure);
  p.style.transition = `opacity ${sure}s ease-in`; p.style.opacity = 1;
  setTimeout(() => { f(); $('sayfa').replaceChildren(); kare = {}; setTimeout(() => { p.style.transition = `opacity ${AC}s ease-out`; p.style.opacity = 0 }, 250) }, sure * 1000 + 60);
}
/* bir sonraki adım. Yarım kalan yazılar tamamlanır ki sayfa eksik görünmesin */
export function hikayeIleri() { if (!bitir || no < 0) return; while (satirN < ADIM[no].satir.length) yaz(); if (no + 1 < ADIM.length) adim(no + 1); else hikayeGec('bitti') }
export const hikayeAn = () => ({ no, t, satir: satirN, toplam: ADIM.length });
function kareYap(a) { const f = document.createElement('figure'), r = new Image(); f.className = 'kare k' + a.k; r.alt = ''; r.src = `hikaye/y${evde(a)}.jpg`; f.append(r); if (a.kalp) for (const i of [1, 2]) { const n = document.createElement('i'); n.className = 'nur n' + i; f.append(n) } return f }
function adim(i) {
  const a = ADIM[i], ilk = no < 0 || ADIM[no].s !== a.s; snd.anlatKes(.08); no = i; t = 0; soz = -1; satirN = gurN = 0; kap = null; kalpT = 1.2;
  if (ilk) { const s = $('sayfa'); s.className = 's' + a.s; s.replaceChildren(...new Set(ADIM.filter(b => b.s === a.s).map(b => kare[b.k]))) }
  for (const f of $('sayfa').children) f.classList.toggle('son', f === kare[a.k]); requestAnimationFrame(() => requestAnimationFrame(() => kare[a.k].classList.add('acik')));
}
/* sıradaki yazı: alt yazı yenisiyle değişir, balonun ve mektubun satırları birikir */
function yaz() {
  const a = ADIM[no], f = kare[a.k], [, y, ozel] = a.satir[satirN++];
  if (ozel) { const b = document.createElement('b'); b.className = ozel; b.textContent = y; f.append(b); if (a.k === 4) f.classList.add('sars'); return }
  if (!kap) { kap = document.createElement(a.tur === 'alt' ? 'figcaption' : 'p'); if (a.tur !== 'alt') kap.className = a.tur; f.append(kap) }
  if (a.tur === 'alt') { kap.textContent = y; return } const s = document.createElement('span'); s.textContent = y + ' '; kap.append(s);
}
function kos(z) {
  if (!bitir || no < 0) return; requestAnimationFrame(kos); const dt = Math.min(1, (z - onceki) / 1000); onceki = z; if (document.hidden || !$('cevir').hidden || $('hikaye').hidden) return;
  const a = ADIM[no], n = boy(a); t += dt; if (soz < 0 && t >= a.on) { soz = 0; if (snd.anlat(dosya(a))) soz = 1 }
  /* kayıt çalıyorsa yazılar onun saatine bakar */
  const an = soz === 1 ? snd.anlatAn() : -1; if (an >= 0) t = a.on + an;
  while (satirN < a.satir.length && t >= a.on + a.satir[satirN][0]) yaz();
  while (a.gur && gurN < a.gur.length && t >= a.gur[gurN][2]) { const [s, g, , h] = a.gur[gurN++]; snd.play(s, g, h || 1) }
  if (a.kalp && t >= kalpT) { kalpT = t + 1.15; snd.play('kalp', .32) }
  if (t >= a.on + n + a.ara) hikayeIleri();
}
export async function hikayeAc(w, son) {
  bitir = son; who = w; no = -1; $('sayfa').replaceChildren(); $('sayfa').className = ''; kare = {}; for (const a of ADIM) kare[a.k] ??= kareYap(a);
  await Promise.race([Promise.all([...Object.values(kare).map(f => f.firstChild.decode().catch(() => { })), snd.hazir()]), new Promise(r => setTimeout(r, 4000))]); if (bitir !== son) return;
  snd.level('ruzgar', .12, 2500); snd.level('yagmur', .07); onceki = performance.now(); adim(0); requestAnimationFrame(kos);
}
