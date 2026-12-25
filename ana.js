// Zirvede bekleyen ana ve kazananın adıyla dalgalanan atkı. Ana, hikâye karelerindeki giysisiyle: çiçekli oyalı yazma, mor hırka.
import * as THREE from 'three';
import * as M from './golge.js';
import { REST, LEN, NB, klip, joints, uzan, bones, egil, on } from './insan.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), YA = V(0, 1, 0), BOY = .95;
const kum = (c, r = .9) => new THREE.MeshStandardMaterial({ color: c, roughness: r, side: THREE.DoubleSide });

/* bekleyiş: elleri önünde kavuşuk, nefes alır. w: elini uzatma oranı, el: uzanan elin yeri (kendi eksenlerinde) */
export function anaPoz(t, w = 0, el = null, f = new Float32Array(LEN)) {
  klip('w_dur', t / 3.1, f); const J = joints(f, 'a'); egil(J, .05 + .13 * w, 0, -.9); const n = .004 * Math.sin(t * 1.9);
  uzan(J, 7, V(.085, .985 + n, .205), V(1, -.35, -.55), 1); uzan(J, 11, V(-.085, 1.0 + n, .225).lerp(el || V(-.05, 1, .24), w), V(-1, -.35, -.55), 1);
  /* eller bilekten içe döner, avuç öbür elin üstünde */
  yonel(J, 7, V(-.86, -.42, .28), V(.25, .25, .93)); yonel(J, 11, V(.86, -.42, .20).lerp(V(.10, -.42, .9), w).normalize(), V(-.2, .3, .93).lerp(V(0, .9, .42), w)); return J;
}
/* eli istenen yöne çevir: parmaklar yon'e, elin sırtı sirt'a bakar */
function yonel(J, a, yon, sirt) {
  const r = REST.a.j, s = a === 7 ? 1 : -1, y0 = r[a + 2].clone().sub(r[a + 1]).normalize(), s0 = V(s * .55, .62, .5); s0.addScaledVector(y0, -s0.dot(y0)).normalize(); const b = (y, u) => { const e = u.clone().addScaledVector(y, -u.dot(y)).normalize(); return new THREE.Matrix4().makeBasis(y, e, y.clone().cross(e)) };
  J.Q[a + 2].setFromRotationMatrix(b(yon.clone().normalize(), sirt).multiply(b(y0, s0).transpose()));
}
export class Ana {
  constructor(scene, U, govde, doku) {
    this.f = new Float32Array(LEN); this.tex = new Float32Array(NB * 12); this.dt = new THREE.DataTexture(this.tex, NB * 3, 1, THREE.RGBAFormat, THREE.FloatType); this.yaw = 0; this.kok = new THREE.Matrix4(); this.uz = 0; this.pos = V();
    const u = { ...U, tC: { value: doku.renk }, tK: { value: doku.kabart }, tS: { value: doku.sac }, tB: { value: this.dt }, uL: this.uL = { value: -9 }, pal: { value: Array.from({ length: 8 }, () => new THREE.Color(0x222222)) } }, [m, d] = M.skinned(u, true); m.clearcoat = 0; m.roughness = .82;
    govde.g.setIndex(govde.ix[0]); const e = this.e = new THREE.Mesh(govde.g, m); e.customDepthMaterial = d; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; scene.add(e);
  }
  goster(v) { this.e.visible = v }
  /* bak: dönülecek yer (dünya), el: elin uzanacağı dünya noktası, w: uzanma oranı */
  adim(dt, saat, yer, bak, el, w = 0) {
    this.pos.copy(yer); const h = Math.atan2(bak.x - yer.x, bak.z - yer.z), d = Math.atan2(Math.sin(h - this.yaw), Math.cos(h - this.yaw)); this.yaw += d * (1 - Math.exp(-dt * 3)); this.kok.compose(yer, new THREE.Quaternion().setFromAxisAngle(YA, this.yaw), V(BOY, BOY, BOY)); this.uz += (w - this.uz) * (1 - Math.exp(-dt * 6)); if (el) this.el = el.clone().applyMatrix4(this.kok.clone().invert());
    const J = this.J = anaPoz(saat, this.uz, this.el, this.f); bones(J, 'a', this.kok, this.tex); this.dt.needsUpdate = true;
  }
  /* evladının sırtında: kalçası belinin arkasında, dizleri iki yanda, kolları omuzların üstünden. P: taşıyanın eklemleri, root: dünyadaki yeri */
  sirtta(dt, saat, P, root, S) {
    const r = REST.a.j, f = klip('w_dur', saat / 3.1, this.f), J = joints(f, 'a'), k = J.P[0].clone(), sal = Math.sin(S.ph * 12.566) * clampS(S.v / 4), omuz = P.P[3], don = P.Q[2].clone().multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), .10));
    egil(J, .10 + .02 * sal, 0, .2); on(J, [5], new THREE.Quaternion().setFromEuler(new THREE.Euler(.12 + .03 * sal, -.35, -.12))); on(J, [4], new THREE.Quaternion().setFromEuler(new THREE.Euler(.05, -.15, -.06)));
    for (const [a, s] of [[14, 1], [18, -1]]) { uzan(J, a, V(s * .30, k.y - .46 + .02 * sal * s, .14), V(s * .55, .55, 1), 1); J.Q[a + 2].premultiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), .5)) }
    for (const [a, s] of [[7, 1], [11, -1]]) { uzan(J, a, V(s * -.03, J.P[a].y - .17 - (s > 0 ? 0 : .035), .50), V(s, -.55, .3), 1, true) }
    const yer = V(0, .05, this.arka ?? -.265).applyQuaternion(P.Q[1]).add(P.P[1]); this.kok.copy(root).multiply(new THREE.Matrix4().compose(yer, don, V(BOY, BOY, BOY))).multiply(new THREE.Matrix4().makeTranslation(-k.x, -k.y, -k.z)); this.J = J; this.uz = 0; this.pos.setFromMatrixPosition(this.kok); this.yaw = S.yaw;
    bones(J, 'a', this.kok, this.tex); this.dt.needsUpdate = true;
  }
}
const clampS = v => Math.max(0, Math.min(1, v));
/* ---------- direğe bağlı atkı: lider değişince eskisi rüzgârla uçup gider ---------- */
const N = 26;
class Serit {
  constructor(scene, renk) { const g = new THREE.BufferGeometry(), uv = [], ix = []; for (let i = 0; i < N; i++) for (let c = 0; c < 5; c++) { uv.push(c / 4, i / (N - 1)); if (i && c) { const k = i * 5 + c; ix.push(k - 6, k - 5, k - 1, k - 5, k, k - 1) } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 15), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); this.U = { uK: { value: 0 }, uR: { value: new THREE.Color(renk) } }; this.e = new THREE.Mesh(g, M.atkiMat(this.U)); this.e.frustumCulled = false; this.e.castShadow = true; scene.add(this.e); this.p = V(); this.uc = 0; this.boy = 1 }
  adim(dt, saat, ruz) {
    const P = this.e.geometry.attributes.position.array, a = Math.atan2(ruz.x, ruz.z), g = Math.min(1.3, Math.hypot(ruz.x, ruz.z)); if (this.uc > 0) { this.uc += dt; this.p.x += (ruz.x * 5 + Math.sin(a) * 3) * dt; this.p.z += (ruz.z * 5 + Math.cos(a) * 3) * dt; this.p.y += (1.1 + Math.sin(saat * 2.3) * 1.4) * dt }
    const x = this.p.clone(), L = 1.9 * this.boy / (N - 1), sx = Math.cos(a), sz = -Math.sin(a), don = this.uc * 1.7; for (let i = 0; i < N; i++) { const t = i / (N - 1), dal = Math.sin(saat * 7.2 - i * .52) * (.10 + .5 * t), dik = -(1.05 - .75 * g) * (1 - .4 * t) + .32 * Math.sin(saat * 4.6 - i * .36) * t + (this.uc ? Math.sin(don + i * .25) * .9 : 0); if (i) { const d = V(Math.sin(a) + sx * dal, dik, Math.cos(a) + sz * dal).normalize(); x.addScaledVector(d, L) } const bur = .35 * Math.sin(saat * 3.4 - i * .3) + don * .8; for (let c = 0; c < 5; c++) { const w = (c / 4 - .5) * .24, k = (i * 5 + c) * 3; P[k] = x.x + sx * w * Math.sin(bur); P[k + 1] = x.y + w * Math.cos(bur); P[k + 2] = x.z + sz * w * Math.sin(bur) } } this.e.geometry.attributes.position.needsUpdate = true; this.e.geometry.computeVertexNormals();
  }
  sil(scene) { scene.remove(this.e); this.e.geometry.dispose() }
}
export class Direk {
  constructor(scene) {
    this.s = scene; this.g = new THREE.Group(); scene.add(this.g); const ah = kum(0x5b3a22), d = new THREE.Mesh(new THREE.CylinderGeometry(.03, .05, 4.1, 10), ah); d.position.y = 1.75; d.rotation.z = .035; const kol = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, .5, 8), ah); kol.rotation.z = 1.35; kol.position.set(.2, 2.28, 0);
    /* anasının gaz lambası: zirvenin uzaktan görünen ışığı */
    const cam = new THREE.Mesh(new THREE.SphereGeometry(.085, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 2.7, .8) })); cam.scale.y = 1.35; cam.position.set(.42, 2.08, 0); const alt = new THREE.Mesh(new THREE.CylinderGeometry(.075, .09, .06, 14), ah); alt.position.set(.42, 1.96, 0); const ust = new THREE.Mesh(new THREE.ConeGeometry(.09, .08, 14), ah); ust.position.set(.42, 2.22, 0); this.cam = cam;
    const tas = []; for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28, m = new THREE.Mesh(new THREE.DodecahedronGeometry(.12 + .05 * ((i * 7) % 3) / 3, 0), kum(0x77736c)); m.position.set(Math.cos(a) * .19, .03, Math.sin(a) * .19); m.rotation.set(i, i * 2, 0); tas.push(m) } this.g.add(d, kol, cam, alt, ust, ...tas); this.g.traverse(o => { if (o.isMesh && o !== cam) o.castShadow = o.receiveShadow = true }); this.eski = []; this.bagli = null; this.uc = V(); this.isik = V();
  }
  yer(p, zemin) { this.g.position.set(p.x, zemin, p.z); this.uc.set(p.x - .04, zemin + 3.66, p.z); this.isik.set(p.x + .42, zemin + 2.1, p.z) }
  bagla(renk, uc = false) { if (this.bagli) { if (uc) { this.bagli.uc = .01; this.eski.push(this.bagli) } else this.bagli.sil(this.s) } this.bagli = new Serit(this.s, renk); this.bagli.boy = uc ? .02 : 1 }
  adim(dt, saat, ruz) { if (this.bagli) { this.bagli.p.copy(this.uc); this.bagli.boy = Math.min(1, this.bagli.boy + dt * .55); this.bagli.adim(dt, saat, ruz) } for (const s of this.eski) { s.adim(dt, saat, ruz); if (s.uc > 14) s.sil(this.s) } this.eski = this.eski.filter(s => s.uc <= 14) }
}
