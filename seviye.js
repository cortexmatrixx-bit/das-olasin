// Seviyeler: harita, yıldızlar, kayıt. İlerleme şimdilik tarayıcıda durur (cfg.sev).
import { SONK, siraki, acikK } from './kademe.js';
const $ = id => document.getElementById(id);
export const SEV = [
  { ad: 'Daş Olasın', yazi: 'Fırtınada zirveye çık, ananın elini öp.', acik: 1, hedef: ['Zirveye var', '8 kalp topla', '3 dakika 30 saniyede çık'] },
  { ad: 'Uyandır Beni', yazi: 'Suyla taş olanları uyandır, dağ çökmeden köye in.', acik: 1, hedef: ['Köye var', '5 kişiyi de getir', '2 dakikada in'] },
  { ad: 'Buz Kesesin', yazi: 'Karlı dağdan anana kardelen getir. Ocakları yak, ısın.', acik: 1, hedef: ['Kardeleni yetiştir', '8 kalp topla', '3 dakikada dön'] },
  { ad: 'Kum Yutasın', yazi: 'Çölü geç, kuyulardan su iç, köyün çeşmesini aç. Durursan kuma batarsın.', acik: 1, hedef: ['Çeşmeyi aç', '5 kalp topla', '2 dakikada var'] },
  { ad: 'Yer Yarılsın', yazi: 'Dağ uyandı, lav yükseliyor. Ananı sırtına al, zirveye taşı.', acik: 1, hedef: ['Ananı zirveye çıkar', '6 kalp topla', '2 dakika 30 saniyede çık'] },
  { ad: 'Sonsuz Dağ', yazi: 'Bitmeyen tırmanış. Taş olana kadar kaç metre?', acik: 1, son: 1 }];
export const HIZLI = [210, 120, 180, 120, 150], COK = [8, 5, 8, 5, 6];
export const sure = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
export const acikMi = (cfg, n) => !!SEV[n - 1]?.acik && (n === 1 || !!cfg.sev?.[n - 1]?.y[0]);
/* seviye bitti: yıldızlar eklenerek birikir, puanın en iyisi kalır */
export function kaydet(cfg, n, { kalp, sn, puan }) {
  const s = [1, kalp >= COK[n - 1] ? 1 : 0, sn <= HIZLI[n - 1] ? 1 : 0], e = (cfg.sev ||= {})[n], rekor = !!e && puan > e.puan;
  cfg.sev[n] = { y: s.map((v, i) => v || e?.y[i] || 0), puan: Math.max(puan, e?.puan || 0), kalp: Math.max(kalp, e?.kalp || 0), sn: Math.min(sn, e?.sn || 1e9) }; return { y: s, rekor };
}
const YOL = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z';
export const yildiz = (dolu, boy = 22) => `<svg class="yl${dolu ? ' dolu' : ''}" width="${boy}" height="${boy}" viewBox="0 0 24 24" aria-hidden="true"><path d="${YOL}"/></svg>`;
export function yildizlar(el, n, y) { el.innerHTML = SEV[n - 1].hedef.map((h, i) => `<li>${yildiz(y[i], 34)}<span>${h}</span></li>`).join(''); el.setAttribute('aria-label', `${y.filter(Boolean).length} yıldız`) }
export function haritaCiz(cfg, sec) {
  $('basamak').replaceChildren(...SEV.map((s, i) => {
    const n = i + 1, ac = acikMi(cfg, n), e = cfg.sev?.[n], li = document.createElement('li'), b = document.createElement('button'); li.className = 's' + n + (ac ? '' : ' kilit') + (ac && !(s.son ? cfg.sonsuz : e) ? ' yeni' : ''); b.disabled = !ac;
    b.innerHTML = `<i class="res"></i><span class="no">${s.son ? '∞' : n}</span><b>${s.ad}</b><span class="yz">${s.yazi}</span><span class="alt2">${ac && s.son ? cfg.sonsuz ? `<span>Rekor ${Math.round(cfg.sonsuz.m).toLocaleString('tr-TR')} m</span><span>${cfg.sonsuz.tur}. dağa vardın</span>` : '<span>Oyna</span>' : ac ? `${n === 1 ? `<span class="kads">Kademe${Array.from({ length: SONK }, (_, k) => `<i data-kad="${acikK(cfg, k + 1) ? k + 1 : ''}">${k + 1}</i>`).join('')}</span>` : ''}<span class="yy" aria-label="${(e?.y || []).filter(Boolean).length} yıldız">${[0, 1, 2].map(k => yildiz(e?.y[k])).join('')}</span>${e ? `<span>${e.puan.toLocaleString('tr-TR')} puan</span>`  : n === 1 ? `<span>${siraki(cfg)}. kademe</span>` : '<span>Oyna</span>'}` : `<span>${s.acik ? `${n - 1}. seviyeyi bitir, açılsın` : 'Yakında'}</span>`}</span>`; b.onclick = e => { const k = e.target.closest('[data-kad]'); if (k && !k.dataset.kad) return; sec(n, k ? +k.dataset.kad : 0) }; /* 1. bölümde kademe seçilebilir */ li.append(b); return li
  }));
}
