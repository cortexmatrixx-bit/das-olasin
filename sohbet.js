// Sesli konuşma: aynı odadakiler birbirini duyar. V (ya da ekrandaki mikrofon düğmesi) açar kapatır, oda dışında yoktur.
// Ses oda.js'teki doğrudan bağlantının içinden gider, sunucudan geçmez. Doğrudan bağlanamayan iki kişi birbirini duyamaz.
import * as snd from './ses.js';
const $ = id => document.getElementById(id), HATA = { NotAllowedError: 'Mikrofon izni yok. Tarayıcının ayarından izin verip yeniden dene.', NotFoundError: 'Mikrofon bulunamadı.' };

export class Sohbet {
  /* o: { oda() (yalnız odadayken), fareBirak() } */
  constructor(o) {
    this.o = o; this.iz = null; this.is = 0; this.duy = new Map(); this.sagir = new Map(); this.sus = new Set();
    $('mik').onclick = () => { $('mik').blur(); this.cevir() };
    addEventListener('keydown', e => { if (e.code !== 'KeyV' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !o.oda()) return; const t = e.target; if (/SELECT|TEXTAREA/.test(t.tagName) || (t.tagName === 'INPUT' && !/radio|range|checkbox/.test(t.type))) return; this.cevir() });
    /* tarayıcı sesi başlatmadıysa ilk dokunuşta başlar */ for (const n of ['pointerup', 'keydown']) addEventListener(n, () => { for (const d of this.duy.values()) if (d.el.paused) d.el.play().catch(() => { }) });
  }
  goster(v) { $('mik').hidden = !v; if (!v) $('mikY').hidden = true; document.querySelector('#tusB [data-mik]').hidden = !v; document.querySelector('#tusB [data-kam]').textContent = v ? 'K' : 'V'; this.ciz() }
  ciz() { const a = !!this.iz, b = $('mik'); b.classList.toggle('acik', a); b.setAttribute('aria-pressed', a) }
  yaz(t, sn = 2.5) { const e = $('mikY'); e.textContent = t; e.hidden = false; clearTimeout(this.yT); this.yT = setTimeout(() => e.hidden = true, sn * 1000) }
  cevir() { if (this.iz || this.bekle) { this.kapat(); this.yaz('Mikrofon kapalı') } else this.ac() }
  async ac() {
    const n = ++this.is, oda = this.o.oda(); if (!oda) return; if (!navigator.mediaDevices?.getUserMedia) return this.yaz('Bu tarayıcı mikrofonu desteklemiyor.', 5); this.bekle = true;
    /* izin sorusuna tıklanabilsin diye fare serbest kalır */ let izin; try { izin = (await navigator.permissions.query({ name: 'microphone' })).state } catch { } if (n !== this.is) return; if (izin !== 'granted') { this.o.fareBirak(); this.yaz('Mikrofon için izin ver', 8) }
    let s; try { s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } }) } catch (e) { if (n === this.is) { this.bekle = false; this.yaz(HATA[e.name] || 'Mikrofon açılamadı.', 5) } return }
    const iz = s.getAudioTracks()[0]; if (n !== this.is || this.o.oda() !== oda) { iz.stop(); return } this.bekle = false; this.iz = iz; this.sagir.clear(); iz.onended = () => { if (this.iz === iz) { this.kapat(); this.yaz('Mikrofon kapandı', 4) } }; oda.mikKoy(iz); this.ciz(); this.yaz('Mikrofon açık');
  }
  kapat() { this.is++; this.bekle = false; if (this.iz) { this.iz.stop(); this.iz = null; this.o.oda()?.mikKoy(null) } this.ciz() }
  /* birinin sesi geldi (track) ya da bağlantısı gitti (null) */
  gelen(id, track, alici) {
    const e = this.duy.get(id); if (e) { e.el.srcObject = null; this.duy.delete(id) } if (track) { const el = new Audio(); el.srcObject = new MediaStream([track]); el.muted = this.sus.has(id); el.play().catch(() => { }); this.duy.set(id, { el, alici, ts: 0 }) }
    if (this.duy.size) this.dinT ||= setInterval(() => this.dinle(), 150); else { clearInterval(this.dinT); this.dinT = 0; snd.sohbetKis(false) }
  }
  /* birinin sesini yalnız kendinde kapat, aç */
  sustur(id) { if (!this.sus.delete(id)) this.sus.add(id); const d = this.duy.get(id); if (d) d.el.muted = this.sus.has(id) }
  konusan(id) { return performance.now() - (this.duy.get(id)?.s ?? -1e9) < 500 }
  /* biri konuşurken oyunun sesi kısılır */
  dinle() { const s = performance.now(); for (const [id, d] of this.duy) { const k = d.alici.getSynchronizationSources?.()[0]; if (k && k.rtpTimestamp !== d.ts) { d.ts = k.rtpTimestamp; if (k.audioLevel > .02 && !this.sus.has(id)) this.sonS = d.s = s } } snd.sohbetKis(s - (this.sonS ?? -1e9) < 700) }
  /* saniyede bir: doğrudan bağlanılamayanı söyle */
  saat(uye, ben, bagli) { if (!this.iz) return; const l = []; for (const [id, u] of uye) { if (id === ben) continue; if (bagli(id)) { this.sagir.delete(id); continue } const n = (this.sagir.get(id) || 0) + 1; this.sagir.set(id, n); if (n === 20) l.push(u.ad) } if (l.length) this.yaz(`${l.join(', ')} ile doğrudan bağlantı yok, birbirinizi duyamazsınız.`, 7) }
  bitir() { this.kapat(); for (const id of [...this.duy.keys()]) this.gelen(id, null); this.sagir.clear(); this.sus.clear(); this.goster(false) }
}
