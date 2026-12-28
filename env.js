// Envanter: fener, kılıç, kolye. Üç küçük kutu (1 2 3 ya da dokunma), eldeki kılıç ve onun savruluşu, kılıç eldeyken sol ele geçen fener.
// Kayıt cfg.env içinde durur: oyun kapansa da, sonraki bölümde de eşyalar oyuncuda kalır. Hiçbir eşya kendiliğinden kullanılmaz.
import * as THREE from 'three';
import { uzan, elCevir, tutus, parmakla } from './insan.js';
import { HAFIF } from './telefon.js';
import { haritaBos } from './sihir.js';
import * as snd from './ses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), $ = i => document.getElementById(i), SAV = .44;
const ESYA = [
  ['fener', 'Fener', '<path d="M9 9h14M11 9l2-4h6l2 4M16 5V3M10 27h12M11 9c-2 5-2 13 0 18M21 9c2 5 2 13 0 18"/><path class="dolu" d="M16 13c3 3 4 5 4 7a4 4 0 0 1-8 0c0-2 1-4 4-7z"/>'],
  ['kilic', 'Kılıç', '<path class="dolu" d="M27 4l-2 6-13 13-3-3L22 7z"/><path d="M27 4l-2 6-13 13-3-3L22 7zM6 18l8 8M10 22l-6 6"/>'],
  ['kolye', 'Kolye', '<path d="M7 4c0 9 4 13 9 14 5-1 9-5 9-14"/><path class="dolu" d="M16 28c-5-3-6-5-6-7a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 2-1 4-6 7z"/>'],
  ['harita', 'Sihirli harita', '<path class="dolu" d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z"/><path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3zM12 5v19M20 8v19"/>'],
  ['bez', 'Ananın başörtüsünden parça', '<path class="dolu" d="M5 6c5 3 9-2 14 1 3 2 5 1 8 0-2 5 1 8-1 13-1 3 0 4 1 6-6-2-9 2-14 0-3-1-5 0-8 1 2-5-2-8 0-13 1-3 1-5 0-8z"/><path d="M5 6c5 3 9-2 14 1 3 2 5 1 8 0-2 5 1 8-1 13-1 3 0 4 1 6-6-2-9 2-14 0-3-1-5 0-8 1 2-5-2-8 0-13 1-3 1-5 0-8zM12 13a2 2 0 1 0 .1 0M20 18a2 2 0 1 0 .1 0"/>']]; /* 10. bölümün sonunda kuledeki kumaş çantaya girer, üçüncü kutuda durur */ /* kolye 5. bölümde bırakılır, yerine harita gelir: ikisi aynı kutuda durur */
/* kılıç: kabzanın ortası sıfırda, ağzı +y */
function kilicYap() {
  const g = new THREE.Group(), celik = new THREE.MeshStandardMaterial({ color: 0xc3ccd4, metalness: .82, roughness: .26, emissive: 0x4a5a6c, emissiveIntensity: .8 }), pirinc = new THREE.MeshStandardMaterial({ color: 0x9a7436, metalness: .75, roughness: .4 }), deri = new THREE.MeshStandardMaterial({ color: 0x3a2115, roughness: .85 });
  /* ağız: ortası sırtlı baklava kesit, uca doğru incelir */ const L = 14, P = [], I = [], en = t => t > .86 ? .026 * Math.sqrt(Math.max(0, 1 - ((t - .86) / .14) ** 1.6)) : .031 - .005 * t; for (let i = 0; i <= L; i++) { const t = i / L, w = en(t), k = .0065 * (1 - .5 * t), y = .11 + t * .80; P.push(w, y, 0, 0, y, k, -w, y, 0, 0, y, -k); if (i) for (let j = 0; j < 4; j++) { const a = (i - 1) * 4 + j, b = (i - 1) * 4 + (j + 1) % 4; I.push(a, b, a + 4, b, b + 4, a + 4) } }
  let b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); b.setIndex(I); b = b.toNonIndexed(); b.computeVertexNormals(); const e = new THREE.Mesh(b, celik); celik.side = THREE.DoubleSide; g.add(e);
  const bal = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.115, .118, 0), V(-.06, .10, 0), V(0, .098, 0), V(.06, .10, 0), V(.115, .118, 0)]), 16, .0105, 8), pirinc); for (const x of [-.115, .115]) { const t = new THREE.Mesh(new THREE.SphereGeometry(.017, 10, 8), pirinc); t.position.set(x, .118, 0); g.add(t) }
  const kab = new THREE.Mesh(new THREE.CylinderGeometry(.0155, .0175, .19, 10), deri); for (let i = 0; i < 8; i++) { const h = new THREE.Mesh(new THREE.TorusGeometry(.0172, .0028, 5, 12).rotateX(Math.PI / 2), deri); h.position.y = -.08 + i * .023; g.add(h) } const top = new THREE.Mesh(new THREE.SphereGeometry(.027, 14, 10), pirinc); top.position.y = -.112; top.scale.y = .8; g.add(bal, kab, top); g.traverse(m => { if (m.isMesh) m.castShadow = true }); return g
}
/* savuruş: elin yolu ve ağzın yönü, oyuncunun eksenlerinde (x negatif sağ el) */
const YOL = [[[-.52, 1.62, -.02], [-.45, .80, -.55]], [[-.46, 1.66, .30], [-.30, .85, .45]], [[-.12, 1.32, .60], [.10, .18, 1]], [[.20, 1.02, .46], [.80, -.35, .42]], [[.26, .92, .26], [.90, -.42, -.10]]], DUR = [[-.30, .98, .30], [-.10, .66, .74]];
const ara = (k, u) => { const x = Math.min(YOL.length - 1.0001, u * (YOL.length - 1)), i = x | 0, f = x - i; return V(...YOL[i][k]).lerp(V(...YOL[i + 1][k]), f) };
export class Envanter {
  constructor({ scene, cfg, kaydet, hint, touch, sec }) {
    Object.assign(this, { cfg, kaydet, hint, touch }); this.g = kilicYap(); this.g.visible = false; scene.add(this.g); this.k = 0; this.s = 0; this.acik = false; this.nT = 0; this.y = 1;
    /* savrulan ağzın izi */ const n = this.n = HAFIF ? 10 : 16, G = new THREE.BufferGeometry(), I = []; for (let i = 1; i < n; i++) { const a = i * 2; I.push(a - 2, a - 1, a, a - 1, a + 1, a) } G.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); const u = new Float32Array(n * 2); for (let i = 0; i < n; i++) u[i * 2] = u[i * 2 + 1] = 1 - i / (n - 1); G.setAttribute('a', new THREE.BufferAttribute(u, 1)); G.setIndex(I); this.iz = new THREE.Mesh(G, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 } }, vertexShader: 'attribute float a;varying float v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying float v;uniform float k;void main(){gl_FragColor=vec4(vec3(.62,.78,.95)*v*v*k*.55,1.);}' })); this.iz.frustumCulled = false; this.iz.visible = false; scene.add(this.iz); this.izP = [];
    const kutu = this.kutu = $('env'); kutu.replaceChildren(...ESYA.map(([id, ad, s], i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.e = id; b.innerHTML = `<svg viewBox="0 0 32 32" aria-hidden="true">${s}</svg><kbd>${Math.min(i, 2) + 1}</kbd>`; b.setAttribute('aria-label', ad); b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); sec(Math.min(i, 2)) }); return b })); /* taş parçaları ve kalp taşları: yalnız sayısı görünür */ this.say = document.createElement('span'); this.say.className = 'say'; kutu.append(this.say); this.ciz()
  }
  get var() { return this.cfg.env ||= {} }
  ver(...l) { for (const e of l) this.var[e] = 1; this.kaydet(); this.ciz() }
  /* k numaralı sahnenin başında yanında ne varsa o: kolye 5. bölümün takasında kalıcı olarak bırakılır, sonrasında yalnız harita vardır */
  sahne(k) { const v = this.var; if (k === 7) for (const a in v) delete v[a]; if (k > 7) { v.fener = v.kilic = 1; if (k < 13) { v.kolye = 1; delete v.harita } } if (k > 8) { v.kalp ??= 2; v.tas ??= 5 } /* 7. bölümün sonunda dağılan kanattan kalan sağlam çıtalar */ if (k > 21) v.cita ??= 4; else delete v.cita; if (k > 12) { delete v.kolye; v.harita = 1 } if (k > 15) v.bos = 1; else delete v.bos; /* 8. bölümden sonra ne kolye ne harita vardır; çıtalar mekanizmada kalır */ if (k > 21) { delete v.harita; delete v.bos; v.kalp = 2; v.tas = 5; if (k > 23) delete v.cita } v.yok3 = k > 21 ? 1 : 0; /* başörtüsü parçası 10. bölümün sonunda alınır, 11. bölümden sonra hep yanındadır */ if (k > 33) v.bez = 1; else delete v.bez; haritaBos(v.bos); this.kaydet(); this.ciz() }
  takas() { delete this.var.kolye; this.var.harita = 1; this.kaydet(); this.ciz() }
  /* 6. bölümün deresi: harita ıslanır, geriye boş kâğıt kalır */
  islan() { this.var.bos = 1; haritaBos(1); this.kaydet(); this.ciz() }
  taslar(kalp, tas) { this.var.kalp = kalp; this.var.tas = tas; this.kaydet(); this.ciz() }
  /* kanattan kalan sağlam çıtaların sayısı (0 olunca silinir) */
  citalar(n) { if (n > 0) this.var.cita = n; else delete this.var.cita; this.kaydet(); this.ciz() }
  /* bölüm başı: v envanter bu sahnede var mı */
  goster(v) { this.acik = v; if (!v) { this.kilicta = false; this.k = 0; this.g.visible = this.iz.visible = false } this.oner(null); this.ciz() }
  oner(id) { if (this.on === id) return; this.on = id; this.ciz() }
  ciz() { this.kutu.hidden = !this.acik; { const v = this.var; this.say.hidden = !(v.kalp || v.tas || v.cita); this.say.innerHTML = `<b>♥</b> ${v.kalp || 0}<br><i>◆</i> ${v.tas || 0}${v.cita ? `<br><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M4 23L25 4l3 3L7 26zM10 29L29 14"/></svg> ${v.cita}` : ''}`; this.say.title = `${v.kalp || 0} kalp taşı, ${v.tas || 0} taş parçası${v.cita ? `, ${v.cita} sağlam çıta` : ''}` } for (const b of this.kutu.querySelectorAll('button')) { const e = b.dataset.e; if (e === 'harita') { b.classList.toggle('bos', !!this.var.bos); b.setAttribute('aria-label', this.var.bos ? 'Silinmiş harita, boş kâğıt' : 'Sihirli harita') } b.hidden = e === 'bez' ? !this.var.bez : e === 'harita' ? !this.var.harita : e === 'kolye' && !!(this.var.harita || this.var.yok3); b.disabled = !this.var[e]; b.classList.toggle('acik', e === 'fener' ? !!this.fener : e === 'kilic' && !!this.kilicta); b.classList.toggle('oner', this.on === e); b.setAttribute('aria-pressed', b.classList.contains('acik')) } const el = document.querySelector('#tuslar [data-k=KeyE]'); if (el) el.textContent = this.acik && this.kilicta ? 'Vur' : 'El' }
  kullan(i) {
    if (!this.acik || this.kilit) return; let e = ESYA[i]?.[0]; if (e === 'kolye' && this.var.harita) e = 'harita'; if (e === 'kolye' && this.var.bez) e = 'bez'; if (!e) return; if (!this.var[e]) return; if (this.on === e) this.on = null;
    if (e === 'fener') { this.fener = !this.fener; snd.play('o_cakmak', .7, this.fener ? 1 : .8); this.hint(this.fener ? 'Fener yandı' : 'Fener söndü', 1.4) }
    if (e === 'kilic') { this.kilicta = !this.kilicta; snd.play('d_cek', .8, this.kilicta ? 1 : .8); this.hint(this.kilicta ? this.touch ? 'Kılıç elinde. Vur ile savur' : 'Kılıç elinde. Sol tık ya da E ile savur' : 'Kılıcını kınına koydun', 2) }
    if (e === 'bez') { snd.play('o_yosun', .6, 1.2); this.hint('Ananın başörtüsünden bir parça. Hâlâ onun gibi kokuyor', 3.4) }
    if (e === 'kolye') { snd.play('d_kolye', .8); this.hint("Duru ile Dila'nın kolyesi. Avucunda hafifçe ısınıyor", 3) } if (e === 'harita') { if (this.var.bos) this.hint('Silinmiş harita. Boş bir kâğıttan başka bir şey değil', 3); this.haritaAc?.() } this.ciz()
  }
  /* savur: vuruşun değdiği an bir kez isabet() çağrılır */
  vur() { if (!this.kilicta || this.s > 0) return false; this.s = .0001; this.deg = false; snd.play('d_sav' + (Math.random() * 2 | 0), .8, .94 + Math.random() * .12); return true }
  adim(dt, isabet) { this.k += ((this.kilicta ? 1 : 0) - this.k) * (1 - Math.exp(-dt * 11)); if (this.s > 0) { this.s += dt / SAV; if (!this.deg && this.s > .42) { this.deg = true; isabet?.() } if (this.s >= 1.25) this.s = 0 } }
  /* kolları kılıca ve sol eldeki fenere göre koyar */
  poz(J, me, saat) {
    if (this.k < .02) return; const w = this.k * (me.mantle ? Math.max(0, 1 - me.mantle.u * 9) : 1); if (w < .02) return; const u = Math.min(1, this.s), v = Math.min(1, me.v / 4), sal = Math.sin(me.ph * 6.283) * .05 * v, g = this.s > 0 ? (this.s < .16 ? this.s / .16 : this.s > 1 ? 1 - (this.s - 1) / .25 : 1) : 0, h = V(...DUR[0]), d = V(...DUR[1]); h.y += J.P[3].y - 1.24 + sal + .008 * Math.sin(saat * 2); h.z += J.P[3].z; const h1 = ara(0, u), d1 = ara(1, u); h1.y += J.P[3].y - 1.24; h1.z += J.P[3].z; h.lerp(h1, g); d.normalize().lerp(d1.normalize(), g).normalize(); this.d = d;
    uzan(J, 11, h, V(-.8, -.6, -.4), w, true); const n = V(1, 0, 0).addScaledVector(d, -d.x); if (n.lengthSq() < .06) n.set(0, 1, 0).addScaledVector(d, -d.y); n.normalize(); elCevir(J, 11, V().crossVectors(n, d), n, w); parmakla(J, 11, 1, w);
    if (this.fener) { uzan(J, 7, V(.34, J.P[3].y - .08 + sal, J.P[3].z + .36), V(.8, -.6, -.3), w, true); elCevir(J, 7, V(-.25, -.16, 1), V(-1, .12, -.25), w); parmakla(J, 7, 1, w) }
  }
  /* ağzın ucu (dünya) */
  gorunur(J, root, gorunsun) {
    const v = this.k > .25 && gorunsun && J; this.g.visible = !!v; if (!v) { this.iz.visible = false; this.izP.length = 0; return } const p = tutus(J, 11).p.applyMatrix4(root), q = new THREE.Quaternion().setFromRotationMatrix(root), d = (this.d || V(0, 1, 0)).clone().applyQuaternion(q), yan = V(1, 0, 0).applyQuaternion(q); const z = V().crossVectors(yan, d).normalize(), x = V().crossVectors(d, z); this.g.position.copy(p); this.g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(z, d, x.negate())); this.uc = p.clone().addScaledVector(d, .9);
    const o = this.izP; if (this.s > .12 && this.s < 1) { o.unshift([p.clone().addScaledVector(d, .3), this.uc.clone()]); if (o.length > this.n) o.pop() } else if (o.length) o.pop(); this.iz.visible = o.length > 2; if (this.iz.visible) { const a = this.iz.geometry.attributes.position; for (let i = 0; i < this.n; i++) { const e = o[Math.min(i, o.length - 1)]; e[0].toArray(a.array, i * 6); e[1].toArray(a.array, i * 6 + 3) } a.needsUpdate = true; this.iz.material.uniforms.k.value = 1 }
  }
  /* fenerin tutulduğu el: kılıç eldeyse sol. Kılıç çekilirken fener bir elden ötekine sıçramaz, kayarak geçer */
  el(J) { const t = Math.max(0, Math.min(1, (this.k - .2) / .6)), p = tutus(J, t < 1 ? 11 : 7).p; return t > 0 && t < 1 ? p.lerp(tutus(J, 7).p, t * t * (3 - 2 * t)) : p }
}
