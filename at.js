// At: henrysteve973'ün modeli (CC BY 4.0). Hareketleri önceden pişmiştir (kaynak-model/v2/bolum13/at.py), kemikler ekran kartında karışır.
// Koşumun ve eyerin halkaları nokta() ile dünyada okunur: dizgin, ok ve ayaklar oraya bağlanır. Renk: 'at' doru, 'at2' yağız, 'at3' kır.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), OL = 1 / 12000, VAR = {}, REN = {};
export async function atYukle(...renk) {
  const yuk = (f, srgb) => new THREE.TextureLoader().loadAsync(`model/${f}.webp`).then(t => { t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; return t });
  VAR.s ||= (async () => {
    const [b, yele, kab] = await Promise.all([fetch('model/at.bin').then(r => { if (!r.ok) throw new Error('at'); return r.arrayBuffer() }), yuk('at_yele', 1), HAFIF ? null : yuk('at_kabart')]), u = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, u))); let o = 4 + u; const al = (T, n) => { const a = new T(b, o, n); o += a.byteLength; return a };
    const P = al(Int16Array, h.n * 4), N = al(Int8Array, h.n * 4), C = al(Uint8Array, h.n * 4), I = al(Uint8Array, h.n * 4), W = al(Uint8Array, h.n * 4), UV = al(Uint16Array, h.n * 2), T = al(Uint16Array, h.kare * h.kemik * 12), ix = {}; for (const k in h.ix) ix[k] = al(Uint16Array, h.ix[k]);
    const at = { position: new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(P, 4), 3, 0), normal: new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true), rk: new THREE.BufferAttribute(C, 4, true), kI: new THREE.BufferAttribute(I, 4), kW: new THREE.BufferAttribute(W, 4, true), uv: new THREE.BufferAttribute(UV, 2, true) };
    const t = new THREE.DataTexture(T, h.kemik * 3, h.kare, THREE.RGBAFormat, THREE.HalfFloatType); t.needsUpdate = true; const F = new Float32Array(T.length); for (let i = 0; i < T.length; i++) F[i] = THREE.DataUtils.fromHalfFloat(T[i]);
    const birles = (...l) => { const a = new Uint16Array(l.reduce((s, q) => s + ix[q].length, 0)); let k = 0; for (const q of l) { a.set(ix[q], k); k += ix[q].length } return new THREE.BufferAttribute(a, 1) }; return { h, at, t, F, yele, kab, birles }
  })(); const s = await VAR.s; await Promise.all((renk.length ? renk : ['at']).map(async r => { REN[r] ||= await yuk(r + '_renk', 1) })); return s
}
const DERI = `uniform highp sampler2D tH;uniform vec4 uKr;uniform vec2 uKk;uniform float uKb;attribute vec4 kI;attribute vec4 kW;attribute vec4 rk;varying vec4 vR;varying vec2 vU9;varying vec3 vP9;
mat4 kM(float i){int c=int(i+.5)*3;vec4 r[3];for(int k=0;k<3;k++){vec4 a=mix(texelFetch(tH,ivec2(c+k,int(uKr.x)),0),texelFetch(tH,ivec2(c+k,int(uKr.y)),0),uKk.x),b=mix(texelFetch(tH,ivec2(c+k,int(uKr.z)),0),texelFetch(tH,ivec2(c+k,int(uKr.w)),0),uKk.y);r[k]=mix(a,b,uKb);}return transpose(mat4(r[0],r[1],r[2],vec4(0.,0.,0.,1.)));}`, DERI2 = 'mat4 kS=kM(kI.x)*kW.x+kM(kI.y)*kW.y+kM(kI.z)*kW.z+kM(kI.w)*kW.w;';
const TEK = { zipla: 1, dizgin: 1, esin: 1 };
export class At {
  /* takim: 'k' araba koşumu, 'e' eyer. az: uzaktaki ve telefondaki seyrek ağ */
  constructor(g, veri, { renk = 'at', takim = 'k', az = HAFIF, yele = 0x2a1a12, ton = 0xffffff } = {}) {
    const { h, at, t, yele: yt, kab, birles } = this.v = veri, n = az ? 1 : 0; this.h = h; this.u = { tH: { value: t }, uKr: { value: new THREE.Vector4() }, uKk: { value: new THREE.Vector2() }, uKb: { value: 1 } }; const geo = (...l) => { const q = new THREE.BufferGeometry(); for (const k in at) q.setAttribute(k, at[k]); q.setIndex(birles(...l)); return q };
    const kemik = (m, kilit, sac) => { m.gecici = 0; m.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${DERI}`).replace('#include <beginnormal_vertex>', `${DERI2}vec3 objectNormal=normalize(mat3(kS)*normal);`).replace('#include <begin_vertex>', `vR=rk;vU9=uv;vP9=position*${OL.toExponential(6)};vec3 transformed=(kS*vec4(vP9,1.)).xyz;`);
      if (!sac) s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vR;varying vec3 vP9;').replace('#include <map_fragment>', '#include <map_fragment>\nfloat tk9=1.-step(.5,vR.a);diffuseColor.rgb=mix(diffuseColor.rgb,vR.rgb*vR.rgb,tk9);').replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(roughness,vR.r<.05?.12:.5,tk9);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float rm=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=diffuseColor.rgb*rm*.16;}') }; m.customProgramCacheKey = () => 'at' + kilit; return m };
    const m = kemik(new THREE.MeshStandardMaterial({ map: REN[renk], normalMap: kab, roughness: .62, envMapIntensity: .7, color: ton }), 'G'), s = kemik(new THREE.MeshStandardMaterial({ map: yt, alphaTest: .42, side: THREE.DoubleSide, roughness: .7, color: yele, envMapIntensity: .6 }), 'S', 1), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = q => { Object.assign(q.uniforms, this.u); q.vertexShader = q.vertexShader.replace('#include <common>', `#include <common>\n${DERI}`).replace('#include <begin_vertex>', `${DERI2}vR=rk;vU9=uv;vP9=position*${OL.toExponential(6)};vec3 transformed=(kS*vec4(vP9,1.)).xyz;`) }; d.customProgramCacheKey = () => 'atD';
    this.e = new THREE.Mesh(geo('g' + n, takim + n), m); this.s = new THREE.Mesh(geo('y' + n), s); this.e.customDepthMaterial = d; this.e.castShadow = this.e.receiveShadow = this.s.receiveShadow = true; this.e.frustumCulled = this.s.frustumCulled = false; this.e.add(this.s); this.e.visible = false; g.add(this.e);
    for (const q of [this.e, this.s]) q.geometry.kalici = 1; this.pos = V(); this.yaw = 0; this.egim = 0; this.yan = 0; this.boy = 1; this.hiz = 1; this.a = { ad: 'dur', t: Math.random() * 3 }; this.b = null; this.k = 1; this.gec = .3; this.M = new THREE.Matrix4()
  }
  goster(v) { this.e.visible = v }
  at() { this.e.parent?.remove(this.e); for (const q of [this.e, this.s]) { q.geometry.dispose(); q.material.dispose() } this.e.customDepthMaterial.dispose() }
  oyna(ad, gec = .3, t = 0) { if (this.a.ad === ad) return; this.b = this.a; this.a = { ad, t }; this.k = 0; this.gec = gec }
  get bitti() { return this.a.t >= this.h.klip[this.a.ad][2] - 1e-3 }
  kare(s) { const [b, n, sn] = this.h.klip[s.ad], tek = TEK[s.ad], f = tek ? Math.min(n - 1, s.t / sn * (n - 1)) : (s.t / sn % 1) * n, i = Math.floor(f), j = tek ? Math.min(n - 1, i + 1) : (i + 1) % n; return [b + i, b + j, f - i] }
  /* son: bu karenin yeri verildikten sonra çağrılır */
  adim(dt) {
    if (!this.e.visible) return; this.a.t += dt * this.hiz; if (this.b) { this.b.t += dt * this.hiz; if ((this.k += dt / this.gec) >= 1) { this.k = 1; this.b = null } } const A = this.kare(this.a), B = this.b ? this.kare(this.b) : A, u = this.u; u.uKr.value.set(B[0], B[1], A[0], A[1]); u.uKk.value.set(B[2], A[2]); u.uKb.value = this.b ? this.k * this.k * (3 - 2 * this.k) : 1; this.yaz()
  }
  yaz() { const e = this.e; e.position.copy(this.pos); e.quaternion.setFromAxisAngle(YA, this.yaw); if (this.egim) e.rotateX(this.egim); if (this.yan) e.rotateZ(this.yan); e.scale.setScalar(this.boy); e.updateMatrixWorld(true) }
  kemik(i) { const F = this.v.F, w = this.h.kemik * 12, u = this.u, r = u.uKr.value, k = u.uKk.value, b = u.uKb.value, q = [], o = i * 12; for (let c = 0; c < 12; c++) { const x = F[r.x * w + o + c] * (1 - k.x) + F[r.y * w + o + c] * k.x, y = F[r.z * w + o + c] * (1 - k.y) + F[r.w * w + o + c] * k.y; q.push(x * (1 - b) + y * b) } return this.M.set(...q, 0, 0, 0, 1) }
  /* koşumun bir noktası: gemL gemR halkaL halkaR okL okR cekL cekR uzengiL uzengiR eyer. dun 0: atın kendi ölçüsünde */
  nokta(ad, dun = 1) { const [x, y, z, i] = this.h.nokta[ad], p = V(x, y, z).applyMatrix4(this.kemik(i)); return dun ? p.applyMatrix4(this.e.matrixWorld) : p }
}
