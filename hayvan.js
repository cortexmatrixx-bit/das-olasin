// Orman hayvanları: geyik, yavrusu ve ayı. Hareketler önceden pişmiştir (kaynak-model/v2/bolum3), kemikler ekran kartında karışır.
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), VARSA = {};
export async function hayvanYukle(ad) {
  return VARSA[ad] ||= (async () => {
    const r = await fetch(`model/${ad}.bin`); if (!r.ok) throw new Error(ad); const b = await r.arrayBuffer(), u = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, u))), g = new THREE.BufferGeometry(); let o = 4 + u;
    const al = (T, n) => { const a = new T(b, o, n); o += a.byteLength; return a }, P = al(Float32Array, h.n * 3), N = al(Int8Array, h.n * 4), C = al(Uint8Array, h.n * 4), I = al(Uint8Array, h.n * 4), W = al(Uint8Array, h.n * 4), T = al(Float32Array, h.kare * h.kemik * 12), X = al(Uint16Array, h.ix);
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)); g.setAttribute('tu', new THREE.InterleavedBufferAttribute(g.attributes.normal.data, 1, 3, true)); g.setAttribute('rk', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('kI', new THREE.BufferAttribute(I, 4)); g.setAttribute('kW', new THREE.BufferAttribute(W, 4, true)); g.setIndex(new THREE.BufferAttribute(X, 1));
    const t = new THREE.DataTexture(T, h.kemik * 3, h.kare, THREE.RGBAFormat, THREE.FloatType); t.needsUpdate = true; return { g, t, h }
  })();
}
const DERI = `uniform highp sampler2D tH;uniform vec4 uKr;uniform vec2 uKk;attribute vec4 kI;attribute vec4 kW;
mat4 kM(float i){int c=int(i+.5)*3;vec4 r[3];for(int k=0;k<3;k++){vec4 a=mix(texelFetch(tH,ivec2(c+k,int(uKr.x)),0),texelFetch(tH,ivec2(c+k,int(uKr.y)),0),uKk.x),b=mix(texelFetch(tH,ivec2(c+k,int(uKr.z)),0),texelFetch(tH,ivec2(c+k,int(uKr.w)),0),uKk.y);r[k]=mix(a,b,uKb);}return transpose(mat4(r[0],r[1],r[2],vec4(0.,0.,0.,1.)));}`.replace('uniform vec2 uKk;', 'uniform vec2 uKk;uniform float uKb;');
const DERI2 = 'mat4 kS=kM(kI.x)*kW.x+kM(kI.y)*kW.y+kM(kI.z)*kW.z+kM(kI.w)*kW.w;';
export class Hayvan {
  /* U.tN: gürültü dokusu. benek: yavrunun sırtındaki açık benekler */
  constructor(scene, U, veri, { boynuzsuz = false, benek = 0, kaba = 1, bas = 1, ton = 0xffffff, kurk = 0, tuy = .034, goz = 0 } = {}) {
    const { g: G, t, h } = veri, g = this.gm = new THREE.BufferGeometry(); for (const k in G.attributes) g.setAttribute(k, G.attributes[k]); g.setIndex(G.index); if (boynuzsuz) g.setDrawRange(0, h.govde);
    this.h = h; this.u = { tH: { value: t }, uKr: { value: new THREE.Vector4() }, uKk: { value: new THREE.Vector2() }, uKb: { value: 0 }, tN: U.tN, uBn: { value: benek }, uKa: { value: kaba }, uGz: { value: goz }, uTo: { value: new THREE.Color(ton) }, uIs: { value: 0 } };
    const mat = kat => { /* kat 0 deri, 0..1 deriden uzaklaşan tüy katmanı */ const m = new THREE.MeshStandardMaterial({ roughness: .92, envMapIntensity: .6 }), uS = { value: kat }, uL = { value: tuy };
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.u, { uS, uL }); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${DERI}attribute vec4 rk;varying vec4 vR;varying vec3 vP;${kat ? 'attribute float tu;uniform float uS,uL;varying float vT;' : ''}`).replace('#include <beginnormal_vertex>', `${DERI2}vec3 objectNormal=normalize(mat3(kS)*normal);`).replace('#include <begin_vertex>', `vR=rk;vP=position;${kat ? 'vT=tu;vec3 transformed=(kS*vec4(position+normalize(normal+vec3(0.,-.35,-.9)*uS)*uL*uS*tu,1.)).xyz;' : 'vec3 transformed=(kS*vec4(position,1.)).xyz;'}`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vR;varying vec3 vP;uniform highp sampler3D tN;uniform float uBn,uKa,uIs;uniform vec3 uTo;uniform float uGz;${kat ? 'uniform float uS;varying float vT;float hS(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}' : ''}float fN(vec3 p){return texture(tN,p).r;}`)
        .replace('#include <color_fragment>', `float kl=1.-smoothstep(.3,.7,vR.a)*step(.9,vR.a),tu=fN(vP*vec3(7.,2.6,3.2)*uKa)*.6+fN(vP*vec3(19.,6.,8.)*uKa)*.4;vec3 co=vR.rgb*vR.rgb*(.55+.9*tu);if(uBn>0.){vec3 q=vP*vec3(9.,9.,9.)+3.;float b=length(fract(q+fN(vP*.6)*2.)-.5);co=mix(co,vec3(.62,.52,.40),uBn*smoothstep(.27,.17,b)*smoothstep(.95,1.15,vP.y)*step(abs(vP.z),.62));}${kat ? 'if(vT<.03)discard;vec3 kc=vP*vec3(300.,300.,150.),kf=fract(kc)-.5;float kh=hS(floor(kc)),kk=.62*(1.-uS*.8);if(uS>.12+.88*kh||length(kf)>kk)discard;co*=mix(.62,1.32,uS)*(.82+.36*kh);' : ''}co*=uTo;if(uGz>0.){/* kurdun gözü: bebek, sarı halka, koyu kenar */ vec3 q=vec3(abs(vP.x),vP.yz)-vec3(.0445,1.030,.7905);float r=length(q),a=dot(q/max(r,1e-4),normalize(vec3(.74,.10,.66)));if(r<.0175)co=abs(q.y-.0015+(vP.z-.7905)*.35)>.0072?vec3(.018,.014,.012):a>.90?vec3(.004):mix(vec3(.02,.012,.006),vec3(.72,.36,.05)*(.75+.5*smoothstep(.95,.80,a)),smoothstep(.66,.74,a));}diffuseColor.rgb=co*mix(1.,.86,uIs);`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.92,.62,uIs),.25,step(.4,vR.a)*step(vR.a,.6));')
        .replace('#include <normal_fragment_maps>', `{vec3 e=vec3(.012,0.,0.),q=vP*vec3(9.,3.,4.)*uKa;float a=fN(q);vec3 gr=vec3(fN(q+e.xyy)-a,fN(q+e.yxy)-a,fN(q+e.yyx)-a)*14.;normal=normalize(normal-(viewMatrix*modelMatrixF*vec4(gr*kl*.32,0.)).xyz);}`).replace('uniform float uBn,uKa,uIs;', 'uniform float uBn,uKa,uIs;uniform mat4 modelMatrixF;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float rm=pow(1.-max(0.,dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=diffuseColor.rgb*rm*.18*kl;}'); s.uniforms.modelMatrixF = { value: this.dun }
    }; m.customProgramCacheKey = () => kat ? 'hayvanK' : 'hayvan'; return m }, m = mat(0), d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    d.onBeforeCompile = s => { Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${DERI}`).replace('#include <begin_vertex>', `${DERI2}vec3 transformed=(kS*vec4(position,1.)).xyz;`) }; d.customProgramCacheKey = () => 'hayvanD';
    this.dun = new THREE.Matrix4(); const e = this.e = new THREE.Mesh(g, m); e.customDepthMaterial = d; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; e.visible = false; scene.add(e); this.kat = Array.from({ length: kurk }, (_, i) => { const q = new THREE.Mesh(g, mat((i + 1) / kurk)); q.receiveShadow = true; q.frustumCulled = false; q.matrixAutoUpdate = false; q.visible = false; scene.add(q); return q }); this.pos = V(); this.yaw = 0; this.boy = 1; this.a = { ad: Object.keys(h.klip)[0], t: 0 }; this.b = null; this.k = 1; this.hiz = 1; this.egim = 0;
  }
  goster(v) { this.e.visible = v; if (!v) for (const q of this.kat) q.visible = false }
  /* tüy katmanları yalnız yakındayken çizilir */ tuyle(v) { for (const q of this.kat) q.visible = v && this.e.visible }
  at() { for (const q of [this.e, ...this.kat]) { q.parent?.remove(q); q.material.dispose() } this.e.customDepthMaterial.dispose(); this.gm.dispose() }
  /* yeni harekete yumuşak geçiş */
  oyna(ad, gec = .3) { if (this.a.ad === ad) return; this.b = this.a; this.a = { ad, t: 0 }; this.k = 0; this.gec = gec }
  get bitti() { return this.a.t >= this.h.klip[this.a.ad][2] - 1e-3 }
  kare(s, tek) { const [b, n, sn] = this.h.klip[s.ad], f = tek ? Math.min(n - 1, s.t / sn * (n - 1)) : (s.t / sn % 1) * n, i = Math.floor(f), j = tek ? Math.min(n - 1, i + 1) : (i + 1) % n; return [b + i, b + j, f - i] }
  /* tek: bir kez oynayıp son karesinde duran hareketler */
  adim(dt, tek = { uyan: 1, kulak: 1 }) {
    if (!this.e.visible) return; this.a.t += dt * this.hiz; if (this.b) { this.b.t += dt * this.hiz; if ((this.k += dt / this.gec) >= 1) { this.k = 1; this.b = null } }
    const A = this.kare(this.a, tek[this.a.ad]), B = this.b ? this.kare(this.b, tek[this.b.ad]) : A; this.u.uKr.value.set(B[0], B[1], A[0], A[1]); this.u.uKk.value.set(B[2], A[2]); this.u.uKb.value = this.b ? this.k * this.k * (3 - 2 * this.k) : 1;
    this.e.position.copy(this.pos); this.e.quaternion.setFromAxisAngle(YA, this.yaw); if (this.egim) this.e.rotateX(this.egim); this.e.scale.setScalar(this.boy); this.e.updateMatrixWorld(); this.dun.copy(this.e.matrixWorld); for (const q of this.kat) { q.matrix.copy(this.e.matrixWorld); q.matrixWorldNeedsUpdate = true }
  }
}
