// 9. ve 10. bölümün ortak parçaları: su, taş ve kiriş basamaklar, kenara tutunup çıkma, düşünce son sağlam yere dönme.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import { clamp } from './dunya.js';
import { us, tahtaGeo, ipMat } from './orman.js';
import { A9 } from './bolum3.js';
import { Sahne4 } from './bolum4.js';
import { kutle, kalpGeo } from './bolum8.js';
import { uzan } from './insan.js';
import * as snd from './ses.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), R3 = h => new THREE.Color(h), son = (h, dt) => 1 - Math.exp(-dt * h), YA = V(0, 1, 0), PI = Math.PI;
export const gecici = m => { m.gecici = 1; return m };

/* ---------- su ---------- */
const GUR = 'float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}';
/* yatay su: ak akıntının yönü ve hızı, kop köpük. Dünya konumundan desenlenir, parçalar arasında ek yeri görünmez */
export function suM({ renk = 0x2f5a62, gok = 0x9fb4bc, ak = [0, -2], kop = .5, al = .92, olcek = 1 } = {}) {
  return gecici(new THREE.ShaderMaterial({ fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, uC: { value: R3(renk) }, uG: { value: R3(gok) }, uA: { value: new THREE.Vector2(...ak) }, uK: { value: kop }, uI: { value: 1 }, uAl: { value: al }, uO: { value: olcek } }]),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>\nvarying vec3 w;uniform float uT,uK,uI,uAl,uO;uniform vec3 uC,uG;uniform vec2 uA;${GUR}
void main(){vec2 d=length(uA)>.01?normalize(uA):vec2(0.,1.),y=vec2(-d.y,d.x),q=w.xz*uO;vec2 p=vec2(dot(q,y)*1.7,dot(q,d)*.55)-vec2(0.,uT*length(uA)*.55*uO);
float a=n(p+n(p*1.7+uT*.2)*1.3),b=n(p*2.9+vec2(uT*.13,-uT*.5)),c=a*.62+b*.38;vec3 e=normalize(cameraPosition-w);float e1=n(p*2.+vec2(.35,0.))-n(p*2.-vec2(.35,0.)),e2=n(p*2.+vec2(0.,.35))-n(p*2.-vec2(0.,.35));vec3 N=normalize(vec3(e1*.55,1.,e2*.55));
float f=.03+.97*pow(1.-clamp(dot(N,e),0.,1.),4.),k=smoothstep(.60,.86,c)*uK;vec3 r=mix(uC*(.55+.75*c),uG,clamp(f,0.,.75))*uI;r=mix(r,vec3(.80,.87,.88)*uI,k);gl_FragColor=vec4(r,mix(uAl,1.,k));\n#include <fog_fragment>\n}` }))
}
/* düşey su: uv.y yukarıdan (1) aşağı (0). hizi yüksek perde, kenarları tel tel */
export function perdeM(al = .85, hiz = 1) {
  return gecici(new THREE.ShaderMaterial({ fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uT: { value: 0 }, k: { value: 1 }, uI: { value: 1 } }]),
    vertexShader: '#include <fog_pars_vertex>\nvarying vec2 u;void main(){u=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}',
    fragmentShader: `#include <fog_pars_fragment>\nvarying vec2 u;uniform float uT,k,uI;${GUR}void main(){float t=uT*${hiz.toFixed(2)},a=n(vec2(u.x*14.,u.y*3.+t*2.4))*.55+n(vec2(u.x*37.,u.y*8.+t*4.))*.45,e=smoothstep(0.,.16,u.x-(1.-a)*.10)*smoothstep(1.,.84,u.x+(1.-a)*.10);gl_FragColor=vec4(mix(vec3(.24,.40,.45),vec3(.86,.92,.93),smoothstep(.28,.74,a))*uI,e*k*${al.toFixed(2)}*(.42+.58*smoothstep(.2,.7,a)));\n#include <fog_fragment>\n}` }))
}

/* ---------- taş ve ahşap ---------- */
/* doku ölçüsü dünyaya göre: bütün taşlar aynı irilikte görünür */
export const tasUV = (g, k = .42) => { const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv; for (let i = 0; i < u.count; i++) { const a = Math.abs(n.getX(i)), b = Math.abs(n.getY(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i); a > .6 ? u.setXY(i, z * k, y * k) : b > .6 ? u.setXY(i, x * k, z * k) : u.setXY(i, x * k, y * k) } return g };
/* kenarı kırık taş kütle: kutle'nin köşeleri yer yer koparılmış hâli */
export function kirikTas(w, h, d, R, kir = .22) { const g = kutle(w, h, d, R(9), .07, HAFIF ? 3 : 6), p = g.attributes.position, S = Array.from({ length: 5 }, () => [V(R(-1, 1), R(-.9, .25), R(-1, 1)).normalize(), R(.62, .86)]); for (let i = 0; i < p.count; i++) { const v = V(p.getX(i) / w * 2, p.getY(i) / h * 2, p.getZ(i) / d * 2); for (const [n, s] of S) { const t = v.dot(n) - s * 1.35; if (t > 0) v.addScaledVector(n, -t) } if (p.getY(i) < h * .42) p.setXYZ(i, mix(p.getX(i), v.x * w / 2, kir * 3), mix(p.getY(i), v.y * h / 2, kir), mix(p.getZ(i), v.z * d / 2, kir * 3)) } g.computeVertexNormals(); return tasUV(g) }

/* ---------- basamaklı sahne ---------- */
const EK = .12, BAS = .46;
export class Basamakli extends Sahne4 {
  temel() { this.sessiz = false; /* ananın bedduası arada duyulur */ this.P = []; this.cik9 = null; this.sf = null; this.golge = 28; this.rad = 99.5; this.eE = false; this.isp = 0; this.sularM = [] }
  su(m) { this.sularM.push(m); return m }
  /* basamak: x0..x1, z0..z1, üstü y. o: kal kalınlık, cur çürük, tut kenarına tutunulur mu, var */
  ek(x0, x1, z0, z1, y, o = {}) { const p = { x0, x1, z0, z1, y, kal: .5, tut: 1, var: true, t: 0, dy: 0, v: 0, dus: 0, i: this.P.length, ...o }; this.P.push(p); if (p.m) p.m0 = p.m.position.clone(); return p }
  ust(p) { return p.y + p.dy }
  uzak(p, x, z) { return Math.hypot(Math.max(p.x0 - x, 0, x - p.x1), Math.max(p.z0 - z, 0, z - p.z1)) }
  basilan() { const { me } = this.o; if (me.fly) return null; let b = null; for (const p of this.P) if (p.var && !p.dus && this.uzak(p, me.x, me.z) < EK + .02 && Math.abs(me.y - this.ust(p)) < .2 && (!b || p.y > b.y)) b = p; return b }
  zemin(x, z, y = 99) { let g = null; for (const p of this.P) if (p.var && !p.dus && x > p.x0 - EK && x < p.x1 + EK && z > p.z0 - EK && z < p.z1 + EK) { const h = this.ust(p); if (h < y + BAS && (g === null || h > g)) g = h } return g }
  /* yüksek basamağın yanına çarpınca durur */
  yandan(me) { const fx = Math.sin(me.yaw), fz = Math.cos(me.yaw), ek9 = (v, f, a, b) => Math.abs(f) < 1e-4 ? (v < a || v > b ? [9, -9] : [-9, 9]) : f > 0 ? [(a - v) / f, (b - v) / f] : [(b - v) / f, (a - v) / f]; /* duv: öndeki taşın yüzüne uzaklık; havada bacaklar oraya girmesin */ me.duv = 9; me.duvT = me.t; for (const p of this.P) { if (!p.var || p.dus || p.gecer) continue; const h = this.ust(p), r = (me.fly ? .30 : .24) + (this.duvPay || 0); if (me.y < h - .1 && me.y + 1 > h - p.kal) { const a = ek9(me.x, fx, p.x0, p.x1), c = ek9(me.z, fz, p.z0, p.z1), n = Math.max(a[0], c[0]); if (n < Math.min(a[1], c[1]) && n > -.3 && n < me.duv) me.duv = n } if (me.y > h - BAS || me.y + 1.5 < h - p.kal || me.x < p.x0 - r || me.x > p.x1 + r || me.z < p.z0 - r || me.z > p.z1 + r) continue; const a = me.x - p.x0 + r, b = p.x1 + r - me.x, c = me.z - p.z0 + r, d = p.z1 + r - me.z, e = Math.min(a, b, c, d); if (e === a) { me.x = p.x0 - r; me.vx = Math.min(0, me.vx) } else if (e === b) { me.x = p.x1 + r; me.vx = Math.max(0, me.vx) } else if (e === c) { me.z = p.z0 - r; me.vz = Math.min(0, me.vz) } else { me.z = p.z1 + r; me.vz = Math.max(0, me.vz) } } }
  carp(me) { super.carp(me); this.yandan(me) }
  /* ellerin yetiştiği en yakın kenar: gövdenin gittiği yönde. Uzaklaşırken arkadaki kenar sayılmaz */
  tutKenar(e, alt, ust, on) {
    const { me } = this.o, v = Math.hypot(me.vx, me.vz), f = v > .7 ? [me.vx / v, me.vz / v] : [Math.sin(me.yaw), Math.cos(me.yaw)], y = this.o.bakis(), w = [Math.sin(y), Math.cos(y)]; let b = null;
    for (const p of this.P) { if (!p.var || p.dus || !p.tut) continue; const h = this.ust(p) - me.y; if (h < alt || h > ust) continue; const x = clamp(me.x, p.x0, p.x1), z = clamp(me.z, p.z0, p.z1), dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); if (d < .02 || d > e) continue; const a = (dx * f[0] + dz * f[1]) / d, c = (dx * w[0] + dz * w[1]) / d; if (a < on && !(d < .4 && c > .4 && a > -.3)) continue; b = { p, x, z, nx: dx / d, nz: dz / d, d }; e = d }
    return b
  }
  /* havadayken bir kenara yetişen eller onu tutar */
  tutun() {
    const { me } = this.o; if (!me.fly || me.tumble > 0 || me.vy > 3.6 || this.cik9 || this.t < (this.tutT || 0)) return false; const b = this.tutKenar(.72, .22, 2.05, .3); if (!b) return false; this.cikBas(b); return true
  }
  /* yerdeyken Space: önünde boyunca bir kenar varsa ona tırmanır */
  tirman9() { const { me } = this.o; if (me.fly || me.tumble > 0 || this.cik9 || this.sn || this.ge) return false; const b = this.tutKenar(.75, .55, 2.15, .6); if (!b) return false; this.cikBas(b); return true }
  cikBas(b) { const { me, env } = this.o; this.cik9 = { ...b, u: 0, a: V(me.x, me.y, me.z), h: this.ust(b.p) - me.y }; this.cik9.s = clamp(this.cik9.h / 1.6, .62, 1.15); this.tutar = true; me.fly = false; me.vx = me.vy = me.vz = 0; if (env.kilicta) env.kullan(1); snd.play('adim_tas2', .8, .85); if (b.p.cur && !b.p.t) this.catla(b.p); this.cikPoz() }
  /* gövde pozu: insan.js'teki tırmanış, eller kenarda, diz tepede */
  cikPoz() { const { me } = this.o, C = this.cik9; me.mantle = { u: Math.min(1, C.u), tepe: this.ust(C.p) - me.y, on: (C.x - me.x) * C.nx + (C.z - me.z) * C.nz } }
  /* tutunulan ya da az önce çıkılan taş hemen çökmez */
  tutulu(p) { return this.cik9?.p === p || this.cikS?.p === p && this.t - this.cikS.t < .9 }
  cikAdim(dt) {
    const { me } = this.o, C = this.cik9, p = C.p, y = this.ust(p), er = wrap(Math.atan2(C.nx, C.nz) - me.yaw); me.yaw += er * son(26, dt); /* önce kenara döner, sonra uzanır */ C.u += dt / (C.s * (1 + .1 * this.o.stone())) * us(.1, .75, Math.cos(er)); const u = Math.min(1, C.u), ex = C.x - C.nx * (.36 + (this.duvPay || 0)), ez = C.z - C.nz * (.36 + (this.duvPay || 0)), k = us(0, .2, u), q = us(.57, .95, u), ic = .34, x1 = clamp(C.x + C.nx * ic, p.x0 + .15, p.x1 - .15), z1 = clamp(C.z + C.nz * ic, p.z0 + .15, p.z1 - .15); me.y = mix(mix(C.a.y, Math.max(C.a.y, y - 1.72), k), y, us(.13, .68, u)); me.x = mix(mix(C.a.x, ex, k), x1, q); me.z = mix(mix(C.a.z, ez, k), z1, q); me.v = 0; me.air *= 1 - son(20, dt); me.crouch = 0; this.cikPoz();
    if (u >= 1) { this.cikS = { p, t: this.t }; this.cik9 = null; this.tutar = false; me.mantle = null; me.y = y; me.fly = false; this.tutT = this.t + .15; snd.play('adim_tas1', .7) }
  }
  tutAdim(dt, ix, iy, zip, E) { this.o.env.adim(dt); if (this.cik9) this.cikAdim(dt); this.herKare?.(dt) }
  /* çürük kiriş: basınca çatlar, süre dolunca düşer */
  catla(p) { p.t = .001; snd.play('o_catla', .9, rnd(.9, 1.1)); this.soyle('cur', 'Bu kiriş çürük, üstünde durma!', 2.6) }
  basamaklar(dt) {
    const { me, puff, hint } = this.o, b = this.basilan(); if (b?.cur && !b.t) this.catla(b); if (b && !b.cur && !b.gez) { /* kenarın dibine değil, koşup atlayacak kadar içeriye */ const ic = (v, a, c, m) => { const k = Math.min(m, (c - a) / 2); return clamp(v, a + k, c - k) }; let x = ic(me.x, b.x0, b.x1, 1.1), z = ic(me.z, b.z0, b.z1, 1.1); if (this.dolu?.(x, this.ust(b) + .9, z)) { x = ic(me.x, b.x0, b.x1, .3); z = ic(me.z, b.z0, b.z1, .3) } this.sf = [x, z, this.ust(b), me.yaw]; this.sfP = b }
    for (const p of this.P) { if (!p.cur || !p.t || !p.var) continue; if (!p.dus) { if (p === b || p.t < .4) p.t += dt; p.dy = -.05 * Math.min(1, p.t * 2) + (p.t > .8 ? .012 * Math.sin(this.t * 55) : 0); if (p === b && p.t > .5 && Math.random() < dt * 9) puff(V(me.x, me.y - .1, me.z), 2, .5, 0x4a3b28, 7, .7); if (p.t > (p.sure || 1.7)) { p.dus = .001; p.v = -.3; snd.play('o_kir', .9, rnd(.9, 1.1)); puff(V((p.x0 + p.x1) / 2, p.y, (p.z0 + p.z1) / 2), 18, 1.5, 0x4a3b28, 8, .8) } } else { p.dus += dt; p.v -= 13 * dt; p.dy += p.v * dt; if (p.y + p.dy < (this.suY ?? -40) - 3) { if (p.var) this.suSic?.((p.x0 + p.x1) / 2, (p.z0 + p.z1) / 2, 1); p.var = false } } if (p.m) { p.m.position.copy(p.m0); p.m.position.y += p.dy; p.m.rotation.z = p.dus * .5; p.m.rotation.x = p.dus * .3; p.m.visible = p.var } }
    /* kiriş düştü ama oyuncu geride kaldıysa: bir süre sonra yeniden denesin */ if (this.P.some(p => p.cur && !p.var && p.sira && this.sfP && this.sfP.sira !== undefined && this.sfP.sira < p.sira) && b && !b.cur) { this.bekT = (this.bekT || 0) + dt; if (this.bekT > 2.2) { this.bekT = 0; this.o.karart(() => { this.yenileCuruk(); hint('Kiriş düşmüştü. Bu kez üstünde durmadan geç', 3) }) } } else this.bekT = 0
  }
  yenileCuruk() { for (const p of this.P) if (p.cur) { Object.assign(p, { var: true, t: 0, dy: 0, v: 0, dus: 0 }); if (p.m) { p.m.position.copy(p.m0); p.m.rotation.set(0, 0, 0); p.m.visible = true } } }
  /* son sağlam yere döner */
  geri(yer, yazi, is) { const { me } = this.o; if (this.ge) return; this.ge = 1; this.o.karart(() => { this.ge = 0; this.cik9 = null; me.mantle = null; this.tutar = false; this.o.tasla(A9.dus * .7); this.yenileCuruk(); Object.assign(me, { x: yer[0], z: yer[1], vx: 0, vy: 0, vz: 0, fly: false, tumble: 0 }); me.y = yer[2] ?? this.zemin(yer[0], yer[1]) ?? me.y; if (yer[3] !== undefined) { me.yaw = yer[3]; this.o.bak(yer[3]) } is?.(); if (yazi) this.o.hint(yazi, 3.4) }) }
  /* basılı tutup dolan iş */
  kalpKoy(x, y, z) { const e = new THREE.Mesh(this.kgeo ||= kalpGeo(), this.kM ||= gecici(new THREE.MeshStandardMaterial({ map: this.B.T.kaya, color: 0xff4a26, emissive: 0xd8300e, emissiveIntensity: .55, roughness: .5 }))); e.scale.setScalar(.62); e.position.set(x, y + .8, z); e.castShadow = true; this.g.add(e); this.kt.push({ e, x, y, z }) }
  kalpler() { const { me, hint, puff } = this.o; for (const k of this.kt) if (!k.al) { k.e.position.y = k.y + .82 + .06 * Math.sin(this.t * 2 + k.x); k.e.rotation.y = this.t * .8; if (Math.hypot(me.x - k.x, me.z - k.z) < .85 && Math.abs(me.y - k.y) < 1.2) { k.al = 1; k.e.visible = false; this.o.kalpTas(); snd.play('kalp_al', .8); puff(V(k.x, k.y + .8, k.z), 22, 1.8, 0xff7a40, 1, 1); hint('Kalp taşı buldun, taşın geriledi', 2.4) } } }
  tut(ad, E, dt, sn, yon) { const { me } = this.o; if (!E) { this.tt = null; return false } if (this.tt?.ad !== ad) this.tt = { ad, u: 0 }; if (this.tt.bit) return false; this.elde = 1; me.vx = me.vz = 0; if (yon) me.yaw += wrap(Math.atan2(yon.x - me.x, yon.z - me.z) - me.yaw) * son(9, dt); this.tt.u += dt / sn; if (this.tt.u >= 1) { this.tt.bit = 1; return true } return false }
  /* sıradaki iş ekranda ara ara yinelenir */
  anlat(dt, s) { if (s !== this.anS) { this.anS = s; this.anT = .8 } if ((this.anT -= dt) < 0 && !this.mes && !this.o.ipucuVar()) { this.anT = 15; this.o.hint(s, 4.6) } }
  sahne(ad, ek = {}) { const { me, env } = this.o; me.vx = me.vz = me.v = 0; if (env.kilicta && !ek.kilic) env.kullan(1); env.kilit = 1; this.tt = null; this.cik9 = null; me.mantle = null; this.tutar = false; this.sn = { ad, t: 0, x: me.x, y: me.y, z: me.z, yaw: me.yaw, ...ek }; this.o.bolumModu('sahne9'); this.o.snap() }
  bitir() { this.sn = null; this.o.env.kilit = 0; this.o.bolumModu('oyun'); this.o.snap() }
  yuru(dt, x, z, v = 1.3) { const { me } = this.o, dx = x - me.x, dz = z - me.z, d = Math.hypot(dx, dz); if (d < .07) { this.o.yurudu(dt, 0); return true } me.yaw += wrap(Math.atan2(dx, dz) - me.yaw) * son(6, dt); me.x += dx / d * Math.min(d, v * dt); me.z += dz / d * Math.min(d, v * dt); this.o.yurudu(dt, v); return false }
  /* ortak aksiyon müziği, her karede çağrılır (ciz): tur 'aksiyon' | 'gizli' | null, sakin: aksiyon yokken çalan. Aksiyon bitince birkaç saniye sürer, sonra yumuşakça sakine döner; söz sürerken ses.js kendisi kısar. Dosyalar: snd.paket(snd.AKS_MUZ) */
  aksiyon(dt, tur, sakin = null) { const G = { aksiyon: .30, gizli: .30 }; if (tur && (tur === 'aksiyon' || this.akS !== 'aksiyon' || !(this.akT > 0))) { this.akS = tur; this.akT = 3.5 } else if (this.akT > 0) this.akT -= dt; else this.akS = null; this.muz = this.akS ? 'mz_' + this.akS : sakin; this.mG = this.akS ? G[this.akS] : .2 }
  don(dt, a, h = 5) { this.o.me.yaw += wrap(a - this.o.me.yaw) * son(h, dt) }
  /* dünya noktası oyuncunun yerel ölçüsüne */
  yerel9(p) { const { me } = this.o; return p.clone().sub(V(me.x, me.y, me.z)).applyAxisAngle(YA, -me.yaw) }
  poz(J) { super.poz(J) }
  ciz(dt, saat, mode, J, root) { super.ciz(dt, saat, mode, J, root); for (const m of this.sularM) m.uniforms.uT.value = saat }
}

/* ---------- ipler: iki nokta arası gergin ya da sarkan, tek ağda ---------- */
export class IpAgi {
  constructor(g, n, mat = ipMat) { this.e = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, HAFIF ? 5 : 7, 1), mat, n); this.e.frustumCulled = false; this.e.castShadow = true; g.add(this.e); this.n = n; this.c = 0; this.M = new THREE.Matrix4(); this.Q = new THREE.Quaternion(); this.a = V(); this.b = V(); this.s = V() }
  bas() { this.c = 0 }
  kos(A, B, r) { if (this.c >= this.n) return; const l = this.a.copy(B).sub(A).length() || 1e-3; this.Q.setFromUnitVectors(YA, this.a.divideScalar(l)); this.e.setMatrixAt(this.c++, this.M.compose(this.b.copy(A).add(B).multiplyScalar(.5), this.Q, this.s.set(r, l * 1.02, r))) }
  sark(A, B, r, s, n = 8) { let p = A; for (let i = 1; i <= n; i++) { const t = i / n, q = V().lerpVectors(A, B, t); q.y -= s * 4 * t * (1 - t); this.kos(p, q, r); p = q } }
  bit() { this.e.count = this.c; this.e.instanceMatrix.needsUpdate = true }
}
export const kalasGeo = (x, y, z, R) => tahtaGeo(x, y, z, R, .03);
