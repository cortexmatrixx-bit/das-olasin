// Açılış hikâyesi: çizgi roman kareleri sırayla açılır, isteyen geçer.
import * as snd from './ses.js';
/* Süreler anlatım kaydındaki duraklara göre. sn: karenin açıldığı an, sn2: yazının değiştiği an, b: balonun gecikmesi, SON: kararmanın başladığı an.
   Kayıt değişirse yalnız bu sayılar değişir. Gürültüler sözün arasına denk gelsin ki ses net kalsın. */
export const KARELER = [
  { sn: 0, yazi: 'Evvel zaman içinde, bu dağın eteğinde, söz dinlemez bir evlat yaşarmış.', sn2: 6.4, yazi2: 'Anası “Çıkma o dağa” demiş, o da karşılık vermiş.', balon: 'Karışma bana ana!', b: 2.75, yer: 'sol' },
  { sn: 10.75, yazi: 'Anasının ağzından çıkıvermiş…', balon: 'Daş olasın emi!', b: 1.45, yer: 'lanet', ses: [['gok_crack_tail_a', .4, 2.6]] },
  { sn: 14.9, yazi: 'Dağ bu sözü duymuş, ayaklarından tutuvermiş.', ses: [['taslasma', .35, 3]] },
  { sn: 18.65, yazi: 'Kurtuluş zirvedeymiş, ama yol uzun, gece karanlık.', ses: [['gok_deep_roll_a', .22, .6]] },
  { sn: 22.85, yazi: 'Bakalım bu evlat varabilecek mi?', ses: [['kalp', .5, .1], ['kalp', .5, 1.1], ['kalp', .6, 2.1]] }], SON = 25.3;
let zam = [], bitir = null; const $ = i => document.getElementById(i);
/* Bitince ekran yavaşça kararır, oyun karanlıkta kurulur, sonra gece açılır. Geçilirse kararma daha kısa. */
const KARAR = 1.5, AC = 1.8;
export function hikayeGec(e) {
  if (!bitir) return; for (const z of zam) clearTimeout(z); zam = []; const f = bitir, sure = e === 'bitti' ? KARAR : .5, p = $('perde'); bitir = null; if (e !== 'bitti') snd.kes(sure);
  p.style.transition = `opacity ${sure}s ease-in`; p.style.opacity = 1;
  setTimeout(() => { f(); setTimeout(() => { p.style.transition = `opacity ${AC}s ease-out`; p.style.opacity = 0 }, 250) }, sure * 1000 + 60);
}
export async function hikayeAc(who, son) {
  bitir = son; const sayfa = $('sayfa'), hepsi = KARELER.map((k, i) => { const f = document.createElement('figure'); f.className = 'kare k' + (i + 1) + (k.sn2 ? ' bekler' : ''); const r = new Image(); r.alt = ''; r.src = `hikaye/${who}${i + 1}.jpg`; f.append(r); const y = document.createElement('figcaption'); y.textContent = k.yazi; f.append(y); if (k.balon) { const b = document.createElement('b'); b.className = 'balon ' + k.yer; b.textContent = k.balon; b.style.setProperty('--b', (k.b || .45) + 's'); f.append(b) } return f }); sayfa.replaceChildren(...hepsi);
  await Promise.race([Promise.all([...hepsi.map(f => f.firstChild.decode().catch(() => { })), snd.hazir()]), new Promise(r => setTimeout(r, 4000))]); if (bitir !== son) return;
  snd.level('ruzgar', .13, 2500); snd.level('yagmur', .1); snd.play('hikaye', 1.2);
  KARELER.forEach((k, i) => zam.push(setTimeout(() => { hepsi[i].classList.add('acik'); for (const [n, g, d] of k.ses || []) snd.play(n, g, 1, d) }, k.sn * 1000))); KARELER.forEach((k, i) => k.sn2 && zam.push(setTimeout(() => { hepsi[i].querySelector('figcaption').textContent = k.yazi2; hepsi[i].classList.add('iki') }, k.sn2 * 1000))); zam.push(setTimeout(() => hikayeGec('bitti'), SON * 1000));
}
