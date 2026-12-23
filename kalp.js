// Kalbi atan taşların üstünde duran altın kalp: gerçek insan kalbi biçiminde, damarlarıyla, atarak.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), AZ = 48;
/* gövde: karıncıklar, uç, iki kulakçık. Merkezden bakan ışının değdiği yer; sayılar bire yakın boyda */
const PARCA = [[.03, -.10, 0, .37, .47, .33, .42], [.17, -.36, .05, .19, .24, .19, .5], [-.24, .17, .02, .23, .27, .23, 0], [.23, .20, -.05, .20, .17, .20, -.3], [-.02, .24, -.08, .26, .18, .22, 0]].map(([x, y, z, a, b, c, d]) => ({ m: V(x, y, z), r: V(a, b, c), q: new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), d) }));
const u = V(), o = V();
function yari(d) { let s = 0; for (const p of PARCA) { const t = p.q.clone().invert(); u.copy(d).applyQuaternion(t).divide(p.r); o.copy(p.m).negate().applyQuaternion(t).divide(p.r); const a = u.dot(u), b = o.dot(u), c = o.dot(o) - 1, k = b * b - a * c; if (k > 0) s += Math.exp(16 * Math.max(0, (-b + Math.sqrt(k)) / a)) } return Math.log(Math.max(s, 1)) / 16 }
/* iki karıncığın arasındaki oluk: önden uca iner */
const oluk = d => { const x = Math.atan2(d.x, Math.max(.05, d.z)) - .12 - .55 * (.3 - d.y), w = Math.exp(-x * x * 42) * (d.z > 0 ? 1 : 0) * Math.min(1, Math.max(0, (.75 - d.y) * 3)); return w };
const uste = (d, k = 0) => { const n = d.clone().normalize(); return n.multiplyScalar(yari(n) * (1 - .055 * oluk(n)) + k) };
function kalpGeo() {
  const EN = HAFIF ? 24 : 40, BO = HAFIF ? 18 : 30, az = n => HAFIF ? Math.max(4, Math.round(n * .55)) : n;
  const P = [], N = [], C = [], ix = [], ekle = (g, renk, M) => { if (M) g.applyMatrix4(M); const p = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); C.push(...renk) } for (const i of g.index.array) ix.push(b + i) };
  const g = new THREE.SphereGeometry(1, EN, BO), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = uste(V(p.getX(i), p.getY(i), p.getZ(i))); p.setXYZ(i, q.x, q.y, q.z) } g.computeVertexNormals(); { const n = g.attributes.normal; for (let j = 0; j <= BO; j++) { const a = j * (EN + 1), b = a + EN, m = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, m.x, m.y, m.z); n.setXYZ(b, m.x, m.y, m.z) } } ekle(g, [1, .86, .62]);
  const boru = (pts, r0, r1, renk, n = 16, y = 10, agiz = 0) => { n = az(n); y = az(y); const e = new THREE.CatmullRomCurve3(pts.map(a => a.isVector3 ? a : V(...a))), t = new THREE.TubeGeometry(e, n, 1, y), q = t.attributes.position, nn = t.attributes.normal; for (let i = 0; i <= n; i++) { const c = e.getPointAt(i / n), r = r0 + (r1 - r0) * i / n + (agiz && i === n ? .018 : 0); for (let j = 0; j <= y; j++) { const k = i * (y + 1) + j; q.setXYZ(k, c.x + nn.getX(k) * r, c.y + nn.getY(k) * r, c.z + nn.getZ(k) * r) } } ekle(t, renk); if (agiz) { const d = e.getTangentAt(1), k = new THREE.CircleGeometry(r1 * .98, 14); k.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d)); const c = e.getPointAt(1).addScaledVector(d, -.004); k.translate(c.x, c.y, c.z); ekle(k, [.32, .14, .05]) } };
  const A = [1, .80, .50], B = [.95, .70, .42];
  boru([[-.02, .20, .02], [-.05, .44, .06], [-.01, .62, .02], [.13, .69, -.08], [.25, .58, -.18], [.27, .40, -.24]], .125, .10, A, 22, 12); /* aort yayı */
  boru([[-.03, .60, .02], [-.07, .84, .03]], .046, .040, A, 5, 9, 1); boru([[.06, .66, -.03], [.06, .88, -.03]], .040, .036, A, 5, 9, 1); boru([[.16, .67, -.10], [.19, .87, -.10]], .040, .036, A, 5, 9, 1);
  boru([[.08, .16, .20], [.10, .36, .20], [.14, .48, .10], [.30, .52, .0], [.42, .50, -.05]], .115, .070, B, 16, 12, 1); boru([[.13, .46, .11], [-.06, .47, -.10], [-.36, .43, -.12]], .07, .058, B, 12, 10, 1); /* akciğer atardamarı */
  boru([[-.27, .26, -.01], [-.26, .50, -.02], [-.25, .74, -.03]], .085, .080, B, 8, 12, 1); boru([[-.20, -.02, -.12], [-.21, -.28, -.16], [-.20, -.42, -.18]], .08, .075, B, 7, 10, 1); /* toplardamarlar */
  /* yüzeydeki damarlar */
  const dm = (l, r) => boru(l.map(([x, y, z]) => uste(V(x, y, z), .004)), r, r * .45, [1, .62, .30], l.length * 5, 6); const on = t => { const y = .30 - t * 1.05, x = .12 + .55 * (.3 - y); return [Math.sin(x) * .8, y, Math.cos(x) * .8] };
  dm([0, .15, .3, .45, .6, .75, .9].map(on), .021); for (const [t, s, l] of [[.12, 1, .5], [.30, -1, .42], [.38, 1, .46], [.55, -1, .30], [.62, 1, .3]]) { const b = on(t), a0 = Math.atan2(b[0], b[2]); dm([0, .33, .66, 1].map(k => { const a = a0 + s * l * k * 1.5; return [Math.sin(a) * .8, b[1] - .28 * k * k - .08 * k, Math.cos(a) * .8] }), .013) }
  dm([[-.1, .30, .7], [-.38, .16, .62], [-.62, -.02, .42], [-.72, -.2, .1], [-.6, -.42, -.2]], .018); dm([[-.55, .05, .5], [-.42, -.2, .55], [-.2, -.42, .55]], .012);
  const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); G.setIndex(ix); return G;
}
/* çift vuruş: önce kulakçık, ardından karıncık */
export const vurus = t => { const f = t % 1, a = x => x < 0 ? 0 : Math.exp(-x * 9) * Math.min(1, x * 22); return a(f) + .62 * a(f - .24) };
const BOY = .185;
export class AltinKalp {
  constructor(scene, isik) {
    this.U = { uT: { value: 0 } }; const m = new THREE.MeshStandardMaterial({ color: 0xffb52e, vertexColors: true, metalness: .72, roughness: .27, emissive: 0xff9a1c, emissiveIntensity: .15, fog: true });
    /* her kalp kendi evresinde atar; karıncıklar kasılır, damarlar az oynar */
    m.onBeforeCompile = s => { s.uniforms.uT = this.U.uT; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uT;attribute float ev;varying float vB;float vu(float x){return x<0.?0.:exp(-x*9.)*min(1.,x*22.);}').replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat ff=fract(uT*.95+ev),b1=vu(ff),b2=vu(ff-.24);float al=smoothstep(.34,-.1,position.y);vB=b1*.6+b2;transformed*=1.+.10*b1*(1.-al)+.13*b2*al+.03*b1;transformed.xz*=1.+.05*b2*al;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vB;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance*=vColor*(1.+1.6*vB);') };
    this.e = new THREE.InstancedMesh(kalpGeo(), m, AZ); this.ev = new THREE.InstancedBufferAttribute(new Float32Array(AZ), 1); this.e.geometry.setAttribute('ev', this.ev); this.e.frustumCulled = false; this.e.count = 0; scene.add(this.e);
    const g = new THREE.BufferGeometry(); this.pa = new THREE.BufferAttribute(new Float32Array(AZ * 3), 3); g.setAttribute('position', this.pa); this.hale = new THREE.Points(g, new THREE.PointsMaterial({ map: isik, color: new THREE.Color(.42, .24, .05), size: .95, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); this.hale.frustumCulled = false; scene.add(this.hale); this.M = new THREE.Matrix4(); this.l = [];
  }
  /* l: üstünde kalp duracak taşlar (yakından uzağa) */
  liste(l) { this.l = l.slice(0, AZ) }
  ciz(saat, cam, gizle, gorur) {
    this.U.uT.value = saat; let n = 0; const Q = new THREE.Quaternion(), Y = V(0, 1, 0); if (!gizle) for (const s of this.l) if (s.heart && gorur(s.head.x, s.head.y, s.head.z)) { const f = (s.row * .618) % 1, y = s.head.y + .30 + .025 * Math.sin(saat * 1.7 + f * 6.3); Q.setFromAxisAngle(Y, Math.atan2(cam.x - s.head.x, cam.z - s.head.z) + .45 * Math.sin(saat * .7 + f * 6.3)); const uz = Math.hypot(cam.x - s.head.x, cam.y - y, cam.z - s.head.z), b = BOY * Math.min(1.5, Math.max(1, uz / 14)); this.M.compose(V(s.head.x, y, s.head.z), Q, V(b, b, b)); this.e.setMatrixAt(n, this.M); this.ev.array[n] = f; this.pa.setXYZ(n++, s.head.x, y, s.head.z) }
    this.e.count = n; this.e.visible = this.hale.visible = n > 0; this.e.instanceMatrix.needsUpdate = this.ev.needsUpdate = this.pa.needsUpdate = true; this.hale.geometry.setDrawRange(0, n); this.hale.material.size = .8 + .22 * vurus(saat * .95);
  }
}
