// Malzemeler: ıslak kaya, taş insan, canlı insan, gökyüzü, yağmur, son görüntü.
import { sessiz } from './agiz.js';
import * as THREE from 'three';
import { NB, EL } from './insan.js';
import { HAFIF } from './telefon.js';
/* gürültüyü bir kez 3B dokuya pişir, ekran kartı her pikselde yeniden hesaplamasın */
export function noiseTex() {
  const S = 64, d = new Uint8Array(S * S * S * 2), lat = p => { const a = new Float32Array(p * p * p); for (let i = 0; i < a.length; i++)a[i] = Math.random(); return a };
  const L = [8, 16, 32].map(p => [p, lat(p)]), sm = t => t * t * (3 - 2 * t);
  const s = ([p, a], x, y, z) => { x *= p; y *= p; z *= p; const i = x | 0, j = y | 0, k = z | 0, u = sm(x - i), v = sm(y - j), w = sm(z - k), g = (i, j, k) => a[(i % p) + p * ((j % p) + p * (k % p))], m = (a, b, t) => a + (b - a) * t; return m(m(m(g(i, j, k), g(i + 1, j, k), u), m(g(i, j + 1, k), g(i + 1, j + 1, k), u), v), m(m(g(i, j, k + 1), g(i + 1, j, k + 1), u), m(g(i, j + 1, k + 1), g(i + 1, j + 1, k + 1), u), v), w) };
  let o = 0; for (let k = 0; k < S; k++) for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = i / S, y = j / S, z = k / S, a = s(L[0], x, y, z), b = s(L[1], x, y, z), c = s(L[2], x, y, z); d[o++] = 255 * (a * .55 + b * .28 + c * .17); d[o++] = 255 * a }
  const t = new THREE.Data3DTexture(d, S, S, S); t.format = THREE.RGFormat; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.wrapS = t.wrapT = t.wrapR = THREE.RepeatWrapping; t.generateMipmaps = true; t.unpackAlignment = 1; t.needsUpdate = true; return t;
}
/* Bir piksel sınırsız parlarsa ya da sayı olmaktan çıkarsa parlama geçişi onu bütün ekrana yayar, ekran kararıp açılır. Her malzemenin çıkışı burada sınırlanır */
export const SAGLAM = 'vec3 saglam(vec3 c,float u){uvec3 b=floatBitsToUint(c)&uvec3(0x7f800000u);if(b.x==0x7f800000u||b.y==0x7f800000u||b.z==0x7f800000u)return vec3(0.);return clamp(c,vec3(0.),vec3(u));}';
{ const C = THREE.ShaderChunk; C.common += '\n' + SAGLAM; C.opaque_fragment += '\n#ifndef TAVAN\n#define TAVAN 24.\n#endif\ngl_FragColor=vec4(saglam(gl_FragColor.rgb,TAVAN),saglam(vec3(gl_FragColor.a),1.).x);' }
export function parlamaKoru(b) { const m = b.materialHighPassFilter, a = 'vec4 texel = texture2D( tDiffuse, vUv );'; if (!m.fragmentShader.includes(a)) return; m.fragmentShader = SAGLAM + m.fragmentShader.replace(a, a + 'texel.rgb=saglam(texel.rgb,24.);'); m.needsUpdate = true }
/* gölge kutusunun kenarında gölge birden kesilmesin, yumuşakça bitsin */
{ const C = THREE.ShaderChunk, a = 'return mix( 1.0, shadow, shadowIntensity );', s = C.shadowmap_pars_fragment; if (s.includes(a)) C.shadowmap_pars_fragment = s.replace(a, 'vec2 kE = abs( shadowCoord.xy - .5 ) * 2.; return mix( 1.0, shadow, shadowIntensity * ( 1. - smoothstep( .80, .99, max( kE.x, kE.y ) ) ) );'); else console.warn('gölge kenarı yamanmadı') }
/* Değmeyen ışığın hesabı atlanır: sönük, menzil dışı ya da arkada kalan ışık zaten sıfır ekler, görüntü aynı kalır */
{ const C = THREE.ShaderChunk, a = 'vec3 irradiance = dotNL * directLight.color;', s = C.lights_physical_pars_fragment; if (s.includes(a)) C.lights_physical_pars_fragment = s.replace(a, `float degen = dotNL;
#ifdef USE_CLEARCOAT
degen = max( degen, dot( geometryClearcoatNormal, directLight.direction ) );
#endif
if ( degen <= 0. || directLight.color == vec3( 0. ) ) return;
` + a); else console.warn('ışık atlama yamanmadı') }
const NOI = `uniform highp sampler3D tN;float n3(vec3 p){return texture(tN,p*.125).g;}float fb(vec3 p){return texture(tN,p*.125).r;}`;
const sub = (s, ...r) => { for (let i = 0; i < r.length; i += 2) { if (!s.includes(r[i])) console.warn('gölge parçası yok', r[i]); s = s.replace(r[i], r[i + 1]) } return s };
const SKIN = `uniform highp sampler2D tB;attribute vec4 bI;attribute vec4 bW;attribute vec4 tg;
mat4 bM(float i,int r){int c=int(i+.5)*3;vec4 a=texelFetch(tB,ivec2(c,r),0),b=texelFetch(tB,ivec2(c+1,r),0),d=texelFetch(tB,ivec2(c+2,r),0);return mat4(a.x,b.x,d.x,0.,a.y,b.y,d.y,0.,a.z,b.z,d.z,0.,a.w,b.w,d.w,1.);}
mat4 sk(int r){return bM(bI.x,r)*bW.x+bM(bI.y,r)*bW.y+bM(bI.z,r)*bW.z+bM(bI.w,r)*bW.w;}`;
const SK2 = SKIN.replace('+bM(bI.z,r)*bW.z+bM(bI.w,r)*bW.w', '');
/* parmaklar: insan.js elVeri. uYum sol ve sağ elin kapalılığı (0 serbest, 1 sapı kavrar), uEl parmak başına ek */
const YUM = `attribute vec2 yu;uniform vec2 uYum;uniform float uEl[10];uniform highp sampler2D tEl;vec3 yD(vec3 v,vec3 x,float t){float c=cos(t);return v*c+cross(x,v)*sin(t)+x*dot(x,v)*(1.-c);}
void yum(inout vec3 p,inout vec3 n){if(yu.x<.5)return;int r=int(yu.x-.5),f=r-(r/10)*10;float c=clamp(mix(texelFetch(tEl,ivec2(6,r),0).x,1.,f<5?uYum.x:uYum.y)+uEl[f],-1.,1.6);for(int j=2;j>=0;j--){float w=clamp(yu.y-float(j),0.,1.);if(w>0.){vec4 o=texelFetch(tEl,ivec2(j*2,r),0),x=texelFetch(tEl,ivec2(j*2+1,r),0);w*=c*(c>0.?o.w:x.w);p=o.xyz+yD(p-o.xyz,x.xyz,w);n=yD(n,x.xyz,w);}}}`;
const BUMP = `float bH(vec3 p){return fb(p*2.2)*.055+fb(p*8.5+3.)*.016;}
vec3 bG(vec3 p,vec3 n,float k){float e=.035,h=bH(p);vec3 g=vec3(bH(p+vec3(e,0,0)),bH(p+vec3(0,e,0)),bH(p+vec3(0,0,e)))-h;g/=e;return (g-dot(g,n)*n)*k;}`;
/* telefon: kayanın deseni ve eğimi pişmiş resimden okunur (telefon.js, pisir) */
const PIS = `uniform sampler2D tDu,tZe;
vec4 dT(vec3 p,vec3 n,float d,out vec3 g){vec3 a=abs(n);float l=max(0.,log2(d*.11)+.3);vec4 t;if(a.y>a.x&&a.y>a.z){t=textureLod(tZe,p.xz*.0625,l);g=vec3(t.x-.5,0.,t.y-.5);}else if(a.x>a.z){t=textureLod(tDu,p.zy*.0625,l);g=vec3(0.,t.y-.5,t.x-.5);}else{t=textureLod(tDu,p.xy*.0625,l);g=vec3(t.x-.5,t.y-.5,0.);}g*=.625;return t;}
vec3 dG(vec3 p,vec3 n,float k,float d){vec3 g;dT(p,n,d,g);return (g-dot(g,n)*n)*k;}`;
function rockHafif(U) {
  const m = new THREE.MeshStandardMaterial({ roughness: .5 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = sub(s.vertexShader, '#include <common>', `#include <common>\nattribute float ao,bz;varying vec3 wP,wN;varying float vA,vB,vF;${NOI}`, '#include <project_vertex>', '#include <project_vertex>\n{mat4 mI=modelMatrix;\n#ifdef USE_INSTANCING\nmI=modelMatrix*instanceMatrix;\n#endif\nwP=(mI*vec4(transformed,1.)).xyz;wN=normalize(mat3(mI)*objectNormal);}vA=ao;vB=bz;vF=fb(wP*.13+4.);');
    s.fragmentShader = sub(s.fragmentShader, '#include <common>', `#include <common>\nvarying vec3 wP,wN;varying float vA,vB,vF;uniform float uKar,uKum,uDuz,uLav,uLavY;${NOI}uniform sampler2D tDu,tZe;`,
      '#include <color_fragment>', `vec3 wn=normalize(wN),aw=wn*wn;aw*=aw;aw/=aw.x+aw.y+aw.z;vec4 dx=texture2D(tDu,wP.zy*.0625),dz=texture2D(tDu,wP.xy*.0625),dy=texture2D(tZe,wP.xz*.0625),dD=dx*aw.x+dz*aw.z+dy*aw.y;
vec3 eG=(vec3(0.,dx.y-.5,dx.x-.5)*aw.x+vec3(dz.xy-.5,0.)*aw.z+vec3(dy.x-.5,0.,dy.y-.5)*aw.y)*.625;vec2 g3=texture(tN,wP*.05625).rg;float gM,kK=0.,bK=0.,sK=0.,ry=0.,ny=wn.y,kD=dD.a*2.,f1=g3.r*.6+vF*.4,f2=clamp((kD-.62)/.75,0.,1.),dv=length(vViewPosition);
vec3 co=mix(vec3(.095,.09,.088),vec3(.335,.31,.285),smoothstep(.3,.68,f1*.55+dD.b*.45))*kD;co=mix(co,vec3(.36,.24,.10),smoothstep(.54,.66,g3.g*.45+dD.b*.55)*.3);
gM=(1.-uKar)*smoothstep(.50,.66,ny*.42+f1*.42+f2*.12)*smoothstep(.2,1.,wP.y);vec3 mo=mix(vec3(.025,.055,.012),vec3(.12,.19,.035),dD.b);gM*=1.-.75*smoothstep(.78,.45,ny);co=mix(co,mo,gM*.93);co=mix(co,vec3(.16,.13,.10)*(.6+.7*f2),smoothstep(1.5,.4,wP.y));
if(uKar>0.){kK=uKar*smoothstep(.50,.72,ny+(f1-.5)*.42+(f2-.5)*.12);bK=uKar*smoothstep(.25,.75,vB+(f2-.5)*.25);co=mix(co,co*vec3(.62,.74,.92)+vec3(.03,.06,.09)*smoothstep(.5,.7,dD.b),uKar);
vec3 ks=mix(vec3(.40,.50,.68),vec3(.62,.69,.80),smoothstep(.3,.7,g3.r*.6+f2*.4));co=mix(co,ks,kK);float ct=min(abs(n3(wP*vec3(.55,.5,.55)+g3.r*1.2)-.5),abs(n3(wP*.95+9.+dD.b*.4)-.5)*2.2);vec3 bu=mix(vec3(.035,.12,.20),vec3(.20,.42,.52),g3.g);bu+=vec3(.30,.42,.5)*smoothstep(.014,.0,ct)*.45;bu=mix(bu,vec3(.7,.8,.9),smoothstep(.56,.7,f2)*.22);co=mix(co,bu,bK);kK*=1.-bK;}
if(uKum>0.){sK=uKum*smoothstep(.66-uDuz,.82-uDuz,ny+(f1-.5)*.16);ry=(wP.x*.82+wP.z*.57+(vF-.5)*9.)*7.5;vec3 sa=mix(vec3(.47,.27,.125),vec3(.74,.49,.265),smoothstep(.25,.75,f1*.65+f2*.35))*(.94+.08*sin(ry)/(1.+dv*.05));sa=mix(sa,sa*vec3(.72,.62,.55),smoothstep(.96,.80,ny)*.35);vec3 ky=mix(vec3(.25,.105,.05),vec3(.60,.34,.17),smoothstep(.28,.72,fb(vec3(wP.x*.16,wP.y*2.1,wP.z*.16))*.7+f2*.3))*(.65+.6*dD.b);ky=mix(ky,vec3(.72,.50,.30),smoothstep(.58,.70,fb(vec3(wP.x*.1,wP.y*1.1+4.,wP.z*.1)))*.45);co=mix(co,mix(ky,sa,sK),uKum);gM*=1.-uKum;}
if(uLav>0.){co=mix(co,co*vec3(.52,.47,.48)+.008,uLav);gM*=1.-uLav;}
diffuseColor.rgb=co*mix(mix(mix(.35,.62,uKar),.72,uKum),1.,vA);`,
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.27,.66,smoothstep(.38,.60,dD.b*.5+g3.g*.5)),.82,gM)+min(.25,dv*.006);roughnessFactor=mix(mix(roughnessFactor,.78,kK),.15,bK);roughnessFactor=mix(roughnessFactor,.96,uKum);roughnessFactor=mix(roughnessFactor,.8,uLav);',
      '#include <normal_fragment_maps>', '{vec3 gg=(eG-dot(eG,wn)*wn)*(1.6+1.5*smoothstep(.78,.45,ny))*(1.-.78*kK)*(1.-.93*bK)*(1.-.82*sK)/(1.+dv*.05)+vec3(.82,0.,.57)*cos(ry)*.17*sK/(1.+dv*.10);normal=normalize(normal-(viewMatrix*vec4(gg,0.)).xyz);}',
      '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(uKar>0.){float pr=smoothstep(.79,.86,n3(wP*30.+cameraPosition*.35));totalEmissiveRadiance+=vec3(.55,.65,.8)*pr*kK*.8/(1.+dv*dv*.03);}if(uLav>0.){float lh=max(wP.y-uLavY,0.),dm=smoothstep(.035,.0,abs(n3(wP*.62+fb(wP*1.4)*.5)-.5));totalEmissiveRadiance+=uLav*(vec3(1.7,.34,.05)*(exp(-lh*1.5)*.8+exp(-lh*.22)*.035)+vec3(2.2,.42,.04)*dm*exp(-lh*.42)*1.3);}');
  }; return m;
}
export function rock(U) {
  if (HAFIF) return rockHafif(U);
  const m = new THREE.MeshStandardMaterial({ roughness: .5 });
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = sub(s.vertexShader, '#include <common>', '#include <common>\nattribute float ao,bz;varying vec3 wP,wN;varying float vA,vB;', '#include <project_vertex>', '#include <project_vertex>\n{mat4 mI=modelMatrix;\n#ifdef USE_INSTANCING\nmI=modelMatrix*instanceMatrix;\n#endif\nwP=(mI*vec4(transformed,1.)).xyz;wN=normalize(mat3(mI)*objectNormal);}vA=ao;vB=bz;');
    s.fragmentShader = sub(s.fragmentShader, '#include <common>', `#include <common>\nvarying vec3 wP,wN;varying float vA,vB;uniform float uKar,uKum,uDuz,uLav,uLavY;${NOI}${BUMP}float gM,kK,bK,sK;`,
      '#include <color_fragment>', `float f1=fb(wP*.45)*.6+fb(wP*.13+4.)*.4,f2=fb(wP*5.),st=fb(vec3(wP.x*.5,wP.y*2.6,wP.z*.5));vec3 co=mix(vec3(.095,.09,.088),vec3(.335,.31,.285),smoothstep(.3,.68,f1*.55+st*.45));co*=.62+.75*f2;co=mix(co,vec3(.36,.24,.10),smoothstep(.6,.72,fb(wP*1.9+5.))*.3);
gM=(1.-uKar)*smoothstep(.50,.66,normalize(wN).y*.42+f1*.42+f2*.12)*smoothstep(.2,1.,wP.y);vec3 mo=mix(vec3(.025,.055,.012),vec3(.12,.19,.035),fb(wP*3.));float dk=smoothstep(.78,.45,normalize(wN).y),ck=min(abs(n3(wP*vec3(1.5,.55,1.5)+fb(wP*1.7))-.5),abs(n3(wP*vec3(.7,2.4,.7)+7.+fb(wP*1.3)*1.5)-.5)*1.5);co*=mix(1.,(.7+.36*smoothstep(.0,.11,ck))*(.75+.6*fb(vec3(wP.x*.35,wP.y*5.,wP.z*.35))),dk);gM*=1.-.75*dk;co=mix(co,mo,gM*.93);co=mix(co,vec3(.16,.13,.10)*(.6+.7*f2),smoothstep(1.5,.4,wP.y));kK=0.;bK=0.;if(uKar>0.){float ny=normalize(wN).y;kK=uKar*smoothstep(.50,.72,ny+(f1-.5)*.42+(f2-.5)*.12);bK=uKar*smoothstep(.25,.75,vB+(f2-.5)*.25);co=mix(co,co*vec3(.62,.74,.92)+vec3(.03,.06,.09)*smoothstep(.5,.7,fb(vec3(wP.x*2.4,wP.y*.35,wP.z*2.4))),uKar);
vec3 ks=mix(vec3(.40,.50,.68),vec3(.62,.69,.80),smoothstep(.3,.7,fb(wP*.8)*.6+f2*.4));co=mix(co,ks,kK);float ct=min(abs(n3(wP*vec3(.55,.5,.55)+fb(wP*.9)*1.2)-.5),abs(n3(wP*.95+9.+fb(wP*2.)*.4)-.5)*2.2);vec3 bu=mix(vec3(.035,.12,.20),vec3(.20,.42,.52),fb(wP*1.2+2.));bu+=vec3(.30,.42,.5)*smoothstep(.014,.0,ct)*.45;bu=mix(bu,vec3(.7,.8,.9),smoothstep(.56,.7,f2)*.22);co=mix(co,bu,bK);kK*=1.-bK;}
sK=0.;if(uKum>0.){float ny=normalize(wN).y;sK=uKum*smoothstep(.66-uDuz,.82-uDuz,ny+(f1-.5)*.16);float ry=(wP.x*.82+wP.z*.57+(fb(wP*.33)-.5)*7.)*7.5;vec3 sa=mix(vec3(.47,.27,.125),vec3(.74,.49,.265),smoothstep(.25,.75,f1*.65+f2*.35))*(.94+.08*sin(ry));sa=mix(sa,sa*vec3(.72,.62,.55),smoothstep(.96,.80,ny)*.35);vec3 ky=mix(vec3(.25,.105,.05),vec3(.60,.34,.17),smoothstep(.28,.72,fb(vec3(wP.x*.16,wP.y*2.1,wP.z*.16))*.7+f2*.3))*(.65+.6*fb(wP*2.4+3.));ky=mix(ky,vec3(.72,.50,.30),smoothstep(.58,.70,fb(vec3(wP.x*.1,wP.y*1.1+4.,wP.z*.1)))*.45);co=mix(co,mix(ky,sa,sK),uKum);gM*=1.-uKum;}
if(uLav>0.){co=mix(co,co*vec3(.52,.47,.48)+.008,uLav);gM*=1.-uLav;}
diffuseColor.rgb=co*mix(mix(mix(.35,.62,uKar),.72,uKum),1.,vA);`,
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.27,.66,smoothstep(.35,.62,fb(wP*1.3))),.82,gM)+min(.25,length(vViewPosition)*.006);roughnessFactor=mix(mix(roughnessFactor,.78,kK),.15,bK);roughnessFactor=mix(roughnessFactor,.96,uKum);roughnessFactor=mix(roughnessFactor,.8,uLav);',
      '#include <normal_fragment_maps>', 'float dv=length(vViewPosition);normal=normalize(normal-(viewMatrix*vec4(bG(wP,normalize(wN),(1.6+1.5*smoothstep(.78,.45,normalize(wN).y))*(1.-.78*kK)*(1.-.93*bK)*(1.-.82*sK)/(1.+dv*.05)),0.)).xyz);if(sK>.01){float ry=(wP.x*.82+wP.z*.57+(fb(wP*.33)-.5)*7.)*7.5;normal=normalize(normal-(viewMatrix*vec4(vec3(.82,0.,.57)*cos(ry)*.17*sK/(1.+dv*.10),0.)).xyz);}',
      '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nif(kK>.01){float pr=smoothstep(.79,.86,n3(wP*30.+cameraPosition*.35));totalEmissiveRadiance+=vec3(.55,.65,.8)*pr*kK*.8/(1.+dv*dv*.03);}if(uLav>0.){float lh=max(wP.y-uLavY,0.),dm=smoothstep(.035,.0,abs(n3(wP*.62+fb(wP*1.4)*.5)-.5));totalEmissiveRadiance+=uLav*(vec3(1.7,.34,.05)*(exp(-lh*1.5)*.8+exp(-lh*.22)*.035)+vec3(2.2,.42,.04)*dm*exp(-lh*.42)*1.3);}');
  }; return m;
}
/* konuşan ağız (agiz.js): köşenin numarası doku satırındaki kaymasını seçer, uAg biçimlerin ağırlığı */
const AGZ = 'attribute float ag;uniform highp sampler2D tAg;uniform float uAg[10];vec3 agz(){vec3 a=vec3(0.);if(ag>.5)for(int i=0;i<10;i++)if(uAg[i]>.004)a+=uAg[i]*texelFetch(tAg,ivec2(int(ag+.5),i),0).xyz;return a;}';
/* İnsan malzemesi. live: renkli oyuncu, değilse taş. tg.x: 0 beden+baş atlası, 1 saç, 2 çanta, 3 atkı, 4 çanta kapağı, 5 mat, 6 kayış, 7 lamba */
export function skinned(U, live) {
  const m = live && HAFIF ? new THREE.MeshStandardMaterial({ roughness: .56, side: THREE.DoubleSide }) : live ? new THREE.MeshPhysicalMaterial({ roughness: .62, clearcoat: .35, clearcoatRoughness: .4, side: THREE.DoubleSide }) : new THREE.MeshStandardMaterial({ roughness: .45, side: THREE.DoubleSide });
  const NM = `uniform sampler2D tC,tK,tS;uniform float uSk;varying vec2 vU;vec3 kab(vec3 n,vec3 vp,float g){vec3 t=texture2D(tK,vU).xyz*2.-1.;t.xy*=g;vec3 a=dFdx(vp),b=dFdy(vp);vec2 u=dFdx(vU),v=dFdy(vU);vec3 p=cross(b,n),q=cross(n,a),T=p*u.x+q*v.x,B=p*u.y+q*v.y;float d=max(dot(T,T),dot(B,B)),s=d==0.?0.:inversesqrt(d);return normalize(mat3(T*s,B*s,n)*t);}`;
  m.onBeforeCompile = s => {
    if (live) { s.uniforms.tProfil=U.tC;s.uniforms.tYuz=U.tC;s.uniforms.uYuz={value:0};s.uniforms.uSacR = { value: new THREE.Vector4(0,0,0,0) }; s.uniforms.uTon = { value: new THREE.Vector4(1, 1, 1, 0) }; s.uniforms.uYum = { value: new THREE.Vector2() }; s.uniforms.uEl = { value: new Float32Array(10) }; s.uniforms.tEl = { value: EL }; s.uniforms.uSirt = { value: 0 }; Object.assign(s.uniforms, sessiz()) } Object.assign(s.uniforms, U); /* uTon: uyanan insanların mont rengi, w=1 açık */
    s.vertexShader = sub(s.vertexShader, '#include <common>', `#include <common>\n${live || !HAFIF ? SKIN : SK2}${live ? YUM + AGZ + 'uniform float uSk;' : ''}attribute vec2 tu;varying vec2 vU;${live ? '' : 'attribute vec4 iR;varying vec4 vR;'}varying vec3 rP,wP,wN;flat varying float vT;varying float vH;`,
      '#include <beginnormal_vertex>', `mat4 SK=sk(${live ? '0' : 'int(iR.x+.5)'});vec3 yP=position/16000.,yN=normal;${live ? 'yum(yP,yN);' : ''}vec3 objectNormal=normalize(mat3(SK)*yN);`,
      '#include <begin_vertex>', `rP=position/16000.;vec3 transformed=(SK*vec4(yP${live ? '+agz()' : ''},1.)).xyz;vT=tg.x;vH=tg.y/255.;vU=tu;${live ? '' : 'vR=iR;'}`,
      '#include <project_vertex>', '#include <project_vertex>\nwP=transformed;wN=objectNormal;');
    const C = `#include <common>\nvarying vec3 rP,wP,wN;flat varying float vT;varying float vH;${NOI}${HAFIF ? PIS : BUMP}${NM}`;
    if (live) s.fragmentShader = sub(s.fragmentShader, '#include <common>', C + 'uniform sampler2D tYuz,tProfil;uniform float uYuz;uniform float uL,uKar,uKum;uniform vec4 uTon,uSacR;uniform vec3 pal[8];float sT,ed,ten;float org(vec2 u){vec2 p=u*vec2(150.,14.);p.y+=abs(fract(p.x)-.5)*1.1;return .5+.5*cos(6.283*p.y)*smoothstep(.5,.2,abs(fract(p.x)-.5));}',
      '#include <color_fragment>', `ed=rP.y-uL+(fb(rP*7.)-.5)*.3;sT=1.-smoothstep(-.012,.012,ed);vec3 co;ten=0.;if(vT<.5){co=texture2D(tC,vU).rgb;co*=co;ten=step(.5,vU.x)*smoothstep(1.62,1.5,rP.y)*0.+step(.5,vU.x);float mx=max(co.r,max(co.g,co.b)),mn=min(co.r,min(co.g,co.b));co=mix(co,uTon.rgb*mx*1.5,uTon.w*(1.-ten)*smoothstep(.5,.72,(mx-mn)/(mx+.001))*smoothstep(.85,.95,rP.y));if(uSk>.5&&ten>.5){
 float x=abs(rP.x),y=rP.y,z=rP.z;
 vec2 q=vec2(abs(vU.x-.75)*1774.,(1.-vU.y)*887.);
 if(q.y<650.||y<1.56){
  float b=clamp((q.x-10.)/82.,0.,1.);
  float hat=223.-8.*sin(b*2.63)+4.*smoothstep(.72,1.,b);
  float kalin=5.6-4.2*pow(b,3.);
  float kas=smoothstep(5.,24.,q.x)*(1.-smoothstep(85.,96.,q.x))*(1.-smoothstep(.52,1.36,abs(q.y-hat)/kalin));
  float goz=(1.-smoothstep(11.,26.,abs(q.y-252.)))*(1.-smoothstep(21.,41.,abs(q.x-62.)));
  float dudak=1.-smoothstep(.59,1.22,length((q-vec2(0.,359.))/vec2(46.,11.8)));
  float burun=(1.-smoothstep(3.,9.,abs(q.y-313.)))*(1.-smoothstep(6.,12.,abs(q.x-13.)));
  vec3 tenBaz=vec3(.49,.288,.198); vec3 deri=tenBaz*(.96+.13*mx);
  deri=mix(deri,vec3(.50,.214,.149),.30*exp(-pow(abs(q.y-300.)/35.,2.)));
  deri=mix(deri,co*1.18,max(goz*.76,burun));
  deri=mix(deri,co*.41+vec3(.255,.095,.08),dudak);
  deri=mix(deri,vec3(.047,.022,.014)*(.91+.14*cos(q.x*1.85+q.y*.62)),kas*(.68+.025*cos(q.x*2.+q.y)));
  // Kısa sakal, yüzün UV koordinatlarında ifadeyle birlikte hareket eder.
  float cizgi=389.-67.*smoothstep(31.,134.,q.x)-31.*smoothstep(115.,154.,q.x);
  float sakal=smoothstep(cizgi-12.,cizgi+13.,q.y)*(1.-smoothstep(148.,189.,q.x));
  float biyik=smoothstep(322.,338.,q.y)*(1.-smoothstep(342.,353.,q.y))*(1.-smoothstep(37.,62.,q.x));
  float kil=max(sakal,biyik*.72)*(1.-dudak)*smoothstep(1.552,1.58,y)*smoothstep(.002,.043,z);
  float tane=fract(52.982*fract(dot(floor(vU*vec2(1774.,887.)),vec2(.06711,.005837))));
  deri=mix(deri,vec3(.051,.032,.026),kil*(.17+.20*tane*tane));
  // Fotoğrafın göz ve dudak merkezlerini hareketli yüzün UV adalarına hizala.
  if(uYuz>.5){
   float px=(vU.x-.75)*1774.;
   float py=141.+(q.y-252.)*(q.y<252.?.59:.70);
   vec2 uv=vec2(180.+px*.57,360.-py)/360.;
   vec3 foto=texture2D(tYuz,uv).rgb;
   float pay=(1.-smoothstep(87.,132.,q.x))*smoothstep(157.,201.,q.y)*(1.-smoothstep(399.,434.,q.y))*smoothstep(.019,.086,z);
   // İki profili şakaktan çeneye doğru, kulak ve göz açıklıklarının dışında karıştır.
   float yanX=clamp(147.-z*827.,49.,119.);
   vec2 puv=vec2((rP.x<0.?yanX:750.-yanX)/750.,1.-clamp(196.+(1.67-y)*1160.,157.,302.)/500.);
   vec3 yan=texture2D(tProfil,puv).rgb;
   float yanPay=smoothstep(.041,.069,x)*smoothstep(.011,.047,z)*(1.-smoothstep(.083,.111,z))*smoothstep(1.55,1.595,y)*(1.-smoothstep(1.664,1.705,y));
   deri=mix(deri,yan*yan*vec3(1.04,1.2,1.32),yanPay*.85);
   float hareket=max(goz,dudak);
   deri=mix(deri,foto*foto*vec3(1.05,1.19,1.26),pay*(.83-.81*hareket));
  }
  float alt=max(smoothstep(1.677,1.69,y)*(1.-smoothstep(.04,.079,z)),smoothstep(1.61,1.652,y)*(1.-smoothstep(-.05,-.01,z)));
  deri=mix(tenBaz,deri,smoothstep(1.54,1.595,y));co=mix(deri,mix(vec3(.046,.024,.015),uSacR.rgb*.4,uSacR.w),alt);
 }
}}else if(vT<1.5&&uSk>.5){
 float ak=rP.x*362.+rP.z*65.+sin(rP.z*49.+rP.x*36.)*1.7;
 float tel=.94+.19*cos(ak)+.09*sin(ak*2.1)+.06*cos(ak*6.2);
 co=mix(vec3(.059,.030,.017),uSacR.rgb*.62,uSacR.w)*tel;
}else if(vT<1.5){vec4 h=texture2D(tS,vec2(vU.x,vU.y));if(h.a<.25||uSk*dot(normalize(wN),normalize(cameraPosition-wP))>.42)discard;co=mix(h.rgb*h.rgb,mix(vec3(.024,.017,.014),uSacR.rgb*.42,uSacR.w)*(.5+4.*h.g),uSk);}else{co=pal[int(vT+.5)];if(vT>2.5&&vT<3.5)co*=.45+.75*org(vU);else co*=.75+.4*fb(rP*40.);}
vec3 sc=mix(vec3(.13,.125,.12),vec3(.40,.38,.35),fb(rP*5.))*(.7+.6*fb(rP*14.));sc=mix(sc,mix(vec3(.44,.26,.13),vec3(.74,.50,.28),fb(rP*7.))*(.8+.4*fb(rP*30.)),uKum);sc=mix(sc,mix(vec3(.20,.42,.56),vec3(.70,.84,.92),fb(rP*6.+2.))*(.7+.5*fb(rP*17.)),uKar);co=mix(co,vec3(.56,.64,.76),uKar*.7*smoothstep(.62,.9,normalize(wN).y+(fb(rP*13.)-.5)*.9)*step(.8,rP.y)*step(vT,6.5)*(vT<.5&&ten>.5?.0:1.));diffuseColor.rgb=mix(co,sc*mix(1.,.45+1.3*dot(co,vec3(.33)),step(vT,.5)*.5),sT);`,
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(roughnessFactor,.5+.24*uSk,ten),mix(.5,.13,uKar),sT);if(vT>2.5&&vT<3.5)roughnessFactor=mix(.92,.5,sT);float sacK=max(smoothstep(.1,1.,vH),step(.5,vT)*step(vT,1.5))*(1.-sT);if(uSk>.5&&vT<.5&&ten>.5)sacK=max(sacK,smoothstep(.09,.04,dot(co,vec3(.4)))*step(1.6,rP.y)*(1.-sT));roughnessFactor=mix(roughnessFactor,.7,sacK);',
      '#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n{material.specularColor*=1.-.6*sacK;material.specularF90=mix(material.specularF90,.35,sacK);\n#ifdef USE_CLEARCOAT\nmaterial.clearcoat*=(1.-.9*sacK)*(1.-uSk*ten);\n#endif\n}',
      '#include <normal_fragment_maps>', 'if(vT<.5)normal=kab(normal,-vViewPosition,1.15-1.08*uSk*ten);else if(uSk>.5&&vT<1.5)normal=normalize(vNormal);else if(vT>1.5&&vT<6.5)normal=normalize(normal-(viewMatrix*vec4(bG(rP*2.6,normalize(wN),.35),0.)).xyz);if(sT>0.)normal=normalize(normal-(viewMatrix*vec4(bG(wP*1.4-floor(wP),normalize(wN),1.4*sT),0.)).xyz);',
      '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat vn=abs(n3(rP*15.+fb(rP*6.)*2.)-.5);totalEmissiveRadiance+=mix(vec3(1.,.32,.05),vec3(.10,.42,.75),uKar)*(smoothstep(.05,.0,vn)*smoothstep(-.42,-.02,ed)*sT*1.3+smoothstep(.02,.0,abs(ed))*2.2);if(vT>6.5)totalEmissiveRadiance+=vec3(5.,4.3,3.)*(1.-sT)*mix(1.,.063+.93*(1.-smoothstep(.008,.012,length(rP.xy-vec2(0.,1.723)))),uSk);');
    else s.fragmentShader = sub(s.fragmentShader, '#include <common>', C + 'varying vec4 vR;uniform float uT,uSa,uKar,uKum;float gM;',
      '#include <color_fragment>', `float lu=.5;if(vT<.5){vec3 c=texture2D(tC,vU).rgb;lu=dot(c,vec3(.33));}else if(vT<1.5&&uSk>.5){
 float ak=vU.x*96.+1.42*sin(vU.y*7.+vU.x*14.)+.56*sin(vU.x*36.);
 co=mix(vec3(.066,.032,.017),uSacR.rgb*.62,uSacR.w)*(.91+.29*cos(ak)+.11*sin(ak*2.3)+.07*sin(ak*6.));
}else if(vT<1.5){vec4 h=texture2D(tS,vU);if(h.a<.25||uSa>.5)discard;lu=.5;}else lu=.5;lu=mix(.46,lu,.5);vec3 q=wP+vR.w*7.;float f1=fb(q*.9),f2=fb(q*6.);vec3 co=mix(vec3(.22,.21,.20),vec3(.52,.495,.46),smoothstep(.3,.66,f1*.6+f2*.4))*(.66+.6*f2)*(.85+.3*vR.w)*(.62+.8*lu);gM=(1.-uKar)*smoothstep(.56,.74,normalize(wN).y*.5+f1*.5)*.8*step(vR.y,1.5);if(uKar>0.){vec3 bz=mix(vec3(.13,.32,.45),vec3(.50,.72,.84),smoothstep(.3,.7,f1*.5+f2*.5))*(.55+.9*lu);co=mix(co,bz,uKar*.86);co=mix(co,vec3(.56,.64,.76),uKar*smoothstep(.42,.68,normalize(wN).y+(f2-.5)*.6));}if(uKum>0.){gM*=1.-uKum;vec3 ks=mix(vec3(.40,.235,.115),vec3(.72,.485,.275),smoothstep(.3,.7,f1*.5+f2*.5))*(.62+.76*lu);co=mix(co,ks,uKum*(.72+.28*smoothstep(.1,.6,normalize(wN).y)));}co=mix(co,mix(vec3(.03,.06,.014),vec3(.13,.19,.04),f2),gM);co=mix(co,vec3(.25,.42,.55)*(.5+f2),step(1.5,vR.y)*step(vR.y,2.5)*.4);co=mix(co,vec3(.75,.48,.16)*(.3+.6*f2+.5*lu),step(2.5,vR.y));diffuseColor.rgb=co*mix(.45,1.,smoothstep(.0,.55,rP.y));`,
      '#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(mix(.3,.62,f1),.85,gM)+min(.2,length(vViewPosition)*.005);roughnessFactor=mix(roughnessFactor,mix(.12,.7,smoothstep(.42,.68,normalize(wN).y)),uKar);',
      '#include <normal_fragment_maps>', 'if(vT<.5)normal=kab(normal,-vViewPosition,1.3);normal=normalize(normal-(viewMatrix*vec4(bG(wP*1.3,normalize(wN),.75/(1.+length(vViewPosition)*.05)),0.)).xyz);',
      '#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat hB=.8+.2*sin(uT*4.+vR.w*40.);float hd=length((rP-vec3(0.,1.30,.10))*vec3(1.,1.,.8));if(vR.z>.5)totalEmissiveRadiance+=(.2+.8*smoothstep(.8,4.5,length(vViewPosition)))*vec3(1.,.36,.06)*(exp(-hd*hd*70.)*2.6+exp(-hd*hd*14.)*.35)*hB;if(vR.y>1.5&&vR.y<2.5)totalEmissiveRadiance+=vec3(.004,.028,.05)*(1.+.5*sin(uT*2.));if(vR.y>2.5)totalEmissiveRadiance+=vec3(1.,.5,.12)*(.35+.25*f2)*(.5+lu);');
    if (HAFIF) s.fragmentShader = live ? sub(s.fragmentShader, 'bG(rP*2.6,normalize(wN),.35)', 'dG(rP*2.6,normalize(wN),.35,length(vViewPosition)*2.6)', 'bG(wP*1.4-floor(wP),normalize(wN),1.4*sT)', 'dG(wP*1.4,normalize(wN),1.4*sT,length(vViewPosition)*1.4)')
      : sub(s.fragmentShader, 'f2=fb(q*6.);', 'dv=length(vViewPosition);vec3 sG,wn=normalize(wN);vec4 dD=dT(wP*1.3,wn,dv*1.3,sG);float f2=clamp((dD.a*2.-.62)/.75,0.,1.);', 'bG(wP*1.3,normalize(wN),.75/(1.+length(vViewPosition)*.05))', '(sG-dot(sG,wn)*wn)*.75/(1.+dv*.05)');
  };
  const dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide });
  dm.onBeforeCompile = s => { s.uniforms.tB = U.tB; if (live) { s.uniforms.uYum = U.uYum || { value: new THREE.Vector2() }; s.uniforms.uEl = U.uEl || { value: new Float32Array(10) }; s.uniforms.tEl = { value: EL }; s.uniforms.uSirt = U.uSirt || { value: 0 } } s.vertexShader = sub(s.vertexShader, '#include <common>', `#include <common>\n${live || !HAFIF ? SKIN : SK2}${live ? YUM : 'attribute vec4 iR;'}`, '#include <begin_vertex>', `vec3 yP=position/16000.${live ? ',yN=vec3(0.);yum(yP,yN)' : ''};vec3 transformed=(sk(${live ? '0' : 'int(iR.x+.5)'})*vec4(yP,1.)).xyz;`) };
  dm.customProgramCacheKey = () => 'd' + live; m.customProgramCacheKey = () => 's' + live; return [m, dm];
}
/* konuşanın ağız içi: dudakların arkasındaki koyu perde, başla birlikte döner. Yalnız ağız açıkken çizilir */
export function agizIci(U) {
  const m = new THREE.MeshStandardMaterial({ color: 0x2a0b0a, roughness: .7, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.tB = U.tB; s.vertexShader = sub(s.vertexShader, '#include <common>', `#include <common>\n${SKIN}`, '#include <beginnormal_vertex>', 'mat4 SK=sk(0);vec3 objectNormal=normalize(mat3(SK)*normal);', '#include <begin_vertex>', 'vec3 transformed=(SK*vec4(position,1.)).xyz;') };
  m.customProgramCacheKey = () => 'agizici'; return m;
}
/* canlı atkı: dünya konumunda örülü şerit */
export function atkiMat(U) {
  if(!U.uBez){
  const m = new THREE.MeshStandardMaterial({ roughness: .92, side: THREE.DoubleSide, color: 0xffffff });
  m.onBeforeCompile = s => { s.uniforms.uK = U.uK; s.uniforms.uR = U.uR; s.uniforms.uDesen = U.uDesen ||= { value: 0 }; s.vertexShader = sub(s.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vA;', '#include <begin_vertex>', '#include <begin_vertex>\nvA=uv;'); s.fragmentShader = sub(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec2 vA;uniform float uK,uDesen;uniform vec3 uR;', '#include <color_fragment>', `vec2 p=vA*vec2(13.,75.);p.y+=abs(fract(p.x)-.5)*1.1;float o=.5+.5*cos(6.283*p.y)*smoothstep(.5,.2,abs(fract(p.x)-.5));vec3 c=uR*(.45+.75*o);c=mix(c,vec3(.75,.70,.6)*(.45+.75*o),uDesen<.5?step(.80,vA.y)*step(vA.y,.86)+step(.90,vA.y)*step(vA.y,.93):uDesen<1.5?0.:step(.70,fract(vA.y*7.)));if(vA.y>.955&&abs(fract(vA.x*9.)-.5)>.33)discard;diffuseColor.rgb=mix(c,vec3(.27,.26,.24)*(.6+.5*o),uK);`) }; return m;
  }
  const m = new THREE.MeshStandardMaterial({ roughness: .92, side: THREE.DoubleSide, color: 0xffffff });
  m.onBeforeCompile = s => { s.uniforms.uK = U.uK; s.uniforms.uR = U.uR; s.uniforms.uIsim=U.uIsim;s.uniforms.uBez=U.uBez;s.uniforms.uIp=U.uIp; s.vertexShader = sub(s.vertexShader, '#include <common>', '#include <common>\nvarying vec2 vA;', '#include <begin_vertex>', '#include <begin_vertex>\nvA=uv;'); s.fragmentShader = sub(s.fragmentShader, '#include <common>', '#include <common>\nvarying vec2 vA;uniform float uK,uIsim;uniform sampler2D uBez;uniform vec3 uR,uIp;', '#include <color_fragment>', `float kisa=step(1.5,vA.x);vec2 ip=vec2(vA.x-2.*kisa,vA.y);vec2 p=ip*vec2(13.,75.);p.y+=abs(fract(p.x)-.5)*1.1;float o=.5+.5*cos(6.283*p.y)*smoothstep(.5,.2,abs(fract(p.x)-.5));vec3 c=uR*(.45+.75*o);float motif=texture2D(uBez,vec2(gl_FrontFacing?1.-ip.y:ip.y,ip.x)).a;if(kisa*uIsim>.5)motif=step(.79,ip.y)*step(ip.y,.84)+step(.89,ip.y)*step(ip.y,.92);c=mix(c,uIp*(.55+.65*o),motif);c*=.82+.18*smoothstep(.01,.055,min(ip.x,1.-ip.x));if(ip.y>.97&&abs(fract(ip.x*13.)-.5)>.36)discard;diffuseColor.rgb=mix(c,vec3(.27,.26,.24)*(.6+.5*o),uK);`) }; return m;
}
/* canlı saç: tel dokulu kartlar. Normal dışa bakar, arka yüzde ters dönmez; ışık tellerin üstünden bant gibi geçer */
export function sacMat(U, doku) {
  const m = new THREE.MeshStandardMaterial({ map: doku, alphaTest: .12, transparent: true, depthWrite: false, roughness: .66, envMapIntensity: .6, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.uniforms.uK = U.uK; s.fragmentShader = sub(s.fragmentShader, '#include <common>', '#include <common>\nuniform float uK;', '#include <color_fragment>', `diffuseColor.rgb*=diffuseColor.rgb;float ucu=1.-vMapUv.y;diffuseColor.rgb*=mix(.85,1.15,ucu);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.27,.26,.24)*(.55+2.*diffuseColor.g),uK);`, '#include <normal_fragment_begin>', 'float faceDirection=1.;vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;', '#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularColor*=.35;material.specularF90=.22;') }; return m;
}
export function sky(U) {
  return new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position.z=gl_Position.w;}',
    fragmentShader: `precision highp float;varying vec3 d;uniform vec3 uBo,uSun;uniform vec3 uTipR;uniform float uF,uT,uGun,uKar,uKum,uAks,uBat,uLav,uTip;${NOI}float cl(vec2 p){return fb(vec3(p,1.7+uT*.012))*.62+fb(vec3(p*2.7,4.2))*.3+fb(vec3(p*7.,2.))*.1;}
void main(){vec3 n=normalize(d);float y=max(n.y,0.),t=smoothstep(-.02,.5,y);vec2 p=n.xz/(y+.2)*1.05+vec2(1.4+uT*.02,5.1);float w=fb(vec3(p*.6,9.)),c=cl(p+w*.8),cs=cl(p+w*.8+vec2(-.12,.1));
vec3 k=mix(vec3(.050,.082,.125),vec3(.010,.018,.036),t);float li=clamp(.5+(c-cs)*4.,0.,1.);k*=mix(.45,2.1,smoothstep(.35,.66,c)*li+.12);float mg=max(dot(n,normalize(vec3(.3,.5,-1.))),0.);k+=vec3(.13,.2,.28)*pow(mg,5.)*(.25+.75*smoothstep(.6,.38,c));
float bg=max(dot(n,uBo),0.);k+=uF*(vec3(.075,.095,.165)*(.15+1.5*li)*smoothstep(.3,.62,c)+vec3(.55,.66,1.1)*pow(bg,20.)*(.2+1.1*li));k=mix(vec3(.066,.098,.140)+vec3(.13,.2,.28)*pow(mg,5.)*.5+uF*vec3(.05,.065,.11),k,smoothstep(.0,.17,y));
if(uKar>0.){vec3 s=mix(vec3(.62,.42,.44),vec3(.20,.27,.47),smoothstep(-.02,.24,y));s=mix(s,vec3(.045,.085,.21),smoothstep(.14,.75,y));float mo=max(dot(n,normalize(vec3(-.62,.62,-.34))),0.);s+=vec3(.30,.40,.55)*pow(mo,40.)*.5+vec3(3.2,3.4,3.6)*smoothstep(.99935,.9996,mo);s=mix(s,mix(vec3(.20,.24,.38),vec3(.60,.56,.68),clamp(li*.9,0.,1.)),smoothstep(.46,.72,c)*smoothstep(.0,.2,y)*.75);k=mix(k,s,uKar);}
if(uLav>0.){vec3 l=mix(vec3(.50,.125,.04),vec3(.060,.030,.036),smoothstep(-.04,.42,y));l=mix(l,mix(vec3(.045,.024,.026),vec3(.62,.16,.045),clamp(li*.9-.1,0.,1.)*smoothstep(.75,.0,y)),smoothstep(.34,.64,c)*smoothstep(.0,.16,y)*.85);k=mix(k,l,uLav);}
if(uGun>0.){float sd=max(dot(n,uSun),0.);vec3 g=mix(vec3(1.05,.50,.20),vec3(.12,.25,.56),smoothstep(-.02,.50,y));g=mix(g,vec3(.80,.42,.44),smoothstep(.02,.16,y)*smoothstep(.42,.16,y)*.55);g+=vec3(1.,.50,.16)*pow(sd,7.)*.26+vec3(1.,.74,.40)*pow(sd,70.)*.35;float bu=smoothstep(.50,.70,c)*smoothstep(.03,.22,y);g=mix(g,mix(vec3(.34,.24,.36),vec3(1.35,.74,.42),clamp(li*.8+pow(sd,3.)*.5,0.,1.)),bu*.8);g+=vec3(4.,2.6,1.3)*smoothstep(.9988,.9994,sd)*(1.-bu);k=mix(k,g,uGun);}if(uKum>0.){float sd=max(dot(n,uSun),0.);vec3 g=mix(vec3(1.02,.76,.47),vec3(.20,.42,.74),smoothstep(-.02,.52,y));g+=vec3(1.,.72,.38)*pow(sd,8.)*.28+vec3(5.,4.2,3.)*smoothstep(.9990,.9995,sd)*(1.-smoothstep(0.,.3,uAks));g=mix(g,vec3(1.12,.98,.80),smoothstep(.56,.74,c)*smoothstep(.06,.3,y)*.4);if(uAks>0.){vec3 a=mix(vec3(1.02,.42,.13),vec3(.10,.17,.40),smoothstep(-.02,.55,y));a=mix(a,vec3(.88,.34,.24),smoothstep(.03,.18,y)*smoothstep(.45,.18,y)*.6);a+=vec3(1.,.42,.10)*pow(sd,6.)*.36+vec3(2.1,.80,.16)*smoothstep(.99945,.99965,sd);a=mix(a,mix(vec3(.42,.26,.36),vec3(1.3,.66,.38),clamp(li*.8+pow(sd,3.)*.5,0.,1.)),smoothstep(.54,.72,c)*smoothstep(.04,.24,y)*.75);/* güneş ufka inince: ufuk kor gibi, tepe gece moru */if(uBat>0.){vec3 b=mix(vec3(1.12,.34,.09),vec3(.035,.045,.15),smoothstep(-.01,.42,y));b=mix(b,vec3(.52,.15,.24),smoothstep(.04,.17,y)*smoothstep(.40,.16,y)*.7);b+=vec3(1.,.36,.07)*pow(sd,9.)*.55+vec3(1.,.5,.14)*pow(sd,90.)*.6+vec3(3.4,1.5,.36)*smoothstep(.9982,.9986,sd);b=mix(b,mix(vec3(.15,.10,.22),vec3(1.1,.36,.20),clamp(pow(sd,3.)*.9,0.,1.)),smoothstep(.54,.72,c)*smoothstep(.04,.24,y)*.7);a=mix(a,b,uBat);}g=mix(g,a,uAks);}/* kum fırtınası göğü de kapatır */if(uTip>0.)g=mix(g,uTipR*(.86+.42*c),uTip*mix(1.,.62,smoothstep(.10,.75,y)));k=mix(k,g,uKum);}gl_FragColor=vec4(k,1.);}` });
}
export function sea(U) {
  const m = new THREE.MeshStandardMaterial({ color: 0x02080c, roughness: .22 }); m.defines = { STANDARD: '', TAVAN: '5.' }; m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = sub(s.vertexShader, '#include <common>', '#include <common>\nvarying vec3 wP;', '#include <project_vertex>', '#include <project_vertex>\nwP=(modelMatrix*vec4(transformed,1.)).xyz;');
    s.fragmentShader = sub(s.fragmentShader, '#include <common>', `#include <common>\nvarying vec3 wP;uniform float uT;uniform sampler2D tDa;${NOI}float wv(vec2 p){return fb(vec3(p*.35+uT*.12,uT*.10))+.4*fb(vec3(p*1.3-uT*.2,3.+uT*.2));}`, '#include <normal_fragment_maps>', (HAFIF ? 'vec2 q=wP.xz;float dd=length(vViewPosition);vec3 da=texture2D(tDa,q*.04375+uT*.015).rgb,db=texture2D(tDa,q.yx*.1625-uT*.025,1.).rgb;float w0=da.b+.4*db.b;vec2 g=((da.rg-.5)*.35+(db.gr-.5)*.52)*4.;' : 'vec2 q=wP.xz;float w0=wv(q),dd=length(vViewPosition);vec2 g=vec2(wv(q+vec2(.25,0.))-w0,wv(q+vec2(0.,.25))-w0)*4.;') + 'normal=normalize(normal-(viewMatrix*vec4(g.x,0.,g.y,0.)).xyz*1.6/(1.+dd*.012));/* bakana sırtını dönen dalga sonsuz parlar: yüzünü çevir, uzakta pırıltıyı yay */vec3 gz=normalize(vViewPosition);float nv=dot(normal,gz);if(nv<.06)normal=normalize(normal+gz*(.06-nv));roughnessFactor=mix(' + (HAFIF ? '.29,.45' : '.22,.40') + ',smoothstep(8.,90.,dd));float rr=length(q);diffuseColor.rgb+=vec3(.25,.3,.33)*smoothstep(.70,.82,w0*.6+smoothstep(100.,82.,rr)*.42);');
  }; return m;
}
export const rainMat = U => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: U,
  vertexShader: `attribute vec4 s;uniform vec3 uO,uV,uCv,uLP,uLD;uniform float uPx,uF,uAm;uniform vec4 uEv;uniform vec3 uEh;varying vec2 u;varying vec3 c;
void main(){u=uv;vec3 B=vec3(30.,22.,30.);vec3 v=uV*vec3(1.,.8+.4*s.w,1.);vec3 p=(fract(s.xyz+uO*vec3(1.,.8+.4*s.w,1.)/B-cameraPosition/B)-.5)*B;float d=length(p);vec3 ax=v-uCv*.6;float L=length(ax)*.019;ax=normalize(ax);vec3 sd=normalize(cross(ax,p));
float w=max(.0026,d*uPx*.62);float a=min(1.,.0026/(d*uPx*.62)+.12)*(.35+.65*s.w*s.w);vec3 W=cameraPosition+p;{vec2 e=W.xz-uEv.xy;vec2 l=vec2(e.x*uEv.w-e.y*uEv.z,e.x*uEv.z+e.y*uEv.w);if(abs(l.x)<uEh.x&&abs(l.y)<uEh.y&&W.y<uEh.z)a=0.;}vec3 q=W-uLP;float ld=length(q);float co=smoothstep(.80,.97,dot(q/ld,uLD))*(5./(1.+ld*ld*.35));float gl=.55/(.4+ld*ld*.5);
c=(vec3(.42,.52,.66)*(.34+uF*1.4)+vec3(1.,.82,.55)*(co+gl)*uLP.y/uLP.y)*a*smoothstep(.5,1.6,d)*smoothstep(15.,9.,d)*uAm;p+=ax*(uv.y-.5)*L+sd*(uv.x-.5)*w*(d<2.2?2.2:1.);gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+p,1.);}`,
  fragmentShader: 'varying vec2 u;varying vec3 c;void main(){float a=smoothstep(0.,.3,u.y)*smoothstep(1.,.7,u.y)*max(0.,1.-abs(u.x*2.-1.));gl_FragColor=vec4(c*a,1.);}' });
/* ekran: uzak yağmur perdesi, mercekteki damlalar, kenar karartması */
export const final = { uniforms: { tDiffuse: { value: null }, tV: { value: null }, uT: { value: 0 }, uAs: { value: 1 }, uVs: { value: new THREE.Vector2() }, uF: { value: 0 }, uG: { value: 0 }, uRs: { value: 0 }, uBn: { value: 0 }, uSt: { value: 0 }, dr: { value: Array.from({ length: 12 }, () => new THREE.Vector4()) } },
  vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 u;uniform sampler2D tDiffuse,tV;uniform float uT,uAs,uF,uSt,uG,uRs,uBn;uniform vec2 uVs;uniform vec4 dr[12];
${HAFIF ? '' : `/* kenar yumuşatma (FXAA): parlak gökle koyu cisim arasındaki basamaklar ton eşlemeden sonra burada silinir */
vec3 yum(vec2 p){vec2 t=1./vec2(textureSize(tDiffuse,0));const vec3 K=vec3(.299,.587,.114);vec3 m=texture2D(tDiffuse,p).rgb;float a=dot(texture2D(tDiffuse,p-t).rgb,K),b=dot(texture2D(tDiffuse,p+vec2(t.x,-t.y)).rgb,K),c=dot(texture2D(tDiffuse,p+vec2(-t.x,t.y)).rgb,K),d=dot(texture2D(tDiffuse,p+t).rgb,K),e=dot(m,K),lo=min(e,min(min(a,b),min(c,d))),hi=max(e,max(max(a,b),max(c,d)));if(hi-lo<max(.04,hi*.10))return m;
vec2 g=vec2(c+d-a-b,a+c-b-d);g*=1./(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03125,.0078));g=clamp(g,-8.,8.)*t;vec3 A=.5*(texture2D(tDiffuse,p+g*-.16667).rgb+texture2D(tDiffuse,p+g*.16667).rgb),B=A*.5+.25*(texture2D(tDiffuse,p+g*-.5).rgb+texture2D(tDiffuse,p+g*.5).rgb);float l=dot(B,K);return l<lo||l>hi?A:B;}
`}void main(){vec2 p=u;if(uBn>0.)p+=uBn*vec2(.0035*sin(u.y*13.+uT*1.5),.0045*sin(u.x*10.+uT*1.15));float sh=1.;float hi=0.;for(int i=0;i<12;i++){vec4 D=dr[i];if(D.w<=0.)continue;vec2 d=(u-D.xy)*vec2(uAs,.88);float w=1.+.09*sin(atan(d.y,d.x)*2.+float(i))+.05*sin(atan(d.y,d.x)*3.+float(i)*2.);float r=length(d)/(D.z*w);if(r<1.){float m=smoothstep(1.,.72,r)*D.w;p=mix(p,D.xy-(u-D.xy)*6.*(.4+.6*r*r),m);sh=mix(1.,1.1-.55*r*r*r*r,m);vec2 h=d/D.z+vec2(.34,-.4);hi=max(hi,exp(-dot(h,h)*40.)*m*.22);}}
vec3 c=${HAFIF ? 'texture2D(tDiffuse,clamp(p,0.,1.)).rgb' : 'yum(clamp(p,0.,1.))'}*sh+hi;float L=dot(c,vec3(.3,.5,.2));vec2 q=vec2(u.x*uAs,u.y);float v=texture2D(tV,q*1.1+uVs).r*.6+texture2D(tV,q*.62+uVs*.8+.37).r*.5;v*=.35+.9*texture2D(tV,vec2(q.x*.07+uT*.013,.5)).g;c+=v*vec3(.85,.93,1.)*(.016+.12*L+.05*uF)*(1.-uG);
vec2 e=u-.5;c*=1.-dot(e,e)*.55;float g=smoothstep(.32,.75,length(e))*uSt;c=mix(c,vec3(dot(c,vec3(.33)))*vec3(.8,.84,.9)*.75,g);/* bunalma: renk çekilir, kenarlar nabız gibi daralır */if(uBn>0.){float nb=.5+.5*sin(uT*4.2);c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.04,.95,.86),uBn*.26)*(1.-uBn*.38);c*=1.-uBn*smoothstep(.20,.72,length(e))*(.62+.12*nb);}c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(1.,.985,.95),uRs);gl_FragColor=vec4(c,1.);}` };
export function veilTex() {
  const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, S, S); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 2600; i++) { const x = Math.random() * S, y = Math.random() * S, l = 14 + Math.random() * 34, a = Math.random() ** 2 * .5; g.strokeStyle = `rgba(255,0,0,${a})`; for (const ox of [0, S, -S]) for (const oy of [0, S, -S]) { g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(x + ox + l * .2, y + oy + l); g.stroke() } }
  for (let i = 0; i < 26; i++) { const x = Math.random() * S, r = 30 + Math.random() * 70; for (const ox of [0, S, -S]) { const q = g.createLinearGradient(x + ox - r, 0, x + ox + r, 0); q.addColorStop(0, 'rgba(0,255,0,0)'); q.addColorStop(.5, 'rgba(0,255,0,.28)'); q.addColorStop(1, 'rgba(0,255,0,0)'); g.fillStyle = q; g.fillRect(x + ox - r, 0, 2 * r, S) } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
}
