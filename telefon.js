// Telefon yolu: aynı sahne, telefon ekran kartının kaldıracağı hesapla. Bilgisayarda hiçbiri çalışmaz.
// ?tam telefonda eski yolu, ?hafif bilgisayarda bu yolu açar (karşılaştırmak için).
import * as THREE from 'three';
const qs = new URLSearchParams(location.search);
export const HAFIF = qs.has('hafif') || (matchMedia('(pointer:coarse)').matches && !qs.has('tam'));

/* ---------- ortak ışık hesabı ---------- */
if (HAFIF) {
  const C = THREE.ShaderChunk, yama = (ad, bas, son, yeni) => { const s = C[ad], i = s.indexOf(bas), j = son ? s.indexOf(son, i) : i + bas.length; if (i < 0 || j < 0) { console.warn('telefon yaması tutmadı', ad, bas.slice(0, 40)); return } C[ad] = s.slice(0, i) + yeni + s.slice(j) };
  /* çevre ışığı: iki kat arası karışım yerine en yakın kat, bir okuma */
  yama('cube_uv_reflection_fragment', 'float mipF = fract( mip );', '#endif', 'return vec4( bilinearCubeUV( envMap, sampleDir, floor( mip + .5 ) ), 1.0 );\n}\n');
  /* gölge: 16 okuma yerine 9, kenarı yine yumuşak geçer */
  yama('shadowmap_pars_fragment', 'vec2 texelSize = vec2( 1.0 ) / shadowMapSize;\n\t\t\tfloat dx = texelSize.x;', '#elif defined( SHADOWMAP_TYPE_VSM )', `vec2 st = shadowCoord.xy * shadowMapSize, f = fract( st ), w0 = .5 * ( 1. - f ) * ( 1. - f ), w1 = .5 + f - f * f, w2 = .5 * f * f; ivec2 i = ivec2( floor( st ) );
			#define GO( x, y ) step( shadowCoord.z, unpackRGBAToDepth( texelFetch( shadowMap, i + ivec2( x, y ), 0 ) ) )
			shadow = w0.y * ( w0.x * GO( -1, -1 ) + w1.x * GO( 0, -1 ) + w2.x * GO( 1, -1 ) ) + w1.y * ( w0.x * GO( -1, 0 ) + w1.x * GO( 0, 0 ) + w2.x * GO( 1, 0 ) ) + w2.y * ( w0.x * GO( -1, 1 ) + w1.x * GO( 0, 1 ) + w2.x * GO( 1, 1 ) );
			#undef GO
		`);
  /* parlama: aynı eğrinin telefon için sadeleştirilmiş hâli */
  yama('lights_physical_pars_fragment', 'vec3 BRDF_GGX( const in vec3 lightDir', 'vec2 LTC_Uv(', `vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 h = normalize( lightDir + viewDir ); float a = material.roughness * material.roughness, a2 = a * a, nh = saturate( dot( normal, h ) ), lh = saturate( dot( lightDir, h ) ), d = nh * nh * ( a2 - 1. ) + 1.00001;
	return material.specularColor * min( a2 * RECIPROCAL_PI / ( d * d * max( .1, lh * lh ) * ( material.roughness * 4. + 2. ) ), 60. );
}
`);
}

/* ---------- dağın ayrıntısı: açılışta iki resme pişirilir, oyunda her noktada yeniden hesaplanmaz ----------
   16 metrede bir tekrar eder. rg eğim, b katman deseni, a koyuluk. 0 duvar (yatay, y), 1 zemin (x, z) */
export const TILE = 16;
export function pisir(ren, tN) {
  const N = 1024, sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), m = new THREE.ShaderMaterial({ uniforms: { tN: { value: tN }, z: { value: 0 } }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `precision highp float;precision highp sampler3D;varying vec2 u;uniform sampler3D tN;uniform float z;
float fb(vec3 p){return textureLod(tN,p*.125,0.).r;}float n3(vec3 p){return textureLod(tN,p*.125,0.).g;}
float bH(vec3 p){return fb(p*2.)*.055+fb(p*8.5+3.)*.016;}
void main(){if(z>1.5){vec3 q=vec3(u*8.,1.3);float e=.09,a=fb(q);gl_FragColor=vec4((vec2(fb(q+vec3(e,0.,0.)),fb(q+vec3(0.,e,0.)))-a)/e*.25+.5,a,1.);return;}vec3 p=z>.5?vec3(u.x*16.,3.7,u.y*16.):vec3(u*16.,5.3);float e=.035,h=bH(p);vec3 b=z>.5?vec3(0.,0.,e):vec3(0.,e,0.);vec2 g=vec2(bH(p+vec3(e,0.,0.)),bH(p+b))-h;g/=e;
float f2=fb(p*5.),k=.62+.75*f2,d;if(z>.5)d=fb(p*3.);else{d=fb(vec3(p.x*.5,p.y*2.5,.5));float ck=min(abs(n3(p*vec3(1.5,.5,1.5)+fb(p*1.5))-.5),abs(n3(p*vec3(.5,2.5,.5)+7.+fb(p*1.5)*1.5)-.5)*1.5);k*=(.7+.36*smoothstep(0.,.11,ck))*(.75+.6*fb(vec3(p.x*.5,p.y*5.,2.)));}
gl_FragColor=vec4(g*1.6+.5,d,k*.5);}` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m); q.frustumCulled = false; sc.add(q); const eski = ren.getRenderTarget();
  const r = [0, 1, 2].map(z => { const t = new THREE.WebGLRenderTarget(N, N, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping }); t.texture.anisotropy = 2; m.uniforms.z.value = z; ren.setRenderTarget(t); ren.render(sc, cam); return t.texture }); ren.setRenderTarget(eski); m.dispose(); return r;
}

/* ---------- gökyüzü: üçte bir boyda çizilir, sahnede yalnız okunur. Bulutlar yumuşak olduğu için fark görünmez ---------- */
export const gokU = { tG: { value: null }, uR: { value: new THREE.Vector2(1, 1) } };
export const gokOku = () => new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: gokU, vertexShader: 'void main(){gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w;}', fragmentShader: 'uniform sampler2D tG;uniform vec2 uR;void main(){gl_FragColor=vec4(texture2D(tG,gl_FragCoord.xy*uR).rgb,1.);}' });

/* ---------- görüntü zinciri: sahne, küçük parlama, tek son geçiş ----------
   Hedefler bir kez en büyük boyda açılır. Telefon zorlanınca yalnız çizilen pencere daralır: bellek yeniden ayrılmaz, takılma olmaz */
const HF = (w, h, o) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
const VS = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Zincir {
  constructor(ren, scene, cam, gokMat, final, saglam, veil) {
    Object.assign(this, { ren, scene, cam, s: 1, pr: 1, parlama: true }); this.sahne = HF(4, 4, { depthBuffer: true }); this.gokT = HF(4, 4); this.gokS = new THREE.Scene(); const g = new THREE.Mesh(new THREE.SphereGeometry(500, 24, 16), gokMat); g.frustumCulled = false; this.gokS.add(g); gokU.tG.value = this.gokT.texture;
    this.kat = [0, 1, 2, 3, 4].map(() => [HF(4, 4), HF(4, 4)]); this.dS = new THREE.Scene(); this.dC = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.d = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.d.frustumCulled = false; this.dS.add(this.d);
    const M = (u, f, o) => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: u, vertexShader: VS, fragmentShader: f, ...o });
    /* parlak yerleri ayır ve dörtte bire indir; sonra her kat yarıya iner */
    this.mA = M({ t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: new THREE.Vector2(1, 1) }, e: { value: 1 } }, `varying vec2 u;uniform sampler2D t;uniform vec2 px,k;uniform float e;${saglam}
vec3 al(vec2 d){vec3 c=texture2D(t,min(u*k+d*px,k-px*.5)).rgb;if(e>0.){c=saglam(c,24.);c*=smoothstep(e,e+.01,dot(c,vec3(.2126,.7152,.0722)));}return c;}void main(){gl_FragColor=vec4((al(vec2(-1.,-1.))+al(vec2(1.,-1.))+al(vec2(-1.,1.))+al(vec2(1.,1.)))*.25,1.);}`);
    /* geniş katı yumuşatıp bir üstüne ekler: kat başına tek geçiş */
    this.mB = M({ t: { value: null }, g: { value: null }, y: { value: new THREE.Vector2() }, k: { value: new THREE.Vector2() } }, 'varying vec2 u;uniform sampler2D t,g;uniform vec2 y,k;void main(){vec2 a=vec2(y.x,0.),b=vec2(0.,y.y);vec3 c=texture2D(g,u).rgb*4.+(texture2D(g,u+a).rgb+texture2D(g,u-a).rgb+texture2D(g,u+b).rgb+texture2D(g,u-b).rgb)*2.+texture2D(g,u+y).rgb+texture2D(g,u-y).rgb+texture2D(g,u+a-b).rgb+texture2D(g,u-a+b).rgb;gl_FragColor=vec4(texture2D(t,u).rgb*k.x+c*k.y*.0625,1.);}');
    this.uniforms = { ...final.uniforms, tP: { value: this.kat[0][0].texture }, tG: { value: this.kat[1][1].texture }, uP: { value: .42 }, uS: { value: new THREE.Vector4(1, 1, 1, 1) } }; this.uniforms.tV.value = veil;
    /* eski dört tam ekran geçişin (kopya, parlama, renk, son) hepsi burada */
    let f = final.fragmentShader; const de = (a, b) => { if (!f.includes(a)) console.warn('son geçiş yaması tutmadı', a); f = f.replace(a, b) };
    de('void main(){', `uniform sampler2D tP,tG;uniform float uP;uniform vec4 uS;\n#include <tonemapping_pars_fragment>\nvec3 al(vec2 q){return sRGBTransferOETF(vec4(ACESFilmicToneMapping(texture2D(tDiffuse,min(q*uS.xy,uS.zw)).rgb+(texture2D(tP,q).rgb*.44+texture2D(tG,q).rgb)*uP),1.)).rgb;}void main(){`);
    de('texture2D(tDiffuse,clamp(p,0.,1.)).rgb', 'al(clamp(p,0.,1.))'); de('vec2 d=(u-D.xy)*vec2(uAs,.88);', 'vec2 d=(u-D.xy)*vec2(uAs,.88);if(dot(d,d)>D.z*D.z*1.35)continue;'); this.uniforms.toneMappingExposure = { value: 1 }; this.mS = M(this.uniforms, f, { toneMapped: false });
  }
  setPixelRatio(p) { this.pr = p }
  setSize(w, h) { w = Math.round(w * this.pr); h = Math.round(h * this.pr); this.w = w; this.h = h; this.sahne.setSize(w, h); this.gokT.setSize(Math.ceil(w / 3), Math.ceil(h / 3)); this.kat.forEach((k, i) => { const d = 4 << i; for (const t of k) t.setSize(Math.max(1, Math.round(w / d)), Math.max(1, Math.round(h / d))) }); }
  ciz(m, t) { this.d.material = m; this.ren.setRenderTarget(t); if (t) this.ren.clear(true, false, false); this.ren.render(this.dS, this.dC) }
  render() {
    const { ren, w, h, sahne } = this, W = Math.round(w * this.s), H = Math.round(h * this.s), ac = ren.autoClear, gl = ren.getContext(), golge = ren.shadowMap.autoUpdate; sahne.viewport.set(0, 0, W, H); sahne.scissor.set(0, 0, W, H); sahne.scissorTest = this.s < 1; gokU.uR.value.set(1 / W, 1 / H);
    this.cam.updateMatrixWorld(); ren.shadowMap.autoUpdate = false; ren.autoClear = false; if (!this.gokAtla) { ren.setRenderTarget(this.gokT); ren.render(this.gokS, this.cam) } ren.shadowMap.autoUpdate = golge; ren.autoClear = true; ren.setRenderTarget(sahne); ren.render(this.scene, this.cam);
    ren.setRenderTarget(sahne); gl.invalidateFramebuffer(gl.FRAMEBUFFER, [gl.DEPTH_ATTACHMENT]); /* derinlik belleğe boşa yazılmasın */ ren.autoClear = false; ren.shadowMap.autoUpdate = false; const kx = W / w, ky = H / h; this.uniforms.uP.value = this.parlama ? .42 : 0;
    if (this.parlama) {
      const A = this.mA.uniforms, B = this.mB.uniforms, K = this.kat, G = [0, .52, .6, .5, .94];
      for (let i = 0; i < 5; i++) { const g = i ? K[i - 1][0] : sahne; A.t.value = g.texture; A.e.value = i ? 0 : 1; A.k.value.set(i ? 1 : kx, i ? 1 : ky); A.px.value.set((i ? .5 : 1) / g.width, (i ? .5 : 1) / g.height); this.ciz(this.mA, K[i][0]) }
      for (let i = 3; i > 0; i--) { const g = K[i + 1][i > 2 ? 0 : 1], e = i > 2 ? 1.8 : 1.15; B.t.value = K[i][0].texture; B.g.value = g.texture; B.k.value.set(G[i], i > 2 ? G[4] : 1); B.y.value.set(e / g.width, e / g.height); this.ciz(this.mB, K[i][1]) }
    }
    this.uniforms.tDiffuse.value = sahne.texture; this.uniforms.toneMappingExposure.value = ren.toneMappingExposure; this.uniforms.uS.value.set(kx, ky, kx - .5 / w, ky - .5 / h); this.ciz(this.mS, null); ren.autoClear = ac; ren.shadowMap.autoUpdate = golge;
  }
}

/* ---------- uzak heykel: en sade gövdenin yakın köşeleri birleştirilir, birkaç yüz üçgen kalır ---------- */
export function sadelestir(pos, ix, e = .075) {
  const I = ix.array, h = new Map(), y = new Map(), r = [], g = v => { if (y.has(v)) return y.get(v); const k = [pos.getX(v), pos.getY(v), pos.getZ(v)].map(q => Math.round(q / 16000 / e)).join(); if (!h.has(k)) h.set(k, v); y.set(v, h.get(k)); return h.get(k) }, var_ = new Set();
  for (let i = 0; i < I.length; i += 3) { const a = g(I[i]), b = g(I[i + 1]), c = g(I[i + 2]); if (a === b || b === c || a === c) continue; const k = [a, b, c].sort((p, q) => p - q).join(); if (var_.has(k)) continue; var_.add(k); r.push(a, b, c) } return new THREE.BufferAttribute(new Uint32Array(r), 1);
}

/* ---------- akıcılık: kareler gecikirse önce çizilen pencere usulca daralır, yetmezse kare hızı düzenli yarıya iner ----------
   Bellek yeniden ayrılmaz, hiçbir şey yeniden derlenmez: ayarın kendisi takılma yapamaz. Bulunan ayar telefonda saklanır.
   Uzun süre rahat giderse bir basamak geri açılır; tutmazsa hemen eski yerine döner ve bir sonraki deneme iki kat bekler */
export class Akis {
  constructor(k = {}) { this.s = Math.min(1, (k.s || 1) + .06); this.yarim = !!k.y; this.per = 16.7; this.gec = this.n = this.bekle = this.iyi = this.deneme = 0; this.sabir = 60000; this.once = null }
  /* ekranın kendi aralığı: yük altında kareler seyrekleşir, bu yüzden yalnız aşağı iner */
  ekran(p) { if (p > 6 && p < this.per) this.per = p }
  /* telefonun kendi ısı uyarısı (yalnız uygulamada gelir): 2 ve üstünde telefon kendini yavaşlatmadan önce biz yavaşlarız */
  get sicak() { return (window.isi | 0) >= 2 }
  get boy() { return this.sicak ? Math.min(this.s, .78) : this.s }
  hedef(tam) { return !tam || this.yarim || this.sicak ? 28 : this.orta ? 40 : 57 } /* orta: 90'lık ekran yetişemezse önce 45'e iner, çizim boyu küçülmez */
  /* açılışta bir karenin gerçek süresi: ilk saniyeden doğru ayarla başlansın */
  ilk(ms) { ms *= 1.15; if (ms > 27) { this.yarim = true; this.s = Math.max(.6, Math.min(1, Math.sqrt(27 / ms))) } else this.s = Math.max(.74, Math.min(1, Math.sqrt(14 / ms))) }
  /* hesap: oyun hesabının süresi. Gecikme oradan geldiyse görüntüyü küçültmek işe yaramaz, sayılmaz */
  kare(ms, aralik, tam = true, hesap = 0) {
    if (ms > 400 || hesap > Math.max(12, aralik * .8)) return false; if (this.bekle > 0) { this.bekle -= ms; return false } this.n++; this.deneme = Math.max(0, this.deneme - ms); if (ms > aralik * 1.4) this.gec += Math.min(3, ms / aralik - 1);
    if (this.n < 40) return false; const o = this.gec / this.n; this.gec = this.n = 0;
    if (o < .14) { this.iyi = o < .05 && tam && !this.sicak ? this.iyi + aralik * 40 : this.iyi * .5; return this.iyi > this.sabir && this.ac() }
    this.iyi = 0; this.bekle = 350; if (this.deneme > 0 && this.once) { [this.s, this.yarim] = this.once; this.once = null; this.deneme = 0; this.sabir *= 2; return true }
    if (tam && aralik < 15 && !this.orta) { this.orta = true; return true }
    if (this.s > .74) this.s = Math.max(.74, this.s * (o > .8 ? .82 : .91)); else if (!tam) return false; else if (!this.yarim) { this.yarim = true; this.s = .86 } else if (this.s > .6) this.s = Math.max(.6, this.s * .9); else return false; return true;
  }
  ac() { this.iyi = 0; if (this.s >= 1 && (!this.yarim || this.sabir > 60000)) return false; this.once = [this.s, this.yarim]; this.deneme = 6000; this.bekle = 350; if (this.s < 1) this.s = Math.min(1, this.s * 1.1); else { this.yarim = false; this.s = .8 } return true }
}

/* ---------- çizim sayısı: durağan parçalar malzemesine göre tek ağda toplanır. Düz renkliler köşe rengiyle birleşir ---------- */
export function birlestir(kok, atla = () => false) {
  kok.updateMatrixWorld(true); const ters = kok.matrixWorld.clone().invert(), kova = new Map(), git = [], M = new THREE.Matrix4();
  (function gez(o) { if (o !== kok && atla(o)) return; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) { const m = o.material, duz = m.isMeshStandardMaterial && !m.map && !m.transparent && (!m.vertexColors || !!m.userData.birlesik), a = duz ? ['duz', m.metalness > .3, m.side, m.emissive.getHex(), m.emissiveIntensity, o.castShadow].join() : m.uuid + o.castShadow; if (!kova.has(a)) kova.set(a, []); kova.get(a).push([o, duz]); git.push(o) } for (const c of o.children) gez(c) })(kok);
  const yeni = []; for (const l of kova.values()) {
    const P = [], N = [], T = [], C = []; let ruf = 0; for (const [o, duz] of l) { const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone(), n = g.attributes.position.count; g.applyMatrix4(M.multiplyMatrices(ters, o.matrixWorld)); P.push(g.attributes.position.array); N.push(g.attributes.normal.array); T.push(g.attributes.uv?.array || new Float32Array(n * 2)); if (duz) { const c = new Float32Array(n * 3), r = o.material.color, k = o.material.userData.birlesik && g.attributes.color?.array; if (k) c.set(k); else for (let i = 0; i < n; i++) { c[i * 3] = r.r; c[i * 3 + 1] = r.g; c[i * 3 + 2] = r.b } C.push(c); ruf += o.material.roughness } }
    const [o, duz] = l[0], g = new THREE.BufferGeometry(), ek = (ad, a, k) => { const t = new Float32Array(a.reduce((p, q) => p + q.length, 0)); let i = 0; for (const q of a) { t.set(q, i); i += q.length } g.setAttribute(ad, new THREE.BufferAttribute(t, k)) }; ek('position', P, 3); ek('normal', N, 3); ek('uv', T, 2); let m = o.material; if (duz) { ek('color', C, 3); m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: ruf / l.length, metalness: m.metalness, side: m.side, emissive: m.emissive, emissiveIntensity: m.emissiveIntensity }); m.userData.birlesik = true /* yeniden birleşirken rengi korunur */ }
    const e = new THREE.Mesh(g, m); e.castShadow = o.castShadow; e.receiveShadow = o.receiveShadow; e.renderOrder = o.renderOrder; yeni.push(e)
  }
  for (const o of git) if (o !== kok) o.removeFromParent(); for (const e of yeni) kok.add(e); return kok;
}

/* kalabalık ağlar (çamlar): yalnız ekranda olan ya da gölgesi düşebilecek olanlar karta gider.
   Yakındakiler tam çizilir, uzaktakiler ve bütün gölgeler sade ağdan (e.uzak) */
export function suz(e, gor, k, r = 18, yakin = 11) {
  if (!e?.visible || !e.instanceMatrix) return; const a = e.instanceMatrix, z = e.uzak, b = z.instanceMatrix, Y = [], S = []; if (a.version !== e.sonV) { e.hep = a.array.slice(0, e.count * 16); e.hepN = e.count }
  for (let i = 0; i < e.hepN; i++) { const x = e.hep[i * 16 + 12], y = e.hep[i * 16 + 13], w = e.hep[i * 16 + 14], d = Math.hypot(x - k.x, w - k.z); if (d > r && !gor(x, y + 2, w, .12, 4)) continue; (d < yakin ? Y : S).push(i) }
  const yaz = (h, l) => l.forEach((i, n) => { for (let j = 0; j < 16; j++) h.array[n * 16 + j] = e.hep[i * 16 + j] }); yaz(a, Y); yaz(b, [...S, ...Y]); e.count = Y.length; z.count = S.length; z.hepsi = S.length + Y.length; a.needsUpdate = b.needsUpdate = true; e.sonV = a.version;
}
/* yalnız gölge çiziminde görünen kopya sayısı (InstancedMesh) */
export function golgeSay(e, ana, golge) { e.onBeforeShadow = () => golge(e); e.onAfterShadow = () => ana(e) }

/* ---------- sıkı ağ: yalnız kullanılan köşeler, kullanıldıkları sırayla ----------
   Telefon ekran kartı bir çizimde en küçük ve en büyük köşe sırası arasındaki HER köşeye yer ayırır. 900 üçgenlik uzak heykel
   17 bin köşelik ortak listeden çizilince kopya başına 17 bin köşelik iş çıkıyordu */
export function siki(g, ix, atla = [], kemik2 = false) {
  const I = ix.array, y = new Map(), s = [], r = new Uint16Array(I.length); for (let i = 0; i < I.length; i++) { let k = y.get(I[i]); if (k === undefined) { k = s.length; y.set(I[i], k); s.push(I[i]) } r[i] = k }
  const o = { index: new THREE.BufferAttribute(r, 1), attributes: {} }; for (const ad in g.attributes) {
    if (atla.includes(ad)) continue; const a = g.attributes[ad], ic = a.isInterleavedBufferAttribute, H = ic ? a.data.array : a.array, n = ic ? a.data.stride : a.itemSize, t = new H.constructor(s.length * n); s.forEach((v, i) => { for (let j = 0; j < n; j++) t[i * n + j] = H[v * n + j] });
    o.attributes[ad] = ic ? new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(t, n), a.itemSize, a.offset, a.normalized) : new THREE.BufferAttribute(t, a.itemSize, a.normalized)
  }
  /* taş kıpırdamaz: en ağır iki kemik yeter, köşe başına doku okuması yarıya iner */
  if (kemik2) { const B = o.attributes.bI.array, W = o.attributes.bW.array; for (let i = 0; i < s.length; i++) { const l = [0, 1, 2, 3].map(j => [W[i * 4 + j], B[i * 4 + j]]).sort((p, q) => q[0] - p[0]), t = l[0][0] + l[1][0] || 1, w = Math.round(255 * l[0][0] / t); for (let j = 0; j < 4; j++) { B[i * 4 + j] = j < 2 ? l[j][1] : 0; W[i * 4 + j] = j ? j < 2 ? 255 - w : 0 : w } } }
  return o;
}
