// Köy çeşmesi: taş yüz, sivri kemerli çinili göz, tunç lüle, yalak ve üstünde ÇEŞME levhası. Öne (+z) bakar.
import * as THREE from 'three';
import { HAFIF } from './telefon.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const doku = (w, h, ciz, renk = true) => { const c = document.createElement('canvas'); c.width = w; c.height = h; ciz(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (renk) t.colorSpace = THREE.SRGBColorSpace; return t };
/* kesme taş örgü: aynı düzen hem renk hem kabartma için çizilir */
const orgu = kabart => (g, w, h) => {
  let s = 7; const R = () => (s = s * 16807 % 2147483647) / 2147483647, sira = 6, y0 = h / sira; g.fillStyle = kabart ? '#3a3a3a' : '#8d7a5c'; g.fillRect(0, 0, w, h);
  for (let j = 0; j < sira; j++) for (let i = -1, n = 3; i <= n; i++) {
    const b = w / n, x = i * b + (j % 2) * b / 2, a = 4, t = R(); g.save(); g.beginPath(); g.roundRect(x + a, j * y0 + a, b - a * 2, y0 - a * 2, 9); g.clip(); const l = 66 + t * 9; g.fillStyle = kabart ? `rgb(${190 + t * 40},${190 + t * 40},${190 + t * 40})` : `hsl(${36 + R() * 6} ${30 + R() * 10}% ${l}%)`; g.fillRect(x, j * y0, b, y0);
    for (let k = 0; k < 260; k++) { const r = .6 + R() * 3.2, d = R() < .5; g.fillStyle = kabart ? `rgba(${d ? 0 : 255},${d ? 0 : 255},${d ? 0 : 255},.16)` : d ? 'rgba(96,72,44,.13)' : 'rgba(255,244,220,.14)'; g.beginPath(); g.arc(x + R() * b, j * y0 + R() * y0, r, 0, 7); g.fill() } g.restore();
  }
};
/* mavi beyaz çini */
const cini = (g, w, h) => {
  const b = w / 4; g.fillStyle = '#f2eee2'; g.fillRect(0, 0, w, h); for (let j = 0; j * b < h; j++) for (let i = 0; i < 4; i++) {
    g.save(); g.translate((i + .5) * b, (j + .5) * b); g.strokeStyle = '#1c4f9c'; g.lineWidth = 2; g.strokeRect(-b / 2, -b / 2, b, b); for (let k = 0; k < 8; k++) { g.save(); g.rotate(k * Math.PI / 4); g.fillStyle = k % 2 ? '#1a8f98' : '#1c4f9c'; g.beginPath(); g.ellipse(0, -b * .25, b * .075, b * .17, 0, 0, 7); g.fill(); g.restore() }
    g.fillStyle = '#c8402f'; g.beginPath(); g.arc(0, 0, b * .085, 0, 7); g.fill(); g.fillStyle = '#1c4f9c'; for (const x of [-1, 1]) for (const y of [-1, 1]) { g.beginPath(); g.moveTo(x * b / 2, y * b / 2); g.lineTo(x * b * .27, y * b / 2); g.quadraticCurveTo(x * b * .36, y * b * .36, x * b / 2, y * b * .27); g.fill() } g.restore();
  }
};
const levha = (g, w, h) => {
  g.fillStyle = '#0f5f6b'; g.fillRect(0, 0, w, h); const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, 'rgba(255,255,255,.12)'); q.addColorStop(1, 'rgba(0,0,0,.2)'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.strokeStyle = '#f0c766'; g.lineWidth = 12; g.beginPath(); g.roundRect(20, 20, w - 40, h - 40, 26); g.stroke(); g.lineWidth = 4; g.beginPath(); g.roundRect(38, 38, w - 76, h - 76, 16); g.stroke();
  g.fillStyle = '#fff4d8'; g.font = `${h * .5}px "Dela Gothic One",Impact,sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ÇEŞME', w / 2, h * .53, w - 130);
};
export function cesme(U) {
  const G = new THREE.Group(), tas = new THREE.MeshStandardMaterial({ map: doku(768, 768, orgu(false)), bumpMap: doku(768, 768, orgu(true), false), bumpScale: 2.2, roughness: .93 }), duz = new THREE.MeshStandardMaterial({ color: 0xd9c49c, bumpMap: tas.bumpMap, bumpScale: .5, roughness: .9 }), tunc = new THREE.MeshStandardMaterial({ color: 0xb98a3c, roughness: .34, metalness: .85 });
  const ek = (g, m, x = 0, y = 0, z = 0) => { const e = new THREE.Mesh(g, m); e.position.set(x, y, z); e.castShadow = e.receiveShadow = true; G.add(e); return e };
  /* taşın dokusu ölçüye göre döşenir, parça büyüdükçe esnemez */
  const dose = (g, b = 1.9) => { if (g.index) g = g.toNonIndexed(); g.computeVertexNormals(); const p = g.attributes.position, n = g.attributes.normal, u = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { const X = Math.abs(n.getX(i)), Y = Math.abs(n.getY(i)), Z = Math.abs(n.getZ(i)); u[i * 2] = (X > Y && X > Z ? p.getZ(i) : p.getX(i)) / b; u[i * 2 + 1] = (Y > X && Y > Z ? p.getZ(i) : p.getY(i)) / b } g.setAttribute('uv', new THREE.BufferAttribute(u, 2)); return g };
  const blok = (w, h, d, r = .025) => { const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r; s.moveTo(-x, -y); s.lineTo(x, -y); s.lineTo(x, y); s.lineTo(-x, y); s.closePath(); return dose(new THREE.ExtrudeGeometry(s, { depth: d - 2 * r, bevelThickness: r, bevelSize: r, bevelSegments: 2 }).translate(0, 0, -d / 2 + r)) };
  ek(blok(3.7, .7, 2.5), duz, 0, -.2, .45); /* basamak, altı toprağa gömülü */
  { const s = new THREE.Shape(); s.moveTo(-1.3, 0); s.lineTo(1.3, 0); s.lineTo(1.3, 2.4); s.lineTo(-1.3, 2.4); s.closePath(); const k = new THREE.Path(); k.moveTo(-.68, .25); k.lineTo(-.68, 1.25); k.quadraticCurveTo(-.66, 1.75, 0, 2.08); k.quadraticCurveTo(.66, 1.75, .68, 1.25); k.lineTo(.68, .25); k.closePath(); s.holes.push(k); ek(dose(new THREE.ExtrudeGeometry(s, { depth: .4, bevelThickness: .03, bevelSize: .03, bevelSegments: 2, curveSegments: 18 }).translate(0, 0, -.2)), tas, 0, .12, 0) }
  ek(blok(2.5, 2.4, .2), tas, 0, 1.32, -.24); { const e = ek(new THREE.PlaneGeometry(1.4, 2.1), new THREE.MeshStandardMaterial({ map: doku(512, 768, cini), roughness: .28 }), 0, 1.28, -.13); e.castShadow = false }
  for (const x of [-1.4, 1.4]) { ek(blok(.34, 2.5, .6), tas, x, 1.35, 0); ek(blok(.46, .16, .72), duz, x, .22, 0); ek(blok(.46, .14, .72), duz, x, 2.5, 0) }
  ek(blok(3.3, .13, .78), duz, 0, 2.66, 0); ek(blok(3.55, .12, .95), duz, 0, 2.78, 0);
  /* levha: yazı tipi geç gelirse yeniden boyanır */
  { ek(blok(2.5, .86, .16), duz, 0, 3.26, .02); const m = new THREE.MeshStandardMaterial({ map: doku(1024, 330, levha), roughness: .4, emissive: 0xffffff, emissiveIntensity: .16 }); m.emissiveMap = m.map; ek(new THREE.PlaneGeometry(2.3, .72), m, 0, 3.26, .105).castShadow = false; const a = ek(new THREE.PlaneGeometry(2.3, .72), m, 0, 3.26, -.065); a.rotation.y = Math.PI; a.castShadow = false; document.fonts?.load?.('80px "Dela Gothic One"', 'ÇEŞME').then(() => { const y = doku(1024, 330, levha), o = m.map; m.map = m.emissiveMap = y; o.dispose() }).catch(() => { }) }
  /* lüle */
  const r = ek(new THREE.CylinderGeometry(.15, .17, .05, 20).rotateX(Math.PI / 2), tunc, 0, 1.3, -.1); r.castShadow = false; ek(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, .03, .18), V(0, .02, .34), V(0, -.07, .42)]), 18, .05, 12), tunc, 0, 1.3, -.1); ek(new THREE.TorusGeometry(.052, .014, 8, 18).rotateX(Math.PI / 2.6), tunc, 0, 1.235, .315); ek(new THREE.CylinderGeometry(.016, .016, .22, 8).rotateZ(Math.PI / 2), tunc, 0, 1.42, .06); ek(new THREE.CylinderGeometry(.02, .02, .1, 8), tunc, 0, 1.37, .06);
  /* yalak */
  ek(blok(1.9, .62, .13), duz, 0, .42, 1.02); ek(blok(1.9, .62, .1), duz, 0, .42, .24); for (const x of [-.89, .89]) ek(blok(.13, .62, .7), duz, x, .42, .63); ek(blok(1.7, .1, .75), duz, 0, .22, .63);
  const su = (geo, frag, x, y, z) => { const e = ek(geo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { tN: U.tN, uT: U.uT }, vertexShader: 'varying vec2 u;varying vec3 n;void main(){u=uv;n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `precision highp float;precision highp sampler3D;varying vec2 u;varying vec3 n;uniform sampler3D tN;uniform float uT;void main(){${frag}}` }), x, y, z); e.castShadow = e.receiveShadow = false; e.visible = false; return e }, akis = 'float a=texture(tN,vec3(u.x*1.1-uT*1.7,u.y*.9,uT*.15)).r,e=1.-abs(n.z);gl_FragColor=vec4(mix(vec3(.34,.62,.72),vec3(1.),smoothstep(.46,.66,a)*.75+e*.4),.60+.3*a);';
  G.jet = su(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, -.10, .10), V(0, -.36, .20), V(0, -.70, .255)]), 20, HAFIF ? .05 : .046, 12), akis, 0, 1.23, .32);
  G.dolu = su(new THREE.PlaneGeometry(1.68, .72).rotateX(-Math.PI / 2), 'vec2 p=(u-vec2(.5,.52))*vec2(1.68,.72);float r=length(p),h=sin(r*46.-uT*11.)*exp(-r*3.2);float a=texture(tN,vec3(p*1.4,uT*.12)).r;vec3 c=mix(vec3(.10,.36,.42),vec3(.62,.84,.88),smoothstep(.42,.68,a+h*.16));c=mix(c,vec3(1.),smoothstep(.13,.02,r)*.75+smoothstep(.25,.8,h)*.25);gl_FragColor=vec4(c,.86);', 0, .66, .63);
  /* yalaktan taşan su, öndeki göle iner */
  { const y = [[0, 0], [.13, .005], [.19, -.06], [.21, -.3], [.24, -.66]], P = [], T = [], I = []; y.forEach(([z, h], i) => { for (const x of [-.24, -.08, .08, .24]) { P.push(x * (1 + i * .05), h + (Math.abs(x) < .1 ? .012 : 0), z); T.push(i / 4, x * 2) } }); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const a = i * 4 + j; I.push(a, a + 4, a + 1, a + 1, a + 4, a + 5) } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); q.setIndex(I); q.computeVertexNormals(); G.tasan = su(q, akis, 0, .73, .98) }
  return G;
}
