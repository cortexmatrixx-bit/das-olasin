// Kılık: yarışta (çok oyunculu) oyuncunun seçtiği karakter. Oyuncunun hareketi, hızı ve çarpması aynı kalır; kılık yalnız üstüne çizilir, kimseye üstünlük vermez.
// İnsanlar yarışçının pozunu kendi iskeletleriyle oynar, kurt kendi hareketlerini oynatır. Model ancak odada biri seçince yüklenir.
import * as THREE from 'three';
import * as M from './golge.js';
import { NB, joints, bones } from './insan.js';
import { sessiz } from './agiz.js';
import { Cadi, cadiYukle } from './cadi.js';
import { Hayvan, hayvanYukle } from './hayvan.js';
import { HAFIF } from './telefon.js';
/* [ad, hareketin sahibi (w kadın, m erkek), model] */
export const KILIK = { ana: ['Ana', 'w', 'a'], cadi: ['Cadı', 'w', 'c'], kurt: ['Kurt', 'm', 'kurt'], kadin: ['Köylü kadın', 'w', 'k'], nine: ['Nine', 'w', 'z'], yasli: ['Yaşlı yolcu', 'm', 'y'], eskiya: ['Eşkıya', 'm', 'e'], kervan: ['Kervancı', 'm', 'v'] };
/* başkasından ya da kayıttan gelen ad: bilinmiyorsa kendi karakteri */
export const kilikAdi = a => typeof a === 'string' && Object.hasOwn(KILIK, a) ? a : '';
const BAG = {}, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), son = (h, dt) => 1 - Math.exp(-dt * h);
/* o: { kisiYukle, U, ana: {govde, doku} } */
export const kilikYukle = (o, id) => BAG[id] ||= (async () => { const m = KILIK[id][2]; if (m === 'a') return o.ana(); if (m === 'c') { await cadiYukle(o); return {} } if (m === 'kurt') return hayvanYukle(HAFIF ? 'kurt-az' : 'kurt'); return o.kisiYukle(m) })().catch(e => { delete BAG[id]; throw e }).catch(e => { delete BAG[id]; throw e });

/* uzaktan bakılan gövde: yakın köşeleri birleştiren seyrek üçgen listesi, model başına bir kere */
const UZAK = {}, seyrek = (id, g, ix, h = 640) => UZAK[id] ||= (() => {
  const { position: p, tu, tg } = g.attributes, m = new Map(), t = new Uint32Array(p.count), o = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i) / h, p.getY(i) / h, p.getZ(i) / h, tu.getX(i) * 5, tu.getY(i) * 5, tg.getX(i)].map(Math.round).join(); /* 640 = 4 cm; dokunun ayrı parçaları birleşmez */ if (!m.has(k)) m.set(k, i); t[i] = m.get(k) }
  for (let i = 0; i < ix.count; i += 3) { const a = t[ix.getX(i)], b = t[ix.getX(i + 1)], c = t[ix.getX(i + 2)]; if (a !== b && b !== c && a !== c) o.push(a, b, c) } return new THREE.BufferAttribute(new Uint32Array(o), 1)
})();
const TEK = { atil: 1, hazir: 1 };
export class Kilik {
  constructor(scene, U, id, veri) {
    this.id = id; this.m = KILIK[id][2]; this.uL = { value: -9 }; this.G = new THREE.Group(); this.G.visible = false; scene.add(this.G);
    if (this.m === 'c') { this.c = new Cadi(this.G, U); this.c.uL.value = -9; this.uL = this.c.uL }
    else if (this.m === 'kurt') this.kurtKur(U, veri);
    else {
      const { govde, doku } = veri; this.tex = new Float32Array(NB * 12); this.dt = new THREE.DataTexture(this.tex, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType); this.ix = govde.ix;
      const [m, d] = M.skinned({ ...U, tC: { value: doku.renk }, tK: { value: doku.kabart }, tS: { value: doku.sac || doku.renk }, tB: { value: this.dt }, ...sessiz(), uL: this.uL, pal: { value: Array.from({ length: 8 }, () => new THREE.Color(0x222222)) } }, true); m.clearcoat = 0; m.roughness = .86;
      const g = new THREE.BufferGeometry(); for (const k in govde.g.attributes) g.setAttribute(k, govde.g.attributes[k]); { /* modellerin bir ya da iki ayrıntı düzeyi var */ const n = this.ix.length - 1; this.ix = [this.ix[HAFIF ? Math.min(1, n) : 0], this.ix[Math.min(1, n)], seyrek(id, g, this.ix[n])] } g.setIndex(this.ix[0]); const e = this.e = new THREE.Mesh(g, m); e.customDepthMaterial = d; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; this.G.add(e);
    }
  }
  goster(v) { this.G.visible = v; if (!v) this.h?.goster(false) }
  at() { this.G.removeFromParent(); this.G.traverse(e => { if (e.isMesh) { e.material.dispose(); e.customDepthMaterial?.dispose(); if (e !== this.c?.e) e.geometry.dispose() } }); this.dt?.dispose(); this.c?.dt.dispose() }
  /* f: yarışçının pozu, S: durumu (v, up, air, crouch, reach, tumble), hal: { taslasti, zafer }, root: dünyadaki yeri, d: kameraya uzaklık */
  adim(dt, saat, f, S, root, uL, d = 0, hal = {}) {
    this.uL.value = uL; this.G.visible = true; { const e = this.e || this.c?.e || this.h.e; e.castShadow = d < (HAFIF ? 9 : 26) } if (this.h) { this.kurt(dt, S, root, hal); return }
    if (this.c) { this.c.yarisci(saat, joints(f, 'a'), root, clamp(S.v / 5)); return }
    const J = joints(f, this.m); bones(J, this.m, root, this.tex); this.dt.needsUpdate = true; const ix = this.ix[d > (HAFIF ? 13 : 28) ? 2 : d > 9 ? 1 : 0]; if (this.e.geometry.index !== ix) this.e.geometry.setIndex(ix)
  }
  /* ---------- kurt ---------- */
  kurtKur(U, veri) {
    const h = this.h = new Hayvan(this.G, U, veri, { tuy: .03, gri: .25, kurk: 0 }); h.boy = 1.15; this.eg = 0; this.tk = 0; this.zk = 0;
    const m = h.e.material, ilk = m.onBeforeCompile; m.onBeforeCompile = s => { ilk(s); s.uniforms.uTs = this.uL; s.uniforms.uKar = U.uKar; s.uniforms.uKum = U.uKum; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTs,uKar,uKum;').replace('#include <lights_physical_fragment>', `{float e=vP.y*1.45-uTs+(fN(vP*2.)-.5)*.3,ts=1.-smoothstep(-.012,.012,e);diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(mix(vec3(.10,.10,.10),vec3(.34,.33,.31),fN(vP*1.7)),mix(vec3(.44,.26,.13),vec3(.74,.50,.28),fN(vP*2.)),uKum),mix(vec3(.20,.42,.56),vec3(.70,.84,.92),fN(vP*2.)),uKar)*(.6+.7*fN(vP*5.)),ts);roughnessFactor=mix(roughnessFactor,.55,ts);totalEmissiveRadiance+=vec3(1.,.32,.05)*smoothstep(.02,.0,abs(e))*2.2;}\n#include <lights_physical_fragment>`) }; m.customProgramCacheKey = () => 'hayvanRT';
  }
  kurt(dt, S, root, hal) {
    const h = this.h, e = root.elements, y = e[13], vy = this.sy === undefined ? 0 : (y - this.sy) / Math.max(dt, .001); this.sy = y; h.goster(true); const tir = !!(S.mantle || S.tirman); this.tk += ((tir && vy > .25 ? 1 : 0) - this.tk) * son(tir ? 9 : 7, dt); this.eg += (-Math.atan(clamp(S.up, -1.2, 1.2)) * (S.air > .5 ? 0 : 1) - this.eg) * son(8, dt);
    const v = S.v, [ad, hz, gec] = hal.taslasti ? [h.a.ad, 0, .2] : hal.zafer ? ['ulu', 1, .4] : S.tumble > 0 ? ['kork', 1, .1] : tir || S.air > .5 ? ['atil', tir ? .9 : .75, .1] : S.reach > .4 && v < .5 ? ['isir', .7, .15] : S.crouch > .5 ? v > .25 ? ['sin', clamp(v / .8, .5, 2), .25] : ['hazir', .5, .25] : v < .2 ? ['dur', 1, .3] : v < 1.9 ? ['yuru', clamp(v / 1.09, .5, 1.7), .2] : ['kos', clamp(v / 4.9, .6, 1.4), .2];
    h.hiz = hz; h.oyna(ad, gec); h.pos.set(e[12], y + .42 * this.tk, e[14]); h.yaw = Math.atan2(e[8], e[10]); h.egim = this.eg * (1 - this.tk) - 1.05 * this.tk; h.yat = S.tumble > 0 && !hal.zafer ? Math.sin(clamp(S.tumble / 1.2) * Math.PI) * 1.3 : 0; /* sıçrama: klibin havadaki yerinde bekler, kendi yükselmesi oyuncunun zıplamasına eklenmez */ const hv = h.a.ad === 'atil'; if (hv) h.a.t = clamp(h.a.t, .13, .34); this.zk += ((hv ? .3 : 0) - this.zk) * son(16, dt); h.pos.y -= this.zk; { const w = h.u.uBo.value, c = h.u.uBa.value, a = hv ? -.75 : hal.zafer ? 0 : -.3; w.w = 1; c.w += (a - c.w) * son(12, dt) } /* ağzı kapalı, yalnız ulurken açık */ h.adim(dt, TEK)
  }
}
