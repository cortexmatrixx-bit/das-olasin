// Yarış: en çok 10 kişilik oda. Zirveye ilk çıkan turu alır, kamera herkeste onu gösterir, sonra herkes baştan başlar.
import * as THREE from 'three';
import { NB, LEN, FP, REST, joints, bones, gait, otur, kar, adimBoyu } from './insan.js';
import { clamp, HALF } from './dunya.js';
import { Atki } from './atki.js';
import { HAFIF } from './telefon.js';
import { renkler } from "./menu.js";
import { Lobi, stil, Oda, EN_COK, kodYap, kodTemiz, kimlik } from './oda.js';
import { Sohbet } from './sohbet.js';
import { KILIK, Kilik, kilikYukle, kilikAdi } from './kilik.js';
import * as snd from './ses.js';
const $ = id => document.getElementById(id), V = (x, y, z) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), mix = (a, b, t) => a + (b - a) * t, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* sıraya göre renkler: mont, atkı, pantolon, çanta */
export const RENKLER = [[0xe2483d, 0xffd23f], [0x2f7de0, 0xff8a3c], [0xf0b429, 0x2456a6], [0x37a35a, 0xffffff], [0x9a5bd6, 0xb8f04a], [0xe88bb7, 0x2b2f6b], [0x35c0c4, 0xd6336c], [0xe9e4d8, 0xe2483d], [0xa8642f, 0x7fe0d0], [0x7f8c9b, 0xffa51c]];
export const palet = r => [0, 0, r[1], r[1], 0x2b3440, r[0], 0x14171c, 0xfff3c8];
/* yarış dağları, sırası yaris/dag1-5 dosyalarıyla aynı */
export const DAGLAR = [['Fırtına Dağı', 3], ['Çam Dağı', 2], ['Buz Dağı', 3], ['Kum Dağı', 2], ['Ateş Dağı', 3]];
const cark = d => d?.gec?.length > 1 ? [2, 3.4] : [4.4, 6.2]; /* şeridin dönme süresi, ekranda kalma süresi (saniye); ilk turdan sonra kısa */
/* odayı kuranın ayarları: 0 az, 1 bugünkü, 2 çok */
const AYAR = { tas: ['Taş yoğunluğu', 'Az', 'Normal', 'Çok'], kalp: ['Kalp yoğunluğu', 'Az', 'Normal', 'Çok'], hiz: ['Taşlaşma hızı', 'Yavaş', 'Normal', 'Hızlı'], hava: ['Rüzgâr ve düşen kaya', 'Az', 'Normal', 'Çok'] };
const ayarlar = d => Object.fromEntries(Object.keys(AYAR).map(k => [k, [0, 1, 2].includes(d?.ay?.[k]) ? d.ay[k] : 1]));
const YAY = 1.15 / 64, SAYIM = 3, KUTLA = 8, BEKLE = 30, UZUN = 600; /* saniye */
/* sunucudan gelen sayı olduğu gibi kullanılmaz */
const secimi = d => DAGLAR[d?.secim - 1] ? d.secim : 0, dagi = d => DAGLAR[d?.dag - 1] ? d.dag : 1;
const hex = c => '#' + c.toString(16).padStart(6, '0');

export class Yaris {
  constructor(o) { this.o = o; this.oda = null; this.k = new Map(); this.havuz = {}; this.dagV = {}; this.tur = 0; this.atkilar = []; this.gonT = 0; this.hazirlar = new Set(); this.sohbet = new Sohbet({ oda: () => this.icte ? this.oda : null, fareBirak: o.fareBirak }); this.kur() }
  get acik() { return !!this.oda }
  get D() { return this.oda?.D }
  /* ---------- ekran ---------- */
  kur() {
    $('cok').onclick = () => this.ac(); $('oGeri').onclick = () => this.cik(true);
    $('oKur').onclick = () => { if (this.adAl()) this.baglan(kodYap(), true) }; $('oKod').oninput = e => { e.target.value = kodTemiz(e.target.value) };
    $('oGir').onsubmit = e => { e.preventDefault(); const k = kodTemiz($('oKod').value); if (!this.adAl()) return; if (k.length !== 5) { this.yaz('Kod 5 harf ya da rakam.'); $('oKod').focus(); return } this.baglan(k, false) };
    $('oBasla').onclick = () => { if (!this.oda?.evSahibi || this.oda.uye.size < 2) return; snd.start(); this.yaz(''); this.macBasla() };
    { const l = [['Rastgele', 0], ...DAGLAR]; $('oDag').append(...l.map(([ad, n], i) => { const k = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span'); k.className = i ? 'dagK' : 'dagK rast'; if (i) k.style.backgroundImage = `url(yaris/dag${i}.jpg)`; r.type = 'radio'; r.name = 'dag'; r.value = i; r.checked = !i; s.textContent = ad; if (i) { const e = document.createElement('em'); e.textContent = `${n} çıkış yolu`; s.append(e) } r.onchange = () => this.oda?.evSahibi && this.oda.yaz({ secim: i }); k.append(r, s); return k })) }
    { const l = [['', 'Kendim'], ...Object.entries(KILIK).filter(([, v]) => v[1] === 'm').map(([k, v]) => [k, v[0]])], ben = kilikAdi(this.o.cfg.kar); $('oKar').append(...l.map(([id, ad]) => { const k = document.createElement('label'), r = document.createElement('input'), s = document.createElement('span'); k.className = 'dagK kar'; k.dataset.k = id; k.style.backgroundImage = `url(yaris/k_${id || this.o.cfg.who}.jpg)`; r.type = 'radio'; r.name = 'kar'; r.value = id; r.checked = id === ben; s.textContent = ad; r.onchange = () => this.karSec(id); k.append(r, s); return k })) }
    $('oAyar').append(...Object.entries(AYAR).map(([k, [ad, ...s]]) => { const l = document.createElement('label'), e = document.createElement('select'); l.className = 'alan'; l.append(Object.assign(document.createElement('span'), { textContent: ad }), e); e.dataset.ay = k; e.append(...s.map((t, i) => new Option(t, i))); e.onchange = () => this.oda?.evSahibi && this.oda.yaz({ ay: { ...ayarlar(this.D), [k]: +e.value } }); return l }));
    $('oHazir').onclick = () => { if (!this.oda) return; snd.start(); this.oda.tanit(this.oda.hz ? 0 : 1); this.bekleme() };
    $('oHedef').onchange = () => this.oda?.evSahibi && this.oda.yaz({ hedef: +$('oHedef').value });
    $('oPay').onclick = async () => { const u = `https://dasolasinemi.vercel.app/?oda=${this.oda?.kod}`, t = `Daş Olasın'da yarışalım. Oda kodu: ${this.oda?.kod}`, de = s => { $('oPay').textContent = s; clearTimeout(this.payT); this.payT = setTimeout(() => $('oPay').textContent = 'Arkadaşını davet et', 2500) }; try { if (navigator.share && this.o.touch) await navigator.share({ title: 'Daş Olasın', text: t, url: u }); else { await navigator.clipboard.writeText(`${t}\n${u}`); de('Davet bağlantısı kopyalandı') } } catch (e) { if (e.name !== 'AbortError') de('Kopyalanamadı, kodu söyle') } };
  }
  ac(kod) { this.o.menu(); this.ara(); this.o.ekran('oda'); $('oGiris').hidden = false; $('oIc').hidden = true; $('oAd').value = this.o.cfg.ad === 'Adsız' ? '' : this.o.cfg.ad || $('ad').value; kod = kod && kodTemiz(kod); this.yaz(kod ? `${kod} odasına davetlisin. Adını yaz, “Odaya katıl”a bas.` : ''); if (kod) $('oKod').value = kod; $('oGiris').classList.toggle('davet', !!kod) }
  yaz(t) { $('oYaz').textContent = t }
  adAl() { const a = this.o.temizAd($('oAd').value); if (!a) { this.yaz(a === null ? 'Bu ad olmaz, başka seç.' : 'Önce adını yaz, arkadaşların seni tanısın.'); $('oAd').focus(); return false } this.o.adYaz(a); snd.start(); return true }
  ara(){
    this.lobi?.cik();
    this.lobi=new Lobi(this.o.adres,(liste,mesaj)=>{
      const alan=$('odalar'),uygun=liste.filter(r=>r.bekle&&r.n<EN_COK);
      const gir=r=>{if(!this.oda&&this.adAl())this.baglan(r.kod,false)};
      $('rastgele').disabled=!uygun.length;
      $('rastgele').onclick=()=>gir(uygun[Math.floor(Math.random()*uygun.length)]);
      alan.textContent=mesaj||(liste.length?'':'Henüz açık oda yok.');
      for(const r of liste){
        const satir=document.createElement('div'),b=document.createElement('button');
        satir.className='yan';
        satir.textContent=(this.o.temizAd(r.ad)||'Oyuncu')+' · '+r.n+'/'+EN_COK;
        b.disabled=!uygun.includes(r);
        b.textContent=r.n>=EN_COK?'Dolu':r.bekle?'Katıl':'Yarışta';
        b.onclick=()=>gir(r);satir.append(b);alan.append(satir);
      }
    });
  }
  baglan(kod, kur) {
    if(this.oda)return;
    this.lobi?.cik();this.lobi=null;
    $('odalar').replaceChildren();$('rastgele').disabled=true;
    /* aynı sekmede yeniden girince skor kaybolmasın */
    let id; try { const e = JSON.parse(sessionStorage.getItem('das-oda') || '{}'); id = e.kod === kod && e.id || kimlik(); sessionStorage.setItem('das-oda', JSON.stringify({ kod, id })) } catch { id = kimlik() }
    this.id = id; this.tur = 0; this.yuklu = 0; this.sonDag = 0; this.yaz('Bağlanıyor…'); $('oKur').disabled = $('oGirB').disabled = true;
    this.oda = new Oda({ id, stil:stil(this.o.cfg.stil), ad: this.o.cfg.ad, who: this.o.cfg.who, kr: kilikAdi(this.o.cfg.kar) }, { kr: kilikAdi,
      ad: a => this.o.temizAd(a) || 'Oyuncu', durum: d => this.durum(d), uyeler: () => this.uyeler(), saat: () => { this.sohbet.saat(this.oda.uye, this.id, i => this.oda.es.get(i)?.dc?.readyState === 'open'); this.saat() }, ses: (i, t, a) => this.sohbet.gelen(i, t, a), paket: (i, u) => this.paket(i, u), haber: (i, p) => this.haber(i, p),
      baglanti: (v, n) => { if (v) { $('oKop').hidden = true; if (!this.icte) { this.icte = true; this.sohbet.goster(true); this.benKil(); this.yaz(''); this.bekleme() } } else if (this.icte) $('oKop').hidden = false; else this.yaz(navigator.onLine === false ? 'İnternet yok. Bağlanınca kendi girer.' : 'Bağlanılamadı, yeniden deniyorum…') },
      dolu: () => this.at(`Oda dolu. En çok ${EN_COK} kişi girebilir.`), yok: () => this.at('Bu kodla açık oda yok. Kodu bir daha kontrol et.')
    }, this.o.adres); this.oda.gir(kod, kur);
    if(kur&&$('paylas').selectedIndex===1)this.lobi=new Lobi(this.o.adres,null,this.oda);
  }
  at(t) { this.cik(true); this.ac(); this.yaz(t) }
  bekleme() {
    if (!this.oda) return; const d = this.D, ev = this.oda.evSahibi, bit = d?.f === 'bitti'; this.o.ekran('oda'); $('oGiris').hidden = true; $('oIc').hidden = false; $('oKodY').textContent = this.oda.kod; $('oBasla').hidden = !ev; $('oHazir').hidden = ev; $('oHazir').textContent = this.oda.hz ? 'Hazırım ✓' : 'Hazırım'; $('oHazir').setAttribute('aria-pressed', !!this.oda.hz); $('oHedef').disabled = !ev; { const a = ayarlar(d); for (const e of $('oAyar').querySelectorAll('[data-ay]')) { e.value = a[e.dataset.ay]; e.disabled = !ev } } $('oBasla').textContent = bit ? 'Yeni maç' : 'Yarışı başlat'; $('oBasla').disabled = this.oda.uye.size < 2; if (d) $('oHedef').value = d.hedef; for (const r of $('oDag').querySelectorAll('input')) { r.checked = +r.value === secimi(d); r.disabled = !ev }
    $('oBas').textContent = bit ? `Şampiyon ${d.sk[d.k]?.[0] || ''}` : 'Oda kodu'; $('oKodY').hidden = bit; $('oKar').querySelector('.kar').style.backgroundImage = `url(yaris/k_${this.o.cfg.who}.jpg)`; $('oL').classList.toggle('bit', bit); $('oL').replaceChildren(...this.siralama(bit).map(r => { const li = document.createElement('li'), i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); i.style.background = hex(RENKLER[r.i % 10][0]); b.textContent = r.ad + (r.id === this.id ? ' (sen)' : ''); { const u = this.oda.uye.get(r.id); if (u?.kr) { i.className = 'kar'; i.style.backgroundImage = `url(yaris/k_${u.kr}.jpg)`; i.title = KILIK[u.kr][0] } } s.textContent = bit ? `${r.n} zirve` : r.id === d?.ev ? 'odayı kurdu' : r.hz ? 'hazır' : ''; if (r.hz && r.id !== d?.ev) li.className = 'hz'; li.append(i, b, s, ...this.dugmeler(r.id, r.ad)); return li }));
    const evAd = this.oda.uye.get(d?.ev)?.ad || 'Odayı kuran'; $('oDur').textContent = !d ? 'Oda aranıyor…' : ev ? this.oda.uye.size < 2 ? 'Kodu arkadaşlarına gönder. En az 2 kişi olunca başlatabilirsin.' : `${this.oda.uye.size} kişi odada, ${[...this.oda.uye.values()].filter(o => o.hz || o.id === this.id).length} kişi hazır.` : `${evAd} ${bit ? 'yeni maç' : 'yarışı'} başlatınca ${bit ? 'devam ederiz' : 'başlıyoruz'}. ${d.hedef} kere zirveye ilk çıkan kazanır. Dağ: ${secimi(d) ? DAGLAR[secimi(d) - 1][0] : 'rastgele'}.`;
  }
  /* ---------- karakter: yalnız görünüş, hız ve çarpma herkeste aynı ---------- */
  get kr() { return this.acik ? kilikAdi(this.o.cfg.kar) : '' }
  temel() { return this.kr ? KILIK[this.kr][1] : this.o.cfg.who }
  karSec(id) { this.o.cfg.kar = id; this.o.kaydet(); this.benKil(); this.oda?.karakter(id); if (this.oda?.uye.has(this.id)) this.oda.uye.get(this.id).kr = id; this.listele() }
  /* seçilen modeli indirip kurar; inene ya da inemezse kız/oğlan görünür. yer: { kl, kr } tutan nesne */
  giydir(yer, kr) {
    if (yer.kr === kr) return; yer.kl?.at(); yer.kl = null; yer.kr = kr; if (!kr) return;
    kilikYukle(this.o.kilik, kr).then(v => { if (yer.kr === kr && !yer.kl) yer.kl = new Kilik(this.o.scene, this.o.kilik.U, kr, v) }).catch(() => { if (yer.kr === kr) setTimeout(() => { if (yer.kr === kr) yer.kr = null }, 6000) });
  }
  benKil() { this.giydir(this.bk ||= {}, this.kr) }
  /* kendi oyuncun: çizildiyse karakterin adını döndürür */
  benCiz(goster, ...a) { if (this.bk?.kr === null) this.benKil(); const k = this.bk?.kl; if (!k) return ''; if (!goster) { k.goster(false); return '' } k.adim(...a); return this.bk.kr }
  /* bir oyuncunun yanındaki düğmeler: sesini kapat, odayı kuransa odadan çıkar (iki basışta) */
  dugmeler(id, ad) {
    if (id === this.id || !this.oda?.uye.has(id)) return []; const y = (t, et, f, c) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'kis ' + c; b.textContent = t; b.setAttribute('aria-label', `${ad}: ${et}`); b.onclick = () => { f(); this.listele() }; return b }, s = this.sohbet.sus.has(id), l = [y(s ? 'Sesini aç' : 'Sustur', s ? 'sesini aç' : 'sesini kapat', () => this.sohbet.sustur(id), s ? 'sus' : '')];
    if (this.oda.evSahibi) { const o = this.onay === id; l.push(y(o ? 'Emin misin?' : 'Çıkar', 'odadan çıkar', () => { clearTimeout(this.onayT); if (o) { this.onay = null; this.oda.yaz({ yas: [...(this.D.yas || []), id].slice(-40) }) } else { this.onay = id; this.onayT = setTimeout(() => { this.onay = null; this.listele() }, 3000) } }, o ? 'emin' : '')) } return l;
  }
  listele() { if (!this.oda) return; for (const u of this.oda.uye.values()) if (u.kr) kilikYukle(this.o.kilik, u.kr).catch(() => { }); if (this.o.mode === 'menu') this.bekleme(); if ($('ayar').open) this.ayarAc() }
  /* oyundaki ayarlar penceresinde odadakiler */
  ayarAc() { const l = this.icte && this.oda ? [...this.oda.uye.values()].filter(o => o.id !== this.id) : []; $('aOda').hidden = !l.length; $('aOdaL').replaceChildren(...l.map(o => { const li = document.createElement('li'), b = document.createElement('b'); b.textContent = o.ad; li.append(b, ...this.dugmeler(o.id, o.ad)); return li })) }
  /* bit: maçta oynamış herkes, yoksa yalnız odadakiler */
  siralama(bit) { const s = this.D?.sk || {}, u = this.oda.uye, l = [...u.values()].map(o => ({ id: o.id, ad: o.ad, i: o.i, hz: o.hz, n: s[o.id]?.[1] || 0 })); if (bit) for (const id in s) if (!u.has(id)) l.push({ id, ad: s[id][0], i: 9, n: s[id][1] }); return bit || this.D?.f !== 'bekle' ? l.sort((a, b) => b.n - a.n || a.i - b.i) : l }
  skor() {
    const el = $('skorT'), gor = this.acik && ['oyun', 'dizil', 'tas', 'zirve'].includes(this.o.mode); el.hidden = !gor; if (!gor) return; let l = this.siralama(); const ben = l.find(r => r.id === this.id); if (innerHeight < 480 && l.length > 4) { l = l.slice(0, 4); if (ben && !l.includes(ben)) l[3] = ben } l.forEach((r, i) => $('skorT').children[i]?.classList.toggle('kon', this.sohbet.konusan(r.id))); const k = JSON.stringify(l.map(r => [r.id, r.ad, r.i, r.n])); if (k === this.skK) return; this.skK = k;
    el.replaceChildren(...l.map(r => { const li = document.createElement('li'), i = document.createElement('i'), b = document.createElement('b'), s = document.createElement('span'); i.style.background = hex(RENKLER[r.i % 10][0]); b.textContent = r.ad; s.textContent = r.n; if (r.id === this.id) li.className = 'ben'; li.append(i, b, s); return li }));
  }
  buyuk(b, s = '') { const e = $('kutla'); e.hidden = !b; e.className = this.zT === this.tur && this.tur ? 'ust' : ''; $('tasE').textContent = b || ''; $('tasE').nextElementSibling.textContent = s }
  /* ---------- ev sahibinin işi: turları yürütür ---------- */
  /* Rastgele'de her tur başka dağ çıkar, beşi de oynanmadan hiçbiri yinelenmez: önce dağlar herkesin önünden geçer ('sec'), sonra yarış kurulur */
  cek(gec) { const h = DAGLAR.map((_, i) => i + 1); let l = h.filter(n => !gec.includes(n)); if (!l.length) { gec = gec.slice(-1); l = h.filter(n => !gec.includes(n)) } const dag = l[Math.random() * l.length | 0]; return { dag, gec: [...gec, dag] } }
  sonraki() { if (secimi(this.D)) this.yeniTur(); else { this.fazT = performance.now(); this.oda.yaz({ ...this.cek(Array.isArray(this.D.gec) ? this.D.gec : []), f: 'sec' }) } }
  macBasla() { const s = secimi(this.D), o = { sk: {}, k: null, hedef: +$('oHedef').value, ...(s ? { dag: s, gec: [] } : this.cek([])) }; this.fazT = performance.now(); if (s) { Object.assign(this.D, o); this.yeniTur() } else this.oda.yaz({ ...o, f: 'sec' }) }
  yeniTur() { this.hazirlar.clear(); this.fazT = performance.now(); this.oda.yaz({ f: 'hazir', tur: this.D.tur + 1, dag: dagi(this.D), k: null }) }
  saat() {
    if (!this.oda?.evSahibi) return; const d = this.D, t = (performance.now() - (this.fazT ||= performance.now())) / 1000; if (d.f !== this.fazF) { this.fazF = d.f; this.fazT = performance.now(); return }
    /* herkes çıktıysa bekleme ekranına dönülür; bağlantısı kopan dönebilsin diye önce beklenir */
    if (this.oda.uye.size > 1 || d.f === 'bekle' || d.f === 'bitti') this.tekT = 0; else if (!this.tekT) this.tekT = performance.now(); else if (performance.now() - this.tekT > 25000) { this.tekT = 0; this.oda.yaz({ f: 'bekle', k: null }); this.yaz('Arkadaşların odadan çıktı.'); return }
    if (d.f === 'sec') { if (t > cark(d)[1]) this.yeniTur() }
    else if (d.f === 'hazir') { const l = [...this.oda.uye.keys()]; if ((l.every(id => this.hazirlar.has(id)) && t > 1) || (t > BEKLE && this.hazirlar.size)) this.oda.yaz({ f: 'yaris' }) }
    else if (d.f === 'yaris' && t > UZUN) this.kazandi(null); else if (d.f === 'kazandi' && t > KUTLA) { if (d.k && d.sk[d.k]?.[1] >= d.hedef) this.oda.yaz({ f: 'bitti' }); else this.sonraki() }
  }
  kazandi(id) { const d = this.D; if (!this.oda.evSahibi || d.f !== 'yaris') return; const sk = { ...d.sk }, u = this.oda.uye.get(id); if (id) { if (!u) return; sk[id] = [u.ad, (sk[id]?.[1] || 0) + 1] } this.oda.yaz({ f: 'kazandi', k: id, sk }) }
  haber(id, p) { if (!this.oda.evSahibi || p.tur !== this.D.tur) return; if (p.h === 'hazir') this.hazirlar.add(id); if (p.h === 'zirve') this.kazandi(id) }
  de(h) { if (!this.oda) return; const o = { h, tur: this.D.tur }; if (this.oda.evSahibi) this.haber(this.id, o); else this.oda.soyle(o) }
  /* zirveye vardım: ev sahibi duyana kadar tekrar söylenir */
  vardim() { if (this.D?.f !== 'yaris' || this.vT > performance.now()) return; this.vT = performance.now() + 900; this.de('zirve') }
  /* ---------- herkes: odanın durumu değişti ---------- */
  durum(d) {
    if (Array.isArray(d.yas) && d.yas.includes(this.id)) { this.at('Odayı kuran seni odadan çıkardı.'); return } if (!this.icte) return; const f = d.f; if (f === 'bitti') this.oda.tanit(0); if ($('ayar').open) this.ayarAc(); for (const id in d.sk) if (!Array.isArray(d.sk[id])) return; if (f !== 'sec') this.carkKapa(); if (f === 'bekle') { if (this.o.mode === 'menu') this.bekleme(); else this.yeniden() ; return }
    if (f === 'sec') { this.cark(d); return }
    if (f === 'hazir' || (f === 'yaris' && this.yuklu !== d.tur)) { if (this.tur !== d.tur) this.yukle(d) } else if (f === 'yaris') this.say3(d); else if (f === 'kazandi') this.zirve(d); else if (f === 'bitti') { this.buyuk(); this.o.birak(); this.bekleme() }
  }
  yeniden() { this.buyuk(); this.o.birak(); this.bekleme() }
  uyeler() { if (!this.icte) return; for (const [id, k] of this.k) if (!this.oda.uye.has(id)) { this.sil(k); this.k.delete(id) } this.listele() }
  dagAl(n) { return this.dagV[n] ? Promise.resolve(this.dagV[n]) : (this.dagS ||= {})[n] ||= fetch(`yaris/dag${n}.json`).then(r => { if (!r.ok) throw r.status; return r.json() }).then(v => this.dagV[n] = v).finally(() => { delete this.dagS[n] }) }
  /* dağlar önünden geçer, yavaşlar, herkeste aynı dağda durur */
  cark(d) {
    if (this.carkQ === `${d.tur}-${d.dag}`) return; this.carkQ = `${d.tur}-${d.dag}`; const n = dagi(d), N = DAGLAR.length, el = $('cark'), s = el.querySelector('.serit'), [, , b, alt] = el.children; this.dagAl(n).catch(() => { }); snd.start();
    const son = N * (d.gec?.length > 1 ? 2 : 5) + n - 1, l = Array.from({ length: son + 3 }, (_, i) => { const e = document.createElement('i'); e.style.backgroundImage = `url(yaris/dag${i % N + 1}.jpg)`; return e }); s.replaceChildren(...l); b.textContent = alt.textContent = ''; el.hidden = false; $('oda').hidden = true;
    const t0 = performance.now(), az = matchMedia('(prefers-reduced-motion:reduce)').matches; let o = -1; cancelAnimationFrame(this.carkR); clearTimeout(this.carkZ);
    const kare = () => { const x = az ? 1 : clamp((performance.now() - t0) / 1000 / cark(d)[0]), p = 1 + (son - 1) * (1 - (1 - x) ** 3), i = Math.round(p); s.style.transform = `translateX(calc(var(--k) * ${(-p - .5).toFixed(4)}))`; if (i !== o) { l[o]?.classList.remove('sec'); l[i].classList.add('sec'); if (o >= 0) snd.play('adim_tas' + i % 4, .35, 1.3); o = i } if (x < 1) this.carkR = requestAnimationFrame(kare); else { b.textContent = DAGLAR[n - 1][0]; alt.textContent = `${DAGLAR[n - 1][1]} ayrı çıkış yolu var`; snd.play('kalp_al', 1) } }; kare();
    /* odayı kuran koparsa ekranda kalmasın */ this.carkZ = setTimeout(() => { if (this.D?.f === 'sec') { b.textContent = DAGLAR[n - 1][0]; alt.textContent = 'Yarış hazırlanıyor…' } }, 9000);
  }
  carkKapa() { cancelAnimationFrame(this.carkR); clearTimeout(this.carkZ); this.carkQ = 0; $('cark').hidden = true }
  async yukle(d) {
    this.tur = d.tur; this.zT = 0; this.sayT = 0; document.querySelectorAll('dialog[open]').forEach(e => e.close()); this.o.perde(1); this.buyuk(); $('oda').hidden = true; const dn = dagi(d); let v; try { v = await this.dagAl(dn) } catch { this.tur = 0; this.o.perde(0); if (this.oda) setTimeout(() => this.oda && this.D?.tur === d.tur && this.tur !== d.tur && this.durum(this.D), 1500); return }
    await new Promise(r => setTimeout(r, this.o.elle ? 0 : 60)); if (!this.oda || this.tur !== d.tur) return; for (const u of this.oda.uye.values()) if (u.id !== this.id) this.kisi(u); const i = this.sira(); this.o.kurDag(v, this.yer(v, i), RENKLER[i % 10], ayarlar(d), d.tur * 977 + dn, Array.from({ length: EN_COK }, (_, j) => this.yer(v, j))); for (const k of this.k.values()) { k.buf.length = 0; k.S.yeni = 1; k.S.zafer = 0 } this.yuklu = d.tur; this.o.perde(0); this.o.mode = 'dizil'; this.o.ekran(''); this.skK = ''; this.skor(); this.buyuk(`${d.tur}. tur`, `${DAGLAR[dn - 1][0]}. ${DAGLAR[dn - 1][1]} yol var, her yolun feneri ayrı renk`); this.de('hazir'); this.hzT = 0; if (this.D.f === 'yaris') this.say3(this.D);
  }
  sira() { return this.oda.uye.get(this.id)?.i || 0 }
  /* başlangıç yayı: herkes yan yana, zirveye aynı uzaklıkta */
  yer(v, i) { const a = v.a + (i - (EN_COK - 1) / 2) * YAY; return { x: Math.cos(a) * 64, z: Math.sin(a) * 64 } }
  say3(d) { if (this.basT === d.tur) return; this.basT = d.tur; this.sayT = SAYIM + .4; this.sayN = 9; this.hzT = 1e9 }
  zirve(d) {
    if (this.zT === d.tur || !this.yuklu) return; this.zT = d.tur; this.sayT = 0; const s = d.sk[d.k]; this.o.zirveye(d.k === this.id, d.k ? { n: s[0], renk: RENKLER[(this.oda.uye.get(d.k)?.i || 0) % 10][1] } : null); for (const k of this.k.values()) k.S.zafer = 0; const k = this.k.get(d.k); if (k) { k.S.x = this.o.W.ev.cx; k.S.z = this.o.W.ev.cz; k.S.zafer = 1 }
    const son = s && s[1] >= d.hedef; this.buyuk(s ? `${s[0]} zirvede!` : 'Kimse çıkamadı', !s ? 'Yeni tur birazdan' : son ? `${s[1]}. zirvesi. Maç bitti!` : `${s[1]}. zirvesi, ${d.hedef} olan kazanır. Yeni tur birazdan`); snd.play('kalp_al', 1); this.skK = ''; if (s) this.o.isilti();
  }
  /* ---------- her kare ---------- */
  adim(dt, cam) {
    if (!this.oda) return; const o = this.o, m = o.mode, s = performance.now(); if (m === 'dizil' && this.yuklu === this.D?.tur) { if (this.D.f === 'hazir' && s > (this.hzT || 0)) { this.hzT = s + 2500; this.de('hazir') }
      if (this.sayT > 0) { this.sayT -= dt; const n = Math.ceil(this.sayT); if (n !== this.sayN) { this.sayN = n; if (n > 0 && n <= SAYIM) { this.buyuk(String(n), 'Zirveye ilk çıkan alır'); snd.play('kalp', 1, .9) } } if (this.sayT <= 0) { this.buyuk('Çık!'); snd.play('kalp_al', .8, 1.2); setTimeout(() => o.mode === 'oyun' && this.oda && this.buyuk(), 900); o.basla() } } }
    if (['oyun', 'tas', 'dizil'].includes(m) && s > this.gonT) { this.gonT = s + 80; this.oda.hareket(this.paketle(o.hal())) }
    if (['oyun', 'tas', 'dizil', 'zirve'].includes(m)) { this.ciz(dt, cam, m) } else for (const k of this.k.values()) this.gizle(k); if ((this.skT = (this.skT || 0) - dt) <= 0) { this.skT = .4; this.skor() }
  }
  paketle(h) { const b = new DataView(new ArrayBuffer(17)), i = v => Math.max(-32767, Math.min(32767, Math.round(v * 200))); b.setUint32(0, performance.now()); b.setInt16(4, i(h.x)); b.setInt16(6, i(h.z)); b.setInt16(8, i(h.dy)); b.setUint16(10, ((h.yaw / 6.2832 % 1 + 1) % 1) * 65535); b.setUint8(12, clamp(h.v * 20, 0, 255)); b.setUint8(13, clamp(h.tas) * 255); b.setUint8(14, h.bay); b.setUint8(15, clamp(h.tumble / 1.2) * 255); b.setUint8(16, this.tur & 255); return new Uint8Array(b.buffer) }
  paket(id, u) {
    if (!this.oda || u.length < 17 || !this.oda.uye.has(id)) return; const b = new DataView(u.buffer, u.byteOffset, u.length); if (b.getUint8(16) !== (this.tur & 255)) return; const k = this.kisi(this.oda.uye.get(id)), s = performance.now(), t = b.getUint32(0), p = { t, x: clamp(b.getInt16(4) / 200, -78, 78), z: clamp(b.getInt16(6) / 200, -78, 78), dy: b.getInt16(8) / 200, yaw: b.getUint16(10) / 65535 * 6.2832, v: Math.min(7, b.getUint8(12) / 20), tas: b.getUint8(13) / 255, bay: b.getUint8(14), tumble: b.getUint8(15) / 255 * 1.2 }, l = k.buf, e = l.at(-1);
    if (e && t <= e.t) { if (e.t - t > 5000) { l.length = 0; k.fark = null } else return } if (e && l.length) k.ara = mix(k.ara, Math.min(1500, t - e.t), .15); k.fark = k.fark === null ? s - t : Math.min(k.fark + .4, s - t); l.push(p); if (l.length > 40) l.shift(); k.son0 = s;
  }
  /* ---------- diğer oyuncular ---------- */
  kisi(u) {
    const kr = u.kr || '', who = kr ? KILIK[kr][1] : u.who; let k = this.k.get(u.id); if (k && k.who === who && k.i === u.i && k.secK === kr) { if (kr && k.kr === null) this.giydir(k, kr); return k } if (k) this.sil(k); const ad = who + u.i; k = this.havuz[ad]; if (!k) { const tex = new Float32Array(NB * 12), dt = new THREE.DataTexture(tex, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType), uL = { value: -.3 }, r = RENKLER[u.i % 10], cn = document.createElement('canvas'); cn.width = 512; cn.height = 96; const isim = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cn), fog: false, depthWrite: false, transparent: true, toneMapped: false })); isim.visible = false; this.o.scene.add(isim); k = this.havuz[ad] = { e: this.o.govde(who, dt, uL, palet(r), r[0]), tex, dt, uL, isim, cn, poz: new Float32Array(LEN), tgt: new Float32Array(LEN), son: new Float32Array(LEN) } }
    k.stil=stil(u.stil);
    const ton=renkler.map(([,l],i)=>k.stil[i]?parseInt(l[k.stil[i]],16):null);
    k.e.giy(...ton);k.sal=ton[1]??0xd7301f;
    Object.assign(k, { id: u.id, who, secK: kr, i: u.i, ad: u.ad, buf: [], fark: null, ara: 90, son0: 0, n: 0, S: { who, x: 0, y: 0, z: 0, yaw: 0, v: 0, ph: Math.random(), t: Math.random() * 9, up: 0, stone: 0, crouch: 0, gust: 0, air: 0, reach: 0, tumble: 0, mantle: null, tut: 0, on: false, gL: 0, gR: 0, inis: 0, yeni: 1 } }); k.poz.set(FP.yuruyen); k.son.set(FP.yuruyen);
    const g = k.cn.getContext('2d'); g.clearRect(0, 0, 512, 96); g.font = '800 54px "Sofia Sans",system-ui,sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 10; g.lineJoin = 'round'; g.strokeStyle = 'rgba(5,9,14,.85)'; g.strokeText(u.ad, 256, 50, 490); g.fillStyle = '#fff'; g.fillText(u.ad, 256, 50, 490); k.isim.material.map.needsUpdate = true; this.k.set(u.id, k); this.giydir(k, kr); return k;
  }
  gizle(k) { k.e.visible = k.isim.visible = false; k.kl?.goster(false) }
  sil(k) { this.gizle(k); this.giydir(k, ''); for (const a of this.atkilar) if (a.k === k) { a.k = null; a.a.gizle() } }
  ciz(dt, cam, m) {
    const { W, gorur, ardinda, ayrinti } = this.o, s = performance.now(), yakin = [], c = cam.position;
    for (const k of this.k.values()) {
      const S = k.S, l = k.buf; if (m === 'zirve' && !S.zafer) { this.gizle(k); continue } if (!l.length && !S.zafer) { if (m === 'dizil') { const p = this.yer(this.dagV[dagi(this.D)] || { a: 0 }, k.i); S.x = p.x; S.z = p.z; S.y = W.h(p.x, p.z); S.yaw = Math.atan2(W.peak.x - p.x, W.peak.z - p.z); S.v = 0 } else { this.gizle(k); continue } }
      let bay = 0, tas = 0, dy = 0, v = 0; const px = S.x, pz = S.z; if (S.zafer) { S.v = 0; S.y = W.h(S.x, S.z); S.yaw = W.ev.yaw; S.stone = 0; dy = 0 } else if (l.length) {
        const t = s - k.fark - clamp(k.ara * 1.5 + 45, 110, 900); let i = l.length - 1; while (i > 0 && l[i].t > t) i--; const a = l[i], b = l[i + 1] || a, u = b === a ? 0 : clamp((t - a.t) / (b.t - a.t)), uza = b === a ? clamp((t - a.t) / 1000, 0, .25) * a.v : 0; const x = mix(a.x, b.x, u) + Math.sin(a.yaw) * uza, z = mix(a.z, b.z, u) + Math.cos(a.yaw) * uza; dy = mix(a.dy, b.dy, u); const sic = S.yeni || Math.hypot(x - S.x, z - S.z) > 9; S.x = x; S.z = z; S.yaw = sic ? a.yaw : S.yaw + wrap(a.yaw + wrap(b.yaw - a.yaw) * u - S.yaw) * (1 - Math.exp(-dt * 18)); v = mix(a.v, b.v, u); if (b === a && t - a.t > 700) v = 0; S.v += (v - S.v) * (1 - Math.exp(-dt * 12)); bay = b.bay; tas = mix(a.tas, b.tas, u); S.tumble = b.tumble; S.yeni = 0; S.y = W.h(x, z) + dy; if (i > 3) l.splice(0, i - 3) }
      S.t += dt; S.ph += S.v / adimBoyu(k.who, Math.max(S.v, .5)) * dt; const q = 1 - Math.exp(-dt * 9); S.crouch += ((bay & 1 ? 1 : 0) - S.crouch) * q; S.air += ((bay & 2 ? 1 : 0) - S.air) * q; S.reach += ((bay & 16 ? 1 : 0) - S.reach) * q; S.stone = tas; S.on = dy > .25; const dus = bay & 8, REST_ = REST[k.who]; k.uL.value += ((dus ? 2.4 : mix(-.22, REST_.boy + .12, tas)) - k.uL.value) * (1 - Math.exp(-dt * (dus ? 1.6 : 3)));
      const d = Math.hypot(S.x - c.x, S.y + 1 - c.y, S.z - c.z), gor = gorur(S.x, S.y + 1, S.z, .25, 2.5) && !(d > 14 && ardinda(S, c)); const kl = k.kl; k.e.visible = gor && d > .8 && !kl; if (kl && !(gor && d > .8)) kl.goster(false); k.d = d;
      { const b = clamp(d * .1, .42, 7), i = k.isim; i.visible = gor; i.scale.set(b * 2.67, b * .5, 1); i.position.set(S.x, S.y + (S.crouch > .5 ? 1.5 : 2.0) + b * .28, S.z) }
      if (!gor) continue; /* uzaktakinin pozu birkaç karede bir */ k.n++; k.kdt = (k.kdt || 0) + dt; const her = d > 45 ? 4 : d > 20 ? 2 : 1; if (k.n % her) continue; const e = Math.min(.1, k.kdt); k.kdt = 0; const ix = ayrinti(k.who, d); if (k.e.geometry.index !== ix) k.e.geometry.setIndex(ix); S.tirman = !!(bay & 4); k.e.castShadow = d < (HAFIF ? 9 : 26);
      const [gx, gz] = W.grad(S.x, S.z); S.up += ((dy > .25 ? 0 : gx * Math.sin(S.yaw) + gz * Math.cos(S.yaw)) - S.up) * (1 - Math.exp(-e * 7));
      if (S.zafer) kar(k.poz, FP.zafer, 1 - Math.exp(-e * 6)); else if (dus) { if (k.dus !== 1) k.dus = 1; kar(k.poz, FP.siper, 1 - Math.exp(-e * 2)) } else if (bay & 4) { k.dus = 0; kar(k.poz, FP.tirmanan, 1 - Math.exp(-e * 10)) } else { k.dus = 0; gait(S, k.tgt); kar(k.poz, k.tgt, 1 - Math.exp(-e * (S.tumble > 0 ? 28 : 16))) }
      if (S.zafer || bay & 4) k.son.set(k.poz); else otur(S, k.poz, (x, z) => W.h(x, z), e, k.son); const J = joints(k.son, k.who), R = k.root ||= new THREE.Matrix4(); R.compose(V(S.x, S.y, S.z), new THREE.Quaternion().setFromAxisAngle(YA, S.yaw), V(1, 1, 1)); if (kl) { if (d > .8) kl.adim(e, S.t, k.son, S, R, k.uL.value, d, { taslasti: !!dus, zafer: !!S.zafer }) } else { bones(J, k.who, R, k.tex); k.dt.needsUpdate = true } k.J = J; if (d < 15 && !(kl && k.kr === 'kurt')) yakin.push(k);
    }
    /* atkı benzetimi yalnız en yakındakilere */
    yakin.sort((a, b) => a.d - b.d); const N = HAFIF ? 1 : 3, l = yakin.slice(0, N); while (this.atkilar.length < N && l.length > this.atkilar.length) this.atkilar.push({ a: new Atki(this.o.scene), k: null }); for (const a of this.atkilar) if (a.k && !l.includes(a.k)) { a.k = null; a.a.gizle() }
    for (const k of l) { let a = this.atkilar.find(a => a.k === k); if (!a) { a = this.atkilar.find(a => !a.k); if (!a) continue; a.k = k; a.a.renk(k.sal);a.a.desen(k.stil[4],k.stil[5],k.ad) } a.a.adim(dt, k.J, k.who, k.root, k.S, this.o.ruzgar(), this.o.saat(), clamp((k.uL.value - 1.4) / 1) * 1.6) }
  }
  sahneTemiz() { for (const k of this.k.values()) this.sil(k); this.k.clear() }
  /* odadan çık. menu: ana ekrana da dön */
  cik(menu) { this.lobi?.cik();this.lobi=null; this.sohbet.bitir(); if (this.oda) { this.oda.cik(); this.oda = null } this.icte = false; this.tur = this.yuklu = 0; this.basT = this.zT = 0; $('oKur').disabled = $('oGirB').disabled = false; $('oKop').hidden = true; this.buyuk(); this.sahneTemiz(); if (this.bk) this.giydir(this.bk, ''); $('skorT').hidden = true; this.carkKapa(); this.o.birak(); if (menu) this.o.menu() }
}
