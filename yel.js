// Yel Devi (10. bölüm): dönen rüzgârın topladığı taşlardan bir gövde. Her taş kendi yerine yayla çekilir, bu yüzden vururken savrulur, yorulunca dağılır.
// Dövüşün kuralları bolum10.js'te durur, burada yalnız duruşlar ve çizim vardır.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import { rasgele } from './orman.js';
import { kucukTas, kalpGeo } from './bolum8.js';
import { clamp } from './dunya.js';
import { V, YA, PI, wrap, son } from './yapi9.js';
/* duruş: l sol el, r sağ el (yerel), e öne eğilme, y yerden yükseklik, a gövdenin açılması (içindeki kalp görünür) */
const D = {
  dur: { l: [1.55, 1.35, .7], r: [-1.55, 1.35, .7], e: .10, y: .35, a: 0 },
  kaldir: { l: [1.5, 1.7, .5], r: [-.95, 4.9, .3], e: -.25, y: .5, a: 0 },
  vur: { l: [1.7, 1.2, -.3], r: [-.1, .42, 4.2], e: .85, y: 0, a: .1 },
  kur: { l: [2.0, 1.9, -1.3], r: [-2.6, 1.5, -.5], e: .15, y: .1, a: 0 },
  savur: { l: [2.5, 1.35, -.6], r: [-3.6, 1.15, 1.1], e: .30, y: 0, a: .1 },
  at: { l: [1.5, 1.6, .8], r: [-1.3, 4.0, -.9], e: -.10, y: .5, a: 0 },
  attir: { l: [1.4, 1.2, -.4], r: [-.6, 2.6, 2.1], e: .35, y: .4, a: 0 },
  kas: { l: [2.9, 3.9, .2], r: [-2.9, 3.9, .2], e: -.15, y: 1.1, a: .15 },
  cok: { l: [1.25, .35, 1.1], r: [-1.2, .30, 1.2], e: .75, y: -.25, a: 1 }
};
const DZ = o => [...o.l, ...o.r, o.e, o.y, o.a], MX = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), T = V(), A = V(), BB = V();
export class YelDevi {
  constructor(g, kaya) {
    const R = rasgele(77), G = this.G = new THREE.Group(); g.add(G); this.pos = V(); this.yaw = 0; this.C = DZ(D.dur); this.don = 0; this.sars = 0; this.var = 1; this.S = []; const ek = (r, n, k0, k1, f) => { for (let i = 0; i < n; i++) this.S.push({ r, i, t: (i + .5) / n, k: R(k0, k1), p: V(R(-6, 6), R(-2, 5), R(-6, 6)), v: V(), o: V(R(-1, 1), R(-1, 1), R(-1, 1)), d: V(R(6), R(6), R(6)), w: R(-.8, .8), f: R(6.28), ...f?.(i) }) }, h = HAFIF ? .62 : 1, N = n => Math.round(n * h);
    ek('g', N(34), .30, .56); ek('o', N(12), .34, .50); ek('b', 7, .20, .34); for (const s of [1, -1]) { ek('k', N(14), .20, .32, () => ({ s })); ek('y', 7, .30, .46, () => ({ s })) } ek('t', N(26), .05, .14);
    this.mat = new THREE.MeshStandardMaterial({ map: kaya, bumpMap: HAFIF ? null : kaya, bumpScale: 2, color: 0xc4b6a4, roughness: .9 }); this.mat.gecici = 1; const e = this.e = new THREE.InstancedMesh(kucukTas(), this.mat, this.S.length); e.castShadow = e.receiveShadow = true; e.frustumCulled = false; G.add(e);
    /* gövdeyi taşıyan hortum: tozlu, saydam */ this.hM = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: { value: 0 }, k: { value: 1 }, c: { value: new THREE.Color(0xb7a48e) } }, vertexShader: 'varying vec2 v;varying float f;uniform float uT;void main(){v=uv;vec3 q=position;q.x+=.22*sin(uT*2.1+q.y*1.4)*q.y*.35;q.z+=.22*cos(uT*1.7+q.y*1.2)*q.y*.35;vec4 p=modelViewMatrix*vec4(q,1.);f=abs(normalize(normalMatrix*normal).z);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec2 v;varying float f;uniform float uT,k;uniform vec3 c;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),g=fract(p);g=g*g*(3.-2.*g);return mix(mix(h(i),h(i+vec2(1.,0.)),g.x),mix(h(i+vec2(0.,1.)),h(i+1.),g.x),g.y);}float m(float x,float y){float a=fract(x);return mix(n(vec2(a*14.,y)),n(vec2((a-1.)*14.,y)),smoothstep(.8,1.,a));}void main(){float x=v.x+uT*.55-v.y*.9,a=m(x,v.y*9.-uT*1.2)*.6+m(x*2.,v.y*20.-uT*2.)*.4;a=smoothstep(.38,.85,a);gl_FragColor=vec4(c*(.75+.5*a),a*k*.42*smoothstep(0.,.10,v.y)*smoothstep(1.,.6,v.y)*smoothstep(0.,.55,f));}' }); this.hM.gecici = 1; const P = []; for (let i = 0; i <= 14; i++) { const t = i / 14; P.push(new THREE.Vector2(.45 + 1.5 * Math.pow(t, 1.5) + .5 * Math.exp(-t * 14), t * 4.6)) } this.h = new THREE.Mesh(new THREE.LatheGeometry(P, 28), this.hM); this.h.renderOrder = 4; G.add(this.h);
    /* içindeki kalp taşı ve gözler */ this.kM = new THREE.MeshStandardMaterial({ color: 0xff4a26, emissive: 0xff3a10, emissiveIntensity: .7, roughness: .4 }); this.kM.gecici = 1; this.kalp = new THREE.Mesh(kalpGeo(), this.kM); G.add(this.kalp); this.gM = new THREE.MeshBasicMaterial({ color: 0xffb060, fog: false }); this.gM.gecici = 1; this.goz = [1, -1].map(s => { const q = new THREE.Mesh(new THREE.SphereGeometry(.075, 10, 8), this.gM); q.scale.set(1.5, .7, .7); q.rotation.z = s * .35; q.userData.s = s; G.add(q); return q }); this.adim(.01, 0, 'dur'); this.yerles()
  }
  yerles() { for (const s of this.S) s.p.copy(s.h) }
  donus(dt, x, z, h) { const a = wrap(Math.atan2(x - this.pos.x, z - this.pos.z) - this.yaw); this.yaw += clamp(a, -h * dt, h * dt); return Math.abs(a) }
  dunya(p) { return p.applyAxisAngle(YA, this.yaw).add(this.pos) }
  /* ad: duruş, hiz: oraya varma çabukluğu, sv: savuruşun dönüşü, dg: 0..1 dağılma (doğuş ve ölüm) */
  adim(dt, saat, ad, hiz = 5, sv = 0, dg = 0) {
    const C = this.C, H = DZ(D[ad]), k = son(hiz, dt); for (let i = 0; i < H.length; i++) C[i] += (H[i] - C[i]) * k; this.sars = Math.max(0, this.sars - dt); this.don += dt * (1.5 + 1.2 * (ad === 'kas' ? 1 : 0)); const [lx, ly, lz, rx, ry, rz, e, y0, ac] = C, eg = y => e * y * y * .13, ss = Math.sin, cc = Math.cos, yk = 10 + hiz * .9, sr = this.sars > 0 ? .16 * ss(this.sars * 46) : 0, q = V(); this.el = [V(lx, ly + y0, lz), V(rx, ry + y0, rz)].map(p => p.applyAxisAngle(YA, sv)); const om = [1, -1].map(s => V(s * 1.05, 3.05 + y0 * .8 - ac * .75, eg(3.05) - ac * .1).applyAxisAngle(YA, sv * .5)), M = this.e; let n = 0;
    for (const s of this.S) {
      const t = s.t; if (s.r === 'g') { const a = this.don * (1.15 - .5 * t) + s.i * 2.4, r = (.30 + .62 * ss(PI * (.14 + .66 * t))) * (1 + ac * .55), y = .35 + 2.6 * t * (1 - ac * .26) + y0; T.set(cc(a) * r, y + .06 * ss(saat * 2 + s.f), ss(a) * r * .8 + eg(y)); if (ac > .3 && T.z > eg(y) + .1 && Math.abs(y - 1.75) < .75) T.x += Math.sign(T.x || 1) * .55 * ac }
      else if (s.r === 'o') { const u = s.i & 1 ? 0 : 1; T.copy(om[u]).add(A.copy(s.o).multiplyScalar(.36)); T.y += .1 } else if (s.r === 'b') { const a = s.i / 6 * 6.28; T.set(s.i === 6 ? 0 : cc(a) * .26, 3.72 + y0 * .8 - ac * 1.0 + (s.i === 6 ? .22 : .16 * ss(a)), eg(3.7) + .02 - .10 * (s.i & 1)) }
      else if (s.r === 'k') { const j = s.s > 0 ? 0 : 1, U = om[j], F = this.el[j]; A.copy(U).add(F).multiplyScalar(.5); A.x += s.s * .5; A.y -= .25; T.copy(U).multiplyScalar((1 - t) * (1 - t)).addScaledVector(A, 2 * t * (1 - t)).addScaledVector(F, t * t).addScaledVector(s.o, .11) } else if (s.r === 'y') { T.copy(this.el[s.s > 0 ? 0 : 1]).addScaledVector(s.o, .34) }
      else { const a = -this.don * 1.9 + s.f, r = 1.2 + 1.3 * t + .3 * ss(saat + s.f); T.set(cc(a) * r, .3 + 4 * ((t * 3 + saat * .12) % 1), ss(a) * r) }
      if (dg > 0) { A.set(s.o.x * 5, -.6 + s.o.y * .4 + y0, s.o.z * 5); T.lerp(A, dg) } T.x += sr * s.o.x * 2; T.z += sr * s.o.z * 2; (s.h ||= V()).copy(T); const b = yk * (s.r === 'y' || s.r === 'k' ? 1.25 : .8), w = son(b, dt); s.p.lerp(T, w); s.d.x += s.w * dt; s.d.y += s.w * 1.3 * dt; M.setMatrixAt(n++, MX.compose(s.p, Q.setFromEuler(E.set(s.d.x, s.d.y, s.d.z)), BB.set(s.k * 1.15, s.k, s.k)))
    }
    M.count = n; M.instanceMatrix.needsUpdate = true; const g = this.G; g.position.copy(this.pos); g.rotation.y = this.yaw; this.h.position.y = -.1; this.h.scale.set(1, .85 + .15 * y0, 1); this.hM.uniforms.uT.value = saat * (ad === 'kas' ? 1.5 : 1); this.hM.uniforms.k.value = (1 - dg) * (1 - .45 * ac) * (ad === 'kas' ? 1.4 : 1); const ky = 1.75 + y0 * .8 - ac * .35, kz = eg(1.75) + .1 + ac * .62; this.kalp.position.set(0, ky, kz); this.kalp.scale.setScalar((.8 + .35 * ac * (1 + .15 * ss(saat * 9))) * (1 - dg)); this.kM.emissiveIntensity = .5 + 1.1 * ac; for (const w of this.goz) { w.visible = dg < .12; w.position.set(w.userData.s * .15, 3.74 + y0 * .8 - ac * 1.0, eg(3.7) + .30) } this.kp = this.dunya(V(0, ky, kz))
  }
}
