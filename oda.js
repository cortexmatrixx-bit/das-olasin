// Oda: çok oyunculu bağlantı. Odayı ve skoru Supabase Realtime taşır, hareketler oyuncudan oyuncuya doğrudan gider (WebRTC).
// Doğrudan bağlanamayan iki kişi arasında önce başka bir oyuncu aracı olur, o da yoksa hareket seyrek olarak Supabase'den geçer.
// Sunucuda hiçbir şey saklanmaz; anahtar herkese açık türdendir.
export const SUNUCU = 'atjupzzslsraiilwhncn.supabase.co', ANAHTAR = 'sb_publishable_vSHk_idwqhMRXeKny9a7xw_lvhY6iLa';
const STUN = [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }];
export const EN_COK = 10, HARF = 'ABCDEFGHKLMNPRSTUVYZ23456789';
const rast = (n, h = HARF) => [...crypto.getRandomValues(new Uint8Array(n))].map(x => h[x % h.length]).join('');
export const kodYap = () => rast(5), kodTemiz = s => s.toUpperCase().replace(/İ/g, 'I').replace(/[^A-Z0-9]/g, '').slice(0, 5);
const b64 = u => btoa(String.fromCharCode(...u)), coz64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)), EK = 9; /* paketin başı: tür, 8 harflik gönderen */
const yazi = new TextEncoder(), oku = new TextDecoder();

export class Oda {
  /* olay: { durum(d), uyeler(), paket(id, u8), haber(id, o), baglanti(var mı), dolu(), yok() } */
  constructor(ben, olay, adres) { this.ben = ben; this.olay = olay; this.adres = adres || `wss://${SUNUCU}/realtime/v1/websocket`; this.uye = new Map(); this.es = new Map(); this.D = null; this.acik = false; this.bitti = false; this.dene = 0; this.ref = 0; this.sonHaber = 0; this.hz = 0 }
  /* ---------- Supabase kanalı ---------- */
  gir(kod, kur) {
    this.kod = kod; this.kur = kur; this.t = kur ? 0 : Date.now(); if (kur) this.D = { q: 1, f: 'bekle', tur: 0, dag: 0, secim: 0, hedef: 10, sk: {}, k: null, ev: this.ben.id };
    this.saat = setInterval(() => this.nabiz(), 1000); this.geri = () => { if (!document.hidden && this.ws?.readyState > 1) { this.dene = 0; this.bagla() } }; document.addEventListener('visibilitychange', this.geri); addEventListener('online', this.geri); addEventListener('pagehide', this.kapan = () => this.cik()); this.bagla();
  }
  bagla() {
    if (this.bitti) return; clearTimeout(this.yeniT); const eski = this.ws; if (eski) { eski.onclose = eski.onmessage = eski.onerror = null; try { eski.close() } catch { } }
    let ws; try { ws = new WebSocket(`${this.adres}?apikey=${ANAHTAR}&vsn=1.0.0`) } catch { return this.koptu() } this.ws = ws; this.konu = this.lobi ? 'realtime:das-lobi4' : 'realtime:oda4-' + this.kod; /* 4: görünüm, oda ayarları ve her tur başka dağ. Eski sürüm bunları bilmediği için onunla aynı odaya girilmez */ this.girildi = false; const zaman = setTimeout(() => { if (!this.girildi) this.koptu() }, 9000);
    ws.onopen = () => { this.jref = String(++this.ref); this.yolla('phx_join', { config: { broadcast: { ack: false, self: false }, presence: { enabled: true, key: this.ben.id }, private: false } }, this.jref) };
    ws.onclose = ws.onerror = () => { clearTimeout(zaman); this.koptu() };
    ws.onmessage = e => { let m; try { m = JSON.parse(e.data) } catch { return } this.sonGelen = performance.now(); if (m.topic !== this.konu) return; const p = m.payload || {};
      if (m.event === 'phx_reply') { if (m.ref === this.jref) { if (p.status !== 'ok') { clearTimeout(zaman); return this.koptu(p.response?.reason) } clearTimeout(zaman); this.girildi = true; this.dene = 0; this.tanit() } }
      else if (m.event === 'phx_close' || m.event === 'phx_error' || (m.event === 'system' && p.status === 'error')) { clearTimeout(zaman); this.koptu(p.message) }
      else if (m.event === 'presence_state') { const v = new Map(); for (const id in p) { const o = p[id]?.metas?.at(-1); if (o) v.set(id, o) } this.uyelik(v, true) }
      else if (m.event === 'presence_diff') { const v = new Map(this.ham || []); for (const id in p.leaves || {}) { const r = p.leaves[id]?.metas?.map(o => o.phx_ref); if (!r || r.includes(v.get(id)?.phx_ref)) v.delete(id) } for (const id in p.joins || {}) { const o = p.joins[id]?.metas?.at(-1); if (o) v.set(id, o) } this.uyelik(v) }
      else if (m.event === 'broadcast') this.geldi(p.event, p.payload || {}) };
  }
  yolla(event, payload, ref = String(++this.ref)) { if (this.ws?.readyState !== 1) return false; this.ws.send(JSON.stringify({ topic: event === 'heartbeat' ? 'phoenix' : this.konu, event, payload, ref, join_ref: event === 'heartbeat' ? null : this.jref })); return true }
  /* odadakilere kendini tanıtır; hazır işareti değişince yeniden */
  tanit(hz) { if (hz !== undefined) { if (this.hz === hz) return; this.hz = hz } if (this.girildi) this.yolla('presence', { type: 'presence', event: 'track', payload: { ad: this.ben.ad, who: this.ben.who, stil:this.ben.stil, kr: this.ben.kr || '', t: this.t, hz: this.hz || 0 } }) }
  karakter(kr) { this.ben.kr = kr; clearTimeout(this.krT); this.krT = setTimeout(() => this.tanit(), 350) }
  yay(ev, o) { if (this.girildi) this.yolla('broadcast', { type: 'broadcast', event: ev, payload: { ...o, i: this.ben.id } }) }
  koptu(neden) { if (this.bitti) return; const ilk = this.girildi || this.acik; this.girildi = false; if (this.ws) { this.ws.onclose = this.ws.onerror = this.ws.onmessage = null; try { this.ws.close() } catch { } } this.acik = false; if (ilk || this.dene === 0) this.olay.baglanti(false, neden); clearTimeout(this.yeniT); this.yeniT = setTimeout(() => this.bagla(), Math.min(12000, 900 * 2 ** this.dene++) * (1 + Math.random() * .4)) }
  /* odadakiler: sıra, geliş zamanına göre. Kuran hep başta */
  uyelik(v, tam) {
    this.ham = v; const once = new Set(this.uye.keys()), l = [...v].filter(([id, o]) => /^[A-Z0-9]{8}$/.test(id) && typeof o.ad === 'string').map(([id, o]) => ({ id, ad: this.olay.ad(o.ad), who: o.who === 'm' ? 'm' : 'w', stil:stil(o.stil), kr: this.olay.kr(o.kr), t: +o.t || 0, hz: o.hz === 1 })).sort((a, b) => a.t - b.t || (a.id < b.id ? -1 : 1));
    if (!v.has(this.ben.id)) l.push({ id: this.ben.id, ad: this.ben.ad, who: this.ben.who, stil:this.ben.stil, kr: this.ben.kr || '', t: this.t || Date.now() });
    const sira = l.findIndex(o => o.id === this.ben.id); if (sira >= EN_COK && !this.D?.sk?.[this.ben.id]) { this.cik(); this.olay.dolu(); return }
    this.uye = new Map(l.slice(0, EN_COK).map((o, i) => [o.id, { ...o, i }])); const yeni = !this.acik; if (tam) { this.acik = true; this.acT = performance.now(); if (yeni) this.olay.baglanti(true) }
    for (const id of once) if (!this.uye.has(id)) this.esSil(id);
    for (const [id, o] of this.uye) if (id !== this.ben.id && !this.es.has(id) && this.once(o)) this.teklifT = performance.now() + 250;
    if (this.evSahibi && [...this.uye.keys()].some(id => !once.has(id))) this.duyur(); this.olay.uyeler();
  }
  /* bağlantıyı sonra gelen kurar */
  once(o) { return o.t < this.t || (o.t === this.t && o.id < this.ben.id) }
  /* ev sahibi giderse sıradaki devralır */
  get evSahibi() { return this.acik && !!this.D && this.D.ev === this.ben.id }
  duyur() { if (!this.D) return; this.D.ev = this.ben.id; this.sonDuyuru = performance.now(); this.yay('d', { d: this.D }) }
  yaz(o) { if (!this.evSahibi) return; Object.assign(this.D, o); this.D.q++; this.duyur(); this.olay.durum(this.D) }
  nabiz() {
    const s = performance.now(); if (this.girildi) { if (s - (this.atis || 0) > 20000) { this.atis = s; this.yolla('heartbeat', {}) } if (s - this.sonGelen > 50000) { this.koptu(); return } }
    if (!this.acik) return; if (this.evSahibi && s - (this.sonDuyuru || 0) > (this.D.f === 'bekle' ? 6000 : 4000) && this.uye.size > 1) this.duyur();
    /* oda durumu hiç gelmediyse kod yanlıştır */
    if (!this.D) { if (s - this.acT > 5000 && this.uye.size < 2) { this.cik(); this.olay.yok() } else if (s - this.acT > 9000 && [...this.uye.keys()][0] === this.ben.id) this.D = { q: 1, f: 'bekle', tur: 0, dag: 0, secim: 0, hedef: 10, sk: {}, k: null, ev: this.ben.id }, this.duyur(), this.olay.durum(this.D) }
    /* ev sahibinin telefonu uykuya daldıysa sıradaki devralır */
    else if (this.D.ev !== this.ben.id && this.uye.has(this.D.ev) && this.uye.size > 1 && s - Math.max(this.sonD || 0, this.acT) > 14000 + 8000 * [...this.uye.keys()].filter(id => id !== this.D.ev).indexOf(this.ben.id)) { this.D = { ...this.D, q: this.D.q + 1, ev: this.ben.id }; this.duyur(); this.olay.durum(this.D); this.olay.uyeler() }
    else if (this.D.ev !== this.ben.id && !this.uye.has(this.D.ev)) { this.evYok = (this.evYok || 0) + 1; if (this.evYok > 3 && [...this.uye.keys()][0] === this.ben.id) { this.evYok = 0; this.D = { ...this.D, q: this.D.q + 1, ev: this.ben.id }; this.duyur(); this.olay.durum(this.D); this.olay.uyeler() } } else this.evYok = 0;
    /* kimin kime ulaştığı saniyede bir söylenir: aracı bununla seçilir */
    const l = [...this.es].filter(([, e]) => e.dc?.readyState === 'open').map(([id]) => id), m = this.kutu(2, yazi.encode(l.join(','))); for (const e of this.es.values()) this.at(e, m);
    for (const [id, o] of this.uye) { if (id === this.ben.id) continue; const e = this.es.get(id); if (e?.dc?.readyState === 'open') { e.dene = 0; continue } if (this.once(o) && (!e || s - e.bas > 9000 + 6000 * e.dene) && (e?.dene || 0) < 4) { const d = (e?.dene || 0) + (e ? 1 : 0); this.esSil(id); this.yeniden ||= new Map(); this.yeniden.set(id, d); this.teklifT ||= s + 100 } }
    this.olay.saat(); if (this.teklifT && s > this.teklifT) { this.teklifT = 0; this.teklif() }
  }
  geldi(ev, p) {
    const id = p.i; if (id === this.ben.id || typeof id !== 'string') return;
    if (ev === 'd') { const d = p.d; if (!d || typeof d.q !== 'number' || typeof d.f !== 'string' || (this.D && (d.q < this.D.q || (d.q === this.D.q && this.D.ev === this.ben.id && d.ev > this.ben.id)))) return; const yeni = !this.D || d.q > this.D.q || d.ev !== this.D.ev; this.D = d; this.sonD = performance.now(); if (yeni) this.olay.durum(d) }
    else if (ev === 't') { const o = p.o?.[this.ben.id]; if (o) this.cevap(id, o) } else if (ev === 'c') { if (p.k === this.ben.id) this.es.get(id)?.pc.setRemoteDescription(p.s).catch(() => { }) }
    else if (ev === 'k') { const e = this.es.get(id); if (e?.dc?.readyState === 'open' || typeof p.p !== 'string' || p.p.length > 200) return; try { this.olay.paket(id, coz64(p.p), true) } catch { } }
    else if (ev === 'h') this.olay.haber(id, p);
  }
  /* ---------- doğrudan bağlantı ---------- */
  esYap(id) {
    this.esSil(id); if (typeof RTCPeerConnection !== 'function') return null; const e = { pc: new RTCPeerConnection({ iceServers: STUN, bundlePolicy: 'max-bundle' }), dc: null, bas: performance.now(), dene: this.yeniden?.get(id) || 0, gor: new Set() }; this.es.set(id, e);
    e.pc.onconnectionstatechange = () => { if (e.pc.connectionState === 'failed' || e.pc.connectionState === 'closed') { if (this.es.get(id) === e) { try { e.dc?.close() } catch { } e.dc = null; e.bas = Math.min(e.bas, performance.now() - 6000) } } };
    e.tak = dc => { e.dc = dc; dc.binaryType = 'arraybuffer'; dc.onmessage = m => this.kanal(id, e, m.data) }; e.pc.ondatachannel = x => e.tak(x.channel); e.pc.ontrack = x => { if (x.track.kind === 'audio') this.olay.ses?.(id, x.track, x.receiver) }; return e;
  }
  esSil(id) { const e = this.es.get(id); if (!e) return; this.es.delete(id); if (e.dc) e.dc.onmessage = null; e.pc.onconnectionstatechange = e.pc.ondatachannel = e.pc.ontrack = null; this.olay.ses?.(id, null); try { e.pc.close() } catch { } }
  /* adaylar tek tek değil toplu gider: mesaj sayısı az kalsın */
  hazir(pc) { return new Promise(r => { if (pc.iceGatheringState === 'complete') return r(); const t = setTimeout(r, 1800); pc.addEventListener('icegatheringstatechange', () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); r() } }) }) }
  async teklif() {
    const l = [...this.uye.values()].filter(o => o.id !== this.ben.id && this.once(o) && this.es.get(o.id)?.dc?.readyState !== 'open'), o = {}; if (!l.length) return;
    await Promise.all(l.map(async u => { const e = this.esYap(u.id); if (!e) return; try { e.tak(e.pc.createDataChannel('h', { ordered: false, maxRetransmits: 0 })); e.ses = e.pc.addTransceiver(this.mik || 'audio', { direction: 'sendrecv' }); await e.pc.setLocalDescription(await e.pc.createOffer()); await this.hazir(e.pc); if (this.es.get(u.id) === e) o[u.id] = { type: 'offer', sdp: e.pc.localDescription.sdp } } catch { } })); if (Object.keys(o).length) this.yay('t', { o });
  }
  async cevap(id, s) { if (!this.uye.has(id)) return; const e = this.esYap(id); if (!e) return; try { await e.pc.setRemoteDescription(s); const t = e.pc.getTransceivers().find(t => t.receiver.track.kind === 'audio'); if (t) { t.direction = 'sendrecv'; e.ses = t; if (this.mik) await t.sender.replaceTrack(this.mik) } await e.pc.setLocalDescription(await e.pc.createAnswer()); await this.hazir(e.pc); if (this.es.get(id) === e) this.yay('c', { k: id, s: { type: 'answer', sdp: e.pc.localDescription.sdp } }) } catch { } }
  /* konuşma (sohbet.js): ses yolu baştan boş açılır, mikrofon açılınca iz takılır. Yeniden anlaşma gerekmez */
  mikKoy(iz) { this.mik = iz; for (const e of this.es.values()) e.ses?.sender.replaceTrack(iz).catch(() => { }) }
  kutu(tur, u, kim = this.ben.id) { const b = new Uint8Array(EK + u.length); b[0] = tur; for (let i = 0; i < 8; i++) b[1 + i] = kim.charCodeAt(i); b.set(u, EK); return b }
  at(e, b) { if (e?.dc?.readyState !== 'open' || e.dc.bufferedAmount > 20000) return false; try { e.dc.send(b); return true } catch { return false } }
  /* tür 1: hareket, 2: kimlere ulaştığı, 3: başkasına iletilecek hareket (sonunda alıcı) */
  kanal(id, e, veri) {
    if (!(veri instanceof ArrayBuffer) || veri.byteLength < EK || veri.byteLength > 400) return; const u = new Uint8Array(veri), g = u.subarray(EK);
    if (u[0] === 2) { e.gor = new Set(oku.decode(g).split(',')); return } if (u[0] === 1) { const kim = oku.decode(u.subarray(1, EK)); if (this.uye.has(kim) && kim !== this.ben.id) this.olay.paket(kim, g) }
    else if (u[0] === 3 && g.length > 8) { const al = oku.decode(g.subarray(g.length - 8)); if (oku.decode(u.subarray(1, EK)) === id) this.at(this.es.get(al), this.kutu(1, g.subarray(0, g.length - 8), id)) }
  }
  /* hareketi herkese ulaştır. Saniyede ~12 kez çağrılır */
  hareket(u) {
    const b = this.kutu(1, u); let eksik = 0; for (const id of this.uye.keys()) { if (id === this.ben.id) continue; if (this.at(this.es.get(id), b)) continue; let ok = false; for (const [a, e] of this.es) if (a !== id && e.gor.has(id) && e.dc?.readyState === 'open') { const c = new Uint8Array(u.length + 8); c.set(u); for (let i = 0; i < 8; i++) c[u.length + i] = id.charCodeAt(i); ok = this.at(e, this.kutu(3, c)); break } if (!ok) eksik++ }
    /* son çare Supabase: ücretsiz sınır saniyede 100 mesaj, her alıcı ayrı sayılır */
    const n = this.uye.size, s = performance.now(); if (eksik && s - (this.sonK || 0) > 1000 / Math.min(5, 48 / (n * n))) { this.sonK = s; this.yay('k', { p: b64(u) }) } this.eksik = eksik;
  }
  soyle(o) { this.yay('h', o) }
  cik() { if (this.bitti) return; if (this.girildi) this.yolla('phx_leave', {}); this.bitti = true; clearInterval(this.saat); clearTimeout(this.yeniT); document.removeEventListener('visibilitychange', this.geri); removeEventListener('online', this.geri); removeEventListener('pagehide', this.kapan); for (const id of [...this.es.keys()]) this.esSil(id); if (this.ws) { this.ws.onclose = this.ws.onerror = this.ws.onmessage = null; const w = this.ws; setTimeout(() => { try { w.close() } catch { } }, 150) } }
}
export const kimlik = () => rast(8);

export const stil=s=>[6,6,6,6,6,5].map((n,i)=>Array.isArray(s)&&Number.isInteger(s[i])&&s[i]>=0&&s[i]<n?s[i]:0);

// Lobi yalnızca açık oda kurucularının varlığını izler. Oyun paketleri bu kanala girmez.
export class Lobi extends Oda {
  constructor(adres,goster,oda){
    super({id:kimlik()},{baglanti:()=>goster?.([],'Listeye yeniden bağlanılıyor…')},adres);
    this.lobi=true;this.goster=goster;this.oda=oda;
    goster?.([],'Odalar aranıyor…');
    this.gir('',false);
  }
  tanit(){
    this.son=null;
    this.ilan();
  }
  ilan(){
    const o=this.oda;
    if(!o||!this.girildi)return;
    const veri=o.evSahibi&&o.girildi?{kod:o.kod,ad:o.ben.ad,n:o.uye.size,bekle:o.D.f==='bekle'}:null;
    const s=JSON.stringify(veri);
    if(s===this.son)return;
    this.son=s;
    this.yolla('presence',{type:'presence',event:veri?'track':'untrack',payload:veri||{}});
  }
  nabiz(){super.nabiz();this.ilan()}
  geldi(){}
  uyelik(v){
    this.ham=v;
    if(!this.goster)return;
    const liste=[...v.values()].filter(r=>typeof r.kod==='string'&&r.kod.length===5&&kodTemiz(r.kod)===r.kod&&typeof r.ad==='string'&&r.ad.length<=14&&Number.isInteger(r.n)&&r.n>0&&r.n<=EN_COK&&typeof r.bekle==='boolean');
    this.goster(liste);
  }
}
