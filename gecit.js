// Bölüm geçişleri. Yüzde, biten işlerin ağırlığıdır. Saatle dolmaz.
const el = id => document.getElementById(id)
export const nefes = () => document.hidden ? Promise.resolve() :
  new Promise(ok => requestAnimationFrame(() => setTimeout(ok, 0)))

export function dolum(kutu, sayi) {
  const n = Math.min(100, Math.max(0, Math.round(sayi)))
  kutu.style.setProperty('--yuzde', n + '%')
  kutu.setAttribute('aria-valuenow', n)
}
let no = 0
export function gecit(b, ad, alt) {
  const yol = el('gecit'), bar = el('gBar'), sira = ++no
  el('gBol').textContent = b + '. BÖLÜM'
  el('gAd').textContent = ad
  el('gAlt').textContent = ad === alt ? '' : alt
  yol.hidden = false
  let son = 0
  function ilerle(n) {
    if (sira !== no) return
    son = Math.max(son, Math.round(n))
    dolum(bar, son)
    el('gSayi').textContent = '%' + son
  }
  ilerle(4)
  function kapat() {
    if (no === sira) yol.hidden = true
  }
  function tamam() {
    ilerle(100)
    setTimeout(kapat, 480)
  }
  return {ilerle, tamam, kapat, gecerli: () => no === sira}
}
