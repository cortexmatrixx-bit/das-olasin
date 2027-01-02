// Hikâyenin bölümleri: sıra, kilit, kapaklar ve kayıt (cfg.hik). Eski seviyeler seviye.js'te "Görevler" olarak durur.
const $ = id => document.getElementById(id);
/* sev: oyun.js'teki seviye numarası, kapak: {k} kız w, oğlan m. acik: yapımı bitti mi */
export const BOLUM = [
  { ad: 'Daş Olasın', sev: 1, kapak: 'hikaye/18{k}-yola-cikan.webp', yazi: 'Ananın ardından dağa çık, zirveye var.', acik: 1 },
  { ad: 'Kuşlar', sev: 8, kapak: 'hikaye/b2{k}-kuslar.webp', yazi: 'Beyaz güvercinin peşinden çöle gir.', acik: 1 },
  { ad: 'Kayıp Yolcu', sev: 9, kapak: 'hikaye/k3{k}-orman.webp', yazi: 'Sisli ormanı geç, kayıp yolcuya yoldaş ol.', acik: 1 },
  { ad: 'Üç Başlı Yılan', sev: 9, kapak: 'hikaye/f0{k}-yilan.webp', yazi: 'Issız köyü geç, taş geçidin bekçisiyle dövüş.', acik: 1 },
  { ad: 'Değirmenin Sırrı', sev: 9, kapak: 'hikaye/g0{k}-degirmen.webp', yazi: 'Kuru çarkı uyandır, sihirli haritayı bul.', acik: 1 },
  { ad: 'Kırık Köprü', sev: 9, kapak: 'hikaye/h0{k}-kopru.webp', yazi: 'Taştan taşa in, kopan iplerle tırman, zirveye çık.', acik: 1 },
  { ad: 'Kanatların Peşinde', sev: 9, kapak: 'hikaye/i0{k}-kanat.webp', yazi: 'Dallardan kanat yap, halkalardan geç, taş kapıya var.', acik: 1 },
  { ad: 'Mühürlü Eşik', sev: 9, kapak: 'hikaye/j0{k}-esik.webp', yazi: 'Tuzakları aş, mührü çöz, Taş Muhafızı yen.', acik: 1 },
  { ad: 'Çöken Su Kemeri', sev: 9, kapak: 'hikaye/l0{k}-kemer.webp', yazi: 'Kemere tırman, su baskınından kaç, kanyona çık.', acik: 1 },
  { ad: 'Rüzgâr Köprüsü ve Kamp Ateşi', sev: 9, kapak: 'hikaye/l1{k}-kopru.webp', yazi: 'Köprüyü ger, sisin içindeki kadına git, ateşi bul.', acik: 1 },
  { ad: 'Uzaktaki Işık', sev: 9, kapak: 'hikaye/m0{k}-kurt.webp', yazi: 'Işığa in, sazlığı geç, Boz Kurt\'u kurtar.', acik: 1 },
  { ad: 'Eşkıya Ormanı', sev: 9, kapak: 'hikaye/m0{k}-eskiya.webp', yazi: 'Tuzakları aş, kampa sız, yavruları kurtar.', acik: 1 },
  { ad: 'Kaçış', sev: 9, kapak: 'hikaye/m0{k}-kacis.webp', yazi: 'Arabayı sür, atlıları düşür, yıkık köprüden atla.', acik: 1 },
  { ad: 'Karlı Geçit', sev: 9, kapak: 'hikaye/m0{k}-gecit.webp', yazi: 'Boz Kurt\'un çektiği kızakla çığdan kaç, tipiyi aş.', acik: 1 },
  { ad: 'Donmuş Göl', sev: 9, kapak: 'hikaye/m0{k}-gol.webp', yazi: 'İnce buzu geç, sisteki kadına koş, kurtlarla vedalaş.', acik: 1 },
  { ad: 'Kara Tren', sev: 9, kapak: 'hikaye/m0{k}-duman.webp', yazi: 'Karabaş’la tanış, kaçan trene atla, vagonların üstünden makiniste ulaş.', acik: 1 },
  { ad: 'Derin Deniz', sev: 9, kapak: 'hikaye/m0{k}-deniz.webp', yazi: 'Batan vagondan çık, yavru foku kurtar, anasının sırtında batıkları geç.', acik: 1 },
  { ad: 'Fener', sev: 9, kapak: 'hikaye/m0{k}-fener.webp', yazi: 'Karabaş’la kıyıya çık, karanlık kuleye tırman ve deniz fenerini yak.', acik: 1, hazir: 5 },
  { ad:'Karabaş’ın Peşinde', sev:9, kapak:'hikaye/m0{k}-deniz.webp', yazi:'İzleri takip et, kampı gözle ve beş tuzağı hazırla.', acik:1, hazir:5 },
  { ad: 'Karabaş Operasyonu', sev: 9, kapak: 'hikaye/m0{k}-operasyon.webp', yazi: 'Beş korsanı tuzağa çek, Karabaş’ı kafesten kurtar.', acik: 1 },
  { ad: 'Karşı Kıyı', sev: 9, kapak: 'hikaye/m0{k}-kiyi.webp', yazi: 'Boğazı salla geç, üç feneri yak, tekneleri limana getir.', acik: 1 },
  { ad: 'Köy Yolu', sev: 9, kapak: 'hikaye/m0{k}-koyyolu.webp', yazi: 'At arabasına atla, çöken yolu aş, düğüne gizli sandığı yetiştir.', acik: 1 }];
/* DENEME 1 iken bütün bölümler açık durur ve her bölümün altından sahne seçilir. Mağazaya çıkmadan ve kilitler geri istenince 0 yapılır; Android kopyasında hazirla.py kapatır. Kayda dokunmaz */
export const DENEME = 1;
const BOL = [['Kolay', 'Orta', 'Zor'], ['Çöl', 'Kum fırtınası', 'Son yol'], ['Sisli orman', 'Köprü', 'Fırtına', 'Mağara', 'Kayıp yolcu', 'Kule'], ['Köy', 'Yılan', 'Değirmen'], ['Kuru çark', 'Yükselen su', 'Gizli oda', 'Eşik'], ['Kırık köprü', 'Dere', 'İpler', 'Zirve'], ['Kanat yapımı', 'Süzülüş', 'Kaya çıkıntısı', 'Taş kapı'], ['Aralık kapı', 'Mekanizma', 'Kalp yuvaları', 'Taş Muhafız'], ['Kırık kirişler', 'Su baskını', 'Çöken gözler', 'Tahliye bacası'], ['Rüzgâr köprüsü', 'Sisteki Kadın', 'Kopan halatlar', 'Kamp ateşi'], ['Sırttan iniş', 'Sisli sazlık', 'Boz Kurt', 'Kasaba'], ['Orman yolu', 'Ağ tuzağı', 'Eşkıya kampı', 'Kafes'], ['Arabaya bin', 'Dağ yolu', 'Atlılar', 'Yıkık köprü'], ['Kurt kızağı', 'Tipi', 'Buzlu kayalık', 'Çoban kulübesi'], ['İnce buz', 'Buz kütleleri', 'Sisteki kadın', 'Veda'], ['Issız istasyon', 'Çığ yolu', 'Ayaz gecesi', 'Kaçan tren', 'Vagonların üstü', 'Kilitli kapı', 'Uçurum'], ['Batan vagon', 'Ağdaki yavru', 'Batık gemiler', 'Köpekbalıkları', 'Karabaş'], ['Az Kaldı', 'Fenerin Işığı', 'Yıkılan Merdiven', 'Sessiz Kürekler', 'Dişli Kayalar'], ['Kıyıda Ateş', 'Kopmuş İpler', 'Gözcü Ağacı', 'Beş Tuzak', 'Gece Nöbeti'], ['Balıkçı ağı', 'Ahşap kafes', 'Çamurlu geçit', 'Ağaç gövdesi', 'Kaptan', 'Karabaş', 'Yerleşimin ışıkları'], ['Işıklar sönüyor', 'Korsanların salı', 'Boğaz', 'Kepenkler', 'Üç fener', 'Dönenler'], ['Üst kapı', 'İki geçit', 'Boşta teker', 'Düğün köyü', 'Viraj', 'İlk oyun']]; /* sahne adları */
/* bit: biten son bölüm, b: sıradaki ya da yarım kalan bölüm, k: 1. bölümün kademesi, var: hikâyeye başladı mı. Eskiden zirveye varmış olan 1. bölümü bitirmiş sayılır */
export function hikKur(cfg) { return cfg.hik ||= cfg.sev?.[1] ? { bit: 1, b: 2, k: 1, var: 1 } : { bit: 0, b: 1, k: 1, var: 0 } }
export function bolumCiz(cfg, sec) {
  const h = hikKur(cfg); $('basamak').className = 'bolum'; $('basamak').replaceChildren(...BOLUM.map((s, i) => {
    const n = i + 1, sira = DENEME || n <= h.bit + 1, ac = sira && s.acik, yarim = ac && h.var && h.b === n, li = document.createElement('li'), b = document.createElement('button'); li.className = (ac ? '' : 'kilit') + (ac && n > h.bit ? ' yeni' : ''); b.disabled = !ac;
    b.innerHTML = `<i class="res" style="background-image:url(${s.kapak.replace('{k}', cfg.who)})"></i><span class="no">${n}</span><b>${s.ad}</b><span class="yz">${s.yazi}</span><span class="alt2"><span>${ac ? yarim ? 'Devam et' : n <= h.bit ? 'Bitti, yeniden oyna' : 'Başla' : sira ? 'Hazırlanıyor' : `${n - 1}. bölümü bitir, açılsın`}</span></span>`; b.onclick = () => sec(n, !yarim); li.append(b);
    if (DENEME && ac) { const d = document.createElement('div'); d.className = 'sahneler'; d.append(...BOL[i].map((a, j) => { const q = document.createElement('button'); q.textContent = `${j + 1}. ${a}`; if (j >= s.hazir) { q.disabled = true; q.textContent += " · Yakında" } q.onclick = () => sec(n, true, j + 1); return q })); li.append(d) } return li
  }));
}
