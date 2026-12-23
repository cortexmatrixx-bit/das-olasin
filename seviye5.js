// 5. seviye, Yer Yarılsın: ananı sırtına al, yükselen lavdan zirveye kaçır. Yarıklar açılmadan yer kızarır.
import * as THREE from 'three';
import { N, HALF, clamp } from './dunya.js';
import { karYagan, alevMat } from './kar.js';
import * as snd from './ses.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), us = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) };
/* ayar: tas taşlaşma hızı, lav lavın yükselişi (m/sn), ara yarıklar arası süre, uyar kızarma süresi, acik açık kaldığı süre, can yarığın götürdüğü can */
export const A5 = { tas: 1 / 70, lav: .132, ara: [5, 7.8], uyar: 1.9, acik: 2.5, can: .24, kolay: 1 };
export const SOZLER5 = { ses: 'ana5', son: 15.75, cevap: { i: 2, sure: 3, yazi: 'Bırakmam ana! Ya beraber, ya hiç.' }, satir: [
  [[0, 'Kızınca, yer yarılsın derdim.'], [2.77, 'Bak, yarıldı işte.']],
  [[5.3, 'Beni bırak yavrum.'], [6.62, 'Sen kaç, kurtul.']],
  [[8.36, 'Bırakmıyor musun?'], [9.6, 'Hiç söz dinlemezdin.'], [12.05, 'İyi ki yine dinlemedin.']],
  [[13.53, 'Hadi o zaman, durma, yukarı çık!']]] };
/* oyunun sonu, zirvede. TURKU: türkünün başladığı an, SAZ: sazın girdiği an (türkünün 6,5. saniyesi), BITIS: türkünün bittiği an */
export const TURKU = 5.5, SAZ = 12, BITIS = 26.1;
export const SOZLER9 = { ses: 'ana9', son: 10.68, satir: [
  [[0, 'Küçükken ben seni taşırdım.'], [2.24, 'Şimdi sen beni taşıdın.']],
  [[4.08, 'Hakkım sana helal olsun yavrum.']],
  [[6.42, 'Bir daha ağzımdan taş çıkmasın.'], [8.58, 'Can olasın, hep var olasın.']]] };
const KAT5 = [{ r: 51, a: 2.5, g: 6.4, h: 3.6 }, { r: 40.5, a: .1, g: 5.4, h: 4 }, { r: 30, a: 3.4, g: 4.8, h: 4.2 }, { r: 19, a: 1.0, g: 4.2, h: 4 }], CA = .52, YARIK = 5, SEG = 18;
/* ufka kadar lav. sog 1 olunca taşlaşır */
export function lavDeniz(U) {
  const lU = { tN: U.tN, uT: U.uT, sog: { value: 0 }, sis: { value: new THREE.Color(0x3c150c) } };
  const e = new THREE.Mesh(new THREE.CircleGeometry(420, 72).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: lU, vertexShader: 'varying vec3 w;varying float d;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;vec4 v=viewMatrix*q;d=length(v.xyz);gl_Position=projectionMatrix*v;}',
      fragmentShader: `precision highp float;precision highp sampler3D;varying vec3 w;varying float d;uniform sampler3D tN;uniform float uT,sog;uniform vec3 sis;float f(vec3 p){return texture(tN,p*.125).r;}float g(vec3 p){return texture(tN,p*.125).g;}
void main(){float z=uT*(1.-sog*.96);vec2 p=w.xz;vec2 a=vec2(f(vec3(p*.22,z*.10)),f(vec3(p*.22+9.,z*.10)))-.5;vec2 q=p*.42+a*3.2+vec2(z*.06,z*.035);float uz=smoothstep(25.,110.,d);float n=f(vec3(q,z*.05)),m=mix(g(vec3(q*2.3,z*.09+4.)),.5,uz);float cr=1.-smoothstep(.0,.085,abs(g(vec3(q*1.25,3.+z*.03))-.5));float cr2=1.-smoothstep(.0,.06,abs(g(vec3(q*2.9,8.+z*.05))-.5));float s=smoothstep(.40,.66,n*.72+m*.28);float isi=clamp(cr*1.0+cr2*.42*(1.-uz)+(1.-s)*.55,0.,1.4)*(1.-sog)*(1.-.45*uz);
vec3 kab=mix(vec3(.030,.018,.016),vec3(.085,.050,.040),m)*(1.+sog);vec3 c=kab+vec3(2.5,.50,.045)*isi*isi+vec3(1.9,1.15,.28)*pow(clamp(isi-.45,0.,1.),2.)*1.6;c=mix(c,vec3(.40,.095,.022)*(1.-sog)+kab*sog,smoothstep(40.,160.,d)*.8);c=mix(c,mix(sis,vec3(.50,.125,.04),.8*(1.-sog)),1.-exp(-d*d*.00006));gl_FragColor=vec4(c,1.);}` })); e.frustumCulled = false; return { e, U: lU };
}
export class Yar {
  constructor(o) { this.o = o; this.kurulu = false; this.faz = ''; this.lavY = -2; this.yar = [] }
  hazirla() {
    if (this.kurulu) return; this.kurulu = true; const { scene, U } = this.o, g = this.g = new THREE.Group(); scene.add(g);
    /* lav: akan kabuk, altından ışıyan sıcak damarlar. sog 1 olunca taşlaşır */
    { const l = lavDeniz(U); this.lU = l.U; this.lav = l.e } g.add(this.lav);
    this.kul = karYagan(3600); this.kul.U.uR.value.setRGB(.17, .13, .12); scene.add(this.kul); this.kor = karYagan(900); this.kor.U.uR.value.setRGB(3.4, 1.0, .16); this.kor.material.blending = THREE.AdditiveBlending; scene.add(this.kor);
    /* yer yarıkları: araziye serilen şerit, ortası ateş */
    this.yar = Array.from({ length: YARIK }, () => { const G = new THREE.PlaneGeometry(1, 1, SEG, 4), m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3, uniforms: { tN: U.tN, uT: U.uT, isi: { value: 0 }, ac: { value: 0 }, sn: { value: 0 }, f: { value: rnd(9) } }, vertexShader: 'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D tN;uniform float uT,isi,ac,sn,f;void main(){float n=texture(tN,vec3(u.x*.55+f,.3,f)).r-.5,m=texture(tN,vec3(u.x*2.1+f,u.y*.3,f)).r-.5;float y=u.y+n*1.5+m*.5;float en=(.05+.46*ac)*(1.-pow(abs(u.x),3.));float k=smoothstep(en+.07,en-.03,abs(y));float ic=smoothstep(en,.0,abs(y));float hl=exp(-abs(y)*3.6)*(1.-u.x*u.x)*smoothstep(1.,.6,abs(u.y));float t=.82+.18*sin(uT*17.+u.x*7.);vec3 c=vec3(2.6,.52,.05)*hl*isi*t*.75;vec3 yr=mix(vec3(.02,.012,.01),mix(vec3(2.6,.55,.05),vec3(4.2,2.5,.7),ic),clamp(isi*(.35+ac),0.,1.));c=mix(c,yr,k);float a=max(k,clamp(hl*isi*.85,0.,1.))*(1.-sn);gl_FragColor=vec4(c,a);}` }), e = new THREE.Mesh(G, m); e.frustumCulled = false; e.renderOrder = 1; e.visible = false; g.add(e); const al = Array.from({ length: 5 }, () => { const a = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), alevMat(U)); a.frustumCulled = false; a.renderOrder = 4; a.visible = false; g.add(a); return a }); return { e, m, al, t: 99 } });
    this.isik = V(0, -99, 0); this.kizgin = new THREE.MeshStandardMaterial({ color: 0x1a0f0c, roughness: .9, emissive: 0xff4a10, emissiveIntensity: 1.1 });
  }
  goster(v) { if (!this.kurulu) return; this.g.visible = this.kul.visible = this.kor.visible = v }
  kapat() { this.goster(false); this.faz = ''; snd.level('ates', 0); for (const y of this.yar) { y.t = 99; y.e.visible = false; for (const a of y.al) a.visible = false } }
  kur() {
    const { W, me, s2 } = this.o; this.hazirla(); this.goster(true); this.faz = 'dag'; W.base(true, { kat: KAT5, kay: 57 }); for (let i = 0; i < W.H.length; i++) W.push(i); W.relax(400000); W.box = [0, 0, N - 1, N - 1]; W.fine(); W.crowd(230, 53); W.duz();
    const C = { x: Math.round(Math.cos(CA) * 66), z: Math.round(Math.sin(CA) * 66) }; W.koyDuz(C.x, C.z, 12.5); s2.yerles(C, CA); W.engel = [...s2.kati, [C.x, C.z, 0, 1]]; W.hedef = null; W.route(); this.yon = Math.atan2(C.x, C.z); for (const s of W.st) { s.n = ''; s.mine = false }
    const m = V(Math.cos(CA), 0, Math.sin(CA)); Object.assign(me, { x: C.x + m.x * 3.3 - m.z * .5, z: C.z + m.z * 3.3 + m.x * .5, yaw: this.yon }); me.y = W.h(me.x, me.z); this.yol = W.path(C.x - m.x * 11, C.z - m.z * 11, 420); W.kalpler(C.x - m.x * 11, C.z - m.z * 11, 0);
    this.lavY = this.lav0 = s2.y - 3.2; this.lU.sog.value = 0; this.t = 0; this.yT = 9; this.dedi = {}; this.son = 0; this.hizi = 0; for (const y of this.yar) y.t = 99; W.dirty = true;
  }
  /* yarık: yolun önünde, yola dik */
  yarikAc(x, z, dx, dz, boy = 7.5) {
    const { W } = this.o, y = this.yar.find(q => q.t > 20); if (!y) return null; const l = Math.hypot(dx, dz) || 1, tx = -dz / l, tz = dx / l, p = y.e.geometry.attributes.position; y.t = 0; y.x = x; y.z = z; y.tx = tx; y.tz = tz; y.boy = boy; y.vur = 0; y.m.uniforms.f.value = rnd(9);
    for (let j = 0; j < 5; j++) for (let i = 0; i <= SEG; i++) { const a = (i / SEG - .5) * boy, b = (j / 4 - .5) * 2.6, X = x + tx * a + tz * b, Z = z + tz * a - tx * b; p.setXYZ(j * (SEG + 1) + i, X, W.h(X, Z) + .06, Z) } p.needsUpdate = true; y.e.visible = true; y.al.forEach((a, i) => { const q = (i - 2) / 2.5 * boy * .42, X = x + tx * q, Z = z + tz * q; a.position.set(X, W.h(X, Z) - .1, Z) }); y.y = W.h(x, z); snd.play('kaya', .8, .55); return y;
  }
  /* bu nokta açık (ya da açılmak üzere olan) yarıkta mı */
  yarikta(x, z, pay = .62) { for (const y of this.yar) if (y.t < A5.uyar + A5.acik) { const p = x - y.x, q = z - y.z, a = p * y.tx + q * y.tz, b = p * y.tz - q * y.tx; if (Math.abs(a) < y.boy * .47 && Math.abs(b) < pay) return y } return null }
  hiz() { return this.koyde ? 0 : A5.tas * A5.kolay }
  adim(dt) {
    const { W, me, hint, puff, touch, tumble, petrify, sars, s2 } = this.o; this.t += dt; s2.carp(me); this.koyde = Math.hypot(me.x - s2.C.x, me.z - s2.C.z) < 7;
    /* lav: geride kalırsan yavaşlar, çok öndeysen hızlanır, ama durmaz */
    const ar = this.ara = me.y - this.lavY, v = A5.lav * A5.kolay * mix(.3, 1.5, clamp((ar - 2) / 15)) * us(2, 9, this.t); this.lavY += v * dt; if (!this.dedi.l && this.t > 5) { this.dedi.l = 1; hint('Lav yükseliyor! Zirveye çık', 3) }
    if (ar < 3.2 && (this.uy = (this.uy || 0) - dt) <= 0) { this.uy = 6; hint('Lav ayağının dibinde, koş!', 1.8) } if (ar < .22) { for (let i = 0; i < 3; i++) puff(V(me.x, me.y + .3 + i * .4, me.z), 40, 2.6, 0xff7a20, 4, 1); petrify('Lav seni yakaladı.'); return }
    /* yarıklar */
    if ((this.yT -= dt) <= 0 && !this.koyde && Math.hypot(me.x - W.peak.x, me.z - W.peak.z) > 9) { this.yT = rnd(...A5.ara) * mix(1.15, .8, clamp(me.y / W.peak.h)); const P = W.path(me.x, me.z, 14), i = Math.min(P.length - 2, Math.round(clamp(me.v, 1.5, 5) * 1.05) + 3); if (i > 2) { const [x, z] = P[i], [a, b] = P[i + 1]; if (Math.hypot(...W.grad(x, z, 1)) < 1.3) { this.yarikAc(x, z, a - P[i - 1][0], b - P[i - 1][1]); if ((this.dedi.y = (this.dedi.y || 0) + 1) < 4) hint(touch ? 'Yer kızardı, yarılacak! Üstünden zıpla' : 'Yer kızardı, yarılacak! Space ile üstünden zıpla', 2.2) } } }
    for (const y of this.yar) if (y.t >= A5.uyar && y.t < A5.uyar + A5.acik && !y.vur && !me.fly && me.tumble <= 0 && !me.mantle && this.yarikta(me.x, me.z, .5) === y) { y.vur = 1; const b = (me.x - y.x) * y.tz - (me.z - y.z) * y.tx, s = b < 0 ? -1 : 1; tumble(y.tz * s, -y.tx * s, .07, 'Yarığa bastın, yandın!', A5.can, 'Canın bitti, yarık seni yaktı.'); puff(V(me.x, me.y + .3, me.z), 50, 3, 0xff8a30, 3, 1) }
    if (Math.hypot(me.x - W.peak.x, me.z - W.peak.z) < 14 && !this.dedi.z) { this.dedi.z = 1; hint('Zirve göründü! Ananı ortadaki düzlüğe götür', 3.5) }
    if (Math.hypot(me.x - W.ev.cx, me.z - W.ev.cz) < 3.2 && !me.fly && me.tumble <= 0) this.o.bitis();
  }
  ciz(dt, saat, mode, kam, uPx) {
    if (!this.kurulu) return; const { me, gust, W } = this.o, sog = this.lU.sog.value; this.lav.position.y = this.lavY; this.lU.sis.value.copy(this.o.scene.fog.color); this.o.U.uLavY.value = this.lavY; const T = clamp(gust.k);
    for (const [K, vy, k] of [[this.kul, -.8, .55 * (1 - sog)], [this.kor, 1.6, .75 * (1 - sog)]]) { const U = K.U, r = V(.9 + gust.x * 6 * T, vy, .5 + gust.z * 6 * T); U.uT.value = saat; U.uO.value.addScaledVector(r, dt); U.uH.value.copy(r).sub(kam.hiz); U.uPx.value = uPx; U.uAm.value = k; K.visible = k > .02 }
    let en = 1e9; this.isik.set(0, -99, 0); for (const y of this.yar) { const o = y.t; y.t += dt; const u = y.m.uniforms, A = A5.uyar, B = A + A5.acik, ac = us(A, A + .18, y.t) * us(B + .5, B, y.t); y.e.visible = y.t < B + 7; if (!y.e.visible) { for (const a of y.al) a.visible = false; continue } u.isi.value = Math.max(us(0, A, y.t) * us(B + 3, B, y.t), 0) * (.7 + .3 * Math.sin(saat * (8 + 10 * clamp(y.t / A)))); u.ac.value = ac; u.sn.value = us(B + 4, B + 7, y.t); if (o < A && y.t >= A) { const d = Math.hypot(y.x - me.x, y.z - me.z); snd.play('gok_crack_tail_a', clamp(1.1 - d / 30, .1, .9), .6); snd.tasSesi('vurus', d, 0, 1.2, .7); if (d < 16) this.o.sars(.28 * (1 - d / 16)); for (let i = -2; i <= 2; i++) this.o.puff(V(y.x + y.tx * i * 1.3, y.y + .3, y.z + y.tz * i * 1.3), 16, 3.6, i & 1 ? 0xff7a20 : 0x4a3a34, 7, 1) }
      y.al.forEach((a, i) => { a.visible = ac > .02; a.material.uniforms.k.value = ac * (.8 + .2 * Math.sin(saat * 9 + i)); a.scale.set(1.25 * ac, (2.0 + .5 * Math.sin(saat * 7 + i * 2)) * ac, 1) }); const d = Math.hypot(y.x - me.x, y.z - me.z); if (y.t < B && d < en) { en = d; this.isik.set(y.x, y.y + 1.1, y.z); this.isikG = 26 * u.isi.value } }
    if (this.isik.y < -50) { this.isikG = 0 } snd.level('ates', mode === 'harita' ? 0 : (1 - sog) * clamp(.12 + .7 * clamp(1 - (me.y - this.lavY) / 14))); if (mode === 'oyun') snd.level('taslasma_dongu', .16 + .55 * clamp(1 - (me.y - this.lavY - 1) / 10), 380);
  }
}
