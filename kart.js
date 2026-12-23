// Paylaşım kartı: oyundan çekilen kare + metre + "Daş oldum, sıra sende"
export async function kartCiz(src, w, h, o) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w; c.height = h; await document.fonts?.ready; x.drawImage(src, 0, 0, w, h);
  let g = x.createLinearGradient(0, h * .5, 0, h); g.addColorStop(0, '#05090e00'); g.addColorStop(.55, '#05090ecc'); g.addColorStop(1, '#05090ef5'); x.fillStyle = g; x.fillRect(0, h * .5, w, h * .5); g = x.createLinearGradient(0, 0, 0, h * .2); g.addColorStop(0, '#05090ecc'); g.addColorStop(1, '#05090e00'); x.fillStyle = g; x.fillRect(0, 0, w, h * .2);
  const F = (px, d) => x.font = d ? `400 ${px}px "Dela Gothic One",Impact,sans-serif` : `600 ${px}px "Sofia Sans",system-ui,sans-serif`, sig = (t, px, d, m) => { F(px, d); while (x.measureText(t).width > m && px > 20) F(px -= 2, d) }, M = 72, tr = n => n.toLocaleString('tr', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  x.textBaseline = 'alphabetic'; x.fillStyle = '#f4efe8'; F(46, true); x.fillText('Daş Olasın', M, 108); x.textAlign = 'right'; F(32); x.fillText(o.king ? 'Atkım zirvede' : `Dağ ${tr(o.dag)} m`, w - M, 104); x.textAlign = 'left';
  let y = h - 82; x.fillStyle = '#ffd27a'; const sz = o.king ? 'Anam affetti, sıra sende' : 'Daş oldum, sıra sende'; sig(sz, 66, true, w - 2 * M); x.fillText(sz, M, y); y -= 96;
  if (o.soz) { x.fillStyle = '#f4efe8'; sig(`“${o.soz}”`, 42, false, w - 2 * M); x.fillText(`“${o.soz}”`, M, y); y -= 72 }
  x.fillStyle = '#f4efe8'; F(150, true); const t = tr(o.h); x.fillText(t, M, y); const l = x.measureText(t).width; F(60, true); x.fillText('m', M + l + 18, y); if (o.ad) { sig(o.ad, 44, false, w - 2 * M - l - 140); x.textAlign = 'right'; x.fillText(o.ad, w - M, y); x.textAlign = 'left' }
  return new Promise(r => c.toBlob(r, 'image/jpeg', .92));
}
