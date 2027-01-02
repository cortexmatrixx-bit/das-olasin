// Karabaş Operasyonu. 19’un ormanı ve kampı aynı gecede sürer: beş korsan kendi
// devriyesinde gezer, oyuncu her birini dikkatini çekip hazırladığı tuzağa düşürür.
// 76 ağ, 77 kafes, 78 çamur, 79 kovuk, 80 kulübe, 81 Karabaş, 82 harita ve kayalık. Tek dünya.
import * as T from 'three'
import {Ada, ISARET, D, X, Z, mes, yon, dal, grup, ciz, kutu, kampN, KASA_YON} from './bolum19.js'
import {sahneEkle} from './bolum3.js'
import {PI, V, son, mix, wrap, gecici} from './yapi9.js'
import {rasgele, us} from './orman.js'
import {clamp} from './dunya.js'
import {uzan, egil, on, kavra, elCevir, yetis, yasla, dizCok, tutus} from './insan.js'
import {birlestir, HAFIF} from './telefon.js'
import {DOKU} from './bolum8.js'
import {gulumse} from './agiz.js'
import {hazir} from './hazir.js'
import {Devriye, Izgara} from './korsan20.js'
import * as snd from './ses.js'
const {sin, cos, hypot, abs, min, max} = Math
const ek = (g, e, x = 0, y = 0, z = 0) => { g.add(e); e.position.set(x, y, z); return e }

// Hangi tuzağa kim düşer: tayfadaki sıra (0 kaptan, 1 fıkrayı anlatan Karadenizli).
const KIM = [2, 3, 1, 4, 0], KON = ['kaptan', 'korsan', 'korsan2', 'korsan3', 'korsan4']
const AD = ['Balıkçı Ağı', 'Ahşap Kafes', 'Çamurlu Geçit', 'Boş Ağaç Gövdesi', 'Korsan Kaptanı', 'Karabaş’ı Kurtar', 'Yerleşimin Işıkları']
// Sözler: ses/f20_*.mp3. Üçüncü değer kayıt okunamazsa kullanılan süre.
export const SES20 = ['m1', 'm2', 'm3', 'm4', 'ag', 'kafes', 'camur1', 'camur2', 'kovuk', 'kp1', 'kp2']
const SOZ = {
  m1: ['evlat', 'Dayan Karabaş. Hepsini tek tek halledeceğim. Seni buradan çıkaracağım.', 5.4],
  ag: [0, 'Hey! Ne oluyor lan? Çıkarın beni buradan!', 3.6],
  kafes: [1, 'Allah kahretsin! Kim yaptı bunu?', 3],
  camur1: [2, 'Ula! Bu ne biçim yerdur? Ayaklarum çıkmayi!', 4],
  camur2: [2, 'Ula, gelun da kurtarun beni!', 2.8],
  kovuk: [3, 'Hey! Beni duyan var mı? Buraya gelin!', 3.4],
  kp1: [4, 'Nerede bunların hepsi? Yine ortadan kayboldular!', 4],
  kp2: [4, 'Sen yaptın bunu, değil mi? Seni elime geçireceğim!', 4.2],
  m2: ['evlat', 'Karabaş’ım! Seni çok korkuttular mı oğlum? Korkma, artık yanındayım. Seni bir daha bırakmayacağım.', 8],
  m3: ['evlat', 'Bak Karabaş, burada bir yerleşim işaretlenmiş. Belki birileri bize yardım edebilir.', 6],
  m4: ['evlat', 'Hadi Karabaş. Daha yolumuz uzun.', 3.4]
}
// Her görevin adımları. [ad, yerel x, yerel z, yazı, basılı tutma süresi]
const IS = [
  [['gozle', -8.6, -6.4, 'Çalının ardına geç, devriyesini izle', 6],
   ['dal', .5, 5.4, 'Kuru dalı kır, sesi duyup gelsin', .7]],
  [['takip', 0, 0, 'Fener ışığına girmeden peşinden git', 11],
   ['cin', -4.4, 3.9, 'Çıngırağın ipini salla', 1.1]],
  [['feneral', 8.2, -8.6, 'Patikadaki feneri al', .6],
   ['as', 0, 5.3, 'Feneri çamurun ardındaki dala as', 1]],
  [['tas', 0, 0, 'Atmak için taş topla', .5],
   ['at', 5.7, -4.3, 'Kovuğun ağzına taş at', 0]],
  [['gozle', 8.6, -6.4, 'Kaptanın devriyesini izle', 7],
   ['fici', -5.3, .7, 'Fıçıyı kulübeye doğru yuvarla', 1],
   ['vur', .3, 2.35, 'Kulübenin arka duvarına vur', 0]]
]
const KOL = [5.2, 2.6], KOLYAZI = ['Ağın ipini çek', 'Kafesin kapısını kapat', 'Dalları çek', 'Kovuğun ağzını kapat', 'Kulübenin kapısını kapat']
const TASLAR = [[-7.4, -3.4], [7.8, -1.6], [-6.1, 2.9]]
const TEPE = [36, 161], TEPEY = 9.4
// 21. bölüm buradan başlar: kayalığın üstü, oyuncu ve yanında Karabaş.
export const ESIK20 = {oyuncu: [X + TEPE[0], 0, Z - TEPE[1], 2.51], karabas: [1.02, .1], harita: 1}

const KAYIT20 = 'das-olasin-20-operasyon-v1'
const oku = k => { try { return JSON.parse(localStorage.getItem(k)) } catch { return null } }
export function operasyonSifirla() { try { localStorage.removeItem(KAYIT20) } catch {} }
export const yukle20 = () => snd.sozPaket(['f19_gul', 'mz_gizli', 'mz_vefa', 'mz_sakin', 'mz_aksiyon', ...SES20.map(n => 'f20_' + n)])

class Operasyon extends Ada {
  /* ---------- dünya ---------- */
  adaBoy(x, d, y) {
    // Kampın doğusundaki sırt: geniş ve yürünebilir, tepesi düz bir kayalık.
    const h = super.adaBoy(x, d, y), r = hypot(x - TEPE[0], d - TEPE[1])
    return mix(h, 6.45 + TEPEY, us(31, 4.2, r) * us(32, 46, hypot(x, d - D)))
  }
  adaOrman(sahil) {
    super.adaOrman(sahil)
    this.izKur()
    const [tx, td] = TEPE, c = cos(ESIK20.oyuncu[3]), s = sin(ESIK20.oyuncu[3])
    const kalan = this.agac.filter(a => {
      const x = a.x - X, d = Z - a.z
      if (this.izAra(a.x, a.z) < 1.5 + .5 * a.k) return false
      // Kayalığın önü açık: manzarayı ağaç kapatmaz.
      const u = x - tx, v = -(d - td), ileri = u * s + v * c, yan = abs(u * c - v * s)
      return !(hypot(u, v) < 6.5 || ileri > 0 && yan < 7 + ileri * .62)
    })
    // Görev yerlerinin dibinde gövde kalmasın.
    const bos = []
    for (let i = 0; i < 5; i++) for (const [x, z] of [KOL, ...IS[i].map(q => [q[1], q[2]]), ...(i === 3 ? TASLAR : [])]) if (x || z) bos.push(this.yer20(i, x, z))
    this.agac.splice(0, this.agac.length, ...kalan.filter(a => !bos.some(p => mes(a, p) < 1.9)))
    for (const [id, l] of this.hucre) this.hucre.set(id, l.filter(a => this.agac.includes(a)))
  }
  // Yol bulma da gerçek yüzeyleri bilir: kimse çadır köşesine, sandığa yürüyüp takılmaz.
  engelHazir(N) { const u = V(), G = this.izgara; for (let k = 0; k < G.b.length; k++) { if (G.b[k]) continue; const p = G.yer(k); if (N.govde(p.x, this.kumY(p.x, p.z), p.z, .32, u) > 0) G.b[k] = 1 } }
  yer20(i, x, z) { return this.nok(...kampN(i, 29 + z, x)) }
  // Patikalar: kampın çevresindeki halka, beş tuzak kolu, giriş ve tepe yolu.
  izKur() {
    const halka = []
    for (let j = 0; j <= 40; j++) { const a = j * PI / 20; halka.push([(19.6 + .9 * sin(3 * a)) * sin(a), D - (19.6 + .9 * sin(3 * a)) * cos(a)]) }
    const kol = i => [[0, -9.2], [-3.2, -6.5], [-2.2, -3.8], [0, -2.1]].map(([x, z]) => kampN(i, 29 + z, x))
    const tepe = []
    for (let j = 0; j <= 16; j++) { const u = j / 16, r = mix(19.4, hypot(TEPE[0], TEPE[1] - D), u), a = mix(2.513, Math.atan2(TEPE[0], D - TEPE[1]), u); tepe.push([r * sin(a) + 2.1 * sin(u * 7) * us(0, .2, u) * us(1, .8, u), D - r * cos(a)]) }
    const giris = [[0, 86.5], [.9, 89], [.4, 92.6]], ic = [2.513, 5.03].map(a => [[19.3 * sin(a), D - 19.3 * cos(a)], [10 * sin(a), D - 10 * cos(a)]])
    this.izYol = [halka, ...[0, 1, 2, 3, 4].map(kol), giris, tepe]
    void ic
  }
  izAra(x, z) {
    const u = x - X, d = Z - z; let b = 99
    for (const l of this.izYol) for (let i = 1; i < l.length; i++) {
      const [x0, d0] = l[i - 1], dx = l[i][0] - x0, dd = l[i][1] - d0
      const t = clamp(((u - x0) * dx + (d - d0) * dd) / (dx * dx + dd * dd || 1)), r = hypot(u - x0 - t * dx, d - d0 - t * dd)
      if (r < b) b = r
    }
    return b
  }
  patikaCiz() {
    // Yere yapışan toprak şerit. Kenarı köşe saydamlığıyla eğreltilere karışır.
    const p = [], uv = [], c = [], ix = []
    for (const l of this.izYol) {
      const e = new T.CatmullRomCurve3(l.map(([x, d]) => V(x, 0, d))), n = max(6, Math.round(e.getLength() / .8)), b = p.length / 3
      for (let i = 0; i <= n; i++) {
        const q = e.getPoint(i / n), t = e.getTangent(i / n), uc = us(0, .9 / n * 2, i / n) * us(1, 1 - .9 / n * 2, i / n) || (l === this.izYol[0] ? 1 : 0)
        for (let j = 0; j < 4; j++) {
          const w = [-1.15, -.55, .55, 1.15][j] * (1 + .16 * sin(i * 1.7 + j)), x = X + q.x + t.z * w, z = Z - q.z + t.x * w
          p.push(x, this.kumY(x, z) + .035, z); uv.push(w * .42, i * .33); c.push(1, 1, 1, j % 3 ? .93 * uc : 0)
          if (i < n && j < 3) { const k = b + i * 4 + j; ix.push(k, k + 4, k + 1, k + 1, k + 4, k + 5) }
        }
      }
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new T.Float32BufferAttribute(c, 4)); g.setIndex(ix); g.computeVertexNormals()
    const e = new T.Mesh(g, gecici(new T.MeshStandardMaterial({map: this.B.T.camur, color: 0xa98b66, roughness: 1, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, side: T.DoubleSide})))
    e.receiveShadow = true; this.g.add(e)
  }
  /* ---------- kuruluş ---------- */
  basla() {
    const once = oku(ISARET), kayit = oku(KAYIT20)
    super.basla()
    const k = this.B.k, m = this.o.me
    this.konu = 'operasyon'
    this.tutulan = clamp(k - 76, 0, 5); this.adim20 = 0; this.durum = 'giris'; this.kurNo = 5
    this.siperler20 = []; this.sesler = []; this.tasN = 0; this.tasCan = 0; this.iler = 0; this.seyir = 0
    this.bagli = false; this.eldiven19 = false; this.aydin = .04; this.alevPay = 0; this.bag.visible = false
    for (const q of this.tuzak) { q.hazir = 2; this.yapiGoster(q); for (const e of q.malE || []) e.visible = false }
    this.patikaCiz()
    this.ot70.kur((x, z) => this.otYog(x, z), HAFIF ? 12 : 17)
    this.calilar(); this.fenerDirek(); this.duzenek20(); this.kasa20(); this.manzara(); this.arayuz20()
    this.gezIsik = ek(this.g, new T.PointLight(0xff9c48, 0, 9, 1.6))
    this.izgara = new Izgara(this.merkez, 36, .6)
    for (const a of this.agac) this.izgara.daire(a.x, a.z, .5 * a.k + .5)
    for (const [p, r] of this.duvar) this.izgara.daire(p.x, p.z, r + .34)
    for (let j = -60; j <= 60; j++) for (let i = -60; i <= 60; i++) this.izgara.ucuz(this.merkez.x + i * .6, this.merkez.z + j * .6, this.izAra(this.merkez.x + i * .6, this.merkez.z + j * .6) < 1.5)
    this.kor = KIM.map((n, i) => new Devriye(this, this.tayfa[n], i, n, i === 4 ? 1.1 : 1))
    for (const c of this.kor) if (c.i < this.tutulan) { this.kapan(c.i, 1); c.tut(true) }
    const yer = k > 76 && k < 81 ? this.yer20(k - 77, KOL[0] + .1, KOL[1] + .52) : k === 81 ? this.yer20(4, KOL[0] + .1, KOL[1] + .52) : k === 82 ? this.nok(-1.9, D - 4.9) : this.nok(3.2, 88)
    const p = kayit?.v === 1 && kayit.k === k ? kayit.oyuncu : k === 76 && once?.bitti ? once.oyuncu : null
    const uygun = p && [p.x, p.z, p.yaw].every(Number.isFinite) && mes(p, this.merkez) < 90 && !this.dolu(p.x, this.kumY(p.x, p.z) + 1, p.z) && mes(p, this.agacDip) > .7
    Object.assign(m, uygun ? {x: p.x, z: p.z, yaw: p.yaw} : {x: yer.x, z: yer.z, yaw: yon(yer, this.merkez)})
    m.y = this.kumY(m.x, m.z); this.guvenli = V(m.x, m.y, m.z); this.guvYaw = m.yaw
    // 19 merdivenin dibinde biter: açılışta kamp gösterilirken birkaç adım öne yürür.
    this.ilkYol = k === 76 && mes(m, this.agacDip) < 2.5 ? [V(m.x, 0, m.z), V(m.x + 2.1, 0, m.z + .2), V(yer.x, 0, yer.z)] : null
    this.op = 1
    if (k === 82) { this.kafesAc = 1; this.K.koy(m.x + 1, m.z + .6, m.yaw) }
    this.git(k === 76 ? 'acilis' : 'oyna', k === 76, m.yaw)
    if (k === 76) this.o.env.kilit = 1
    this.o.bak(m.yaw); this.o.snap(); this.gorevAc(); this.adimAda(0, false, 0, 0)
  }
  otYog(x, z) {
    const d = Z - z, r = hypot(x - X, d - D), iz = this.izAra(x, z)
    if (iz < 1 || r < 8) return 0
    for (const q of this.tuzak) { if (hypot(x - q.p.x, z - q.p.z) < 1.9) return 0; const k = q.kaz20 ||= this.yer20(q.i, ...KOL); if (hypot(x - k.x, z - k.z) < .85) return 0 }
    return us(1, 2.3, iz) * (.12 + .62 * us(9, 24, r)) * us(7, 14, d) * (1 - .9 * us(5.5, 3.4, hypot(x - X - TEPE[0], d - TEPE[1])))
  }
  // Saklanma çalıları: içine girilir, eğilince korsan göremez.
  calilar() {
    const R = rasgele(2020), l = []
    for (let i = 0; i < 5; i++) for (const [x, z] of [[KOL[0] + .55, KOL[1] + 1.05], [-8.6, -6.4], [8.6, -6.4], [-7.6, .6], [8.1, -1.6]]) l.push(this.yer20(i, x, z))
    for (const [x, d] of [[3.2, 88], [-3.4, 90.5]]) l.push(this.nok(x, d))
    const n = HAFIF ? 7 : 11, ot = this.ot70.e, e = new T.InstancedMesh(ot.geometry, ot.material, l.length * n), o = new T.Object3D()
    l.forEach((p, i) => {
      this.siperler20.push(p)
      for (let j = 0; j < n; j++) {
        const a = j * 2.4, r = .28 + .95 * Math.sqrt(j / n), x = p.x + r * sin(a), z = p.z + r * cos(a)
        o.position.set(x, this.kumY(x, z) - .03, z); o.rotation.set(0, R(6.28), 0); o.scale.setScalar(R(1.5, 2.1)); o.scale.y *= 1.25; o.updateMatrix()
        e.setMatrixAt(i * n + j, o.matrix); e.setColorAt(i * n + j, new T.Color().setScalar(R(.5, .82)))
      }
    })
    e.receiveShadow = true; e.frustumCulled = false; this.g.add(e); this.cali20 = e
    // Kampa bakan yanda alçak kayalar: eğilince ardı görünmez.
    for (let i = 0; i < 5; i++) for (const [x, z, h] of [[6.9, 1.2, 1.5], [-9.9, -4.6, 1.6], [10, -4.7, 1.5]]) {
      const q = this.yer20(i, x, z); if (this.izAra(q.x, q.z) < 2) continue
      const k = hazir((i + (x > 7 ? 1 : 0)) % 2 ? 'rock_07' : 'rock_09'), b = new T.Box3().setFromObject(k), s = b.getSize(V()), w = R(1.7, 2.3)
      k.scale.set(w / s.x, h / s.y, w / s.z); k.rotation.y = R(6.28); b.setFromObject(k)
      k.position.set(q.x - (b.min.x + b.max.x) / 2, q.y - b.min.y - .16, q.z - (b.min.z + b.max.z) / 2); this.g.add(k); this.duvar.push([q, w * .52, h - .16])
    }
  }
  // Patikaları aydınlatan direk fenerleri. Yerdeki ışık lekesi dokudan gelir, gerçek ışık değildir.
  fenerDirek() {
    const t = DOKU(128, 128, x => { const g = x.createRadialGradient(64, 64, 2, 64, 64, 64); g.addColorStop(0, 'rgba(255,190,105,.85)'); g.addColorStop(.4, 'rgba(255,150,62,.32)'); g.addColorStop(1, 'rgba(255,120,30,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128) })
    this.isikDoku = t
    this.lekeMat = gecici(new T.MeshBasicMaterial({map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .55, fog: false}))
    const g = grup(this.g); this.direkler = []
    for (let i = 0; i < 5; i++) {
      const p = this.yer20(i, 8.2, -8.6), d = grup(g, ...p.toArray())
      dal(d, V(0, -.2, 0), V(.06, 2.15, 0), .065, this.od); dal(d, V(.05, 2.02, 0), V(-.52, 2.08, 0), .04, this.od)
      const f = hazir('wooden_lantern_01'), b = new T.Box3().setFromObject(f); ek(d, f, -.48, 2.06 - b.max.y, 0)
      const ic = ek(f, new T.Mesh(new T.IcosahedronGeometry(.07, 1), this.sicak), 0, .19, 0); ic.scale.y = 1.5
      const hale = ek(f, new T.Sprite(gecici(new T.SpriteMaterial({map: t, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .6, fog: false}))), 0, .2, 0); hale.scale.setScalar(1.5)
      const leke = ek(d, new T.Mesh(new T.PlaneGeometry(6.4, 6.4).rotateX(-PI / 2), this.lekeMat), -.4, .06, 0); leke.renderOrder = 2
      if (HAFIF) d.traverse(e => e.castShadow = false)
      this.direkler.push({p, d, f, leke}); this.duvar.push([p, .3, 2])
    }
  }
  /* ---------- tuzakların çalışan parçaları ---------- */
  duzenek20() {
    this.tuzak.forEach((q, i) => {
      q.tetik = q.kazik.children.at(-4); q.kap = 0; q.kapY = -1
      if (i === 0) this.agKur(q)
      // Çamurun kenar tümsekleri tek parça çizilir: aynı dokulu malzemeler ortaklaşır.
      if (i === 2) { const ilk = new Map(), kok = q.g.children.find(e => q.ortu && e.children.includes(q.ortu)); if (kok) { kok.traverse(e => { const d = e.material; if (!e.isMesh || !d?.map || d.transparent) return; const a = [d.map.uuid, d.side, d.color.getHex()].join(); if (ilk.has(a)) e.material = ilk.get(a); else ilk.set(a, d) }); birlestir(kok, e => e === q.ortu) } }
      if (q.kapi) q.acik = {r: q.kapi.rotation.clone(), p: q.kapi.position.clone()}
    })
    // Çıngırak: kafesin arkasında asılı kova ve ona giden ip.
    { const q = this.tuzak[1], k = this.cin = grup(q.g, -.2, 1.62, 1.02), b = hazir('wooden_bucket_01'), c = new T.Box3().setFromObject(b), s = .3 / c.getSize(V()).y; b.scale.setScalar(s); ek(k, b, 0, -c.max.y * s - .04, 0); this.ip20(q.g, V(-.2, 1.62, 1.02), V(-4.4, .7, 3.9), .012); const z = grup(q.g, -4.4, 0, 3.9); dal(z, V(0, -.1, 0), V(0, .76, 0), .045, this.od); this.duvar.push([this.yer20(1, -4.4, 3.9), .28, .8]) }
    // Fener dalı: çamurun ardında çatallı sırık.
    { const q = this.tuzak[2], g = grup(q.g, 0, 0, 5.9); dal(g, V(.5, -.2, 0), V(.34, 2, 0), .055, this.od); dal(g, V(.36, 1.72, 0), V(-.16, 1.86, 0), .035, this.od); this.asiliF = this.fenerYap(); q.g.add(this.asiliF); this.asiliF.position.set(-.1, 1.36, 5.9); this.asiliF.visible = false }
    { this.elFener = this.fenerYap(); this.g.add(this.elFener); this.elFener.visible = false }
    // Atılacak taşlar ve uçan taş.
    this.taslar = TASLAR.map(([x, z]) => { const p = this.yer20(3, x, z), g = grup(this.g, ...p.toArray()), R = rasgele(Math.round(x * 31)); for (let j = 0; j < 4; j++) { const e = ciz(g, new T.DodecahedronGeometry(.11, 0), this.tsM, R(-.2, .2), .05, R(-.2, .2)); e.scale.y = .7 } return {p, g, al: 0} })
    this.ucan = ciz(this.g, new T.DodecahedronGeometry(.075, 0), this.tsM); this.ucan.visible = false
    // Kulübeye yuvarlanan fıçı.
    { const b = this.fici = hazir('wine_barrel_01'), c = new T.Box3().setFromObject(b), v = c.getSize(V()), s = .86 / v.y; this.ficiR = max(v.x, v.z) * s / 2; b.scale.setScalar(s); const g = this.ficiG = grup(this.tuzak[4].g, -4.45, this.ficiR, .5); b.position.set(-(c.min.x + c.max.x) / 2 * s, -(c.min.y + c.max.y) / 2 * s, -(c.min.z + c.max.z) / 2 * s); const ic = this.ficiIc = grup(g); ic.add(b); g.rotation.x = PI / 2; this.ficiT = 0; this.duvar.push(this.ficiE = [this.yer20(4, -4.45, .5), .5, .9]) }
  }
  fenerYap() {
    const g = new T.Group(), f = hazir('wooden_lantern_01'), b = new T.Box3().setFromObject(f); g.add(f); g.boy = b.max.y
    const ic = ek(g, new T.Mesh(new T.IcosahedronGeometry(.07, 1), this.sicak), 0, .19, 0); ic.scale.y = 1.5
    const h = ek(g, new T.Sprite(gecici(new T.SpriteMaterial({map: this.isikDoku, transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: .7, fog: false}))), 0, .2, 0); h.scale.setScalar(1.9); return g
  }
  ip20(g, a, b, r = .014, sark = .16) { const o = a.clone().add(b).multiplyScalar(.5); o.y -= sark; const e = ciz(g, new T.TubeGeometry(new T.QuadraticBezierCurve3(a, o, b), 14, r, 5), this.lif); e.userData.ince = 1; return e }
  agKur(q) {
    const t = DOKU(64, 64, x => { x.clearRect(0, 0, 64, 64); x.strokeStyle = '#d9b27a'; x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.lineTo(64, 64); x.moveTo(64, 0); x.lineTo(0, 64); x.stroke(); x.fillStyle = '#b98b50'; for (const [a, b] of [[32, 32], [0, 0], [64, 0], [0, 64], [64, 64]]) { x.beginPath(); x.arc(a, b, 6, 0, 7); x.fill() } })
    t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(19, 19)
    const n = HAFIF ? 26 : 34, geo = new T.PlaneGeometry(4, 4, n, n).rotateX(-PI / 2)
    const e = q.dusen = ciz(q.g, geo, gecici(new T.MeshStandardMaterial({map: t, alphaTest: .42, side: T.DoubleSide, roughness: 1})))
    q.duz = geo.attributes.position.array.slice(); e.frustumCulled = false
    this.agCiz(q, 0, 0)
  }
  // u 0: sırıkların arasında asılı. 1: korsanın üstüne inmiş, eteği yerde.
  agCiz(q, u, cir) {
    const P = q.dusen.geometry.attributes.position, d = q.duz, t = this.t
    for (let i = 0; i < P.count; i++) {
      const x = d[i * 3], z = d[i * 3 + 2], s = hypot(x, z), a = Math.atan2(x, z), dal9 = .05 * sin(a * 6 + s * 3)
      const ax = x * .78, az = z * .3 + .1, ay = 2.74 - .34 * (1 - (x / 2) ** 2) - .5 * abs(z) * .5 + .04 * sin(x * 9 + z * 7 + t)
      // Baş ve omuz üstünden iner: önce yatay, omuzdan sonra dik, yerde dışa kıvrılır.
      const bas = .2, om = .62, l1 = min(s, bas), l2 = clamp(s - bas, 0, om), l3 = max(0, s - bas - om)
      const dus = 1.06, l4 = max(0, l3 - dus), h3 = min(l3, dus)
      const r = l1 + l2 * .5 + h3 * .17 + l4 * .9 + dal9 * us(.3, 1.2, s) * .8 + cir * .05 * sin(t * 13 + a * 3) * us(.3, 1, s)
      const y = max(.025, 1.94 - l2 * .74 - h3 * 1.33 + cir * .03 * sin(t * 11 + a * 2) + (l4 ? .02 * sin(a * 9) : 0))
      const g = us(0, .55 + .45 * clamp(s / 2.4), u)
      P.setXYZ(i, mix(ax, r * sin(a), us(0, 1, u)), mix(ay, y, g), mix(az, r * cos(a), us(0, 1, u)))
    }
    P.needsUpdate = true; q.dusen.geometry.computeVertexNormals()
  }
  // Tuzağın kapanışı: 0 kurulu, 1 kapalı.
  kapan(i, u, cir = 0) {
    const q = this.tuzak[i]; q.kap = u
    if (u >= 1 && !i) q.engel[1] = 1.1
    if (i === 0) { const k = us(0, 1, u); if (k !== q.kapY || cir) this.agCiz(q, k, cir); q.kapY = k; q.ag.visible = u <= 0; q.dusen.visible = u > 0 }
    else if (i === 2) { const o = q.ortu; o.visible = u < .98; o.position.x = 2.6 * us(0, 1, u); o.position.y = .12 * sin(PI * u) }
    else if (q.kapi) {
      // Yuvarlanan kovuk kapağının eski yerindeki engel kalkar.
      if (i === 3 && u > .9 && !q.acildi) { q.acildi = 1; const o = q.g.localToWorld(V(2.02, 0, -1.46)), j = this.duvar.findIndex(d => mes(d[0], o) < .1); if (j >= 0) this.duvar.splice(j, 1) }
      const A = q.acik, r = q.kapali.r, p = q.kapali.p, k = u * u * (3 - 2 * u)
      q.kapi.rotation.set(mix(A.r.x, r[0], k), mix(A.r.y, r[1], k) + cir * .012 * sin(this.t * 23), mix(A.r.z, r[2], k), A.r.order); q.kapi.position.set(mix(A.p.x, p[0], k), mix(A.p.y, p[1], k), mix(A.p.z, p[2], k))
    }
  }
  /* ---------- kasa, harita, manzara ---------- */
  kasa20() {
    // 19’un kasasıyla aynı ölçü ve çubuklar, kamptan uzağa bakan ucu kapı.
    const k = this.kasa; k.visible = false
    const g = this.kafes20 = grup(this.g, this.kopYer.x, this.kopYer.y, this.kopYer.z); g.rotation.y = KASA_YON
    const S = grup(g), od = this.od, b = this.bambu
    for (const y of [.04, .99]) { for (const x of [-.45, .45]) kutu(S, x, y, 0, .07, .085, 1.8, od); for (let j = -4; j <= 4; j++) kutu(S, 0, y, j * .19, .91, .055, y < .1 ? .19 : .09, b) }
    for (const s of [-1, 1]) { for (let j = -4; j <= 4; j++) kutu(S, s * .45, .51, j * .21, .05, .98, .048, b); dal(S, V(-.44, .57, s * .9), V(.44, .57, s * .9), .001, od) }
    for (let j = -2; j <= 2; j++) kutu(S, j * .18, .51, .84, .045, .98, .05, od)
    birlestir(S)
    const K = this.kasaKapi = grup(g, -.43, 0, -.87)
    for (let j = 0; j < 5; j++) kutu(K, .07 + j * .18, .51, 0, .045, .9, .05, od)
    for (const y of [.16, .86]) kutu(K, .43, y, -.03, .86, .07, .04, b)
    birlestir(K); this.kasaSap = ek(K, new T.Object3D(), .74, .6, -.06)
    dal(K, V(.74, .46, -.09), V(.74, .74, -.09), .018, this.maden); this.kafesAc = 0
    // Erzak masası ve üstündeki eski bölge haritası.
    const p = this.masa = this.nok(...kampN(1.5, 11.2)), m = grup(this.g, ...p.toArray()); m.rotation.y = this.masaYon = yon(p, this.merkez)
    const san = (ad, x, z, h, r = 0) => { const e = hazir(ad), c = new T.Box3().setFromObject(e), s = h / c.getSize(V()).y; e.scale.setScalar(s); e.rotation.y = r; c.setFromObject(e); ek(m, e, x - (c.min.x + c.max.x) / 2, -c.min.y, z - (c.min.z + c.max.z) / 2) }
    san('wooden_crate_02', -.1, 0, .72); san('wooden_crate_01', -1.15, -.25, .6, .3); san('Barrel_01', 1.1, -.35, .86); san('wooden_bucket_01', 1.02, .5, .34)
    const t = this.haritaDoku = DOKU(512, 384, x => this.haritaCiz(x)), geo = new T.PlaneGeometry(.56, .42, 10, 6).rotateX(-PI / 2), q = geo.attributes.position
    for (let i = 0; i < q.count; i++) q.setY(i, .035 * (q.getX(i) / .28) ** 4 + .008 * sin(q.getZ(i) * 17))
    geo.computeVertexNormals()
    this.harita = ciz(this.g, geo, gecici(new T.MeshStandardMaterial({map: t, roughness: 1, side: T.DoubleSide}))); this.haritaYer = p.clone().add(V(0, .745, 0).add(V(-.1 * cos(m.rotation.y), 0, .1 * sin(m.rotation.y)))); this.harita.position.copy(this.haritaYer); this.harita.rotation.y = m.rotation.y + .25; this.harita.visible = true
    this.duvar.push([p, .95, .8]); this.duvar.push([p.clone().add(V(1.15 * cos(m.rotation.y), 0, -1.15 * sin(m.rotation.y))), .5, .9], [p.clone().add(V(-1.15 * cos(m.rotation.y), 0, 1.15 * sin(m.rotation.y))), .55, .6])
  }
  haritaCiz(x) {
    const R = rasgele(77); x.fillStyle = '#d3b47c'; x.fillRect(0, 0, 512, 384)
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${R(80, 130) | 0},${R(50, 80) | 0},20,${R(.02, .09)})`; x.beginPath(); x.arc(R(0, 512), R(0, 384), R(4, 46), 0, 7); x.fill() }
    x.strokeStyle = '#4c2e14'; x.lineWidth = 5; x.lineJoin = 'round'; x.strokeRect(14, 14, 484, 356)
    const ada = (cx, cy, rx, ry, s) => { x.beginPath(); for (let i = 0; i <= 40; i++) { const a = i / 40 * 2 * PI, k = 1 + .13 * sin(a * 3 + s) + .07 * sin(a * 7 + s); x[i ? 'lineTo' : 'moveTo'](cx + cos(a) * rx * k, cy + sin(a) * ry * k) } x.fillStyle = 'rgba(122,90,40,.35)'; x.fill(); x.lineWidth = 4; x.stroke() }
    ada(130, 268, 82, 62, 1); ada(360, 130, 112, 74, 3)
    x.lineWidth = 3; for (const [a, b] of [[318, 112], [346, 96], [396, 118], [106, 250], [150, 292]]) { x.beginPath(); x.moveTo(a - 17, b + 14); x.lineTo(a, b - 15); x.lineTo(a + 17, b + 14); x.stroke() }
    x.setLineDash([9, 9]); x.beginPath(); x.moveTo(146, 232); x.quadraticCurveTo(214, 148, 300, 160); x.stroke(); x.setLineDash([])
    x.strokeStyle = x.fillStyle = '#9d1d12'; x.lineWidth = 6; x.beginPath(); x.arc(338, 158, 25, 0, 7); x.stroke(); for (const a of [-12, 2, 14]) { x.fillRect(332 + a, 152, 9, 12); x.beginPath(); x.moveTo(329 + a, 153); x.lineTo(336.5 + a, 144); x.lineTo(344 + a, 153); x.fill() }
    x.fillStyle = '#4c2e14'; x.font = 'italic 700 27px Georgia,serif'; x.fillText('Yerleşim', 372, 172); x.fillText('Kamp', 92, 346)
  }
  // Boğazın öbür yakası: uzakta koyu dağlar ve kıyıdaki yerleşimin ışıkları.
  manzara() {
    const a0 = ESIK20.oyuncu[3], o = V(X + TEPE[0], 0, Z - TEPE[1]), g = this.uzakKiyi = grup(this.g), R = rasgele(21)
    for (const [r, h, c, sd] of [[420, 52, 0x101b30, 1], [300, 21, 0x0a1220, 5]]) {
      const p = [], ix = [], n = 110
      for (let i = 0; i <= n; i++) { const a = a0 + (i / n - .5) * 2.3, k = us(0, .14, i / n) * us(1, .86, i / n), y = k * h * (.52 + .26 * sin(i * .21 + sd) + .13 * sin(i * .57 + sd * 2) + .07 * sin(i * 1.63)); p.push(o.x + r * sin(a), -2, o.z + r * cos(a), o.x + r * sin(a), max(-1, y), o.z + r * cos(a)); if (i < n) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3) }
      const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setIndex(ix)
      const m = ek(g, new T.Mesh(e, gecici(new T.MeshBasicMaterial({color: c, fog: false, side: T.DoubleSide})))); m.frustumCulled = false; m.renderOrder = -1
    }
    const p = [], q = []
    for (let i = 0; i < 46; i++) { const a = a0 + .05 + (R(-1, 1) * R(0, 1)) * .17, y = 1.6 + R(0, 1) ** 2 * 10; p.push(o.x + 286 * sin(a), y, o.z + 286 * cos(a)); const k = R(.45, 1); q.push(k, k * R(.85, 1), k * R(.55, .95)); if (i % 2) { p.push(o.x + 270 * sin(a), .5 - y * .22, o.z + 270 * cos(a)); q.push(.24 * k, .2 * k, .14 * k) } }
    const e = new T.BufferGeometry(); e.setAttribute('position', new T.Float32BufferAttribute(p, 3)); e.setAttribute('color', new T.Float32BufferAttribute(q, 3))
    this.evIsik = ek(g, new T.Points(e, gecici(new T.PointsMaterial({map: this.isikDoku, size: 9, vertexColors: true, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false})))); this.evIsik.frustumCulled = false; g.visible = false
    const s = this.nok(...TEPE); for (const [x, z, w, h, t] of [[2.9, 1.7, 2.4, 1.1, 7], [-3.2, 1.2, 2.6, .8, 9], [.4, 3.6, 4.4, .6, 9]]) { const c = cos(a0), n = sin(a0), P = V(s.x + x * c + z * n, 0, s.z - x * n + z * c); P.y = this.kumY(P.x, P.z); const k = hazir('rock_0' + t), b = new T.Box3().setFromObject(k), v = b.getSize(V()); k.scale.set(w / v.x, h / v.y, w * .8 / v.z); b.setFromObject(k); k.position.set(P.x - (b.min.x + b.max.x) / 2, P.y - b.min.y - .22, P.z - (b.min.z + b.max.z) / 2); this.g.add(k); this.duvar.push([P, w * .46, h]) }
  }
  sonra() {
    super.sonra()
    // Yol kenarında taş kesilmiş yolcular. Kalpleri taşlaşmayı geriletir, yolu kapatmazlar.
    const h = (i, x, z, poz, yaw, kalp = true) => { const p = kampN(i, 29 + z, x); this.taslar20.push([X + p[0], Z - p[1], poz, yaw, kalp]) }
    this.taslar20 = []; h(0, 9.9, -10.2, 'siper', 2.6); h(1, -9.8, -11, 'comelen', .6); h(2, 10.4, -11.4, 'uzanan', 3.6); h(3, -10, -10.8, 'yardim', 1.9); h(4, 9.8, -11.6, 'sendeleyen', -1); h(1.5, 1.8, 3, 'dayanan', 2)
    this.taslar20.push([X + TEPE[0] - 6.4, Z - TEPE[1] + 8.6, 'yardim', 2.4, true])
    for (const [x, z, poz, yaw, kalp] of this.taslar20) this.heykel(x, z, poz, yaw, kalp, .04, 1.02, undefined, this.kumY(x, z))
  }

  /* ---------- yardımcılar ---------- */
  arayuz20() {
    this.plan.style.whiteSpace = 'pre-line'; this.plan.style.bottom = '16%'
    const g = this.guc = document.createElement('div')
    g.style.cssText = 'position:fixed;left:50%;bottom:24%;width:min(46vw,300px);height:16px;transform:translateX(-50%);border:2px solid #f3dcae;border-radius:9px;background:linear-gradient(90deg,#0d1a25cc 54%,#4fae5acc 54% 78%,#0d1a25cc 78%);pointer-events:none;z-index:4'
    g.hidden = true; g.append(this.gucIc = document.createElement('i')); this.gucIc.style.cssText = 'position:absolute;top:-5px;width:6px;height:22px;margin-left:-3px;border-radius:3px;background:#fff6d7'
    document.getElementById('hud').append(g)
  }
  kutuYaz(y, sn) { this.plan.textContent = y; this.planT = this.t + sn }
  gorevAc() {
    const k = this.B.k, i = k - 76
    this.kutuYaz(k === 76 ? 'GÖREV: Karabaş’ı kurtar.\nEtkisiz hale getirilen korsanlar: 0/5' : k < 81 ? `GÖREV: ${AD[i]}\nEtkisiz hale getirilen korsanlar: ${i}/5` : k === 81 ? 'GÖREV: Karabaş’ın yanına git ve kasayı aç.' : 'GÖREV: Kampı ara, işe yarar bir şey bul.', k === 76 ? 6 : 5)
  }
  isaretle20(bitti) {
    const {x, y, z, yaw} = this.o.me
    try { localStorage.setItem(KAYIT20, JSON.stringify({v: 1, k: this.B.k, bitti: !!bitti, oyuncu: {x, y, z, yaw}})) } catch {}
  }
  T20(i, x, y, z) { const p = this.yer20(i, x, z); p.y += y; return p }
  soyle20(ad) { const [k, y, s] = SOZ[ad]; this.uyandir(typeof k === 'number' ? KON[KIM[k]] : k, y, 'f20_' + ad, s); const n = max(snd.kayitBoyu('f20_' + ad), s * (snd.kayitBoyu('f20_' + ad) ? 0 : 1)); this.sus19 = this.t + n; return n }
  calida() { const m = this.o.me; return this.siperler20.some(p => hypot(p.x - m.x, p.z - m.z) < 1.35) }
  // İki nokta arasında görüşü kesen kaya, ağaç ya da çadır var mı.
  perde20(p, q, e = 0, goz = 1.6) {
    const dx = q.x - p.x, dz = q.z - p.z, l2 = dx * dx + dz * dz || 1, l = Math.sqrt(l2), y0 = p.y + goz, y1 = q.y + mix(1.5, .8, e)
    const keser = (x, z, r, ust) => { if (hypot(q.x - x, q.z - z) < r || hypot(p.x - x, p.z - z) < r) return false; const t = ((x - p.x) * dx + (z - p.z) * dz) / l2; if (t * l < r || (1 - t) * l < min(r, .4)) return false; return hypot(p.x + dx * t - x, p.z + dz * t - z) < r && mix(y0, y1, t) < ust }
    for (const [c, r, h = 2] of this.duvar) if (r > .3 && keser(c.x, c.z, r * .9, c.y + h)) return true
    for (const a of this.agac) if (abs(a.x - p.x) < l + 1 && abs(a.z - p.z) < l + 1 && keser(a.x, a.z, .36 * a.k, a.y + 9)) return true
    return false
  }
  /* ---------- korsanlarla karşılaşma ---------- */
  get avda() { return this.op && !this.tutar && this.B.k < 81 && this.durum === 'oyna' }
  alarm(c) { this.alarmli = c; snd.play('o_can', .35, 1.5); this.o.hint(this.o.touch ? 'Seni gördü! Kaç, ağaçların ve kayaların ardına saklan' : 'Seni gördü! Kaç, ağaçların ve kayaların ardına saklan (C: eğil)', 3) }
  alarmBit(c) { if (this.alarmli === c) { this.alarmli = null; this.o.hint('İzini kaybetti, devriyesine dönüyor', 2.4); if (c.i === this.B.k - 76) this.kacirdi(c, true) } }
  yakalandi(c) { if (this.durum !== 'oyna') return; c.dik = max(.72, c.dik * .9); /* her yakalanışta biraz daha dalgın */ this.alarmli = null; snd.play('o_kir', .6, .7); this.git('yakala', true); this.yakYon = yon(this.o.me, c.p) }
  // Tuzaktan çıktı ya da oyuncuyu kovaladı: dikkat çekme adımı yeniden yapılır.
  kacirdi(c, sessiz) {
    if (c.i !== this.B.k - 76 || this.durum !== 'oyna') return
    const geri = [1, 1, 1, 1, 1][c.i]; if (this.adim20 > geri) { this.adim20 = geri; this.tekrar = (this.tekrar || 0) + 1 }
    this.vurN = 0; if (!sessiz) this.o.hint('Tuzaktan çıktı, devriyesine döndü. Dikkatini yeniden çek', 3.2)
  }
  yakalaAdim(t) {
    const m = this.o.me
    this.gozKapak.style.opacity = us(.35, .9, t) * us(2.7, 2, t)
    if (t > 1 && !this.dondu) {
      this.dondu = true; for (const c of this.kor) if (!c.tuzakta) { c.sup = 0; c.hal = 'devriye'; c.yol = null; c.bek = .5; const q = c.rota[c.sira]; c.p.set(q.x, 0, q.z); c.yer() }
      const uygun = [this.guvenli, this.nok(3.2, 88), this.nok(...kampN(this.B.k - 76 + .5, 27))].find(p => this.kor.every(c => c.tuzakta || mes(c.p, p) > 9)) || this.nok(0, 90)
      m.x = uygun.x; m.z = uygun.z; m.y = this.kumY(m.x, m.z); m.yaw = yon(m, this.tuzak[min(4, this.B.k - 76)].p); this.o.tasla(min(.6, this.o.stone() + .04)); this.o.bak(m.yaw); this.o.snap()
      this.kacirdi20()
    }
    if (t > 2.8) { this.dondu = false; this.git('oyna', false, m.yaw); this.kutuYaz('Yakalandın ama ellerinden kurtuldun.\nKaldığın yerden sürdür', 3.4) }
  }
  kacirdi20() { this.adim20 = min(this.adim20, 1); this.vurN = 0 }
  git(d, tut, yaw) { super.git(d, tut, yaw); document.body.classList.toggle('adaUyanis', !!tut && d !== 'kapi') }
  /* ---------- görev akışı ---------- */
  isle(p, yazi, sn = 0, r = 1.5) {
    const m = this.o.me; if (sn && m.v > .6 && this.iler < .05) { this.hedef = p; this.metin = this.el(yazi, true); this.iler = 0; return false }
    return this.is(p, yazi, sn, r)
  }
  tamam20(ses) { this.iler = 0; this.adim20++; if (ses) snd.play(ses, .6); const m = this.o.me; if (this.kor.every(c => c.tuzakta || mes(c.p, m) > 8)) this.guvenli = V(m.x, m.y, m.z); this.isaretle20() }
  oyna20(dt) {
    const i = this.B.k - 76, c = this.kor[i], A = IS[i], m = this.o.me
    this.eyl = null; this.guc.hidden = true
    if (this.alarmli) { this.metin = 'Kaç ve gözden kaybol!'; this.adimBekle = 0; return }
    const s = A[this.adim20]
    if (!s) return this.tetik20(i, c)
    const [ad, x, z, yazi, sn] = s, p = this.yer20(i, x, z)
    if (ad === 'gozle') {
      this.hedef = p; const d = mes(m, p), gor = mes(c.p, m) < 24 && !this.perde20(c.p, m, 0)
      if (d > 1.7) { this.iler = 0; this.metin = yazi; return }
      if (m.crouch < .5) { this.metin = this.o.touch ? 'Eğil ve çalıda gizlen' : 'C’ye basılı tut, çalıda gizlen'; return }
      if (gor) this.iler += dt / sn
      if (i === 4 && !this.kpSoz && this.iler > .25 && mes(c.p, m) < 15) { this.kpSoz = 1; c.bek = this.soyle20('kp1') + .4; c.konusur = this.t + c.bek }
      this.metin = gor ? 'Devriyesini izle  %' + Math.floor(100 * min(1, this.iler)) : 'Gizli kal, devriye birazdan geçecek'
      if (this.iler >= 1 && !(c.konusur > this.t)) { this.tamam20(); this.o.hint(i === 4 ? 'Kulübenin yanındaki fıçıyı yuvarla, sesi duyunca gelecek' : 'Uzaklaşınca dikkatini çek', 3) }
    } else if (ad === 'takip') {
      const d = mes(m, c.p), iyi = d > 3.6 && d < 11.5 && c.sup < .35; this.okYer = c.p
      if (iyi) this.iler += dt / sn; else if (d > 16) this.iler = max(0, this.iler - dt / 30)
      this.metin = iyi ? yazi + '  %' + Math.floor(100 * min(1, this.iler)) : d >= 11.5 ? 'Kafes yolundaki devriyeye yaklaş' : d <= 3.6 ? 'Çok yakınsın, biraz geride kal' : 'Işığından çık, seni fark ediyor'
      if (this.iler >= 1) { this.tamam20(); this.o.hint('Yolunu öğrendin. Kafesin arkasındaki çıngırağı salla', 3) }
    } else if (ad === 'feneral') {
      const f = this.direkler[2]; f.f.visible = true; this.eyl = ['al', f.d.localToWorld(V(-.48, 1.95, 0))]
      const yakin = c.hal === 'devriye' && mes(c.p, p) < 8
      if (this.isle(p, yakin ? 'Devriye fenere yakın, çalıda eğil ve geçmesini bekle' : yazi, sn, 1.6)) { this.elde20 = true; f.f.visible = f.leke.visible = false; this.tamam20('o_canta') }
    } else if (ad === 'as') {
      this.eyl = ['as', this.T20(i, -.1, 1.68, 5.9)]
      const geri = !this.elde20
      if (this.isle(p, geri ? 'Asılı feneri salla' : yazi, sn)) { this.elde20 = false; this.asiliF.visible = true; this.salN = this.t; this.lure(c, 'o_anahtar') }
    } else if (ad === 'tas') {
      let en = null; for (const q of this.taslar) if (!q.al && (!en || mes(m, q.p) < mes(m, en.p))) en = q
      if (!en) { this.adim20++; return }
      this.eyl = ['yer', en.p]
      if (this.isle(en.p, yazi + ` (${this.tasN}/3)`, sn, 1.5)) { en.al = 1; en.g.visible = false; this.tasN++; this.iler = 0; snd.play('o_canta', .5); if (this.tasN >= 3) this.tamam20() }
    } else if (ad === 'at') this.tasAt(dt, p, yazi, c)
    else if (ad === 'fici') {
      const son9 = this.ficiT >= 1, q = son9 ? this.yer20(i, -3.15, .5) : p; this.eyl = ['it', this.ficiG.getWorldPosition(V()).add(V(0, .2, 0))]
      if (this.isle(q, son9 ? 'Fıçıyı yumrukla' : yazi, sn)) { this.ficiB = this.ficiB || this.t; this.lure(c, 'o_agacdus', true) }
    } else if (ad === 'vur') {
      this.eyl = ['vur', this.T20(i, .3, 1.25, 1.78)]
      if (c.hal !== 'bak') { this.hedef = p; this.metin = ['sasir', 'gel'].includes(c.hal) ? 'Kulübenin arkasına geç ve bekle' : yazi; if (c.hal === 'devriye') this.adim20 = 1; return }
      if (this.isle(p, yazi + ` (${this.vurN || 0}/3)`, 0)) { this.vurN = (this.vurN || 0) + 1; this.vurAn = this.t; snd.play('kapi_cal', .7, 1 + .1 * this.vurN); if (this.vurN > 2) { this.vurN = 0; this.adim20++; c.hal = 'gir'; c.t = 0; this.o.hint('İçeri giriyor! Hemen ipin başına koş', 2.6) } }
    } else if (this.isle(p, yazi, sn)) this.lure(c, ad === 'dal' ? 'o_dal' : 'o_can')
    else this.eyl = ad === 'dal' ? ['yer', p] : ['cin', this.T20(i, -4.4, .68, 3.9)]
  }
  lure(c, ses, disarida) {
    this.iler = 0; snd.play(ses, .8)
    if (ses === 'o_can') this.cinT = this.t
    if (!c.cagir(disarida)) return
    this.adim20++; this.isaretle20(); this.o.hint(disarida ? 'Sesi duydu! Kulübenin arkasına geç' : 'Duydu, geliyor! İpin yanındaki çalıya saklan', 2.8)
  }
  tasAt(dt, p, yazi, c) {
    const m = this.o.me, d = mes(m, p), g = this.guc
    if (this.ucus) { this.hedef = null; this.metin = ''; return }
    if (c.hal !== 'devriye' && c.hal !== 'kuskulu') { this.adim20++; return }
    if (!this.tasN) { for (const q of this.taslar) { q.al = 0; q.g.visible = true } this.adim20 = 0; return }
    this.hedef = p; if (d > 1.6) { this.metin = yazi + ` (${this.tasN} taş)`; this.ger = 0; return }
    const h = this.T20(3, 0, .7, -.6); g.hidden = false
    this.metin = this.o.touch ? 'El düğmesine basılı tut, yeşilde bırak' : 'E’ye basılı tut, yeşilde bırak'
    if (this.el19) { this.ger = (this.ger || 0) + dt; this.kuvvet = .5 - .5 * cos(this.ger * 2.5); m.yaw += wrap(yon(m, h) - m.yaw) * son(9, dt); this.eyl = ['at', h] }
    else if (this.ger > .12) { this.ger = 0; this.tasN--; const k = this.kuvvet, b = V(m.x + .3 * sin(m.yaw), m.y + 1.5, m.z + .3 * cos(m.yaw)), yn = h.clone().sub(b); yn.y = 0; const l = yn.length(); this.ucus = {b, s: b.clone().addScaledVector(yn.normalize(), l * (.34 + k)), t: 0, iyi: k > .54 && k < .78, k}; this.ucus.s.y = this.ucus.iyi ? h.y : this.kumY(this.ucus.s.x, this.ucus.s.z) + .05; snd.play('canavar_firlat', .25, 1.7) }
    else { this.ger = 0; this.kuvvet = 0 }
    this.gucIc.style.left = 100 * (this.kuvvet || 0) + '%'
  }
  tasUc(dt) {
    const u = this.ucus; if (!u) return
    u.t += dt / .62; const e = this.ucan; e.visible = true; e.position.lerpVectors(u.b, u.s, min(1, u.t)); e.position.y += 1.15 * sin(PI * min(1, u.t)); e.rotation.x += dt * 9
    if (u.t < 1) return
    this.ucus = null; if (u.iyi) { e.visible = false; this.lure(this.kor[3], 'kapi_cal') } else { snd.play('o_yosun', .5); this.o.hint(u.k < .6 ? 'Kısa düştü, biraz daha kuvvetli at' : 'Fazla uzağa gitti, daha yavaş at', 2.2) }
  }
  tetik20(i, c) {
    const p = this.yer20(i, ...KOL), m = this.o.me, h = c.hal; this.hedef = p; this.eyl = ['ip', this.T20(i, KOL[0], .45, KOL[1])]
    if (h === 'devriye' || h === 'kuskulu' && c.t > 3) { this.kacirdi(c, true); return }
    const orta = mes(c.p, c.ic) < .5
    if (mes(m, p) > 1.5) { this.metin = orta ? 'Tuzağın ortasında! İpe koş' : 'İpin yanına saklan, tuzağa girmesini bekle'; return }
    if (!orta) {
      this.metin = m.crouch < .5 ? (this.o.touch ? 'Eğil, tuzağa girmesini bekle' : 'C ile eğil, tuzağa girmesini bekle') : 'Bekle... tam ortasına gelsin'
      if (this.bas19 && ['gel', 'gir'].includes(h)) { snd.play('o_gicirti', .5, 1.3); c.devriyeye(); this.o.hint('Erken çektin! İpin sesini duydu, geri döndü', 2.8); this.kacirdi(c, true) }
      return
    }
    this.metin = this.el(KOLYAZI[i])
    if (this.bas19) { c.tut(); this.git('film', true); this.filmI = i; this.cekN = 0; this.soz20 = 0; this.kapandi = 0; c.p0 = c.p.clone(); c.y0 = c.yaw }
  }
  /* yakalanma filmi: önce ipi çeken oyuncu, sonra kapanan tuzak, sonra korsanın yüzü */
  film20(dt, t) {
    const i = this.filmI, c = this.kor[i], m = this.o.me, q = this.tuzak[i], L = ['ag', 'kafes', 'camur1', 'kovuk', 'kp2'][i]
    const p = this.yer20(i, KOL[0] + .1, KOL[1] + .52); m.x += (p.x - m.x) * son(7, dt); m.z += (p.z - m.z) * son(7, dt); m.y = this.kumY(m.x, m.z); m.yaw += wrap(yon(m, this.yer20(i, ...KOL)) - m.yaw) * son(9, dt)
    this.eyl = ['ip', this.T20(i, KOL[0], .45, KOL[1])]; this.cekis = us(.35, .8, t)
    this.kapan(i, clamp((t - .95) / [.62, .5, .45, .55, .5][i]))
    if (t > .75 && !this.ipS) { this.ipS = 1; snd.play('o_gicirti', .7) }
    if (t > [1.3, 1.4, 1.15, 1.45, 1.42][i] && !this.kapandi) { this.kapandi = 1; snd.play(['o_yosun', 'kapi_ac', 'o_su', 'o_agacdus', 'kapi_ac'][i], .9, i === 1 ? .8 : 1); if (i !== 2) snd.play('o_kir', .4) }
    const d = c.dip, r = us(1.5, 2.6, t); c.p.x = mix(c.p0.x, d.x, r); c.p.z = mix(c.p0.z, d.z, r); const yn = i === 3 ? us(2.5, 2.8, t) * (PI - .1) : 0; c.yaw = c.y0 + wrap(q.a + PI - c.y0) * us(1.4, 2.4, t) + yn; c.v = r > 0 && r < 1 && ![0, 2].includes(i) ? .5 : 0
    const b = 2.75; if (t > b && !this.soz20) { this.soz20 = 1; this.sozS = b + this.soyle20(L); c.konusur = this.t + this.sozS - b }
    if (i === 2 && this.soz20 === 1 && t > this.sozS + .35) { this.soz20 = 2; const n = this.soyle20('camur2'); this.sozS = t + n; c.konusur = this.t + n }
    const bit = (this.sozS || 9) + (i === 2 && this.soz20 < 2 ? 9 : .5), yuz = i === 4 ? 2.1 : 0; this.yuzT = t > bit && yuz ? t - bit : 0
    this.gozKapak.style.opacity = us(bit + yuz - .05, bit + yuz + .3, t)
    if (t > bit + yuz + .4) {
      this.tuzakYol(i); this.ipS = 0; this.adim20 = 0; this.iler = 0; this.tasN = 0; this.asama(77 + i); this.eyl = null
      const y = yon(m, i < 4 ? this.tuzak[i + 1].p : this.kopYer); this.git('oyna', false, y); this.o.bak(y); this.o.snap(); this.guvenli = V(m.x, m.y, m.z); this.isaretle20(); this.gorevAc(); this.acT = this.t
    }
  }
  /* açılış: orman, kamp, dağılan korsanlar, kasadaki Karabaş ve oyuncu */
  acilis20(dt, t) {
    const m = this.o.me
    this.gozKapak.style.opacity = us(1.6, 0, t)
    if (t > 11.6 && !this.soz20) { this.soz20 = 1; this.sozS = 11.6 + this.soyle20('m1') }
    if (t > 8.9 && !this.inle) { this.inle = 1; this.ses('kp_ince', this.K, 1, 1) }
    if (this.ilkYol && t < 9) { const [a, o, c] = this.ilkYol, u = clamp((t - 2) / 5) * 2, p = u < 1 ? a.clone().lerp(o, u) : o.clone().lerp(c, u - 1), v = dt ? mes(m, p) / dt : 0; if (v > .1) m.yaw += wrap(yon(m, p) - m.yaw) * son(8, dt); m.x = p.x; m.z = p.z; m.y = this.kumY(m.x, m.z); this.o.yurudu(dt, min(1.6, v)); if (u >= 2) { m.yaw = yon(m, this.merkez); this.guvenli.set(m.x, m.y, m.z) } }
    const b = (this.sozS || 99) + .6
    if (t > b) { this.soz20 = 0; this.o.env.kilit = 0; m.yaw = yon(m, this.merkez); this.git('oyna', false, m.yaw); this.o.bak(m.yaw); this.o.snap(); this.gorevAc(); this.isaretle20() }
  }
  kurtar20(dt) {
    // Kapının kolu kamptan batıya bakar. Basılı tutulunca el kolu bırakmadan kapı açılır.
    const m = this.o.me, g = this.kafes20, s = g.localToWorld(V(.62, 0, -1.34)); s.y = this.kumY(s.x, s.z); this.hedef = s
    if (mes(m, s) < 1.35) {
      this.metin = this.el('Kasayı aç, Karabaş’ı kurtar', true); this.K.nesH = .6
      if (this.el19) { this.git('kapi', true); this.iler = 0; snd.play('o_anahtar', .6) }
    } else this.metin = 'Karabaş’ın yanına git ve kasayı aç'
  }
  kapiAc20(dt) {
    const m = this.o.me, u = this.iler = clamp(this.iler + (this.el19 ? dt / 2.6 : 0)); if (!this.el19 && u < .04 && this.sure > .5) { this.git('oyna', false, m.yaw); return }
    this.metin = this.el('Kasanın kapısını aç', true) + '  %' + Math.floor(u * 100); this.kafesAc = us(.16, 1, u); this.eyl = ['kol']
    if (u > .16 && !this.gic) { this.gic = 1; snd.play('o_gicirti', .9, .8) }
    const k = this.kafesAc, a = 1.95 * k, h = V(-.43 + .74 * cos(a), 0, -.87 - .74 * sin(a)), d = V(sin(a), 0, cos(a)).multiplyScalar(-1).applyAxisAngle(V(0, 1, 0), -.35 * k)
    const p = this.kafes20.localToWorld(V(h.x + d.x * .5 + .12 * (1 - k), 0, h.z + d.z * .5)), kol = this.kafes20.localToWorld(h.clone()); m.x += (p.x - m.x) * son(7, dt); m.z += (p.z - m.z) * son(7, dt); m.y = this.kumY(m.x, m.z); m.yaw += wrap(yon(m, kol) - m.yaw) * son(8, dt)
    if (u >= 1) { this.gic = 0; this.git('kavus', true); this.soz20 = 0; this.cekN = 0; this.m0 = V(m.x, 0, m.z); this.ses('kp_ince2', this.K, .9) }
  }
  /* kavuşma: Karabaş kasadan kendi yürür, oyuncu dizinin üstünde karşılar */
  kavus20(dt, t) {
    const m = this.o.me, K = this.K, g = this.kafes20, P = this.kvP ||= (() => { const p = g.localToWorld(V(0, 0, -2.95)); p.y = this.kumY(p.x, p.z); return p })(), yn = yon(P, this.kopYer), ileri = V(sin(yn), 0, cos(yn))
    const u = us(0, 1.5, t); const ox = m.x, oz = m.z; m.x = mix(this.m0.x, P.x, u); m.z = mix(this.m0.z, P.z, u); m.y = this.kumY(m.x, m.z); m.v = dt ? hypot(m.x - ox, m.z - oz) / dt : 0; m.yaw += wrap(yn - m.yaw) * son(6, dt); this.o.yurudu(dt, min(1.6, m.v))
    const r = us(1.5, 3.7, t) * 2.37, k0 = this.kopYer, yuru = t > 1.5 && t < 3.55; K.yaw += wrap(yn + PI - K.yaw) * son(7, dt); K.x = k0.x - ileri.x * r; K.z = k0.z - ileri.z * r; K.v = yuru ? 1.25 : 0; K.nesH = us(.8, 3, t)
    if (yuru) K.h.oyna('yuru', .2); else K.otur(t < 1.5 ? 'dur' : t > 11.6 ? 'otur' : 'dur', .35)
    this.kw = us(1.3, 2.1, t); this.kSar = us(3.9, 4.8, t) * us(8.4, 7.7, t); this.kOk = us(8.2, 9, t); this.sevinc18 = us(8.6, 9.2, t) * us(11.4, 10.9, t); K.kis = this.kOk * .7
    if (t > 3 && !this.hv1) { this.hv1 = 1; K.havla(.6) }
    if (t > 4.2 && !this.soz20) { this.soz20 = 1; this.soyle20('m2') }
    const son9 = max(12.6, 4.2 + (snd.kayitBoyu('f20_m2') || 8) + 1); this.gozKapak.style.opacity = us(son9 - .3, son9, t) * us(son9 + .7, son9 + .3, t)
    if (t > son9) { this.sevinc18 = 0; K.kis = 0; K.poz9 = 0; K.nesH = .6; K.yT = undefined; this.kw = this.kSar = this.kOk = 0; this.asama(82); this.git('oyna', false, m.yaw); this.o.snap(); this.gorevAc(); this.isaretle20(); this.o.env.kilit = 0 }
  }
  harita20(dt) {
    const m = this.o.me, p = this.haritaOn ||= (() => { const a = yon(this.masa, this.merkez), q = this.masa.clone(); q.x += 1.28 * sin(a); q.z += 1.28 * cos(a); return q })()
    if (!this.alindi) { if (this.isle(p, mes(m, p) < 6 ? 'Sandığın üstündeki eski haritayı al' : 'Erzakların olduğu yeri ara', 0, 1.5)) { this.alindi = 1; snd.play('o_canta', .6); this.git('harita', true); this.soz20 = 0 } return }
    const s = this.nok(...TEPE), yol = this.izYol.at(-1).map(q => this.nok(...q))
    // Halka ve ok patikayı izletir: oyuncuya en yakın parçanın ucu sıradaki duraktır.
    let en = 1e9, n = 0; for (let j = 1; j < yol.length; j++) { const A = yol[j - 1], B = yol[j], l = (B.x - A.x) ** 2 + (B.z - A.z) ** 2, u = clamp(((m.x - A.x) * (B.x - A.x) + (m.z - A.z) * (B.z - A.z)) / l), d = hypot(m.x - A.x - u * (B.x - A.x), m.z - A.z - u * (B.z - A.z)) - .01 * j; if (d < en) { en = d; n = u * mes(A, B) > mes(A, B) - 1.6 ? j + 1 : j } }
    this.hedef = n < yol.length - 1 && mes(m, s) > 4 ? (en > 5 && mes(m, yol[0]) < 12 ? yol[0] : yol[n]) : s; this.metin = mes(m, s) > 2 ? 'Patikayı izle, yüksek kayalığa çık' : 'Kayalığın ucunda dur'
    if (mes(m, s) < 1.5) { this.git('son', true); this.soz20 = 0; this.cekN = 0; this.s0 = V(m.x, 0, m.z) }
  }
  haritaFilm(dt, t) {
    const m = this.o.me, K = this.K; if (t < .9) m.yaw += wrap(yon(m, this.masa) - m.yaw) * son(8, dt); else m.yaw += wrap(yon(m, this.merkez) + .5 - m.yaw) * son(2.5, dt)
    this.eyl = ['harita']; this.kopYanda(dt, .78, .5)
    if (t > 2 && !this.soz20) { this.soz20 = 1; this.sozS = 2 + this.soyle20('m3') }
    if (t > (this.sozS || 99) + .6) { this.sozS = 0; this.haritaCep = 1; this.git('oyna', false, m.yaw); this.o.snap(); this.kutuYaz('GÖREV: Yerleşimi görmek için patikadan yüksek kayalığa çık.', 5); this.isaretle20() }
  }
  kopYanda(dt, yan, on) { const m = this.o.me, K = this.K, s = sin(m.yaw), c = cos(m.yaw), x = m.x + c * yan + s * on, z = m.z - s * yan + c * on, d = hypot(x - K.x, z - K.z); if (d > .25) this.gitK(K, dt, x, z, 1.6, .2); else { K.v = 0; K.otur('otur', .5) } }
  /* final: uzaktaki ışıklar, geri çekilen kamera */
  final20(dt, t) {
    const m = this.o.me, K = this.K, [x, , z, yw] = ESIK20.oyuncu, u = us(0, 1.3, t), ox = m.x, oz = m.z
    m.x = mix(this.s0.x, x, u); m.z = mix(this.s0.z, z, u); m.y = this.kumY(m.x, m.z); this.o.yurudu(dt, dt ? min(1.6, hypot(m.x - ox, m.z - oz) / dt) : 0); m.yaw += wrap(yw - m.yaw) * son(4, dt)
    const [a, b] = ESIK20.karabas, s = sin(yw), c = cos(yw), kx = x + c * a + s * b, kz = z - s * a + c * b; if (hypot(kx - K.x, kz - K.z) > .25 && t < 6) this.gitK(K, dt, kx, kz, 2, .2); else { K.v = 0; K.x += (kx - K.x) * son(4, dt); K.z += (kz - K.z) * son(4, dt); K.yaw += wrap(yw - K.yaw) * son(4, dt); K.otur('otur', .6); K.hedef = t > 5.4 && t < 9 ? null : V(x + 60 * s, 8, z + 60 * c) }
    if (t > 5.6 && !this.soz20) { this.soz20 = 1; this.soyle20('m4') }
    this.gozKapak.style.opacity = us(15.2, 17, t)
    if (t > 17.2 && !this.bitti) { Object.assign(m, {x, z, yaw: yw}); this.isaretle20(true); this.B.sonraki() }
  }
  /* ---------- her kare ---------- */
  adimAda(dt, E, ix, iy) {
    if (!this.op) return
    this.dt19 = dt; this.bas19 = E && !this.el19; this.el19 = E; this.hedef = this.okYer = null; this.metin = ''
    if (this.sus19 && this.t > this.sus19) { this.o.konus(null); this.sus19 = 0 }
    const m = this.o.me, K = this.K, t = this.sure += dt, h = this.durum, k = this.B.k, goz = this.goz || m, filmYeri = this.tutar && this.goz ? V(goz.x, 0, goz.z) : m
    this.gozKapak.style.opacity = 0; this.plan.hidden = !(this.planT > this.t) || this.sus19 > 0 || this.tutar
    this.yavas = this.alarmli ? .86 : k < 81 ? .74 : .9; this.B.ag.uz = h === 'son' ? 70 : HAFIF ? 34 : 43; this.o.env.kilit = this.tutar ? 1 : 0; this.tasUc(dt)
    if (h === 'acilis') this.acilis20(dt, t)
    else if (h === 'yakala') this.yakalaAdim(t)
    else if (h === 'film') this.film20(dt, t)
    else if (h === 'kapi') this.kapiAc20(dt)
    else if (h === 'kavus') this.kavus20(dt, t)
    else if (h === 'harita') this.haritaFilm(dt, t)
    else if (h === 'son') this.final20(dt, t)
    else if (k < 81) { this.oyna20(dt); if (!this.alarmli && this.kor.some(c => c.hal === 'kuskulu' && c.sup > .1)) this.metin = this.o.touch ? 'Seni fark ediyor! Eğil ve ışığından çık' : 'Seni fark ediyor! C ile eğil, ışığından çık' } else if (k === 81) this.kurtar20(dt); else this.harita20(dt)
    if (this.acT && !this.tutar) { this.gozKapak.style.opacity = us(.5, 0, this.t - this.acT); if (this.t - this.acT > .5) this.acT = 0 }
    /* korsanlar: film sırasında devriye sürer ama kimse oyuncuyu aramaz */
    if (h === 'acilis') for (const c of this.kor) { if (!c.cikti) { const q = this.nok(...kampN(c.i, 2.6)); c.p.set(q.x, 0, q.z); c.cikti = 1; c.yaw = yon(q, this.merkez) } if (t > 3.2 + .7 * c.i) c.git(dt, c.rota[0], 1.3); else c.dur(dt); c.sira = 0; c.yer(); c.bas = 0 }
    else if (h !== 'yakala' || t > 1) for (const c of this.kor) c.adim(dt)
    let yakin = null, en = 1e9; for (const c of this.kor) { c.ciz(dt, this.t, min(mes(m, c.p), mes(filmYeri, c.p))); const d = mes(filmYeri, c.p); if (!c.tuzakta && d < en) { en = d; yakin = c } }
    if (yakin && en < 26) { this.gezIsik.position.copy(yakin.q.g.localToWorld((this.gzV ||= V()).copy(yakin.fener.position))); this.gezIsik.position.y += .1; this.gezIsik.intensity = 7 * us(26, 20, en) } else this.gezIsik.intensity = 0
    if (h === 'film') { const c = this.kor[this.filmI]; this.gezIsik.position.copy(c.q.g.localToWorld((this.gzV ||= V()).set(-.2, .7, .55))); this.gezIsik.intensity = 4 }
    /* çevre */
    const uzak = min(mes(m, this.merkez), mes(filmYeri, this.merkez)); this.kamp.visible = uzak < 60; this.kule19.visible = mes(m, this.agacDip) < 42; this.ayakIz.visible = true; for (const e of this.izler) e.visible = mes(m, e.position) < 33
    this.bag.visible = false; for (const e of this.bilezik) e.visible = false; this.atesIsigi.intensity = 0; this.kampAlev(uzak < 52 ? 1 : 0, this.t); this.kiyiAlev(0, this.t); this.ot70.ciz(filmYeri === m ? V(m.x, 0, m.z) : filmYeri, this.otArazi)
    for (const q of this.tuzak) { q.g.visible = min(mes(q.p, m), mes(q.p, filmYeri)) < 46; if (q.g.visible && q.kap >= 1) { const c = this.kor[q.i]; this.kapan(q.i, 1, mes(q.p, filmYeri) < 16 ? c.cirp : 0) } q.tetik.visible = q.kap < 1; }
    if (this.cinT) { const u = this.t - this.cinT; this.cin.rotation.z = .5 * sin(u * 11) * Math.exp(-u * 1.1); if (u > 5) this.cinT = 0 } else if (this.eyl?.[0] === 'cin' && this.iler > 0) this.cin.rotation.z = .2 * sin(this.t * 13)
    if (this.salN) this.asiliF.rotation.z = .3 * sin((this.t - this.salN) * 5) * Math.exp(-(this.t - this.salN) * .5)
    if (this.ficiB && this.ficiT < 1) { this.ficiT = min(1, (this.t - this.ficiB) / 1.7); const u = 1 - (1 - this.ficiT) ** 2; this.ficiG.position.x = mix(-4.45, -2.25, u); this.ficiIc.rotation.y = -2.2 * u / this.ficiR; this.ficiE[0].copy(this.yer20(4, this.ficiG.position.x, .5)) }
    this.kafes20.visible = this.kamp.visible; this.kasa.visible = false; this.kasaKapi.rotation.y = 1.95 * (this.kafesAc || 0); this.uzakKiyi.visible = h === 'son' || k === 82 && m.y > 10.5; this.evIsik.material.opacity = .85 + .12 * sin(this.t * 2.1)
    // Kıyıdaki kayık ve sal ormandan görünmez.
    this.kayik.visible = this.sal.visible = false; if (HAFIF) for (const q of this.direkler) q.d.visible = min(mes(m, q.p), mes(filmYeri, q.p)) < 30
    /* Karabaş */
    if (k < 82 && h !== 'kavus') { const kalk = k === 81 && mes(m, this.kopYer) < 9 || h === 'acilis' && t > 8.2; K.x = this.kopYer.x; K.z = this.kopYer.z; K.yaw = KASA_YON + PI; K.v = 0; K.kilit = false; K.hedef = h === 'acilis' ? V(K.x - 1.6, this.kopYer.y + .2, K.z + 1.1) : null; K.otur(kalk ? 'dur' : 'yat', .6); K.h.goster(true); if (k === 81 && kalk && !this.sevT) { this.sevT = this.t + 5; this.ses('kp_ince', K, .8, 1) } if (this.sevT < this.t) this.sevT = 0; if (k < 81) K.nesH = 0 }
    else if (k === 82 && !this.tutar) { K.hedef = null; K.takip(dt) }
    this.kY = this.kumY(K.x, K.z) + (mes(K, this.kopYer) < 1 ? .09 * us(1, .8, mes(K, this.kopYer)) : 0); K.eg = clamp((this.kumY(K.x - .3 * sin(K.yaw), K.z - .3 * cos(K.yaw)) - this.kumY(K.x + .3 * sin(K.yaw), K.z + .3 * cos(K.yaw))) / .6, -.5, .5)
    this.gumus = 1 - this.aydin; this.p = 1 - this.aydin * .96; this.dolgu.intensity = us(9, 33, Z - m.z) * 1.02 + this.aydin * .44; this.ayIsik.intensity = 1.4 - .53 * this.aydin; this.ay.visible = true
  }
  // Karabaş ağaç, kaya, çadır ve tuzaklardan geçmez.
  kurtCarp(K) {
    for (const [p, r] of this.duvar) { const d = hypot(K.x - p.x, K.z - p.z), R = r + .18; if (d < R && d > .01) { K.x = p.x + (K.x - p.x) * R / d; K.z = p.z + (K.z - p.z) * R / d } }
    for (const a of this.yakinAgac(K.x, K.z)) { const d = hypot(K.x - a.x, K.z - a.z), R = .5 * a.k + .3; if (d < R && d > .01) { K.x = a.x + (K.x - a.x) * R / d; K.z = a.z + (K.z - a.z) * R / d } }
  }
  hiz() { return this.tutar || this.B.k > 81 ? 0 : 1 / 900 }
  hud() {
    const m = this.o.me, p = this.hedef || this.okYer, l = p ? mes(m, p) : 0, k = this.B.k; let ok = ''
    if (l > 2 && !this.tutar) { const t = wrap(this.o.bakis() - yon(m, p)); ok = '  ' + '↑↗→↘↓↙←↖'[(Math.round(t * 4 / PI) + 8) % 8] + ' ' + Math.ceil(l) + ' m' }
    return {a: AD[k - 76] + ok, b: this.metin || '', c: k < 82 ? `Etkisiz hale getirilen korsanlar: ${min(5, k - 76)}/5` : ''}
  }
  gorev() { return this.metin || AD[this.B.k - 76] }
  isYeri() { const p = this.hedef; return p && !this.tutar ? [[p.x, p.z, p.y + .09, .8]] : null }
  hedef70() { return this.isYeri() }

  /* ---------- duruşlar ---------- */
  // Yakalanan korsan: feneri yere bırakır, iki eliyle tuzağı zorlar.
  korsanPoz(c, J, k, t) {
    const b = c.q.f.adam.boy, i = c.i, f = c.fener
    if (!c.tuzakta) { if (!c.n) k[1] = 1; c.bat = 0; if (c.hal === 'gir' && i === 3) this.cok(J, .34, .5); return }
    const w = us(.95, 1.5, c.t), faz = (this.t / 4.3 + i * .21) % 1, zor = us(0, .12, faz) * us(.62, .45, faz), sl = sin(this.t * 15) * zor; c.cirp = zor
    const yer = [V(-.42, 0, .22), V(-.5, 0, -.34), V(-1.86, 0, .5), V(-.5, 0, -.3), V(-.62, 0, -.3)][i], dus = us(.9, 1.35, c.t)
    yer.y = (this.kumY(c.p.x, c.p.z) - c.p.y) + .01; f.position.lerp(yer, dus); k[1] = mix(1, .3, dus)
    const el = (v, kut, g = 1) => { for (const [a, s] of [[7, 1], [11, -1]]) uzan(J, a, V(v[0] * s, v[1], v[2]), V(s * kut[0], kut[1], kut[2]), w * g, true); k[0] = k[1] = w }
    if (i === 0) { egil(J, .10 * w + .05 * sl, .07 * sin(this.t * 3) * zor, .2); el([.27 + .03 * sl, 1.36 + .05 * sin(this.t * 9) * zor, .33], [1, -.7, -.3]); on(J, [5], new T.Quaternion().setFromEuler(new T.Euler(-.12 * w, .45 * sin(this.t * 1.3) * w, 0))) }
    else if (i === 1 || i === 4) { const don = i === 4 && this.durum === 'film' ? -.75 * us(1.6, 2.4, c.t) : 0, z = (i === 1 ? .49 : .475) / b; egil(J, .08 * w + .05 * sl, 0, .1); for (const [a, s] of [[7, 1], [11, -1]]) { const p = V(s * .21, (i === 1 ? 1.24 : 1.34) + .05 * s, z + .012 * sl); uzan(J, a, p, V(s, -.8, -.3), w, true); kavra(J, a, p, V(0, 1, 0), w) } k[0] = k[1] = w; on(J, [5], new T.Quaternion().setFromEuler(new T.Euler(0, don || .3 * sin(this.t * .9) * (1 - zor) * w, 0))) }
    else if (i === 2) {
      c.bat = .52 * us(1.05, 2.3, c.t)
      // Sırayla bir ayağını kurtarmaya uğraşır, kollarıyla dengesini arar.
      const s = this.t * 1.15, sol = max(0, sin(s)) ** 2, sag = max(0, -sin(s)) ** 2
      for (const [a, o, g] of [[14, 1, sol], [18, -1, sag]]) uzan(J, a, J.P[a + 2].clone().lerp(V(o * .17, .11 + .24 * g, .05 + .12 * g), w), V(o * .35, .2, 1), w)
      egil(J, .14 * w * (.5 + sol + sag), .15 * sin(s) * w, .5)
      for (const [a, o] of [[7, 1], [11, -1]]) uzan(J, a, V(o * (.58 - .1 * sin(s * 2 + o)), 1.16 + .22 * sin(s + o * .8), .16 + .14 * cos(s * 1.4 + o)), V(o * .2, -1, -.3), w, true); k[0] = k[1] = .2
    } else { this.cok(J, .34, w); egil(J, .12 * w + .03 * sl, 0, .1); for (const [a, o] of [[7, 1], [11, -1]]) { const p = V(o * .56, 1.12 + .05 * o, .2 + .02 * sl); yetis(J, [[a, p]], w * .5); yasla(J, a, p, V(o, 0, 0), V(0, .8, .5), w) } k[0] = k[1] = 0; on(J, [5], new T.Quaternion().setFromEuler(new T.Euler(-.05, .55 * sin(this.t * 1.1) * (1 - zor) * w, 0))) }
    if (c.konusur > this.t) on(J, [5], new T.Quaternion().setFromEuler(new T.Euler(.06 * sin(this.t * 7), .05 * sin(this.t * 4.3), 0)))
  }
  // Ayaklar yerinde kalır, gövde alçalır ve dizler öne bükülür.
  cok(J, h, w) { const A = J.P[16].clone(), B = J.P[20].clone(); for (const p of J.P) p.y -= h * w; uzan(J, 14, A, V(.25, .1, 1), 1); uzan(J, 18, B, V(-.25, .1, 1), 1) }
  kumPoz(J) {
    const h = this.durum, t = this.sure, m = this.o.me, e = this.eyl, yp = p => this.yerel9(p); this.yum9 = null; gulumse(m.who, 0)
    if (this.elde20) { const p = V(-.3, 1.12, .36); uzan(J, 11, p, V(-1, -.6, -.45), 1, true); elCevir(J, 11, V(0, 0, 1), V(1, 0, 0), 1); this.yum9 = [0, 1] }
    if (h === 'kavus') {
      gulumse(m.who, 1.5 * us(3, 4.5, t)); this.dizCok(J, this.kw || 0, .35); const sar = this.kSar || 0
      egil(J, .30 * sar + .02 * sar * sin(t * 2.2) - .13 * (this.sevinc18 || 0), 0, .15)
      if (sar > 0) { const [[l, ln], [r, rn]] = this.kSirt(.17, 1.02, .10 + .03 * sin(t * 2.2)); yetis(J, [[7, l], [11, r]], sar); yasla(J, 7, l, ln, V(-.35, 0, 1), sar); yasla(J, 11, r, rn, V(.35, 0, 1), sar); on(J, [5], new T.Quaternion().setFromAxisAngle(V(0, .3, 1).normalize(), .3 * sar)); this.yum9 = [.2, .2] }
      else if (this.kw > 0 && !(this.kOk > 0)) for (const [a, s] of [[7, 1], [11, -1]]) uzan(J, a, V(s * .24, .72, .42), V(s, -.4, -.3), this.kw, true)
      if (this.kOk > 0) this.oksa(J, this.kOk)
      return
    }
    if (h === 'acilis') return this.durusSoz(J, t - 11.6)
    if (h === 'son') { this.durusSoz(J, t - 5.6); return }
    if (!e || h !== 'film' && !this.tutar && !(this.iler > 0 && this.el19) && !['at', 'vur'].includes(e[0])) return
    const ad = e[0], p = e[1] && yp(e[1]), w = this.tutar ? us(0, .5, t) : us(0, .14, this.iler)
    if (ad === 'ip') {
      if (this.yuzT > 0) { const g = us(0, .6, this.yuzT); gulumse(m.who, 1.3 * g); this.dizCok(J, 1 - g, .25); return }
      const c = this.cekis || 0; this.dizCok(J, w, .25); egil(J, .30 - .24 * c, 0, .2); p.z -= .2 * c; p.y += .16 * c; const q = p.clone().add(V(.02, .1, -.03)); yetis(J, [[11, p], [7, q]], w); kavra(J, 11, p, V(0, 1, 0), w, V(1, 0, 0)); kavra(J, 7, q, V(0, 1, 0), w, V(-1, 0, 0)); this.yum9 = [1, 1]
    } else if (ad === 'yer') { const u = us(0, .25, this.iler); this.dizCok(J, u, .3); egil(J, .34 * u, 0, .25); for (const [a, s] of [[7, 1], [11, -1]]) uzan(J, a, V(s * .12, .17 + .05 * sin(this.t * 8 + s), min(.56, max(.34, p.z))), V(s * .8, -.3, -.2), u, true); this.yum9 = [.6, .6] }
    else if (ad === 'cin') { p.y += .03 * sin(this.t * 13); egil(J, .12 * w, 0, .1); yetis(J, [[11, p]], w); kavra(J, 11, p, V(0, 1, 0), w); this.yum9 = [0, 1] }
    else if (ad === 'al' || ad === 'as') { yetis(J, [[11, p]], w); uzan(J, 11, p, V(-1, -.4, -.2), w, true); this.yum9 = [0, .9] }
    else if (ad === 'it') { const z = max(.36, p.z - this.ficiR - .03); this.dizCok(J, .32 * w, .3); egil(J, .34 * w, 0, .3); const L = V(.17, p.y + .08, z), R = V(-.17, p.y + .08, z); yetis(J, [[7, L], [11, R]], w); yasla(J, 7, L, V(0, 0, 1), V(0, 1, .2), w); yasla(J, 11, R, V(0, 0, 1), V(0, 1, .2), w) }
    else if (ad === 'vur') { const u = this.t - (this.vurAn || -9); if (u < .5) { const g = sin(PI * u / .5); uzan(J, 11, V(-.17, 1.36, .24 + .28 * g), V(-1, -.5, -.3), us(0, .1, u) * us(.5, .4, u), true); this.yum9 = [0, 1.5] } }
    else if (ad === 'at') { const g = us(0, .5, this.ger || 0); egil(J, -.1 * g, 0, 0); uzan(J, 11, V(-.34, 1.6, -.2), V(-1, .1, -.6), g, true); uzan(J, 7, V(.2, 1.35, .5), V(1, -.5, -.3), g, true); this.yum9 = [-.3, 1] }
    else if (ad === 'kol') { const q = yp(this.kasaSap.getWorldPosition(V()).add(V(0, .0, 0))); this.dizCok(J, .42 * w, .2); egil(J, .26 * w, 0, .2); yetis(J, [[11, q]], w); kavra(J, 11, q, V(0, 1, 0), w); this.yum9 = [0, 1] }
    else if (ad === 'harita') {
      // Önce sandıktan alır, sonra iki eliyle açıp okur, sonunda katlayıp cebine koyar.
      const al = us(.1, .7, t), kal = us(.9, 1.6, t), son9 = this.sozS ? us(this.sozS + .1, this.sozS + .5, t) : 0, q = yp(this.haritaYer), h0 = V(-.23, q.y + .02, min(.55, q.z)), h1 = V(-.24, 1.2, .4), r = h0.lerp(h1, kal), l = V(.23, r.y, r.z)
      egil(J, .3 * al * (1 - kal) + .1 * kal, 0, kal ? -.5 * kal : .2); uzan(J, 11, r, V(-1, -.6, -.3), al * (1 - son9), true); uzan(J, 7, l, V(1, -.6, -.3), us(.6, 1.1, t) * (1 - son9), true); for (const [a, s, g] of [[11, -1, al], [7, 1, us(.6, 1.1, t)]]) elCevir(J, a, V(-s * .5, .35, .8), V(-s * .3, .8, -.4), g * (1 - son9)); this.yum9 = [.55, .55]
    }
  }
  durusSoz(J, t) { if (t < 0 || t > 6) return; const w = us(0, .5, t) * us(5, 4, t), m = this.o.me; if (this.durum === 'son') { gulumse(m.who, .9 * w); uzan(J, 11, V(-.36, 1.02, .3), V(-.9, -.6, -.4), w * .7, true); return } uzan(J, 11, V(-.16, 1.22 + .02 * sin(t * 3), .28), V(-1, -.6, -.2), w, true); elCevir(J, 11, V(.8, .5, .2), V(.1, 0, -1), w); this.yum9 = [0, 1.1] }
  kSirt(x, y, z) { const h = this.K.h, a = -this.o.me.yaw; return [1, -1].map(s => { const q = h.yuzey(x * s, y, z), p = h.nokta(q.d), n = h.nokta(q.dis).sub(p).normalize(); return [this.yerel9(p.addScaledVector(n, .012)), n.applyAxisAngle(V(0, 1, 0), a).negate()] }).sort((a, b) => b[0].x - a[0].x) }
  ciz9(dt, saat, mode, J, root) {
    super.ciz9(dt, saat, mode, J, root); if (!this.op) return
    const h = this.durum, m = this.o.me, e = this.elFener
    e.visible = !!this.elde20 && !!J
    if (e.visible) { e.position.copy(tutus(J, 11).p.applyMatrix4(root)); e.position.y -= e.boy - .006; e.rotation.set(.05 * sin(saat * 4) * min(1, m.v), m.yaw, 0) }
    const H = this.harita; H.visible = !this.haritaCep && this.kamp.visible
    if (h === 'harita' && J && root && this.sure > .55) { const w = us(.55, 1, this.sure), a = tutus(J, 7).p.applyMatrix4(root), b = tutus(J, 11).p.applyMatrix4(root), o = a.clone().add(b).multiplyScalar(.5); if (this.sure < 1.1) o.lerp(b, 1 - w); o.y += .05; H.position.lerpVectors(this.haritaYer, o, w); H.rotation.set(.85 * w, m.yaw + PI, 0, 'YXZ'); H.visible = !(this.sozS && this.sure > this.sozS + .35) }
    const k = this.B.k; this.muz = this.alarmli ? 'mz_aksiyon' : h === 'kavus' || h === 'son' ? 'mz_vefa' : k > 80 ? 'mz_sakin' : 'mz_gizli'; this.mG = this.sus19 ? .16 : .26
  }
  /* ---------- film kamerası ---------- */
  cekim20(n) { if (this.cekN !== n) { this.cekN = n; this.kamA = null; this.o.snap() } }
  // Hedefi açık gören ilk açı. Kaya, ağaç ya da çadırın içine düşen açı elenir.
  aciBul(b, yaw, r, y, acilar) { return this.kamA ||= (() => { let ilk; for (const o of [1, .78, 1.3]) for (const a of acilar) { const p = V(b.x + r * o * sin(yaw + a), b.y + y, b.z + r * o * cos(yaw + a)); p.y = max(p.y, this.kumY(p.x, p.z) + .5); ilk ||= p; if (!this.dolu(p.x, p.y, p.z) && !this.perde20({x: p.x, y: p.y - 1.6, z: p.z}, {x: b.x, y: b.y - 1.5, z: b.z})) return p } return ilk })() }
  /* kapalı tuzağın çemberleri: r verilirse geçici olarak küçülür */
  tuzakYol(i, r) { const q = this.tuzak[i]; q.engel[1] = r ?? [1.1, 1.32, 1.5, 1.3, 1.55][i]; if (i === 3) for (const z of [-.9, 1.5]) { const o = this.yer20(3, 0, z), d = this.duvar.find(d => mes(d[0], o) < .05 && d !== q.engel); if (d) d[1] = r ?? 1.25 } }
  kam(a, b, dik) {
    if (!this.op || !this.tutar) return super.kam(a, b, dik)
    this.filmOdak = null; this.yakinKamera = false
    const h = this.durum, t = this.sure, m = this.o.me, K = this.K, g = dik ? 16 : 0, bas = V(m.x, m.y + 1.42, m.z), yan = [.75, -.75, 1.2, -1.2, .4, -.4, 1.8, -1.8]
    if (h === 'acilis') {
      if (t < 3.4) { this.cekim20(1); const u = us(0, 3.8, t), p = this.nok(mix(-3, -1, u), mix(D - 16, D - 9.5, u)); a.set(p.x, this.merkez.y + mix(8.6, 3.4, u), p.z); b.copy(this.merkez); b.y += mix(.2, .9, u); return [58 + g, 4] }
      if (t < 8.2) { this.cekim20(2); const p = this.nok(...kampN(.02, 12.6)), u = us(3.4, 8.2, t); a.set(p.x, p.y + mix(1.9, 2.6, u), p.z); b.copy(this.merkez); b.y += .9; return [54 + g, 4] }
      if (t < 11.5) { this.cekim20(3); a.copy(this.kafes20.localToWorld(V(-.95 + .1 * (t - 8.2), .82, -2.1))); b.copy(this.kafes20.localToWorld(V(0, .46, -.2))); return [44 + g, 4] }
      this.cekim20(4); a.copy(this.aciBul(bas, m.yaw, 1.5, .02, yan)); b.copy(bas); return [40 + g, 4]
    }
    if (h === 'film') {
      const i = this.filmI, c = this.kor[i], o = this.T20(i, 0, 1.05, 0), A = this.tuzak[i].a
      if (this.yuzT > 0) { this.cekim20(5); a.copy(this.aciBul(bas.clone().add(V(0, -.05, 0)), m.yaw, 1.3, .05, yan)); b.copy(bas); return [40 + g, 5] }
      if (t < .92) { this.cekim20(1); const q = bas.clone(); q.y -= .7; a.copy(this.aciBul(q, A + PI, 1.9, .55, [1, -1, 1.5, -1.5, .6, -.6, 2])); b.copy(q); return [46 + g, 5] }
      if (t < 2.75) { this.cekim20(2); a.copy(this.aciBul(o, A + PI, 4.3, .75, [.5, -.5, .8, -.8, .2, 1.2, -1.2])); b.copy(o); return [52 + g, 5] }
      this.cekim20(3); const e = c.q.g.localToWorld(c.q.f.adam.goz()); e.y -= .1
      // Kapalı tuzağın içinden çekilir: bu çekimde tuzağın dış çemberi kamerayı itmez.
      if (i > 2) { this.tuzakYol(i, .01); a.copy(i === 3 ? this.T20(3, .22, 1.3, .85) : this.T20(4, .82, 1.78, -.66)); b.copy(e); return [(i === 3 ? 54 : 46) + g, 5] }
      (this.yzB ||= V()).lerp(e, this.kamA ? .12 : 1); a.copy(this.aciBul(e, c.yaw, [1.7, 1.75, 1.9][i], i === 1 ? -.36 : .06, i === 1 ? [.03, -.03, .4, -.4] : [.3, -.3, .5, -.5, .1, .8, -.8])); b.copy(this.yzB); return [40 + g, 5]
    }
    if (h === 'yakala') { b.copy(bas); a.copy(this.kamA ||= this.aciBul(bas, m.yaw + PI, 3.4, .8, yan)); return [56 + g, 5] }
    if (h === 'kapi') { this.cekim20(1); a.copy(this.kafes20.localToWorld(V(-2.2, 1.45, -2.3))); b.copy(this.kafes20.localToWorld(V(.1, .62, -.8))); return [50 + g, 5] }
    if (h === 'kavus') {
      const P = this.kvP || m, q = (i, y, z) => { const yn = yon(P, this.kopYer), s = sin(yn), c = cos(yn); return V(P.x + c * i + s * z, P.y + y, P.z - s * i + c * z) }
      if (t < 3.9) { this.cekim20(1); a.copy(q(-2.0, 1.3, .7)); b.copy(q(0, .5, 1.1)); return [52 + g, 4] }
      if (t < 8.2) { this.cekim20(2); a.copy(q(-1.8, 1.05, .1)); b.copy(q(0, .74, .3)); return [44 + g, 4] }
      this.cekim20(3); a.copy(q(-1.6, 1.12, .75)); b.copy(q(0, .84, .25)); return [42 + g, 4]
    }
    if (h === 'harita') {
      if (t < 1.1) { this.cekim20(1); const q = bas.clone(); q.y -= .45; a.copy(this.aciBul(q, m.yaw, 1.7, .5, [1.3, -1.3, 1, -1])); b.copy(q); return [48 + g, 4] }
      if (t < 4.4) { this.cekim20(2); const s = sin(m.yaw), c = cos(m.yaw); a.set(m.x - .34 * c - .3 * s, m.y + 1.86, m.z + .34 * s - .3 * c); b.set(m.x + .5 * s, m.y + 1.18, m.z + .5 * c); return [50 + g, 6] }
      this.cekim20(3); const q = bas.clone(); q.y -= .22; a.copy(this.aciBul(q, m.yaw, 1.65, .1, yan)); b.copy(q); return [44 + g, 4]
    }
    /* final */ const yw = ESIK20.oyuncu[3], s = sin(yw), c = cos(yw), P = V(ESIK20.oyuncu[0], m.y, ESIK20.oyuncu[2]), q = (i, y, z) => V(P.x + c * i + s * z, P.y + y, P.z - s * i + c * z)
    if (t < 5.4) { this.cekim20(1); a.copy(q(-.25, 1.95, -2.5 + .1 * t)); b.copy(q(.9, 1.2, 26)); return [50 + g, 4] }
    if (t < 9) { this.cekim20(2); a.copy(q(-1.0, 1.42, 2.05)); b.copy(q(.25, 1.14, 0)); return [44 + g, 4] }
    this.cekim20(3); const u = us(8.6, 18, t); a.copy(q(mix(.4, .1, u), mix(1.9, 4.6, u), mix(-2.6, -9.5, u))); b.copy(q(.4, mix(1.3, 2.6, u), 30)); return [mix(50, 46, u) + g, 3]
  }
  kapat() { this.guc?.remove(); super.kapat() }
}
for (let k = 76; k <= 82; k++) sahneEkle(k, Operasyon)
