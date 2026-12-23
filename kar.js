// 3. seviyenin görünen parçaları: yağan kar, çamlar, alev, kardelen, kızak, ayak izi.
import * as THREE from 'three';
import { HAFIF, siki, golgeSay } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0);
const std = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .9, ...o });

/* sıradan malzemenin yukarı bakan yüzüne kar yağdırır (uKar 0 iken hiçbir şey değişmez) */
export function karli(m, U, esik = .35, seyrek = 0) { // seyrek: kameraya çok yakın dallar noktalanarak kaybolur
  if (m.karli || !m.isMeshStandardMaterial) return m; m.karli = m.needsUpdate = true;
  m.onBeforeCompile = s => {
    s.uniforms.uKar = U.uKar; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kN,kP;').replace('#include <project_vertex>', '#include <project_vertex>\n{mat4 kM=modelMatrix;\n#ifdef USE_INSTANCING\nkM=modelMatrix*instanceMatrix;\n#endif\nkN=mat3(kM)*objectNormal;kP=(kM*vec4(transformed,1.)).xyz;}');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uKar;varying vec3 kN,kP;float kK;').replace('#include <color_fragment>', `#include <color_fragment>\nkK=uKar*smoothstep(${esik.toFixed(2)},${(esik + .22).toFixed(2)},normalize(kN).y+.10*sin(kP.x*5.+kP.y*3.)*sin(kP.z*6.3+kP.x*2.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.54,.62,.75),kK);`).replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.75,kK);');
    if (seyrek) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif(smoothstep(2.4,4.2,distance(kP,cameraPosition))<fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))))discard;');
  };
  m.customProgramCacheKey = () => 'kar' + esik + seyrek; return m;
}

/* yağan kar: oyuncunun çevresinde dolanan kutu. uH rüzgâr, uAm yoğunluk */
export function karYagan(n = 9000) {
  const U = { uO: { value: V() }, uH: { value: V() }, uPx: { value: .001 }, uAm: { value: 1 }, uT: { value: 0 }, uR: { value: new THREE.Color(.62, .72, .9) }, uLP: { value: V(0, -99, 0) } };
  const g = new THREE.InstancedBufferGeometry(), p = new THREE.PlaneGeometry(1, 1), a = new Float32Array(n * 4); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.index = p.index; g.setAttribute('position', p.attributes.position); g.setAttribute('uv', p.attributes.uv); g.setAttribute('s', new THREE.InstancedBufferAttribute(a, 4));
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U,
    vertexShader: `attribute vec4 s;uniform vec3 uO,uH,uLP,uR;uniform float uPx,uAm,uT;varying vec2 u;varying vec4 c;
void main(){u=uv*2.-1.;vec3 B=vec3(26.,18.,26.);float hz=.7+.6*s.w;vec3 q=s.xyz+uO*vec3(1.,hz,1.)/B-cameraPosition/B;vec3 p=(fract(q)-.5)*B;p.x+=.35*sin(uT*1.3+s.w*40.);p.z+=.35*cos(uT*1.1+s.w*31.);float d=length(p);
float boy=.010+.016*s.w*s.w,w=max(boy,d*uPx*.8);vec3 fw=p/d,sd=normalize(cross(fw,vec3(0.,1.,0.))),up=cross(sd,fw);vec3 hv=uH-fw*dot(uH,fw);float L=length(hv);vec3 yon=L>.01?hv/L:up;vec3 en=normalize(cross(fw,yon));
float uz=1.+min(L*.16,2.4);float a=min(1.,boy/w+.25)*smoothstep(.35,1.1,d)*smoothstep(13.,8.,d)*uAm;vec3 lq=cameraPosition+p-uLP;float ld=dot(lq,lq);c=vec4(uR+vec3(1.,.55,.22)*1.8/(1.+ld*1.1),a*(.55+.45*s.w));
p+=(yon*uv.y*uz+en*uv.x-.5*(yon*uz+en))*w*2.;gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);if(s.w>uAm+.3)gl_Position=vec4(2.,2.,2.,1.);}`,
    fragmentShader: 'varying vec2 u;varying vec4 c;void main(){float r=dot(u,u);if(r>1.)discard;gl_FragColor=vec4(c.rgb,c.a*(1.-r)*(1.-r*.3));}' });
  const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.renderOrder = 5; e.visible = false; e.U = U; return e;
}

/* alev: hep kameraya bakan, gürültüyle yükselen tek yüz. k 0..1 canlılık */
export function alevMat(U) {
  return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { tN: U.tN, uT: U.uT, k: { value: 1 }, f: { value: Math.random() * 9 }, eg: { value: 0 } },
    vertexShader: 'varying vec2 p;varying float yk;void main(){p=uv*2.-1.;vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.);yk=clamp((length(c.xyz)-.9)/3.4,.08,1.);vec2 b=vec2(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz));vec3 y=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);vec3 x=normalize(cross(y,vec3(0.,0.,1.)));c.xyz+=x*position.x*b.x+y*(position.y+.5)*b.y;gl_Position=projectionMatrix*c;}',
    fragmentShader: `precision highp float;precision highp sampler3D;varying vec2 p;varying float yk;uniform sampler3D tN;uniform float uT,k,f,eg;void main(){float y=(p.y+1.)*.5;float n=texture(tN,vec3(p.x*.34+f,y*.42-uT*.62,uT*.09+f)).r-.5,n2=texture(tN,vec3(p.x*.9-f,y*1.0-uT*1.1,uT*.2)).r-.5;float x=p.x+n*1.15*y+n2*.35*y-eg*y*y;float h=.35+.6*k;float en=.44*pow(max(0.,1.-y/h),.62)*smoothstep(-.02,.14,y)*(.55+.45*k);float d=abs(x)/max(en,.001);float a=smoothstep(1.,.25,d+n2*.9)*step(.001,en);float ic=smoothstep(.75,.0,d+n*.8)*smoothstep(h*.8,.0,y);vec3 c=mix(vec3(1.5,.30,.03),vec3(2.6,1.35,.32),ic)*a+vec3(1.6,1.3,.8)*ic*ic*a;gl_FragColor=vec4(c*min(1.,k*3.)*yk,1.);}` });
}

/* karlı çam: üst üste sarkan dal etekleri */
export function camlar(U, max = 150) {
  const P = [], N = [], C = [], ix = []; let sd = 5; const R = () => (sd = sd * 16807 % 2147483647) / 2147483647, KAT = HAFIF ? 9 : 13, DAL = HAFIF ? 26 : 48, sade = [];
  const silindir = new THREE.CylinderGeometry(.07, .17, 1.6, 9).translate(0, .6, 0); P.push(...silindir.attributes.position.array); N.push(...silindir.attributes.normal.array); for (let i = 0; i < silindir.attributes.position.count; i++) C.push(.10, .06, .04); ix.push(...silindir.index.array); sade.push(...silindir.index.array);
  for (let k = 0; k < KAT; k++) {
    const t = k / (KAT - 1), y0 = .75 + 4.6 * Math.pow(t, .92), rr = 1.55 * Math.pow(1 - t, .8) + .12, don = R() * 6.28, dy = .95 * (1 - t * .55), o = P.length / 3, uc = Array.from({ length: DAL }, (_, i) => (i & 1 ? .62 : 1) * (.80 + R() * .36)), dus = uc.map(() => (R() - .5) * .22);
    for (let h = 0; h < 4; h++) { const q = h / 3; for (let i = 0; i < DAL; i++) { const a = don + i / DAL * 6.2832, r = rr * q * (1 + (uc[i] - 1) * q), y = y0 + dy * (1 - q) * .62 - .34 * q * q * dy * uc[i] + dus[i] * q; P.push(Math.cos(a) * r, y, Math.sin(a) * r); N.push(0, 1, 0); const g = (i & 1 ? .35 : 1) * (.35 + .65 * q) * (.7 + R() * .6); C.push(.018 * g, .050 * g, .030 * g) } }
    for (let h = 0; h < 3; h++) for (let i = 0; i < DAL; i++) { const a = o + h * DAL + i, b = o + h * DAL + (i + 1) % DAL, c = a + DAL, d = b + DAL; ix.push(a, b, c, b, d, c) }
    for (let i = 0; i < DAL; i += 2) { const j = (i + 2) % DAL, a = o + i, b = o + j, c = o + 3 * DAL + i, d = o + 3 * DAL + i + 1, e = o + 3 * DAL + j; sade.push(a, b, d, a, d, c, b, e, d) }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = karli(std(0xffffff, { vertexColors: true, side: THREE.DoubleSide, roughness: 1, envMapIntensity: .35 }), U, .52, 1), e = new THREE.InstancedMesh(g, m, max); e.count = 0; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; e.visible = false;
  if (HAFIF) { const s = siki(g, new THREE.BufferAttribute(new Uint32Array(sade), 1)), G = new THREE.BufferGeometry(); G.setIndex(s.index); for (const k in s.attributes) G.setAttribute(k, s.attributes[k]); const u = e.uzak = new THREE.InstancedMesh(G, m, max); u.count = 0; u.castShadow = u.receiveShadow = true; u.frustumCulled = false; e.castShadow = false; let n = 0; golgeSay(u, () => { u.count = n }, () => { n = u.count; u.count = u.hepsi || 0 }); e.add(u) }
  return e;
}

/* kardelen: aşağı bakan beyaz çiçek, ince sap, şerit yapraklar. Kendi ışığı var */
export function kardelen(parlak = 1) {
  const G = new THREE.Group(), yes = std(0x3f8a45, { side: THREE.DoubleSide, roughness: .6 }), bey = std(0xf4f8ff, { side: THREE.DoubleSide, roughness: .5, emissive: 0xaecbff, emissiveIntensity: parlak }), sari = std(0xf2b63a, { emissive: 0xffa52a, emissiveIntensity: parlak });
  const egri = new THREE.QuadraticBezierCurve3(V(0, 0, 0), V(.0, .30, .0), V(.075, .275, 0)); G.add(new THREE.Mesh(new THREE.TubeGeometry(egri, 14, .0055, 7), yes));
  const yaprak = (uz, en, kv) => { const g = new THREE.PlaneGeometry(en, uz, 4, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i) + uz / 2, t = y / uz, w = Math.sin(Math.min(1, t * 1.02 + .06) * 3.1) ** .7; const x = p.getX(i) * w; p.setXYZ(i, x, y, kv * t * t + Math.abs(x) * .35) } g.computeVertexNormals(); return g };
  for (const [a, u, k] of [[.4, .21, .09], [2.6, .18, .08], [4.4, .23, .07]]) { const e = new THREE.Mesh(yaprak(u, .022, k), yes); e.rotation.y = a; G.add(e) }
  const bas = new THREE.Group(); bas.position.set(.075, .275, 0); bas.rotation.z = Math.PI - .25; const top = new THREE.Mesh(new THREE.SphereGeometry(.013, 12, 10), yes); top.scale.y = 1.4; bas.add(top); for (let i = 0; i < 6; i++) { const e = new THREE.Mesh(yaprak(i & 1 ? .062 : .085, .044, i & 1 ? .018 : .034), bey); e.rotation.y = i * 1.0472; e.position.y = .008; bas.add(e) } const oz = new THREE.Mesh(new THREE.ConeGeometry(.007, .035, 8), sari); oz.position.y = .035; bas.add(oz); G.add(bas);
  G.traverse(o => { if (o.isMesh) o.castShadow = true }); G.bas = bas; return G;
}

/* ahşap kızak: ucu kıvrık iki ayak, tahta oturak, ip */
export function kizak() {
  const G = new THREE.Group(), ah = std(0x8a5630, { roughness: .7 }), koyu = std(0x5a3218, { roughness: .7 }), dem = std(0x9aa3ab, { roughness: .35, metalness: .8 }), ip = std(0xc9b48a);
  for (const s of [-1, 1]) { const e = new THREE.CatmullRomCurve3([V(s * .27, .035, -.72), V(s * .27, .02, 0), V(s * .27, .025, .52), V(s * .27, .12, .76), V(s * .25, .32, .84), V(s * .24, .40, .74)]); G.add(new THREE.Mesh(new THREE.TubeGeometry(e, 30, .026, 8), koyu)); const a = new THREE.Mesh(new THREE.BoxGeometry(.03, .014, 1.3), dem); a.position.set(s * .27, .003, -.08); G.add(a); for (const z of [-.5, 0, .45]) { const d = new THREE.Mesh(new THREE.BoxGeometry(.04, .2, .05), koyu); d.position.set(s * .27, .12, z); G.add(d) } }
  for (let i = 0; i < 5; i++) { const t = new THREE.Mesh(new THREE.BoxGeometry(.115, .026, 1.25 - .05 * Math.abs(i - 2)), ah); t.position.set((i - 2) * .13, .235, -.06); G.add(t) } for (const z of [-.5, 0, .45]) { const t = new THREE.Mesh(new THREE.BoxGeometry(.6, .035, .06), koyu); t.position.set(0, .21, z); G.add(t) } const on = new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .5, 8), koyu); on.rotation.z = Math.PI / 2; on.position.set(0, .39, .75); G.add(on);
  G.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(-.22, .39, .76), V(-.14, .5, .52), V(0, .55, .38), V(.14, .5, .52), V(.22, .39, .76)]), 24, .009, 6), ip)); G.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true }); return G;
}

/* karda ayak izleri ve kızak izi: yerde yatan koyu lekeler, en eskisi silinir */
export class Izler {
  constructor(scene, W, n = 320) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.filter = 'blur(3px)'; x.fillStyle = '#fff'; x.beginPath(); x.ellipse(32, 22, 11, 15, 0, 0, 6.3); x.fill(); x.beginPath(); x.ellipse(32, 48, 8, 8, 0, 0, 6.3); x.fill();
    const g = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), m = new THREE.MeshBasicMaterial({ color: 0x35506f, map: new THREE.CanvasTexture(c), transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); this.e = new THREE.InstancedMesh(g, m, n); this.e.count = 0; this.e.frustumCulled = false; this.e.renderOrder = 1; scene.add(this.e); this.n = n; this.i = 0; this.W = W; this.M = new THREE.Matrix4();
  }
  bas(x, z, yaw, en = .2, boy = .34) { const W = this.W, [a, b] = W.grad(x, z, .3), q = new THREE.Quaternion().setFromUnitVectors(YA, V(-a, 1, -b).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(YA, yaw + Math.PI)); this.M.compose(V(x, W.h(x, z) + .025, z), q, V(en, 1, boy)); this.e.setMatrixAt(this.i, this.M); this.i = (this.i + 1) % this.n; this.e.count = Math.max(this.e.count, this.i || this.n); this.e.instanceMatrix.needsUpdate = true }
  sil() { this.i = 0; this.e.count = 0 }
}
