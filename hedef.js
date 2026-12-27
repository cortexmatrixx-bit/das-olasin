// görev çemberi: sıradaki işin yapılacağı yerde, yerde duran hafif ışıklı halka. Sahne `isYeri()` ile yerini söyler, `Hedefler` çizer
import * as THREE from 'three';
const YA = new THREE.Vector3(0, 1, 0), D = new THREE.Vector3(), EN = 4, UZAK = 55;
/* beyaz ışıklı halka ve yukarı doğru sönen ince perdesi. yarıçap .52 m; uA parlaklık */
export function halkaKur(gecici = m => m) {
  const G = new THREE.Group(), u = { uT: { value: 0 }, uA: { value: 1 } }, m = f => gecici(new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, /* ışığını ekler, altını da biraz örter: karda ve gündüzde de seçilir */ blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, uniforms: u, vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec3 p;uniform float uT,uA;void main(){float n=.72+.28*sin(uT*2.6),r=length(p.xz)/.52,a;${f}a*=n*uA;gl_FragColor=vec4(vec3(1.,.80,.46)*a,min(1.,a*.95));}` }));
  const a = new THREE.Mesh(new THREE.CircleGeometry(.60, 64).rotateX(-Math.PI / 2), m('a=.95*smoothstep(.055,.0,abs(r-1.))+.30*smoothstep(.20,.0,abs(r-1.))+.10*step(r,1.);')), b = new THREE.Mesh(new THREE.CylinderGeometry(.52, .52, .42, 64, 1, true).translate(0, .21, 0), m('a=.34*pow(1.-p.y/.42,2.);')); a.renderOrder = 4; b.renderOrder = 5; G.add(a, b); G.u = u; return G
}
export class Hedefler {
  constructor(scene) { this.h = Array.from({ length: EN }, () => { const G = halkaKur(); G.visible = false; G.traverse(e => { e.frustumCulled = false }); scene.add(G); return { G, a: 0 } }) }
  gizle() { for (const q of this.h) { q.a = 0; q.G.visible = false } }
  /* L: [x, z, y?, yarıçap?] listesi. y verilmezse yer(x, z) kullanılır ve halka yamaca yatar */
  ciz(dt, saat, me, L, yer) {
    const l = (L || []).filter(q => q && Math.hypot(q[0] - me.x, q[1] - me.z) < UZAK).sort((a, b) => Math.hypot(a[0] - me.x, a[1] - me.z) - Math.hypot(b[0] - me.x, b[1] - me.z)).slice(0, EN);
    for (const q of this.h) q.i = -1;
    /* aynı yerdeki halka yerinde kalır, kayan hedefi izler */
    l.forEach((t, i) => { const q = this.h.find(q => q.i < 0 && q.a > 0 && Math.hypot(q.G.position.x - t[0], q.G.position.z - t[1]) < .7); if (q) { q.i = i; t.v = 1 } });
    l.forEach((t, i) => { if (t.v) return; const q = this.h.find(q => q.i < 0 && q.a <= 0); if (q) q.i = i });
    for (const q of this.h) {
      const t = l[q.i], G = q.G; q.a = Math.max(0, Math.min(1, q.a + (t ? dt / .6 : -dt / .3))); G.visible = q.a > 0; if (!G.visible) continue; G.u.uT.value = saat; G.u.uA.value = .85 * q.a; if (!t) continue;
      const r = (t[3] || .6) / .52; G.scale.set(r, Math.min(r, 1.1), r); if (t[2] !== undefined) { G.position.set(t[0], t[2] + .035, t[1]); G.quaternion.identity(); q.k = null; continue }
      /* yerin yüksekliği ara sıra sorulur, her karede değil */ if (q.k && Math.abs(q.k[0] - t[0]) + Math.abs(q.k[1] - t[1]) < .02 && saat - q.k[2] < .4 && saat >= q.k[2]) continue; q.k = [t[0], t[1], saat]; G.position.set(t[0], yer(t[0], t[1]) + .035, t[1]); D.copy(YA);
      { const e = .35, a = yer(t[0] + e, t[1]) - yer(t[0] - e, t[1]), b = yer(t[0], t[1] + e) - yer(t[0], t[1] - e); if (Math.abs(a) < .4 && Math.abs(b) < .4) D.set(-a, 2 * e, -b).normalize() } G.quaternion.setFromUnitVectors(YA, D)
    }
  }
}
