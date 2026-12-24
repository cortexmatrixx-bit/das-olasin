// Kum canavarı: çölün altında yaşayan dev. Eli kumdan çıkar, oyuncuyu kapar; başı arkadan yükselir, kükrer, geri fırlatır.
// Biçimi kaynak-model/v2/canavar/yap.py yontar (model/canavar.bin), kumu ve akışı burada boyanır.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
import { clamp } from './dunya.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), mix = (a, b, t) => a + (b - a) * t, us = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t) };
export const ELB = 1.75, BASB = 2.9;
/* telefon: gövdenin çatlakları, tabakaları ve pürüzü bir kez resme pişirilir, her noktada yeniden hesaplanmaz.
   4 birimde bir tekrar eder. rg eğim, b tabaka deseni, a koyuluk */
function pisirKum(ren, tN) {
  const N = 1024, sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new THREE.ShaderMaterial({ uniforms: { tN: { value: tN } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: `precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D tN;
float fb(vec3 p){return textureLod(tN,p*.125,0.).r;}
float cat(vec3 p){return exp(-pow(abs(fb(p*6.+2.)-.5)/.022,2.))*smoothstep(.36,.53,fb(p*2.+7.));}
float yuk(vec3 p){float t=fb(p*2.);return fb(p*8.)*.55+fb(p*24.)*.34+fb(p*62.)*.16-.5*cat(p)+.14*sin(p.y*51.8363+.3*t*52.)*smoothstep(.45,.7,fb(p*2.+5.));}
void main(){vec3 p=vec3(u*4.,1.37);float e=.012,h=yuk(p);vec2 g=vec2(yuk(p+vec3(e,0.,0.)),yuk(p+vec3(0.,e,0.)))-h;g/=e;
gl_FragColor=vec4(clamp(g/32.+.5,0.,1.),fb(vec3(p.x*2.,p.y*12.,1.6))*.7+fb(p*12.)*.3,(1.-.55*cat(p))*(.88+.24*fb(p*40.))*.88);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); const t = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }), eski = ren.getRenderTarget(); t.texture.anisotropy = 2; ren.setRenderTarget(t); ren.render(sc, cam); ren.setRenderTarget(eski); m.dispose(); q.geometry.dispose(); return t.texture;
}
const YAKIN = `{float cd=length(vViewPosition);if(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>smoothstep(1.3,3.,cd))discard;} /* kameraya değince görüşü kapatmaz */`;
const EGIM = `vec3 dx=dFdx(rP),dy=dFdy(rP),vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);vec2 hd=vec2(dot(g,dx),dot(g,dy))*.024*(1.-.6*ak);vec3 r1=cross(vy,normal),r2=cross(normal,vx);float dt=dot(vx,r1);vec3 vg=sign(dt)*(hd.x*r1+hd.y*r2);float so=clamp(1.6-length(vViewPosition)*.03,.25,1.);normal=normalize(abs(dt)*normal-vg*so*2.);`;
const GOLGE = '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(.25,1.,vA);reflectedLight.directDiffuse*=mix(.45,1.,vA);';
function kumHafif(U, duz, tC) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .96 }); m.customProgramCacheKey = () => 'canavarH' + !!duz; m.onBeforeCompile = s => {
    s.uniforms.tN = U.tN; s.uniforms.uT = U.uT; s.uniforms.tC = { value: tC };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float ao;varying vec3 rP,rN,wP,wN;varying float vA;').replace('#include <project_vertex>', '#include <project_vertex>\nrP=position;rN=normal;vA=ao;wP=(modelMatrix*vec4(transformed,1.)).xyz;wN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 rP,rN,wP,wN;varying float vA;uniform highp sampler3D tN;uniform sampler2D tC;uniform float uT;float ak;vec3 g;')
      .replace('#include <color_fragment>', duz ? `${YAKIN}
{vec4 d=texture2D(tC,wP.xz*.22);vec2 e1=texture(tN,wP*.1125).rg;ak=0.;g=vec3(d.x-.5,0.,d.y-.5)*7.;vec3 co=mix(vec3(.47,.27,.125),vec3(.74,.49,.265),smoothstep(.25,.75,e1.r*.6+d.b*.4))*(.94+.08*sin((wP.x*.82+wP.z*.57+(e1.r-.5)*4.)*7.5));diffuseColor.rgb=co*mix(vec3(.30,.20,.16),vec3(1.),smoothstep(.05,.95,vA))*.76;}` : `${YAKIN}
{vec3 a=normalize(rN);a*=a;a*=a;a/=a.x+a.y+a.z;vec4 x=texture2D(tC,rP.zy*.25,-1.3),y=texture2D(tC,rP.xz*.25,-1.3),z=texture2D(tC,rP.xy*.25+.37,-1.3),d=x*a.x+y*a.y+z*a.z;g=(vec3(0.,x.y-.5,x.x-.5)*a.x+vec3(y.x-.5,0.,y.y-.5)*a.y+vec3(z.xy-.5,0.)*a.z)*56.;
vec2 f=texture(tN,rP*.3875).rg;float ny=normalize(wN).y;
vec3 sa=mix(vec3(.47,.27,.125),vec3(.74,.49,.265),smoothstep(.25,.75,f.r*.5+d.b*.5)),ky=mix(vec3(.27,.125,.06),vec3(.62,.37,.19),smoothstep(.28,.72,d.b));
/* akan kum: yer çekimiyle aşağı süzülen ince teller */
ak=smoothstep(.60,.76,texture(tN,vec3(wP.x*3.4,wP.y*.55+uT*1.5,wP.z*3.4)*.35).r)*smoothstep(.9,.1,abs(ny))*.8;
diffuseColor.rgb=mix(ky,sa,max(smoothstep(.15,.75,ny+(f.r-.5)*.7),ak*.85))*pow(min(d.a*1.136,1.05),1.9)*mix(vec3(.30,.20,.16),vec3(1.),smoothstep(.05,.95,vA))*.76;}`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{${EGIM}}`).replace('#include <aomap_fragment>', GOLGE);
  }; return m;
}
/* kum: çölle aynı renk, rüzgârın oyduğu tabakalar, üstünden aşağı akan ince kum */
function kumMat(U, duz) { /* duz: yığınlar, çölün kendi kumu gibi, çatlaksız */
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .96 }); m.customProgramCacheKey = () => 'canavar' + !!duz; m.onBeforeCompile = s => {
    s.uniforms.tN = U.tN; s.uniforms.uT = U.uT; const d = (a, b) => { if (!a) throw b; return a };
    s.vertexShader = d(s.vertexShader, 'v').replace('#include <common>', '#include <common>\nattribute float ao;varying vec3 rP,wP,wN;varying float vA;').replace('#include <project_vertex>', '#include <project_vertex>\nrP=position;vA=ao;wP=(modelMatrix*vec4(transformed,1.)).xyz;wN=normalize(mat3(modelMatrix)*objectNormal);');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
${duz ? '#define DUZ' : ''}
varying vec3 rP,wP,wN;varying float vA;uniform highp sampler3D tN;uniform float uT;float fb(vec3 p){return texture(tN,p*.125).r;}float ak;
float cat(vec3 p){return exp(-pow(abs(fb(p*5.5+2.)-.5)/.022,2.))*smoothstep(.42,.6,fb(p*2.3+7.));}
float yuk(vec3 p){
#ifdef DUZ
return fb(p*3.)*1.6+fb(p*14.)*.5;
#endif
float t=fb(p*2.4);return fb(p*8.)*.55+fb(p*23.)*.34+fb(p*61.)*.16-.5*cat(p)+.14*sin((p.y+.3*t)*52.)*smoothstep(.45,.7,fb(p*1.7+5.));}`)
      
      .replace('#include <color_fragment>', `{float cd=length(vViewPosition);if(fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))>smoothstep(1.3,3.,cd))discard;} /* kameraya değince görüşü kapatmaz */
float f1=fb(rP*3.1),f2=fb(rP*11.),f3=fb(rP*40.);float ny=normalize(wN).y;
vec3 sa=mix(vec3(.47,.27,.125),vec3(.74,.49,.265),smoothstep(.25,.75,f1*.5+f2*.5))*(.88+.24*f3);
vec3 ky=mix(vec3(.27,.125,.06),vec3(.62,.37,.19),smoothstep(.28,.72,fb(vec3(rP.x*1.2,rP.y*13.,rP.z*1.2))*.7+f2*.3));
float ust=smoothstep(.15,.75,ny+(f1-.5)*.7);
/* akan kum: yer çekimiyle aşağı süzülen ince teller */
vec3 q=vec3(wP.x*3.4,wP.y*.55+uT*1.5,wP.z*3.4);ak=smoothstep(.56,.72,texture(tN,q*.35).r*.6+texture(tN,q*.9+.3).r*.4)*smoothstep(.9,.1,abs(ny));
vec3 co=mix(ky,sa,max(ust,ak*.85));float a=vA*vA;co*=1.-.55*cat(rP);co*=mix(vec3(.30,.20,.16),vec3(1.),smoothstep(.05,.95,vA));
#ifdef DUZ
float e1=fb(wP*.9),e2=fb(wP*3.7);co=mix(vec3(.47,.27,.125),vec3(.74,.49,.265),smoothstep(.25,.75,e1*.6+e2*.4))*(.94+.08*sin((wP.x*.82+wP.z*.57+(e1-.5)*4.)*7.5));co*=.93+.14*fb(wP*21.);
#endif
diffuseColor.rgb=co*.76;`)
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{float e=.012;vec3 P=rP;float h0=yuk(P);vec3 g=vec3(yuk(P+vec3(e,0.,0.))-h0,yuk(P+vec3(0.,e,0.))-h0,yuk(P+vec3(0.,0.,e))-h0)/e;vec3 dx=dFdx(rP),dy=dFdy(rP),vx=dFdx(-vViewPosition),vy=dFdy(-vViewPosition);vec2 hd=vec2(dot(g,dx),dot(g,dy))*.024*(1.-.6*ak);vec3 r1=cross(vy,normal),r2=cross(normal,vx);float dt=dot(vx,r1);vec3 vg=sign(dt)*(hd.x*r1+hd.y*r2);float so=clamp(1.6-length(vViewPosition)*.03,.25,1.);normal=normalize(abs(dt)*normal-vg*so*length(modelN));}`.replace('*length(modelN)', '*2.'))
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=mix(.25,1.,vA);reflectedLight.directDiffuse*=mix(.45,1.,vA);');
  }; return m;
}
async function oku() {
  const r = await fetch(`model/canavar${HAFIF ? '-az' : ''}.bin`); if (!r.ok) throw r.status; const b = await r.arrayBuffer(), n = new DataView(b).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n;
  return H.map(h => {
    const al = (T, k) => { const a = new T(b, o, k); o += Math.ceil(a.byteLength / 4) * 4; return a }, p = al(Int16Array, h.v * 3), na = al(Int8Array, h.v * 4), wi = al(Uint8Array, h.v * 4), w = al(Uint8Array, h.v * 4), ix = al(Uint16Array, h.t * 3), g = new THREE.BufferGeometry(), P = new Float32Array(h.v * 3), A = new Float32Array(h.v), N = new Float32Array(h.v * 3);
    for (let i = 0; i < h.v; i++) { for (let k = 0; k < 3; k++) { P[i * 3 + k] = p[i * 3 + k] / 32767 * h.s; N[i * 3 + k] = na[i * 4 + k] / 127 } A[i] = na[i * 4 + 3] / 127 }
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('ao', new THREE.BufferAttribute(A, 1)); g.setAttribute('skinIndex', new THREE.BufferAttribute(wi, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); g.setIndex(new THREE.BufferAttribute(ix, 1)); return { ad: h.ad, g, kemik: h.kemik };
  });
}
function iskelet(d, m) {
  const K = d.kemik.map(k => { const b = new THREE.Bone(); b.name = k.ad; return b }); d.kemik.forEach((k, i) => { K[i].position.fromArray(k.k); if (k.a >= 0) { K[i].position.sub(V(...d.kemik[k.a].k)); K[k.a].add(K[i]) } });
  const e = new THREE.SkinnedMesh(d.g, m); e.add(K[0]); e.updateMatrixWorld(true); e.bind(new THREE.Skeleton(K)); e.castShadow = !HAFIF; e.receiveShadow = true; e.frustumCulled = false; e.K = Object.fromEntries(K.map(b => [b.name, b])); return e;
}
const PAR = ['i', 'o', 'y', 's'], BE = V(.55, .1, -.83).normalize(); /* baş parmağın kıvrılma ekseni */
/* kapa: 0 açık pençe, 1 yumruk; ac: parmakların yanlara açılması */
export function parmaklar(e, kapa, ac = 0, tit = 0) {
  PAR.forEach((p, i) => { const k = clamp(kapa * 1.12 - i * .035), g = mix(-.38, 1.12, k) + tit * Math.sin(tit * 40 + i * 2); e.K[p + 0].rotation.set(g, 0, (i - 1.4) * .13 * ac * (1 - k)); e.K[p + 1].rotation.x = mix(.42, 1.25, k); e.K[p + 2].rotation.x = mix(.40, .85, k) });
  const k = clamp(kapa); e.K.b0.quaternion.setFromAxisAngle(BE, mix(.35, -.62, k)); e.K.b1.quaternion.setFromAxisAngle(BE, mix(-.10, -.55, k)); e.K.b2.quaternion.setFromAxisAngle(BE, mix(-.25, -.70, k));
}
export class Canavar {
  constructor(o) { this.o = o; this.hazir = false }
  /* oyuncu elinde mi: bu sürede kendi yürüyüşü durur */
  get tutuyor() { return this.hal === 'tut' || this.hal === 'uc' }
  async yukle() {
    if (this.is) return this.is; return this.is = oku().then(([el, bas]) => {
      const { U, ren } = this.o, tC = HAFIF && ren ? pisirKum(ren, U.tN.value) : null, mat = d => tC ? kumHafif(U, d, tC) : kumMat(U, d), m = mat(0); this.m = mat(1); const g = this.g = new THREE.Group(); this.el = iskelet(el, m); this.el.scale.setScalar(ELB); this.sol = iskelet(el, m); this.sol.scale.set(-ELB, ELB, ELB); this.bas = iskelet(bas, m); this.bas.scale.setScalar(BASB); g.add(this.el, this.sol, this.bas);
      this.goz = [-1, 1].map(y => { const e = new THREE.Mesh(new THREE.SphereGeometry(.05, 18, 12).scale(1.45, .62, .7).rotateZ(y * .32), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 2.6, .45) })); e.position.set(y * .235, .13, .50).sub(V(0, -.75, -.25)); this.bas.K.b.add(e); return e });
      g.visible = false; this.o.scene.add(g); this.son(); this.gizle(); this.hazir = true;
    });
  }
}
/* toz bulutu ve dökülen kum: k 0 iri yumuşak toz, 1 ağır tane */
const NT = HAFIF ? 260 : 620;
class Toz {
  constructor(scene, uPx) {
    const g = this.g = new THREE.BufferGeometry(); this.p = new Float32Array(NT * 3); this.a = new Float32Array(NT * 3); this.h = new Float32Array(NT * 3); this.o = new Float32Array(NT); this.b = new Float32Array(NT); this.t = new Uint8Array(NT); this.i = 0; this.can = 0;
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3)); g.setAttribute('a', new THREE.BufferAttribute(this.a, 3)); const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uPx }, vertexShader: 'attribute vec3 a;uniform float uPx;varying vec2 v;void main(){vec4 q=modelViewMatrix*vec4(position,1.);v=a.yz;float d=-q.z;gl_Position=projectionMatrix*q;gl_PointSize=min(a.x/(uPx*max(d,.3)),500.);v.x*=smoothstep(.6,2.2,d);if(a.y<=0.)gl_Position=vec4(2.,2.,2.,1.);}', fragmentShader: 'precision highp float;varying vec2 v;void main(){vec2 p=gl_PointCoord*2.-1.;float r=dot(p,p);if(r>1.)discard;float k=mix((1.-r)*(1.-r),1.,step(.5,v.y));vec3 c=mix(vec3(.34,.20,.09),vec3(.62,.42,.22),clamp(.6-p.y*.5,0.,1.));gl_FragColor=vec4(c*mix(1.,.8,step(.5,v.y)),k*v.x);}' });
    this.m = new THREE.Points(g, m); this.m.frustumCulled = false; this.m.renderOrder = 5; this.m.visible = false; scene.add(this.m);
  }
  at(x, y, z, vx, vy, vz, omur, boy, tane) { const i = this.i = (this.i + 1) % NT, k = i * 3; this.p[k] = x; this.p[k + 1] = y; this.p[k + 2] = z; this.h[k] = vx; this.h[k + 1] = vy; this.h[k + 2] = vz; this.o[i] = this.b[i] = omur; this.t[i] = tane ? 1 : 0; this.a[k] = boy; this.a[k + 2] = tane ? 1 : 0; this.can = Math.max(this.can, omur) }
  adim(dt, W) {
    if (this.can <= 0) { this.m.visible = false; return } this.can -= dt; this.m.visible = true;
    for (let i = 0; i < NT; i++) { const k = i * 3; if (this.o[i] <= 0) { this.a[k + 1] = 0; continue } this.o[i] -= dt; const u = clamp(this.o[i] / this.b[i]), ta = this.t[i], s = Math.exp(-dt * (ta ? .4 : 2.2)); this.h[k] *= s; this.h[k + 2] *= s; this.h[k + 1] = ta ? this.h[k + 1] - 9.8 * dt : this.h[k + 1] * s; for (let q = 0; q < 3; q++) this.p[k + q] += this.h[k + q] * dt; if (ta) { if (this.p[k + 1] < W.h(this.p[k], this.p[k + 2])) this.o[i] = 0; this.a[k + 1] = Math.min(1, u * 4) } else { this.a[k] += dt * 1.1; this.a[k + 1] = .34 * u * Math.min(1, (1 - u) * 9) } }
    this.g.attributes.position.needsUpdate = this.g.attributes.a.needsUpdate = true;
  }
  sil() { this.o.fill(0); this.can = 0; this.m.visible = false }
}
/* zemine oturan kum yığını: r uzaklığına göre yükseklik; kolun ve başın dibini kapatır, ilerleyen tümsek de budur */
function yigin(m, prof, ic, n = 40, h = 8) {
  const P = [], ix = [], g = new THREE.BufferGeometry(); for (let j = 0; j <= h; j++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = mix(ic, 1, j / h); P.push(Math.cos(a) * r, 0, Math.sin(a) * r); if (j < h) { const p = j * n + i, q = j * n + (i + 1) % n; ix.push(p, q, p + n, q, q + n, p + n) } }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('ao', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3).fill(1), 1)); g.setIndex(ix); const e = new THREE.Mesh(g, m); e.frustumCulled = false; e.receiveShadow = true; e.visible = false;
  /* W yüzeyine serer. b: yarıçap, y: yükseklik */
  e.ser = (W, x, z, b, y, t = 0) => { const p = g.attributes.position, y0 = W.h(x, z); e.position.set(x, 0, z); for (let j = 0; j <= h; j++) for (let i = 0; i < n; i++) { const a = i / n * 6.2832, r = mix(ic, 1, j / h), d = 1 + .13 * Math.sin(a * 3 + x) + .08 * Math.sin(a * 7 + z), X = Math.cos(a) * r * b * d, Z = Math.sin(a) * r * b * d; const h0 = W.h(x + X, z + Z); p.setXYZ(j * n + i, X, h0 - .09 + y * prof(r) * clamp(2.2 - Math.abs(h0 - y0) / b * 1.6) * (1 + .16 * Math.sin(a * 5 + r * 9 + t) + .10 * Math.sin(a * 11 - r * 6)), Z) } p.needsUpdate = true; g.computeVertexNormals(); e.visible = y > .01 }; return e;
}
const YA = V(0, 1, 0), KOL = 2.9 * ELB, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
/* ayar: ara iki saldırı arası, hiz tümseğin hızı, uyar yer titremesinin süresi, kilit elin yeri belli olduktan sonra kaçmaya kalan süre, r elin kaptığı yarıçap, geri kaç metre geriye atar, kum ve can bedeli */
export const DEV = { ilk: 9, ara: [9, 13], hiz: 7.2, uyar: 1.05, kilit: .58, r: 1.75, geri: 15, kum: .09, can: .17 };
const TUT = 2.62, UC = 1.15;
const KUKRE = .5; // kükreme kaydının ilk yarım saniyesi içeri çekilen kum: ağız 1.05'te açılırken kükrer
Object.assign(Canavar.prototype, {
  kur() { this.hal = ''; this.bek = DEV.ilk; this.t = 0; this.say = 0; this.dedi = 0; this.sayac = [0, 0]; this.kes = 0; if (this.hazir) this.gizle() },
  /* yer altı uğultusu: uzaktayken boğuk, yaklaştıkça açılır, tam altında kabarırken en yüksek; eli çıkınca susar */
  ugulda(mode) {
    const { me, snd } = this.o, H = mode === 'oyun' ? this.hal : '', y = clamp(1 - Math.hypot(me.x - this.x, me.z - this.z) / 17);
    if (H === 'iz') snd.level('canavar_yer', .12 + .43 * y * y, 380 + 1900 * y * y); else if (H === 'uyar') snd.level('canavar_yer', .55 + .3 * us(0, DEV.uyar, this.t), 2300 + 4500 * us(0, DEV.uyar, this.t)); else if (H === 'git') snd.level('canavar_yer', .2 * (1 - clamp(this.t)), 500); else snd.level('canavar_yer', 0);
  },
  gizle() { if (!this.hazir) return; this.g.visible = false; this.toz.sil(); this.tum.visible = this.y1.visible = this.y2.visible = false; this.hal = ''; this.basT = -1; this.o.snd.level('canavar_yer', 0) },
  son() { const c = this.o; this.toz = new Toz(c.scene, this.uPx = { value: .001 }); this.tum = yigin(this.m, r => (1 - r * r) ** 2, 0); this.y1 = yigin(this.m, r => Math.max(0, Math.sin(r * 3.1416)) ** 1.3 * (1 - .4 * r), .12); this.y2 = yigin(this.m, r => Math.max(0, Math.sin(r * 3.1416)) ** 1.2 * (1 - .4 * r), .2); c.scene.add(this.tum, this.y1, this.y2); this.basT = -1 },
  /* kaya, kuyu, köy ve çeşme çevresinde kumdan çıkamaz */
  guvenli(x, z) { return this.o.guvenli(x, z) },
  /* x, z: elin çıkacağı yer. f: canavarın yüzünün oyuncuya göre yönü */
  poz(h, kapa, egik, ac = 1) {
    const q = new THREE.Quaternion().setFromAxisAngle(YA, this.yon), e = V(-this.dz, 0, this.dx); /* fırlatma yönüne yatırma ekseni */ e.crossVectors(YA, V(this.dx, 0, this.dz)).normalize();
    q.premultiply(new THREE.Quaternion().setFromAxisAngle(e, egik * .55)); this.el.position.set(this.x, this.y + h - KOL, this.z).add(V(0, KOL, 0).applyQuaternion(q)); this.el.quaternion.copy(q);
    const l = e.clone().applyAxisAngle(YA, -this.yon), b = new THREE.Quaternion(); for (const [k, w] of [['k1', .25], ['k2', .4], ['av', .5]]) this.el.K[k].quaternion.copy(b.setFromAxisAngle(l, egik * w)); parmaklar(this.el, kapa, ac); this.el.updateMatrixWorld(true);
  },
  avuc() { return this.el.K.av.localToWorld(V(0, 1.12, .44)) },
  /* başın yeri: fırlatacağı yönün tersinde, zemin orada düzgün değilse yana kayar */
  basYeri(me) { const { W } = this.o; let en = 1e9, b = this.F; for (const a of [0, .35, -.35, .7, -.7, 1.1, -1.1]) { const f = this.F + a, x = this.x + Math.sin(f) * 7.6, z = this.z + Math.cos(f) * 7.6; let p = Math.abs(a) * .7; for (const [u, v] of [[0, 0], [2.4, 0], [-2.4, 0], [0, 2], [0, -2.6]]) p += Math.abs(W.h(x + u, z + v) - this.y) * .8; for (const r of [2.5, 5, 7]) p += Math.max(0, W.h(this.x - Math.sin(f) * r, this.z - Math.cos(f) * r) - this.y - 1.2) * 2; if (p < en) { en = p; b = f } } this.F = b; this.bx = this.x + Math.sin(b) * 8 + Math.cos(b) * 3; this.bz = this.z + Math.cos(b) * 8 - Math.sin(b) * 3; this.by = Math.min(this.y + 1.5, W.h(this.bx, this.bz)) },
  dok(n, p, s, boy = .045) { for (let i = 0; i < n; i++) this.toz.at(p.x + rnd(-s, s), p.y + rnd(-s, s) * .6, p.z + rnd(-s, s), rnd(-.5, .5), rnd(-.6, .4), rnd(-.5, .5), rnd(.7, 1.5), boy * rnd(.5, 1.3), 1) },
  patla(x, z, r, g, n = 1) { const y = this.o.W.h(x, z), k = HAFIF ? .45 : 1; for (let i = 0; i < 95 * k * n; i++) { const a = rnd(6.283), q = rnd(r); this.toz.at(x + Math.cos(a) * q, y + rnd(.3), z + Math.sin(a) * q, Math.cos(a) * rnd(.6, 3.4), rnd(2.4, 8) * g, Math.sin(a) * rnd(.6, 3.4), rnd(.9, 2), rnd(.03, .09), 1) } for (let i = 0; i < 46 * k * n; i++) { const a = rnd(6.283), q = rnd(r); this.toz.at(x + Math.cos(a) * q, y + .3, z + Math.sin(a) * q, Math.cos(a) * rnd(1, 4.6), rnd(.6, 4) * g, Math.sin(a) * rnd(1, 4.6), rnd(1.1, 2.4), rnd(1.1, 2.1)) } },
  adim(dt) {
    if (!this.hazir) return; const { W, me, hint, snd, sars, tumble, touch } = this.o; this.t += dt;
    if (this.hal === '') {
      if ((this.bek -= dt) > 0 || me.fly || this.guvenli(me.x, me.z)) return; const a = me.yaw + rnd(2.2, 4.1), r = 15; this.x = me.x + Math.sin(a) * r; this.z = me.z + Math.cos(a) * r; const u = Math.hypot(this.x, this.z); if (u > 78) { this.x *= 78 / u; this.z *= 78 / u } this.hal = 'iz'; this.t = 0; this.v = DEV.hiz; hint(this.dedi++ < 2 ? 'Yer titriyor! Kum canavarı geliyor. Yana kaç ya da bir kayanın dibine gir' : 'Kum canavarı geliyor!', 3.4);
    } else if (this.hal === 'iz') { /* yerin altından oyuncuya doğru gelen tümsek */
      const X = me.x + me.vx * DEV.kilit, Z = me.z + me.vz * DEV.kilit, dx = X - this.x, dz = Z - this.z, d = Math.hypot(dx, dz) || 1; if (this.guvenli(me.x, me.z)) { this.kac = (this.kac || 0) + dt; if (this.kac > 1.6 || this.t > 9) { this.kac = 0; this.hal = 'git'; this.t = 0; hint('Kayanın dibine çıkamadı, uzaklaşıyor', 2.2); return } } else this.kac = 0;
      const v = Math.min(this.v += dt * .5, d / dt) * (this.kac ? .15 : 1); this.x += dx / d * v * dt; this.z += dz / d * v * dt; sars(.05 * clamp(1 - d / 14)); if (Math.random() < dt * 26) { const y = W.h(this.x, this.z); this.toz.at(this.x + rnd(-1, 1), y + .4, this.z + rnd(-1, 1), rnd(-.8, .8), rnd(.5, 1.6), rnd(-.8, .8), rnd(.7, 1.3), rnd(.7, 1.3)); this.toz.at(this.x + rnd(-1, 1), y + .5, this.z + rnd(-1, 1), rnd(-1.4, 1.4), rnd(1.5, 3.4), rnd(-1.4, 1.4), .9, rnd(.05, .1), 1) } if (d < .7 && !me.fly && !me.mantle && !this.kac) { this.hal = 'uyar'; this.t = 0; snd.tasSesi('kaya', 5, 0, .8, .7) } if (this.t > 11) { this.hal = 'git'; this.t = 0 }
    } else if (this.hal === 'uyar') { /* olduğu yerde kabarır: kaçma anı */
      if (this.t < DEV.uyar - DEV.kilit && !me.fly) { const dx = me.x + me.vx * DEV.kilit - this.x, dz = me.z + me.vz * DEV.kilit - this.z, d = Math.hypot(dx, dz), v = Math.min(8 * dt, d); if (d > .01) { this.x += dx / d * v; this.z += dz / d * v } }
      sars(.13 + .12 * this.t); if (Math.random() < dt * 60) { const a = rnd(6.283), r = rnd(.4, 1.7), y = W.h(this.x, this.z); this.toz.at(this.x + Math.cos(a) * r, y + .3, this.z + Math.sin(a) * r, 0, rnd(2, 4.6), 0, .9, rnd(.05, .11), 1); this.toz.at(this.x + Math.cos(a) * r, y + .3, this.z + Math.sin(a) * r, 0, rnd(.6, 1.6), 0, .9, rnd(.6, 1.1)) }
      if (this.t >= DEV.uyar) { this.t = 0; this.y = W.h(this.x, this.z); const d = Math.hypot(me.x - this.x, me.z - this.z), al = d < DEV.r && !me.mantle && me.tumble <= 0 && me.y - this.y < 1.6 && !this.guvenli(me.x, me.z); this.patla(this.x, this.z, 1.3, 1); sars(.7); snd.play('canavar_cik', .9, rnd(.94, 1.04)); snd.tasSesi('kaya', 6, 0, .7, .62); this.kacti = !al; this.sayac[al ? 1 : 0]++; this.F = me.yaw; this.dx = Math.sin(me.yaw); this.dz = Math.cos(me.yaw);
        if (al) { this.hal = 'tut'; this.x = me.x; this.z = me.z; this.y = W.h(me.x, me.z); this.hedefle(); this.F = Math.atan2(-this.dx, -this.dz); this.basYeri(me); this.yon = this.F + Math.PI; this.x += Math.sin(this.F) * .7; this.z += Math.cos(this.F) * .7; this.basT = 0; this.kukredi = this.kukSes = 0; me.mantle = null; me.fly = true; me.crouch = 0; me.vx = me.vz = me.vy = 0; this.y0 = me.y; hint('Kum canavarı seni yakaladı!', 1.8) } else { this.hal = 'bos'; snd.play('canavar_bos', .8, rnd(.92, 1.06), .45); this.yon = Math.atan2(me.x - this.x, me.z - this.z); this.say++; hint(this.say < 3 ? 'Kaçtın! Eli boşa kapandı' : 'Kaçtın!', 1.8) } this.g.visible = true }
    } else if (this.hal === 'bos') { if (Math.random() < dt * 30) this.dok(1, this.avuc(), .8); if (this.t > 2.1) this.bitti() }
    else if (this.hal === 'uc') { const u = clamp(this.t / UC); me.x = mix(this.ux, this.hx, u); me.z = mix(this.uz, this.hz, u); me.y = mix(this.uy, this.hy, u) + 4.6 * u * (1 - u) * 2; me.vx = (this.hx - this.ux) / UC; me.vz = (this.hz - this.uz) / UC; me.yaw += dt * 5; if (u >= 1) { me.y = this.hy; me.fly = false; this.hal = 'bat'; this.t = 0; const dx = this.hx - this.ux, dz = this.hz - this.uz; tumble(dx, dz, 0, 'Canavar seni geri fırlattı!', DEV.can, 'Canın bitti, kum canavarı seni fırlattı.'); this.o.kumla(DEV.kum); me.vy = 1.5; this.patla(me.x, me.z, .5, .4, .4) } }
    else if (this.hal === 'bat') { if (this.t > 2.2) this.bitti() } else if (this.hal === 'git') { if (this.t > 1) { this.hal = ''; this.bek = rnd(3.5, 6) } }
    else if (this.hal === 'tut') { if (this.t > KUKRE && !this.kukSes) { this.kukSes = 1; snd.play('canavar_kukre', .95, rnd(.96, 1.03)) } if (this.t > 1.05 && !this.kukredi) this.kukredi = 1; if (this.kukredi && this.t < 1.95) sars(.32); if (this.t >= TUT) { this.elde(me); Object.assign(this, { hal: 'uc', t: 0, ux: me.x, uy: me.y, uz: me.z }); snd.play('canavar_firlat', .85, rnd(.95, 1.05)); this.dok(HAFIF ? 14 : 40, this.avuc(), 1) } }
  },
  bitti() { this.hal = ''; this.bek = rnd(...DEV.ara) ; this.g.visible = false; this.y1.visible = this.y2.visible = false; this.basT = -1 },
  /* geri atılacak yer: geçtiği yolun gerisinde düz, boş bir nokta */
  hedefle() { const { W, me, yol } = this.o, P = yol(); let k = 0, b = 1e9; P.forEach((p, i) => { const d = Math.hypot(p[0] - me.x, p[1] - me.z); if (d < b) { b = d; k = i } }); let l = 0; while (k > 0 && l < DEV.geri) { l += Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); k-- } while (k > 0 && this.o.dolu(P[k][0], P[k][1])) k--; this.hx = P[k][0]; this.hz = P[k][1]; this.hy = W.h(this.hx, this.hz); const dx = this.hx - me.x, dz = this.hz - me.z, d = Math.hypot(dx, dz) || 1; this.dx = dx / d; this.dz = dz / d },
  /* avucun içindeki oyuncu */
  elde(me) { const p = this.avuc(), u = us(0, .22, this.t); me.x = mix(me.x, p.x, u); me.z = mix(me.z, p.z, u); me.y = mix(me.y, p.y - 1.12, u); me.yaw += wrap(this.F - me.yaw) * u * .3 },
  /* her karede: elin, başın, yığınların hâli */
  ciz(dt, mode, uPx) {
    if (!this.hazir) return; const { W, me } = this.o, t = this.t, H = this.hal; this.uPx.value = uPx; this.toz.adim(dt, W); this.ugulda(mode);
    if (H === 'iz') this.tum.ser(W, this.x, this.z, 2.4, .75 * us(0, .5, t), t * 9); else if (H === 'uyar') this.tum.ser(W, this.x, this.z, 2.5, .60 + .32 * us(0, DEV.uyar, t) + .07 * Math.sin(t * 46), t * 30); else if (H === 'git') this.tum.ser(W, this.x, this.z, 2.5, .85 * (1 - us(0, .9, t)), t * 9); else this.tum.visible = false;
    if (H === 'tut') { const kalk = us(.28, 1.1, t), sar = us(1.95, 2.35, t), at = us(2.35, 2.72, t); this.poz(mix(-.95 - 3.6 * (1 - us(0, .10, t)), 2.7, kalk) + .10 * Math.sin(t * 5) * kalk, mix(.10, .84, us(.02, .24, t)), -.42 * sar + 1.25 * at + (this.kukredi && t < 2 ? .02 * Math.sin(t * 60) : 0), 1 - us(0, .2, t)); this.elde(me); if (Math.random() < dt * (HAFIF ? 20 : 60)) this.dok(1, this.avuc().add(V(0, -.8, 0)), .9) }
    else if (H === 'uc' || H === 'bat') { const s = t + (H === 'bat' ? UC : 0); this.poz(mix(2.7, -6.2, us(.5, 1.9, s)), mix(.84, 0, us(0, .16, s)), .83 + .42 * us(0, .16, s) - .6 * us(.3, 1.4, s), 1) }
    else if (H === 'bos') { this.poz(mix(mix(-6, .5, us(0, .16, t)), -6.4, us(1.1, 2.0, t)), .1 + .8 * us(.12, .34, t), .25 * Math.sin(t * 9) * Math.exp(-t * 2), 1 - us(.1, .3, t)) }
    const el = H === 'tut' || H === 'uc' || H === 'bat' || H === 'bos'; this.el.visible = el; const kay = H === 'bos' ? 1 - us(1.5, 2.1, t) : H === 'bat' ? 1 - us(1, 2.1, t) : 1; if (el) this.y1.ser(W, this.x, this.z, 3.1, .95 * us(0, .15, H === 'tut' || H === 'bos' ? t : 1) * kay, 2);
    /* baş */
    const B = this.basT >= 0 && (H === 'tut' || H === 'uc' || H === 'bat'); this.bas.visible = this.sol.visible = B; if (B) {
      this.basT += dt; const s = H === 'tut' ? t : H === 'uc' ? TUT + t : TUT + UC + t, yuk = us(.18, 1.0, s) * (1 - us(TUT + 1.3, TUT + 3.0, s)), a = us(1.0, 1.2, s) * (1 - us(1.8, 2.1, s)), y = this.F + Math.PI; if (!this.bp && s > .2) { this.bp = 1; this.patla(this.bx, this.bz, 3.2, 1.15, 1.6) }
      this.bas.position.set(this.bx, this.by + mix(-6.5, 4.1, yuk), this.bz); this.bas.rotation.set(0, y + .10, 0); const K = this.bas.K; K.g.rotation.x = -.05 + .10 * a; K.b.rotation.set(.16 - .34 * a + .10 * us(2.3, 2.6, s) + .03 * Math.sin(s * 3), .06 * Math.sin(s * 2.3), a * .05 * Math.sin(s * 34)); K.c.rotation.x = -.20 + .52 * a + .05 * Math.sin(s * 40) * a; const g = .55 + .45 * a; this.goz[0].material.color.setRGB(7 * g, 2.6 * g, .45 * g); this.goz[1].material.color.copy(this.goz[0].material.color);
      this.y2.ser(W, this.bx, this.bz, 6.2, 1.35 * us(.15, .8, s) * (1 - us(TUT + 1.9, TUT + 3.2, s)), 1); if (Math.random() < dt * (HAFIF ? 14 : 50)) this.dok(2, V(this.bx, this.bas.position.y - 1.2, this.bz), 2, .08);
      /* öbür eli kuma dayalı */ const x = this.bx + Math.cos(this.F) * 4.6 - Math.sin(this.F) * 2.2, z = this.bz - Math.sin(this.F) * 4.6 - Math.cos(this.F) * 2.2; this.sol.position.set(x, W.h(x, z) + mix(-7, 1.0, yuk), z); this.sol.rotation.set(0, y - .25, 0); parmaklar(this.sol, .38 + .12 * a, 1); this.sol.K.av.rotation.x = 1.0; this.sol.K.k2.rotation.x = .28; this.sol.K.k1.rotation.x = .15;
    } else { this.y2.visible = false; this.bp = 0 }
  },
  /* yakalanınca kamera geri çekilir, canavarın yüzü ile oyuncu birlikte görünür */
  kam(v1, v2, dik) { if (!this.tutuyor) return 0; const { W, me } = this.o, f = this.F, k = us(.1, 1, this.hal === 'tut' ? this.t : 9), R = mix(3.4, dik ? 8 : 5.7, k), s = 1.3 * k; if (this.hal === 'uc') { v1.set(me.x + this.dx * 5.5, 0, me.z + this.dz * 5.5); v1.y = Math.max(W.h(v1.x, v1.z) + 1, me.y + 1.2); v2.set(me.x, me.y + 1.2, me.z); return dik ? 74 : 66 } v1.set(me.x - Math.sin(f) * R + Math.cos(f) * s, 0, me.z - Math.cos(f) * R - Math.sin(f) * s); v1.y = Math.max(W.h(v1.x, v1.z) + .6, mix(me.y + 1.8, this.y + 2.9, k)); v2.set(mix(me.x, this.bx, .30 * k), mix(me.y + 1.1, me.y + 1.0, k), mix(me.z, this.bz, .30 * k)); return dik ? 76 : 64 }
});
