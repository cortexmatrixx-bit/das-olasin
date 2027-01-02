// 3. bölümün (Kayıp Yolcu) ortak parçaları: dokular, zemin, çamlar, eğreltiler, gök, tahta ve ip işleri, gaz feneri, yol gösteren ateş böcekleri, yaşlı yolcu.
import { SAY } from './kol.js';
import { kisi as agizKisi, icEkle } from './agiz.js';
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import * as M from './golge.js';
import { REST, LEN, NB, klip, joints, uzan, elCevir, bones, egil, on, yaz } from './insan.js';
import { clamp } from './dunya.js';
import { alevMat } from './kar.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), mix = (a, b, t) => a + (b - a) * t;
export const us = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) };
/* tohumlu rastgele: aynı sahne her seferinde aynı kurulur */
export const rasgele = sd => (a = 1, b) => { sd = sd * 16807 % 2147483647; const r = sd / 2147483647; return b === undefined ? r * a : a + r * (b - a) };

/* ---------- dokular: bölüm açılırken bir kez iner ---------- */
let TD = null; export const dokular = () => TD ||= (async () => {
  const L = new THREE.TextureLoader(), T = {}, ad = ['zemin', 'camur', 'kaya', 'kabuk', 'tahta', 'duvar', 'yaprak', 'camur_n', 'kaya_n', 'tahta_n'];
  await Promise.all(ad.map(async n => { const t = await L.loadAsync(`orman/${n}.webp`); if (!n.endsWith('_n')) t.colorSpace = THREE.SRGBColorSpace; if (n !== 'yaprak') t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = HAFIF ? 2 : 8; T[n] = t })); return T;
})().catch(e => { TD = null; throw e });

const degis = (s, ...l) => { for (let i = 0; i < l.length; i += 2) { if (!s.includes(l[i])) console.error('gölge eki tutmadı', l[i]); s = s.replace(l[i], l[i + 1]) } return s };
/* yer: yosunlu orman tabanı, patikada çamur, dik yerde kaya. uMg 1 olunca mağara: her yer kaya, düzlük ıslak çamur. uIs ıslaklık */
export function zeminMat(T, UO) {
  const m = new THREE.MeshStandardMaterial({ roughness: .9 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UO, { tZm: { value: T.zemin }, tCm: { value: T.camur }, tKy: { value: T.kaya }, tCn: { value: T.camur_n }, tKn: { value: T.kaya_n } });
    s.vertexShader = degis(s.vertexShader, '#include <common>', '#include <common>\nattribute float ao,bz;varying vec3 wP,wN;varying float vA,vB;', '#include <project_vertex>', '#include <project_vertex>\n{mat4 mI=modelMatrix;\n#ifdef USE_INSTANCING\nmI=modelMatrix*instanceMatrix;\n#endif\nwP=(mI*vec4(transformed,1.)).xyz;wN=normalize(mat3(mI)*objectNormal);}vA=ao;vB=bz;');
    s.fragmentShader = degis(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec3 wP,wN;varying float vA,vB;uniform sampler2D tZm,tCm,tKy,tCn,tKn;uniform float uMg,uIs,uKy;float dkK,ymK;vec3 agK;',
      '#include <color_fragment>', `vec3 Nw=normalize(wN);agK=pow(abs(Nw),vec3(5.));agK/=agK.x+agK.y+agK.z;float lf=texture2D(tKy,wP.xz*.017).g*.6+texture2D(tKy,wP.zx*.047+.3).g*.4;
vec3 kk=texture2D(tKy,wP.zy*.21).rgb*agK.x+texture2D(tKy,wP.xz*.21).rgb*agK.y+texture2D(tKy,wP.xy*.21).rgb*agK.z;kk*=.55+2.6*lf;
vec3 zz=mix(texture2D(tZm,wP.xz*.30).rgb,texture2D(tZm,wP.zx*.113+.37).rgb,.42)*(.42+3.1*lf),cc=texture2D(tCm,wP.xz*.46).rgb;ymK=smoothstep(.30,.72,vB+(cc.r-.10)*1.6);cc*=vec3(.62,.56,.50)*(.8+lf);
dkK=smoothstep(.80,.60,Nw.y+(kk.g-.09)*1.2);vec3 co=mix(mix(zz,cc,ymK),kk*vec3(.92,.90,.84)+zz*.10,dkK);if(uMg>.5){dkK=1.-smoothstep(.80,.94,Nw.y)*.8;ymK=1.-dkK;co=mix(cc*.9,kk*vec3(1.02,.95,.86),dkK);}
/* kar çizgisi: uKy'den yukarısı, dik yüzler açık kalır */ float kr9=smoothstep(uKy-1.6,uKy+1.6,wP.y+(lf-.42)*5.)*smoothstep(.42,.74,Nw.y+(kk.g-.12)*.5);co=mix(co,vec3(.62,.68,.78)*(.86+lf*.3),kr9);ymK*=1.-kr9;
diffuseColor.rgb=co*mix(1.,.62,uIs*(1.-dkK*.5))*mix(.4,1.,vA);`,
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.95,mix(.62,.30,ymK),uIs);',
      '#include <normal_fragment_maps>', `{float dv=length(vViewPosition),g=1./(1.+dv*.06);vec3 e=vec3(0.);${HAFIF ? 'if(dv<14.){' : '{'}vec2 a=texture2D(tKn,wP.zy*.21).xy*2.-1.,c=texture2D(tKn,wP.xy*.21).xy*2.-1.,b=mix(texture2D(tCn,wP.xz*.46).xy,texture2D(tKn,wP.xz*.21).xy,dkK)*2.-1.;e=vec3(0.,a.y,a.x)*agK.x+vec3(b.x,0.,-b.y)*agK.y*.8+vec3(c.x,c.y,0.)*agK.z;}normal=normalize(normal+(viewMatrix*vec4(e*g*(.55+.75*dkK),0.)).xyz);}`);
  }; return m;
}
/* kamera ile oyuncunun arasına giren yaprak ve gövde noktalanarak saydamlaşır (kol.js SAY). a: geride kalan en az iz */
const SOL = a => `if(uSy.w>.5){vec3 sa=uSy.xyz-cameraPosition,sb=sP9-cameraPosition;float st=dot(sb,sa)/dot(sa,sa);if(st<.92){float sr=distance(sb,sa*clamp(st,0.,1.));if(max(${a},smoothstep(.30,.85,sr))<fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}}`;
/* hazır malzemeyi aynı yolla saydamlaştırır: kamera ile oyuncunun arasına giren direk, tahta ve ip noktalanır */
export function aradaSaydam(m, uni = SAY) {
  if (m.userData.arada) return m; m.userData.arada = 1; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, uni); s.vertexShader = degis(s.vertexShader, '#include <common>', '#include <common>\nvarying vec3 sP9;', '#include <project_vertex>', '#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nsP9=(modelMatrix*wq).xyz;}')
    s.fragmentShader = degis(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec3 sP9;uniform vec4 uSy;', '#include <map_fragment>', '#include <map_fragment>\n' + /* bacakları örten de silinir, ayağın altındaki zemin silinmez */ SOL('.06').replace('if(uSy.w>.5)', 'if(uSy.w>.5&&sP9.y>uSy.y-1.)').replace('distance(sb,sa*clamp(st,0.,1.))', 'length((sb-sa*clamp(st,0.,1.))*vec3(1.,sb.y<sa.y*st?.42:1.,1.))'))
  }; m.needsUpdate = true; return m
}
/* ağaç kabuğu: dipte yosun, duvarda ıslak koyuluk */
export function kabukMat(T, U, UO, { yosun = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T.kabuk, roughness: .95, ...(HAFIF ? {} : { bumpMap: T.kabuk, bumpScale: 2.2 }) }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UO, SAY); s.vertexShader = degis(s.vertexShader, '#include <common>', '#include <common>\nvarying vec3 sP9;varying vec3 lP;varying vec3 lN;varying float kY8;', '#include <begin_vertex>', '#include <begin_vertex>\nlP=position;lN=normal;', '#include <project_vertex>', '#include <project_vertex>\n{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nsP9=(modelMatrix*wq).xyz;kY8=sP9.y;}');
    s.fragmentShader = degis(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec3 lP;varying vec3 lN;varying float kY8;varying vec3 sP9;uniform vec4 uSy;uniform float uIs,uKy;', '#include <map_fragment>', `#include <map_fragment>\n${SOL('.10')}{float b=diffuseColor.g;float y=smoothstep(2.9,.1,lP.y+lN.x*.9)*${yosun.toFixed(2)};float k=smoothstep(.42,.62,y+b*1.2-.08);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.055,.095,.022)*(.55+5.*b),k*.85)*mix(1.,.66,uIs);/* kar çizgisinin üstünde dipte yosun değil kar */ float kr=smoothstep(uKy-2.,uKy+1.5,kY8)*k;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.61,.72),kr*.92);}`)
  }; m.customProgramCacheKey = () => 'kabuk' + yosun; return m;
}
/* yaprak kartları: rüzgârda salınır, kameranın burnundakiler noktalanarak kaybolur */
export function yaprakMat(T, U, uWi, UO, { sal = 1, isik = .16 } = {}) {
  const m = new THREE.MeshStandardMaterial({ map: T.yaprak, alphaTest: HAFIF ? .34 : .40, side: THREE.DoubleSide, roughness: .8, envMapIntensity: .5 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, UO, SAY, { uWi, uT: U.uT });
    s.vertexShader = degis(s.vertexShader, '#include <common>', '#include <common>\nvarying vec3 sP9;attribute float sl;uniform vec3 uWi;uniform float uT;varying float kD;varying vec2 kY9;', '#include <begin_vertex>', `#include <begin_vertex>\n#ifdef USE_INSTANCING\n{vec3 o=instanceMatrix[3].xyz;float w=length(uWi.xz);vec3 d=vec3(uWi.x,0.,uWi.z)*(.10+.09*sin(uT*2.1+o.x*.7+position.y*.5)+.05*sin(uT*5.3+position.x*2.+o.z))+vec3(0.,.035*sin(uT*3.1+position.x*3.+o.x)*(.4+w),0.);transformed+=transpose(mat3(instanceMatrix))*d*sl*${sal.toFixed(2)};}\n#endif`,
      '#include <project_vertex>', '#include <project_vertex>\nkD=-mvPosition.z;{vec4 wq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nsP9=(modelMatrix*wq).xyz;kY9=vec2(sP9.y,normal.y);}');
    s.fragmentShader = degis(s.fragmentShader, '#include <common>', '#include <common>\nvarying float kD;varying vec2 kY9;varying vec3 sP9;uniform vec4 uSy;uniform float uIs;', '#include <map_fragment>', '#include <map_fragment>\nif(kD<.7)discard;' + SOL('0.') + 'diffuseColor.a*=(1.+min(kD*.045,.9))*smoothstep(.6,2.4,kD);diffuseColor.rgb*=mix(1.,.72,uIs);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.57,.68),smoothstep(uKy-2.,uKy+5.,kY9.x)*(gl_FrontFacing?.85:.45)*smoothstep(.15,.6,abs(kY9.y)));',
      '#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal=normalize(vNormal);', '#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*${isik.toFixed(2)}*uYk;`).replace('uniform float uIs;', 'uniform float uIs,uYk,uKy;')
  }; m.customProgramCacheKey = () => 'yaprak' + sal + isik; return m;
}

/* ---------- ağaç geometrisi ---------- */
const AT = { dal: [.03, 1, .625, .885], egrelti: [0, 1, .262, .490], kuru: [0, 1, .0, .24] };
/* yer: dizilerin toplandığı yer. Kökten uca kavisli, ortası kalkık bir şerit */
const kap = () => ({ P: [], N: [], T: [], S: [], I: [] });
function kart(K, { x, y, z, a, uz, en, kalk, sark, at, don = 0, n = 3, duz = .7, sl0 = .3 }) {
  const [u0, u1, v0, v1] = AT[at], o = K.P.length / 3, c = Math.cos(a), s = Math.sin(a), ty = [-1, 0, 1]; for (let i = 0; i <= n; i++) { const t = i / n, r = uz * t * (1 - .12 * sark * t), h = y + kalk * uz * t - sark * uz * t * t; for (const q of ty) { const w = q * en / 2, hy = h - Math.abs(q) * en * .16 + q * en * .5 * Math.sin(don); K.P.push(x + c * r - s * w * Math.cos(don), hy, z + s * r + c * w * Math.cos(don)); const l = Math.hypot(c * (1 - duz), duz, s * (1 - duz)); K.N.push(c * (1 - duz) / l, duz / l, s * (1 - duz) / l); K.T.push(mix(u0, u1, t), mix(v0, v1, (q + 1) / 2)); K.S.push(sl0 + (1 - sl0) * t * t) } }
  for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const p = o + i * 3 + j; K.I.push(p, p + 1, p + 3, p + 1, p + 4, p + 3) }
}
const geo = K => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(K.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(K.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(K.T, 2)); g.setAttribute('sl', new THREE.Float32BufferAttribute(K.S, 1)); g.setIndex(K.I); return g };
/* gövde: dibi kök kök açılan, yukarı incelen */
export function govdeGeo(boy, r, { ry = 11, ky = 9, uc = .05, kok = 1, tekrar = 2, sd = 3 } = {}) {
  const g = new THREE.CylinderGeometry(1, 1, 1, ry, ky, true), p = g.attributes.position, u = g.attributes.uv, R = rasgele(sd), f = R(6.28); for (let i = 0; i < p.count; i++) { const t = Math.pow(p.getY(i) + .5, 1.5), y = t * boy, a = Math.atan2(p.getZ(i), p.getX(i)), q = r * mix(1, uc, t) * (1 + kok * .75 * Math.exp(-y / (r * 1.5)) * (.65 + .5 * Math.sin(a * 5 + f) + .25 * Math.sin(a * 3 + f * 2))) * (1 + .05 * Math.sin(a * 3 + y * .8)); p.setXYZ(i, Math.cos(a) * q + .10 * r * Math.sin(y * .5 + f), y - (kok && t === 0 ? .4 : 0), Math.sin(a) * q); u.setXY(i, u.getX(i) * tekrar, y / (r * 6.28) * tekrar) } g.computeVertexNormals(); { /* dikiş yerindeki iki sıra köşenin ışığı birleşir */ const n = g.attributes.normal; for (let k = 0; k <= ky; k++) { const a = k * (ry + 1), b = a + ry, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z); n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l) } } return g;
}
/* çam: dev olanın altı çıplak, kuru dallı; gencin dalları yere kadar */
function dallar({ boy, r, bas, kat, dal, uz, kuru = 0, sd, n = 3 }) {
  const K = kap(), R = rasgele(sd); for (let k = 0; k < kuru; k++) { const y = R(1.9, bas + 2), a = R(6.28); kart(K, { x: Math.cos(a) * r * .7, y, z: Math.sin(a) * r * .7, a, uz: R(1.2, 2.6), en: 1.1, kalk: R(-.12, .2), sark: .1, at: 'kuru', don: R(-1.2, 1.2), n: 1, sl0: .0 }) }
  for (let k = 0; k < kat; k++) { const t = k / (kat - 1), y = mix(bas, boy * .97, Math.pow(t, .88)), l = uz * Math.pow(1 - t, .72) + Math.min(.95, .35 + boy * .03), d = Math.max(3, Math.round(dal * (1 - t * .45))), f = R(6.28); for (let i = 0; i < d; i++) { const a = f + i / d * 6.283 + R(-.25, .25), q = l * R(.78, 1.12); kart(K, { x: 0, y: y + R(-.25, .25), z: 0, a, uz: q, en: q * .62 + .25, kalk: mix(.02, .55, t), sark: mix(.42, .30, t) * R(.8, 1.25), at: 'dal', don: R(-.35, .35), n }) } }
  return geo(K);
}
export class Agaclar {
  /* T dokular, U ortak, uWi rüzgâr, UO bölümün ışık ve ıslaklık ayarları */
  constructor(scene, T, U, uWi, UO) {
    const kb = kabukMat(T, U, UO), yp = yaprakMat(T, U, uWi, UO), z = HAFIF ? .7 : 1, D = { boy: 21, r: .46, bas: 6.2, kat: 13, dal: 7, uz: 4.4, kuru: 9 }, G = { boy: 6.4, r: .10, bas: .55, kat: 12, dal: 8, uz: 1.9 };
    /* [gövde, dal] yakın ve uzak */ this.tip = [[[govdeGeo(D.boy, D.r, { sd: 3 }), dallar({ ...D, kat: Math.round(D.kat * z), sd: 11, n: 2 })], [govdeGeo(D.boy, D.r, { ry: 6, ky: 3, sd: 3 }), dallar({ ...D, kat: 7, dal: 5, kuru: 4, sd: 11, n: 1 })]], [[govdeGeo(D.boy * .86, D.r * 1.25, { sd: 9 }), dallar({ ...D, boy: 18, bas: 7.6, kat: Math.round(11 * z), uz: 5, kuru: 12, sd: 29, n: 2 })], [govdeGeo(D.boy * .86, D.r * 1.25, { ry: 6, ky: 3, sd: 9 }), dallar({ ...D, boy: 18, bas: 7.6, kat: 6, dal: 5, uz: 5, kuru: 4, sd: 29, n: 1 })]], [[govdeGeo(G.boy, G.r, { ry: 7, ky: 4, kok: .5, tekrar: 1 }), dallar({ ...G, sd: 5, n: 2 })], [govdeGeo(G.boy, G.r, { ry: 5, ky: 1, kok: 0, tekrar: 1 }), dallar({ ...G, kat: 7, dal: 6, sd: 5, n: 1 })]]];
    const max = HAFIF ? 90 : 170; this.e = this.tip.map(t => t.map((l, k) => l.map((g, j) => { const e = new THREE.InstancedMesh(g, j ? yp : kb, max); e.count = 0; e.frustumCulled = false; e.castShadow = !k; e.receiveShadow = true; e.visible = false; e.setColorAt(0, new THREE.Color()); scene.add(e); return e }))); this.max = max; this.l = []; this.t = 0; this.kb = kb; this.yp = yp; this.uz = 40; this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.E = new THREE.Euler(); this.c = new THREE.Color();
  }
  /* l: {x, y, z, tip 0..2, k ölçek, yaw, ex, ez eğim} */
  kur(l) { this.l = l; this.t = 0; for (const a of l) { a.r = (a.tip < 2 ? (a.tip ? .62 : .5) : .13) * a.k; a.m = new THREE.Matrix4(); this.yerlestir(a); const g = .72 + .5 * ((Math.sin(a.x * 12.9 + a.z * 78.2) * 43758.5) % 1 + 1) % 1; a.ton = g } }
  yerlestir(a) { a.m.compose(V(a.x, a.y, a.z), this.q.setFromEuler(this.E.set(a.ex || 0, a.yaw || 0, a.ez || 0, 'XYZ')), V(a.k, a.k, a.k)); this.t = 0 }
  goster(v) { for (const t of this.e) for (const l of t) for (const e of l) e.visible = v }
  ciz(dt, kam, gor) {
    if ((this.t -= dt) > 0 || !this.l.length) return; this.t = .12; const n = this.e.map(() => [0, 0]), yk = this.yk || (HAFIF ? 9 : 17); for (const a of this.l) { if (a.gizli) continue; const d = Math.hypot(a.x - kam.x, a.z - kam.z); if (d > this.uz || (d > 14 && !gor(a.x, a.y + 5, a.z, .2, 9 * a.k))) continue; const l = d < yk ? 0 : 1, i = n[a.tip][l]; if (i >= this.max) continue; n[a.tip][l]++; for (const j of [0, 1]) { const e = this.e[a.tip][l][j]; e.setMatrixAt(i, a.m); e.setColorAt(i, this.c.setRGB(a.ton, a.ton * (j ? 1.02 : 1), a.ton * (j ? .9 : 1))) } }
    n.forEach((t, k) => t.forEach((c, l) => { for (const e of this.e[k][l]) { e.count = c; e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = true } }));
  }
  /* oyuncuyu gövdeden iter */
  carp(me, pay = .31) { for (const a of this.l) { const dx = me.x - a.x, dz = me.z - a.z, r = a.r + pay; if (a.gizli || a.yatik || Math.abs(dx) > r || Math.abs(dz) > r) continue; const d = Math.hypot(dx, dz) || .01; if (d < r) { me.x = a.x + dx / d * r; me.z = a.z + dz / d * r } } }
}
/* eğreltiler: oyuncunun çevresinde, yoğunluğu sahne söyler. yog(x, z) 0..1 */
export class Egrelti {
  constructor(scene, T, U, uWi, UO) {
    const K = kap(), R = rasgele(7), n = HAFIF ? 6 : 9; for (let i = 0; i < n; i++) { const a = i / n * 6.283 + R(-.3, .3), u = R(.62, 1.0); kart(K, { x: 0, y: -.03, z: 0, a, uz: u, en: .30 * u + .06, kalk: R(.85, 1.35), sark: R(.75, 1.15), at: 'egrelti', don: R(-.25, .25), n: HAFIF ? 2 : 4, sl0: 0 }) }
    this.max = HAFIF ? 420 : 1300; const e = this.e = new THREE.InstancedMesh(geo(K), yaprakMat(T, U, uWi, UO, { sal: 1.4, isik: .22 }), this.max); e.count = 0; e.frustumCulled = false; e.receiveShadow = true; e.visible = false; e.setColorAt(0, new THREE.Color()); scene.add(e); this.at = V(999, 0, 0); this.yog = null
  }
  kur(yog, R = HAFIF ? 13 : 19) { this.yog = yog; this.R = R; this.at.set(999, 0, 0); this.is = null; if (!yog) this.e.count = 0 }
  goster(v) { this.e.visible = v }
  /* oyuncu 3 m yürüyünce yeniden dizilir. İş sekiz kareye bölünür, bitince bir kerede değişir: tek karede yapılınca her 3 metrede bir takılıyordu */
  ciz(p, W) {
    if (!this.yog) { this.is = null; return } const u = this.at.distanceToSquared(p); if (!this.is && u < 9) return; if (!this.is || u > 400) { const R = this.R, st = HAFIF ? .95 : .72, j0 = Math.floor((p.z - R) / st), j1 = Math.ceil((p.z + R) / st); this.is = { p: p.clone(), j: j0, j1, k: 0, st, n: u > 400 ? 1e9 : Math.ceil((j1 - j0) / 8) }; this.at.copy(p); this.tM ||= new Float32Array(this.max * 16); this.tC ||= new Float32Array(this.max * 3) }
    const I = this.is, { st } = I, R = this.R, m = this.m9 ||= new THREE.Matrix4(), q1 = this.q1 ||= new THREE.Quaternion(), q2 = this.q2 ||= new THREE.Quaternion(), vn = this.vn ||= V(), vs = this.vs ||= V(), vp = this.vp ||= V(), P = I.p, hs = (i, j) => { const s = Math.sin(i * 12.99 + j * 78.23) * 43758.5453; return s - Math.floor(s) };
    for (let n = 0; n < I.n && I.j < I.j1; n++, I.j++) { const j = I.j; for (let i = Math.floor((P.x - R) / st); i < (P.x + R) / st && I.k < this.max; i++) { const a = hs(i, j), b = hs(j + 9, i), g = hs(i + 31, j + 5), x = (i + a) * st, z = (j + b) * st, d = Math.hypot(x - P.x, z - P.z); if (d > R || g > this.yog(x, z)) continue; const [gx, gz] = W.grad(x, z), e = Math.hypot(gx, gz); if (e > 1.6) continue; const s = (.62 + .75 * a * a) * clamp((R - d) / 3); q1.setFromUnitVectors(YA, vn.set(-gx * .5, 1, -gz * .5).normalize()); q2.setFromAxisAngle(YA, b * 6.28); m.compose(vp.set(x, W.h(x, z) - .02, z), q1.multiply(q2), vs.set(s, s * (.8 + .4 * g), s)); m.toArray(this.tM, I.k * 16); const t = .60 + .55 * g, c = I.k++ * 3; this.tC[c] = t * (1 + .25 * a); this.tC[c + 1] = t; this.tC[c + 2] = t * .85 } }
    if (I.j < I.j1) return; const e = this.e; e.instanceMatrix.array.set(this.tM.subarray(0, I.k * 16)); e.instanceColor.array.set(this.tC.subarray(0, I.k * 3)); e.count = I.k; e.instanceMatrix.needsUpdate = e.instanceColor.needsUpdate = true; this.is = null
  }
}
/* ---------- gök: iki renk, güneş ışıması, ağır bulut, şimşek ---------- */
export function gokYap(scene, U) {
  const u = { uUf: { value: new THREE.Color() }, uTe: { value: new THREE.Color() }, uGr: { value: new THREE.Color() }, uGy: { value: V(0, .3, 1) }, uBu: { value: .5 }, uBr: { value: new THREE.Color() }, uT: U.uT, uF: U.uF }, e = new THREE.Mesh(new THREE.SphereGeometry(480, 40, 24), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: u, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w;}',
    fragmentShader: `precision highp float;varying vec3 d;uniform vec3 uUf,uTe,uGr,uGy,uBr;uniform float uBu,uT,uF;float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+1.),f.x),f.y);}float b(vec2 p){float s=0.,a=.5;for(int i=0;i<${HAFIF ? 3 : 5};i++){s+=a*n(p);p=p*2.03+7.;a*=.5;}return s;}
void main(){vec3 r=normalize(d);float y=max(r.y,0.);vec3 c=mix(uUf,uTe,smoothstep(.0,.55,y));vec2 p=r.xz/(y+.22)*1.5+uT*.012;float q=b(p+b(p*1.7)*.8),sd=max(dot(r,normalize(uGy)),0.);c+=uGr*(pow(sd,6.)*.30+pow(sd,60.)*.5);float k=smoothstep(.42,.72,q)*smoothstep(.02,.22,y)*uBu;vec3 bc=mix(uBr,uBr*.35,smoothstep(.45,.8,b(p+vec2(.13,-.09))))+uGr*pow(sd,4.)*.5;c=mix(c,bc,k);c+=uF*vec3(.30,.36,.52)*(.35+.9*q);gl_FragColor=vec4(c,1.);}` })); e.renderOrder = 999; e.frustumCulled = false; e.visible = false; scene.add(e); e.u = u; return e;
}
/* ---------- tahta, ip, kaya ---------- */
/* köşeleri kırık, damarı boyuna uzanan tahta. R: rasgele */
export function tahtaGeo(x, y, z, R, k = .06) {
  const g = new THREE.BoxGeometry(x, y, z, 1, 1, 1), p = g.attributes.position, u = g.attributes.uv, n = g.attributes.normal, B = [x, y, z], uz = B.indexOf(Math.max(x, y, z)), ku = R(9), kv = R(9), J = {}; for (let i = 0; i < p.count; i++) { const a = [p.getX(i), p.getY(i), p.getZ(i)], c = a.map(v => v > 0 ? 1 : 0).join(''), j = J[c] ||= [R(-1, 1), R(-1, 1), R(-1, 1)], nn = [Math.abs(n.getX(i)), Math.abs(n.getY(i)), Math.abs(n.getZ(i))], e = nn.indexOf(Math.max(...nn)), s = [0, 1, 2].filter(q => q !== e), U = s.includes(uz) ? uz : s[0], Q = s.find(q => q !== U); u.setXY(i, ku + a[U] * .42, kv + a[Q] * .9); const kc = Math.min(...B) * .16; p.setXYZ(i, a[0] + j[0] * (uz === 0 ? k : kc), a[1] + j[1] * (uz === 1 ? k : kc), a[2] + j[2] * (uz === 2 ? k : kc)) } g.computeVertexNormals(); return g;
}
export const tahtaMat = (T, renk = 0xffffff) => new THREE.MeshStandardMaterial({ map: T.tahta, normalMap: HAFIF ? null : T.tahta_n, color: renk, roughness: .88 });
/* iki nokta arası kiriş */
export function kirisE(a, b, en, mat, R, yuk = en) { const l = a.distanceTo(b), e = new THREE.Mesh(tahtaGeo(en, yuk, l, R, .04), mat); e.position.copy(a).lerp(b, .5); e.lookAt(b); e.castShadow = e.receiveShadow = true; return e }
export const ipMat = new THREE.MeshStandardMaterial({ color: 0x7d6a48, roughness: 1 });
/* noktalardan geçen ip */
export function ipE(P, r = .018, mat = ipMat, n = P.length * 4) { const e = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), n, r, 5), mat); e.castShadow = true; return e }
/* yuvarlak kütük, z ekseni boyunca */
export function kutukGeo(uz, r, sd = 1) { const g = govdeGeo(uz, r, { ry: 12, ky: 8, uc: .72, kok: 0, tekrar: 2, sd }), k = new THREE.CircleGeometry(r * .98, 12); g.rotateX(Math.PI / 2); g.translate(0, 0, -uz / 2); return g }
/* ---------- gaz feneri ---------- */
export class GazFeneri {
  constructor(U) {
    const G = this.g = new THREE.Group(), de = new THREE.MeshStandardMaterial({ color: 0x4d4238, roughness: .45, metalness: .8 }), ek = (g, y, m = de) => { const e = new THREE.Mesh(g, m); e.position.y = y; e.castShadow = false; G.add(e); return e };
    ek(new THREE.CylinderGeometry(.062, .070, .045, 14), .022); ek(new THREE.CylinderGeometry(.034, .055, .022, 14), .055); ek(new THREE.CylinderGeometry(.045, .040, .02, 14), .205); ek(new THREE.ConeGeometry(.058, .045, 14), .236); ek(new THREE.CylinderGeometry(.02, .024, .03, 10), .268);
    for (const a of [0, Math.PI]) { const e = ek(new THREE.CylinderGeometry(.004, .004, .2, 6), .12); e.position.x = Math.cos(a) * .062 } const h = ek(new THREE.TorusGeometry(.07, .0038, 6, 20, Math.PI), .20); h.scale.y = 1.55;
    this.cam = ek(new THREE.SphereGeometry(.047, 14, 10), .13, new THREE.MeshStandardMaterial({ color: 0xffd9a0, transparent: true, opacity: .26, roughness: .1, emissive: 0xff9a3c, emissiveIntensity: 1.2, depthWrite: false })); this.cam.scale.y = 1.45;
    this.alev = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), alevMat(U)); this.alev.scale.set(.052, .105, 1); this.alev.position.y = .088; this.alev.renderOrder = 7; G.add(this.alev); this.sap = .312;
  }
  /* k 0..1 yanma, eg alevin yatması */ yak(k, eg = 0) { this.alev.visible = k > .01; this.alev.material.uniforms.k.value = k; this.alev.material.uniforms.eg.value = eg; this.cam.material.emissiveIntensity = 1.5 * k }
}
/* ---------- ateş böcekleri: yolunu yitirene doğru yönü gösterir ---------- */
export class Bocekler {
  constructor(scene, n = 16) {
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, '#fff'); g.addColorStop(.2, 'rgba(255,240,170,.8)'); g.addColorStop(1, 'rgba(255,220,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    this.n = n; this.P = new Float32Array(n * 3).fill(-999); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); this.e = new THREE.Points(q, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(c), color: new THREE.Color(2.4, 1.9, .55), size: .26, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0 })); this.e.frustumCulled = false; this.e.visible = false; scene.add(this.e); this.k = 0; this.s = 0
  }
  /* yol: oyuncudan hedefe doğru noktalar [[x, z]…]; acik ise belirir, yol boyunca akar */
  ciz(dt, saat, W, yol, acik, zem) {
    this.k = clamp(this.k + (acik && yol?.length > 1 ? dt / 1.5 : -dt / 1.2)); this.e.visible = this.k > .01; if (!this.e.visible) return; this.e.material.opacity = this.k * (.75 + .25 * Math.sin(saat * 3)); if (!yol || yol.length < 2) return; this.s += dt * 1.7;
    let L = 0; const U = [0]; for (let i = 1; i < yol.length; i++) U.push(L += Math.hypot(yol[i][0] - yol[i - 1][0], yol[i][1] - yol[i - 1][1])); const boy = Math.min(L, 15); for (let i = 0; i < this.n; i++) { const s = 1.4 + (this.s + i * boy / this.n) % Math.max(1, boy - 1.4); let k = 1; while (k < U.length - 1 && U[k] < s) k++; const t = clamp((s - U[k - 1]) / (U[k] - U[k - 1] || 1)), x = mix(yol[k - 1][0], yol[k][0], t) + .55 * Math.sin(saat * .9 + i * 2.1), z = mix(yol[k - 1][1], yol[k][1], t) + .55 * Math.cos(saat * .8 + i * 1.7); this.P[i * 3] = x; this.P[i * 3 + 1] = Math.max(W.h(x, z), zem?.(x, z) ?? -99) + .9 + .5 * Math.sin(saat * 1.3 + i * 2.7) ; this.P[i * 3 + 2] = z } this.e.geometry.attributes.position.needsUpdate = true;
  }
}
/* ---------- yaşlı yolcu ---------- */
/* oturuş: kayanın üstünde, iki eli bastonunda */
export class Yasli {
  constructor(scene, U, govde, doku, T) {
    this.f = new Float32Array(LEN); this.tex = new Float32Array(NB * 12); this.dt = new THREE.DataTexture(this.tex, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType); this.kok = new THREE.Matrix4(); this.pos = V(); this.yaw = 0; this.v = 0; this.ph = 0; this.otur = 0; this.kol = 0; this.cev = 0; this.konus = 0; this.sf = new Float32Array(LEN); this.ilk = true;
    const u = { ...U, tC: { value: doku.renk }, tK: { value: doku.kabart }, tS: { value: doku.renk }, tB: { value: this.dt }, ...agizKisi('y'), uYum: { value: this.uY = new THREE.Vector2() }, uL: { value: -9 }, pal: { value: Array.from({ length: 8 }, () => new THREE.Color(0x222222)) } }, [m, d] = M.skinned(u, true); m.clearcoat = 0; m.roughness = .85; govde.g.setIndex(govde.ix[0]); const e = this.e = new THREE.Mesh(govde.g, m); e.customDepthMaterial = d; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; e.visible = false; scene.add(e); icEkle('y', e, M.agizIci(u));
    /* budaklı baston */ const R = rasgele(5), P = []; for (let i = 0; i <= 9; i++) P.push(V(R(-.012, .012), i * .1, R(-.012, .012))); P.push(V(0, .955, .01), V(0, .985, .045), V(0, .975, .085), V(0, .94, .105)); this.baston = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 46, .0135, 8), new THREE.MeshStandardMaterial({ map: T.kabuk, color: 0xa88458, roughness: .7 })); this.baston.castShadow = true; this.baston.visible = false; scene.add(this.baston); this.tik = 0;
  }
  goster(v) { this.e.visible = this.baston.visible = v }
  /* hedefe yürür; dönüş: bastonu yere vurduğu an true */
  yuru(dt, x, z, W, hiz = 1.55, zem) { const dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), v = d > .25 ? hiz : 0; this.v += (v - this.v) * (1 - Math.exp(-dt * 5)); if (d > .05) { const s = Math.min(d, this.v * dt); this.pos.x += dx / d * s; this.pos.z += dz / d * s; const h = Math.atan2(dx, dz); if (v) this.yaw += Math.atan2(Math.sin(h - this.yaw), Math.cos(h - this.yaw)) * (1 - Math.exp(-dt * 4)) } this.pos.y += (Math.max(W.h(this.pos.x, this.pos.z), zem ?? -99) - this.pos.y) * (1 - Math.exp(-dt * 14)); const o = this.ph; this.ph += this.v / 1.28 * dt; return this.v > .3 && Math.floor(o) !== Math.floor(this.ph) }
  don(dt, x, z, h = 4) { const a = Math.atan2(x - this.pos.x, z - this.pos.z); this.yaw += Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw)) * (1 - Math.exp(-dt * h)) }
  /* bak: başını çevirdiği dünya noktası. kaldir: bastonla kütüğü kaldırma 0..1 */
  adim(dt, saat, { bak, kaldir = 0, cevir = -1 } = {}) {
    if (!this.e.visible) return; const f = this.f; if (this.v > .12) { klip('m_yuru', this.ph, f); const g = klip('m_dur', saat / 3.3, new Float32Array(LEN)), k = clamp(this.v / .9); for (let i = 0; i < LEN; i++) f[i] = f[i] * k + g[i] * (1 - k) } else klip('m_dur', saat / 3.3, f);
    const o = this.otur, J = joints(f, 'y'), n = .006 * Math.sin(saat * 1.7), c = Math.cos(this.yaw), s = Math.sin(this.yaw), yer = (x, y, z) => V(this.pos.x + x * c + z * s, this.pos.y + y, this.pos.z - x * s + z * c);
    if (o > .01) { J.P[0].y -= .46 * o; J.P[0].z -= .02 * o; const A = V(.13, .1, .40), B = V(-.13, .1, .34); uzan(J, 14, A, V(.15, .3, 1), o); uzan(J, 18, B, V(-.15, .3, 1), o) } egil(J, .13 + n + .16 * o + .55 * kaldir, 0, -.55);
    if (this.konus > .01) on(J, [5], new THREE.Quaternion().setFromEuler(new THREE.Euler(.05 * Math.sin(saat * 5.1) * this.konus, .05 * Math.sin(saat * 2.3) * this.konus, 0)));
    if (bak) { const a = Math.atan2(bak.x - this.pos.x, bak.z - this.pos.z) - this.yaw, q = clamp(Math.atan2(Math.sin(a), Math.cos(a)), -.95, .95); this.bk = (this.bk || 0) + (q - (this.bk || 0)) * (1 - Math.exp(-dt * 4)); on(J, [4], new THREE.Quaternion().setFromAxisAngle(YA, this.bk * .35)); on(J, [5], new THREE.Quaternion().setFromAxisAngle(YA, this.bk * .85)) }
    /* baston: sağ elde, her iki adımda bir öne konur */ const p = this.ph * 6.283, y0 = this.v > .15 ? .28 + .20 * Math.sin(p) : .27, ka = this.v > .15 ? Math.max(0, Math.cos(p)) * .07 : 0, ust = V(-.27, .90 + n, .24 + .05 * o).lerp(V(-.05, .80, .30), o).lerp(V(-.12, .62, .62), kaldir), alt = V(-.30, ka, y0 + .08).lerp(V(-.02, 0, .56), o).lerp(V(-.12, .20, 1.35), kaldir);
    if (cevir >= 0) { /* çıkrık kolu */ const a = cevir * 6.283; uzan(J, 11, V(-.06, 1.02 + .18 * Math.sin(a), .42 + .18 * Math.cos(a)), V(-.7, -.5, -.4), 1, true); uzan(J, 7, V(.10, 1.02 + .18 * Math.sin(a), .42 + .18 * Math.cos(a)), V(.7, -.5, -.4), 1, true) } else if (this.birak) { /* bastonsuz: iki el göğüs hizasında açılır (korku), sonra yanlara iner */ const k = this.el9 = (this.el9 || 0) + ((this.kork || 0) - (this.el9 || 0)) * (1 - Math.exp(-dt * 7)), ti = .012 * Math.sin(saat * 17) * k; for (const [a, s] of [[7, 1], [11, -1]]) { uzan(J, a, V(s * .30, .84, .08).lerp(V(s * .25, 1.30 + ti, .36), k), V(s * .8, -.5, -.5), 1, true); elCevir(J, a, V(s * .05, -1, .12).lerp(V(-s * .12, 1, .10), k), V(-s, -.05, -.05).lerp(V(-s * .15, .12, 1), k), 1) } } else { uzan(J, 11, ust, V(-.8, -.4, -.5), 1, true); if (o > .3 || kaldir > .1) uzan(J, 7, ust.clone().add(V(.045, -.02, .0)), V(.8, -.4, -.5), Math.max(o, kaldir), true) }
    this.kok.compose(this.pos, new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), this.yat || 0).multiply(new THREE.Quaternion().setFromAxisAngle(YA, this.yaw)), V(1, 1, 1)); bones(J, 'y', this.kok, this.tex); this.dt.needsUpdate = true; this.J = J; this.goz = yer(0, 1.62 - .46 * o, .12);
    this.uY.set(cevir >= 0 || !this.birak && Math.max(o, kaldir) > .5 ? 1 : 0, this.birak && cevir < 0 ? 0 : 1); if (this.birak) return; const A = yer(...(cevir >= 0 ? V(-1.24, 0, .22) : alt).toArray()), B = yer(...(cevir >= 0 ? V(-1.12, .88, .36) : ust).toArray()); this.baston.position.copy(A); this.baston.quaternion.setFromUnitVectors(YA, B.clone().sub(A).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(YA, this.yaw + Math.PI));
  }
}
