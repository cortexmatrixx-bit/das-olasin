// Karabaş: genç Sivas Kangalı, 16. bölümden beri oyuncunun dostu. Gövdesi model/kangal*.bin (hayvan.js), davranışı burada: peşinden gelme, kuyruk sallama, havlama, koklama, tasması.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import { clamp } from './dunya.js';
import { us } from './orman.js';
import { V, gecici, wrap, son, rnd, PI, R3 } from './yapi9.js';
import { DOKU } from './bolum8.js';
import { Hayvan, hayvanYukle } from './hayvan.js';
export const SES_KARABAS = ['kp_hav0', 'kp_hav1', 'kp_hav2', 'kp_hir', 'kp_hir2', 'kp_ince', 'kp_ince2', 'k_soluk'];
let veri = null; export const karabasYukle = async () => { veri ||= await hayvanYukle(HAFIF ? 'kangal-az' : 'kangal') };
/* bir kez oynayıp son karesinde duran hareketler */ const TEK = { hazir: 1, atil: 1, havla: 1 };
const KUYRUK = -.67;
export class Karabas {
  /* S: Karli soyundan sahne (gitK, bakK, ses oradan gelir) */
  constructor(S) {
    this.S = S; const h = this.h = new Hayvan(S.g, S.o.U, veri, { tuy: .018, kurk: HAFIF ? 0 : 6, ton: 0xffffff }); h.boy = .56; h.pos.set(0, -50, 0); Object.assign(this, { x: 0, z: 0, yaw: 0, v: 0, bek: 0, nes: 0, nesH: 0, ku: 0, is: null, isT: 0, bakis: 0, by: 0, bx: 0, gkT: 2, gk: 0 }); h.u.uKs.value.set(0, 0, KUYRUK); h.u.uBo.value.w = 1; this.tasma()
  }
  /* kırmızı deri tasma, pirinç künye; boynun gerçek çevresinden ölçülür */
  tasma() {
    const h = this.h, P = h.gm.attributes.position.array, I = h.gm.attributes.kI.array, m0 = V(0, 1.005, .50), e = V(0, .62, .78).normalize(), y = V(0, e.z, -e.y), n = 36, r = new Float32Array(n).fill(0); for (let i = 0; i < P.length; i += 3) { const q = V(P[i], P[i + 1], P[i + 2]).sub(m0); if (Math.abs(q.dot(e)) > .030 || I[i / 3 * 4] > 9.5) continue; const a = q.x, b = q.dot(y), d = Math.hypot(a, b); if (d > .30) continue; const t = Math.atan2(a, b) / (2 * PI) * n; for (let j = -2; j <= 2; j++) { const k = ((Math.round(t) + j) % n + n) % n; r[k] = Math.max(r[k], d) } } let ort = 0, c = 0; for (const q of r) if (q > .05) { ort += q; c++ } ort /= c; for (let i = 0; i < n; i++) if (r[i] < .05) r[i] = ort; const d = i => { let t = 0; for (let j = -2; j <= 2; j++) t += r[((i + j) % n + n) % n]; return t / 5 + .017 };
    const p = [], ix = [], K = [[-.026, 0], [-.024, .010], [.024, .010], [.026, 0]]; for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, R = d(i % n); for (const [b, k] of K) { const q = m0.clone().addScaledVector(e, b).addScaledVector(V(1, 0, 0), Math.sin(a) * (R + k)).addScaledVector(y, Math.cos(a) * (R + k)); p.push(q.x, q.y, q.z) } if (i) for (let j = 0; j < 3; j++) { const A = (i - 1) * 4 + j, B = A + 4; ix.push(A, A + 1, B, B, A + 1, B + 1) } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.computeVertexNormals(); h.giy(g, gecici(new THREE.MeshStandardMaterial({ color: 0x8e1f1c, roughness: .55, side: THREE.DoubleSide })));
    /* künye: halkadan sarkan yuvarlak pirinç, üstünde adı kazılı */ const alt = m0.clone().addScaledVector(y, -d(n / 2) - .012), on = V(0, -.18, 1).normalize(), S = alt.clone().add(V(0, -.052, .010)), t = DOKU(256, 256, x => { const q = x.createRadialGradient(100, 90, 10, 128, 128, 140); q.addColorStop(0, '#f0cf7e'); q.addColorStop(1, '#a87a2c'); x.fillStyle = q; x.fillRect(0, 0, 256, 256); x.strokeStyle = 'rgba(70,44,12,.8)'; x.lineWidth = 6; x.beginPath(); x.arc(128, 128, 112, 0, 7); x.stroke(); x.font = '700 46px Georgia,serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = 'rgba(255,236,180,.8)'; x.fillText('KARABAŞ', 129, 131, 206); x.fillStyle = '#3c230a'; x.fillText('KARABAŞ', 128, 129, 206); /* küçük pati */ for (const [a, b, r2, r3] of [[128, 194, 13, 11], [112, 178, 5, 7], [122, 172, 5, 7], [134, 172, 5, 7], [144, 178, 5, 7]]) { x.beginPath(); x.ellipse(a, b, r2, r3, 0, 0, 7); x.fill() } });
    const Q = new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), on), pm = gecici(new THREE.MeshStandardMaterial({ map: t, color: 0xffffff, roughness: .35, metalness: .35 })), km = gecici(new THREE.MeshStandardMaterial({ color: 0xb98a3a, roughness: .35, metalness: .7 })), b = [alt.x, alt.y, alt.z]; const yer = g => g.applyQuaternion(Q).translate(S.x, S.y, S.z); h.giy(yer(new THREE.CircleGeometry(.046, 30).translate(0, 0, .0062)), pm, b); h.giy(yer(new THREE.CylinderGeometry(.047, .047, .009, 30).rotateX(PI / 2)), km, b); h.giy(yer(new THREE.TorusGeometry(.013, .0034, 6, 16).rotateY(PI / 2).translate(0, .054, 0)), km, b); this.kun = { d: h.deri(...b), p: S, on }
  }
  /* künyenin şu anki yeri ve baktığı yön, dünyada */
  kunye() { const { d, p, on } = this.kun, a = this.h.nokta({ ...d, p: [p.x, p.y, p.z] }), b = this.h.nokta({ ...d, p: [p.x + on.x * .1, p.y + on.y * .1, p.z + on.z * .1] }); return { p: a, n: b.sub(a).normalize() } }
  burun() { return this.h.nokta(this.bn ||= this.h.deri(0, .93, 1.02)) }
  agiz() { return this.h.nokta(this.ag ||= this.h.deri(0, .86, .93)) }
  koy(x, z, yaw = this.yaw) { this.x = x; this.z = z; this.yaw = yaw; this.v = 0; this.h.goster(true) }
  /* bir kerelik havlama; sonra önceki hâline döner */
  havla(g = 1) { if (this.hv > 0) return; this.hv = .001; this.hg = g }
  otur(ad = 'dur', gec = .4) { this.v = 0; this.h.hiz = 1; if (!(this.hv > 0)) this.h.oyna(ad, gec) }
  /* oyuncunun yanında, hafif önünde gelir; durunca oturur, bakar, canı sıkılınca koklar, oyuna çağırır */
  takip(dt, { yan = .95, on = .35 } = {}) {
    const { S } = this, { me } = S.o; this.yT = this.yT === undefined ? me.yaw : this.yT + wrap(me.yaw - this.yT) * son(1.8, dt); const s = Math.sin(this.yT), c = Math.cos(this.yT), x = me.x + c * yan + s * on, z = me.z - s * yan + c * on, d = Math.hypot(x - this.x, z - this.z); if (d > 24) { this.koy(x, z); return } if (d > 1.3) this.gt = 1; if (d < .4) this.gt = 0; this.nesH = .35;
    if (this.gt) { this.is = null; S.gitK(this, dt, x, z, d > 3.5 ? 6.6 : d > 1.4 ? 4.6 : 2.2, .3); this.bek = 0 }
    else { this.v *= 1 - son(6, dt); this.bek += dt; this.isT -= dt; if (this.is && this.isT > 0) { this.h.hiz = 1; if (this.is === 'kokla') { this.x += Math.sin(this.yaw) * .25 * dt; this.z += Math.cos(this.yaw) * .25 * dt } this.h.oyna(this.is, .4) } else { this.is = null; this.otur(this.bek > 3.2 ? 'otur' : 'dur', .5); if (this.bek > 1) S.bakK(this, dt, me, 2.5); if (this.bek > 7 && this.isT < -5) { this.is = Math.random() < .5 ? 'kokla' : 'oyun'; this.isT = 2.6; this.bek = 2; if (this.is === 'oyun') this.havla(.6) } } }
    S.kurtCarp(this)
  }
  /* baş oyuncuya (ya da verilen noktaya) döner */
  adim(dt, W) {
    const { h, S } = this, { me } = S.o; if (!h.e.visible) return; const u = h.u, ad = h.a.ad;
    /* havlama */ if (this.hv > 0) { const o = this.hv; this.hv += dt; if (o < .01) this.onceki = ad === 'havla' ? 'dur' : ad; if (this.v < 1 && !this.kilit) h.oyna('havla', .1); for (const [z, n] of [[.16, 0], [.50, 1]]) if (o < z && this.hv >= z) S.ses('kp_hav' + (n ? 1 + (Math.random() * 2 | 0) : 0), this, 1.1 * this.hg, rnd(.96, 1.06)); if (this.hv > .9) { this.hv = 0; if (h.a.ad === 'havla') h.oyna(this.onceki, .25) } }
    /* neşe: kuyruk sallama */ this.nes += (this.nesH - this.nes) * son(2.5, dt); this.ku += dt * (6 + 11 * this.nes); const kos = this.v > 2 ? .4 : 1; u.uKs.value.set(Math.sin(this.ku) * (.06 + .75 * this.nes) * kos, -.10 * this.nes, KUYRUK);
    /* bakış: boyun ve baş, yumuşak */ const p = this.hedef || (this.bakma ? null : V(me.x, me.y + (me.crouch || 0 ? 1 : 1.45), me.z)), sakin = this.v < .5 && ['dur', 'otur', 'yat'].includes(h.a.ad); let hx = 0, hy = 0; if (p && sakin && !this.poz9) { const dx = p.x - this.x, dz = p.z - this.z, d = Math.hypot(dx, dz), a = wrap(Math.atan2(dx, dz) - this.yaw); if (Math.abs(a) < 2 && d < 14) { hy = clamp(a, -.95, .95); hx = clamp(-Math.atan2(p.y - (h.pos.y + 1.05 * h.boy), Math.max(.5, d)), /* dibindekine bakarken boynu dimdik kalkmaz */ -.38 - .37 * us(.9, 2.2, d), .45) } } this.by += (hy - this.by) * son(4, dt); this.bx += (hx - this.bx) * son(4, dt); if (!this.poz9) { u.uBo.value.set(this.bx * .5, this.by * .5, 0, 1); u.uBa.value.set(this.bx * .5, this.by * .5, .10 * this.nes * Math.sin(this.ku * .31), 0) }
    /* göz kırpma; okşanırken gözünü kısar */ this.gkT -= dt; if (this.gkT < 0) this.gkT = rnd(2, 5); u.uGk.value = Math.max(this.kis || 0, this.gkT < .16 ? 1 - Math.abs(this.gkT / .08 - 1) : 0);
    const b = .5 * h.boy, s = Math.sin(this.yaw), c = Math.cos(this.yaw), e = this.eg !== undefined ? this.eg : this.yy !== undefined ? 0 : clamp((W.h(this.x - s * b, this.z - c * b) - W.h(this.x + s * b, this.z + c * b)) / (2 * b), -.5, .5), l = this.yy !== undefined ? 0 : clamp((W.h(this.x + c * .15, this.z - s * .15) - W.h(this.x - c * .15, this.z + s * .15)) / .3, -.3, .3); /* yatınca karnı yere değer */ this.cok = (this.cok || 0) + ((ad === 'yat' || ad === 'uzgun' ? .028 : 0) - (this.cok || 0)) * son(3, dt); h.pos.set(this.x, (this.yy ?? W.h(this.x, this.z)) - this.cok, this.z); h.yaw = this.yaw; h.egim = (h.egim || 0) + (e - (h.egim || 0)) * son(9, dt); h.yat = (h.yat || 0) + (l - (h.yat || 0)) * son(8, dt); h.adim(dt, TEK); if (h.kat.length) { const g = S.goz && S.sn ? S.goz : me; h.tuyle(Math.hypot(g.x - this.x, g.z - this.z) < 11) }
  }
}
