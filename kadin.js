// Kapıdaki kadın (6. bölüm). Yüzü, gövdesi ve giysisi anadan ayrı bir modeldir (model/k.*); duruşu ve el hareketleri burada.
import { kisi as agizKisi, icEkle } from './agiz.js';
import * as THREE from 'three';
import * as M from './golge.js';
import { NB, LEN, REST, klip, joints, uzan, elCevir, egil, on, bones } from './insan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), us = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Kadin {
  /* kim: model harfi (k kapıdaki kadın, z teyze, g penceredeki kadın) */ constructor(scene, U, { govde, doku, kim = 'k' }) { this.kim = kim; this.uY = new THREE.Vector2();
    this.f = new Float32Array(LEN); this.tex = new Float32Array(NB * 12); this.dt = new THREE.DataTexture(this.tex, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType); this.kok = new THREE.Matrix4(); this.pos = V(); this.yaw = 0; this.ph = 0; this.v = 0; this.konus = 0; this.goster_ = 0; this.w = 0; this.bas = 0; this.kn = 0;
    const u = { ...U, tC: { value: doku.renk }, tK: { value: doku.kabart }, tS: { value: doku.sac || doku.renk }, tB: { value: this.dt }, ...agizKisi(kim), uYum: { value: this.uY }, uL: { value: -9 }, pal: { value: Array.from({ length: 8 }, () => new THREE.Color(0x222222)) } }, [m, d] = M.skinned(u, true); m.clearcoat = 0; m.roughness = .86; m.gecici = d.gecici = 1;
    const g = govde.g; g.kalici = 1; g.setIndex(govde.ix[0]); const e = this.e = new THREE.Mesh(g, m); e.customDepthMaterial = d; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; scene.add(e); const im = M.agizIci(u); im.gecici = 1; icEkle(kim, e, im); this.boy = .97
  }
  goster(v) { this.e.visible = v }
  /* isaret: gösterilen dünya noktası (yoksa null), bak: yüzünü döndüğü nokta */
  adim(dt, saat, { isaret = null, bak = null } = {}) {
    if (!this.e.visible) return; const son = h => 1 - Math.exp(-dt * h); if (bak) this.hedefYaw = Math.atan2(bak.x - this.pos.x, bak.z - this.pos.z); if (this.hedefYaw !== undefined) this.yaw += wrap(this.hedefYaw - this.yaw) * son(3.2); this.w += ((isaret ? 1 : 0) - this.w) * son(4); this.kn += ((this.konus ? 1 : 0) - this.kn) * son(5); if (isaret) this.is = isaret.clone();
    this.kok.compose(this.pos, new THREE.Quaternion().setFromAxisAngle(YA, this.yaw), V(1, 1, 1).multiplyScalar(this.boy)); const J = joints(klip('w_dur', saat / 3.4, this.f), this.kim), s = Math.sin(saat * 1.7), k = this.kn;
    /* yürürken etek altında küçük adımlar, gövde hafifçe sallanır */ if (this.v > .05) { this.ph += dt * this.v * 5.2; for (const [a, y] of [[14, 1], [18, -1]]) uzan(J, a, V(y * .10, .11 + .05 * Math.max(0, Math.cos(this.ph + (y > 0 ? 0 : Math.PI))), .02 + .16 * Math.sin(this.ph + (y > 0 ? 0 : Math.PI))), V(0, .3, 1), 1) }
    egil(J, .05 + .02 * k * Math.sin(saat * 3.1), 0, .5); const nod = .06 * k * Math.sin(saat * 4.3) + .02 * s; on(J, [5], new THREE.Quaternion().setFromEuler(new THREE.Euler(nod, .05 * Math.sin(saat * .8) + this.bas, .03 * k * Math.sin(saat * 2.1)))); on(J, [4], new THREE.Quaternion().setFromEuler(new THREE.Euler(0, this.bas * .5, 0)));
    /* eller önlükte kavuşur; konuşurken sol el hafifçe açılır */ const o = J.P[3], hz = o.z + .26; uzan(J, 7, V(.05 + .11 * k * us(-.2, 1, Math.sin(saat * 1.9)), o.y - .25 + .07 * k * us(-.2, 1, Math.sin(saat * 1.9)), hz + .03), V(.9, -.5, -.25), 1, true);
    const sag = V(-.045, o.y - .27, hz + .01), kutup = V(-.9, -.5, -.25); if (this.w > .01 && this.is) { const h = this.is.clone().applyMatrix4(this.kok.clone().invert()), q = J.P[11], d = h.sub(q).normalize(); sag.lerp(q.clone().addScaledVector(d, .55), us(0, 1, this.w)) } uzan(J, 11, sag, kutup, 1, true); /* tepsi: iki el önde, tepsinin iki yanında */ if (this.tepsi > .01) { const w = us(0, 1, this.tepsi), y = o.y - .24 + .006 * s; /* avuçlar yukarı, tepsi parmakların üstünde durur */ for (const [a, s] of [[7, 1], [11, -1]]) { uzan(J, a, V(s * .135, y - .052, o.z + .29), V(s * .8, -.7, -.3), w, true); elCevir(J, a, V(-s * .18, .02, 1), V(-s * .12, 1, 0), w) } this.tepsiP = V(0, y + .035, o.z + .46).applyMatrix4(this.kok) } if (this.tutE) for (const [a, p, w] of this.tutE(this)) { /* perde: iki yumruk kumaşın kenarında */ const s = a === 7 ? 1 : -1, h = p.clone().applyMatrix4(this.kok.clone().invert()); uzan(J, a, h, V(s * .9, -.6, -.2), w, true); elCevir(J, a, V(-s * .25, .75, .6), V(-s * .8, -.1, .45), w); this.uY.setComponent(a === 7 ? 0 : 1, w) } this.J = J; bones(J, this.kim, this.kok, this.tex); this.dt.needsUpdate = true
  }
}
