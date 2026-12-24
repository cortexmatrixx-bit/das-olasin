// Seviye başı tanıtımı: ne yapılacağını, nereye gidileceğini ve parlayan taşların ne olduğunu kısa çekimlerle gösterir.
import { clamp } from './dunya.js';
const mix = (a, b, t) => a + (b - a) * t, us = t => t * t * (3 - 2 * t);
/* her satır bir çekim. Sayılar o parçanın başladığı an (sn); ses eklenince kayda göre ayarlanır (ses: 'dosya adı') */
export const TANIT = {
  /* ilk çekim sessiz: kaydın başı zirvede bekleyen anayı anlatıyordu. Kayda gir saniyesinde, kay kadar ileriden girilir */
  1: { ses: 'hik1', gir: 4.7, kay: .99, son: 15.11, satir: [
    [[0, 'Anan bu dağdan geçmiş.'], [2.2, 'Zirveye çık, izini bul.']],
    [[4.8, 'Göğsü parlayan taşlar, senden önce taş olmuş insanlar.'], [9.1, 'Kalpleri hâlâ atıyor.']],
    [[11.01, 'Yanına git, kalbini al.'], [13.05, 'Canın dolar, taşın geriler.']]] },
  2: { ses: 'hik2', son: 13.6, satir: [
    [[0, 'Aşağıda köyün var.'], [1.52, 'Bu sefer inmen lazım, evler orada.']],
    [[4.08, 'Göğsü parlayanlar taş olmuş insanlar.'], [6.93, 'Su dök, uyansınlar. Uyanan sana can verir.']],
    [[10.42, 'Şimdi zirvedesin.'], [11.84, 'Dağ çökmeden köye yetiş!']]] },
  3: { ses: 'hik3', son: 14.5, satir: [
    [[0, 'Ananın ilacı, zirvede açan kardelen.']],
    [[3.12, 'Kırmızı bezli direklerin dibinde ocak var.'], [5.92, 'Yak, başında ısın, buzun çözülür.']],
    [[8.9, 'Göğsü parlayan donmuşların kalbi hâlâ sıcak.'], [12.46, 'Kalbini al, canın dolsun.']]] },
  4: { ses: 'hik4', son: 23, satir: [
    [[0, 'Köyün suyu kurudu.'], [1.84, 'Pınar, çölün öbür ucunda.']],
    [[4.05, 'Kumda durma, batarsın.'], [5.94, 'Yolda kuyular var. Su iç, üstündeki kum dökülsün.']],
    [[9.58, 'Fırtına bastırınca bir kayanın arkasına sığın.'], [12.54, 'Hortumdan uzak dur.']],
    [[14.1, 'Pınardan köye yol bu, kuyular da üstünde.'], [19.6, 'Sen buradasın. Pınar çölün öbür ucunda!']]] },
  5: { ses: 'hik5', son: 10.9, satir: [
    [[0, 'Dağ uyandı.'], [1.38, 'Yer yarılıyor, lav yükseliyor.']],
    [[3.69, 'Köy yanmadan ananı sırtına al, zirveye taşı.']],
    [[6.66, 'Çatlak açılmadan önce yer kızarır.'], [8.94, 'Görünce zıpla, üstünde durma.']]] },
  6: { son: 11, satir: [
    [[0, 'Bu dağın sonu yok.'], [1.8, 'Zirveye varınca üstünde yenisi başlar.']],
    [[5, 'Her dağ bir öncekinden zor.'], [7.4, 'Taş olana kadar kaç metre çıkarsan, puanın o.']]] },
};
/* hedefe en açık bakan yön: arada toprak, taş ya da ağaç olmasın */
function aci(W, agac, o, R, h, on = null, kendi = null) {
  let b = 1e9, a = 0; for (let i = 0; i < 24; i++) {
    const q = i * .2618, x = Math.sin(q), z = Math.cos(q); let c = on === null ? 0 : (1 - Math.cos(q - on)) * 1.6;
    for (let t = .2; t <= 1.01; t += .2) c += 6 * Math.max(0, W.h(o.x + x * R * t, o.z + z * R * t) + .35 - (o.y + h * t));
    for (const l of [W.st, agac]) for (const s of l) { if (s === kendi) continue; const dx = s.x - o.x, dz = s.z - o.z, t = dx * x + dz * z, e = Math.abs(dx * z - dz * x); if (t > -.3 && t < R + 1 && e < 1.1) c += 1.6 - e }
    if (c < b) { b = c; a = q }
  } return [a, b];
}
/* seviyenin çekimleri: (u 0..1, v1 kamera, v2 bakılan yer, dik ekran mı) => görüş açısı. odak: ışık ve çimen nereye toplansın */
export function cekimler(n, { W, me, s2, s3, s4, s5 }) {
  const agac = n === 3 ? s3.agac : [], P = W.peak, yaw = W.ev.yaw, S = [];
  const kisi = () => { /* yüzü en iyi görünen parlayan taş */
    let b = 1e9, s = null, a = 0; for (const q of W.st) if (q.heart && q.y > 2) { const [A, c] = aci(W, agac, q, 3.4, 1.2, q.yaw, q); if (c < b) { b = c; s = q; a = A } } if (!s) return null;
    const cek = (r0, r1, d) => ({ odak: s, f(u, v1, v2, dik) { const R = mix(r0, r1, us(u)) * (dik ? 1.25 : 1), q = a + d + u * .16, k = s.k || 1; v1.set(s.x + Math.sin(q) * R, 0, s.z + Math.cos(q) * R); v1.y = Math.max(s.y + 1.25 * k, W.h(v1.x, v1.z) + .4); v2.set(s.x, s.y + 1.0 * k, s.z); return 46 } }); return [cek(3.7, 2.9, -.08), cek(2.6, 1.9, .08)];
  };
  if (n === 1 || n === 6) {
    S.push({ f(u, v1, v2, dik) { const e = us(clamp((u - .12) / .88)), R = mix(13, dik ? 108 : 84, e), a = yaw + .35 - u * .25; v1.set(P.x + Math.sin(a) * R, 0, P.z + Math.cos(a) * R); v1.y = Math.max(mix(P.h + 3.2, P.h * .8, e), W.h(v1.x, v1.z) + 1); v2.set(P.x * (1 - e), mix(P.h + 1.4, P.h * .52, e), P.z * (1 - e)); return 50 } });
    const k = kisi(); if (k) S.push(k[0], k[1]);
  } else if (n === 2) {
    const C = s2.C, d = Math.atan2(P.x - C.x, P.z - C.z), koy = (R, h, v1, v2) => { v1.set(C.x + Math.sin(d + .3) * R, 0, C.z + Math.cos(d + .3) * R); v1.y = Math.max(s2.y + h, W.h(v1.x, v1.z) + 1.6); v2.set(C.x, s2.y + 1.2, C.z) };
    S.push({ odak: { x: C.x, y: s2.y, z: C.z }, f(u, v1, v2, dik) { koy(mix(19, 13.5, us(u)) * (dik ? 1.25 : 1), mix(7.5, 5, us(u)), v1, v2); return dik ? 62 : 52 } });
    const k = kisi(); if (k) S.push(k[0]);
    S.push({ f(u, v1, v2) { /* köyden zirveye, oyuncuya uçuş */
      const e = us(clamp(u / .8)), a1 = yaw - .45, x1 = me.x + Math.sin(a1) * 7, z1 = me.z + Math.cos(a1) * 7, a0 = Math.atan2(C.x, C.z), r0 = Math.hypot(C.x, C.z) + 8, b1 = Math.atan2(x1, z1), r1 = Math.hypot(x1, z1), a = a0 + Math.atan2(Math.sin(b1 - a0), Math.cos(b1 - a0)) * e, R = mix(r0, r1, e) + 26 * Math.sin(Math.PI * e); v1.set(Math.sin(a) * R, 0, Math.cos(a) * R); v1.y = Math.max(mix(s2.y + 9, me.y + 2.4, e) + 8 * Math.sin(Math.PI * e), W.h(v1.x, v1.z) + 1.4); v2.set(mix(P.x * .4, me.x, e), mix(P.h * .55, me.y + 1.2, e), mix(P.z * .4, me.z, e)); return 54 } });
  } else if (n === 4) { /* pınar, kuyu, hortum */
    const p = s4.pin, y = s4.yarik + Math.PI; S.push({ odak: p, f(u, v1, v2, dik) { const e = us(u), R = mix(11, 6.4, e) * (dik ? 1.3 : 1), q = y + .5 - u * .3; v1.set(p.x + Math.sin(q) * R, 0, p.z + Math.cos(q) * R); v1.y = Math.max(p.y + mix(4.2, 2.2, e), W.h(v1.x, v1.z) + .6); v2.set(s4.tik.x, p.y + .9, s4.tik.z); return 52 } });
    let k = s4.kuyu[0], ka = 0, b = 1e9; for (const q of s4.kuyu) { const [A, c] = aci(W, s4.kaya, q, 5, 1.6); if (c < b) { b = c; k = q; ka = A } } S.push({ odak: k, f(u, v1, v2, dik) { const R = mix(6, 4.4, us(u)) * (dik ? 1.25 : 1), q = ka - .12 + u * .24; v1.set(k.x + Math.sin(q) * R, 0, k.z + Math.cos(q) * R); v1.y = Math.max(k.y + 1.9, W.h(v1.x, v1.z) + .5); v2.set(k.x, k.y + 1.35, k.z); return 52 } });
    const h = s4.hortum[1]; S.push({ odak: { x: h.cx, y: W.h(h.cx, h.cz), z: h.cz }, f(u, v1, v2, dik) { const R = dik ? 22 : 18, q = -1.9 + u * .25; v1.set(h.cx + Math.sin(q) * R, 0, h.cz + Math.cos(q) * R); v1.y = Math.max(W.h(h.cx, h.cz) + 2.6, W.h(v1.x, v1.z) + 1.5); v2.set(mix(h.cx, h.x, .6), W.h(h.cx, h.cz) + 3.4, mix(h.cz, h.z, .6)); return 58 } });
    /* pınardan başlayıp yolu geriye, oyuncuya kadar izleyen uçuş */
    const Y = s4.yol, M = Y.length - 1, orta = (e, w = 14) => { let x = 0, z = 0, n = 0; for (let i = -w; i <= w; i++) { const p = Y[Math.max(0, Math.min(M, Math.round(M * (1 - e)) + i))]; x += p[0]; z += p[1]; n++ } return [x / n, z / n] }, my = W.h(me.x, me.z);
    S.push({ f(u, v1, v2, dik) {
      const e = us(clamp(u / .68)), s = us(clamp((u - .56) / .34)), yan = 24 * Math.sin(Math.PI * s), s1 = us(clamp(s * 2)), s2_ = us(clamp(s * 2 - 1)), [x, z] = orta(e), g = orta(Math.min(1, e + .16)), h = W.h(x, z), k = dik ? 1.3 : 1, dx = p.x - me.x, dz = p.z - me.z, l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;
      /* yolda: arkadan yukarıdan. Sonda: oyuncunun arkasından pınara bakar */
      v1.set(mix(x + ux * 15 * k - uz * 9, me.x - ux * 13 * k - uz * 2.5, s) - uz * yan, 0, mix(z + uz * 15 * k + ux * 9, me.z - uz * 13 * k + ux * 2.5, s) + ux * yan); v1.y = Math.max(mix(h + 15 * k, my + 9 * k, s) , W.h(v1.x, v1.z) + 2.5); v2.set(mix(mix(g[0], me.x, s1), me.x + ux * 9, s2_), mix(h + 1, my + 1.2, s1), mix(mix(g[1], me.z, s1), me.z + uz * 9, s2_)); return dik ? 64 : 56 } });
  } else if (n === 5) { /* lav, köyden zirveye yol, yarık */
    const C = s2.C, d = Math.atan2(C.x, C.z); S.push({ odak: { x: C.x, y: s2.y, z: C.z }, f(u, v1, v2, dik) { const e = us(u), R = mix(24, 17, e), q = d + .55 - u * .35; v1.set(C.x + Math.sin(q) * R, 0, C.z + Math.cos(q) * R); v1.y = Math.max(s5.lavY + mix(1.6, 4, e), W.h(v1.x, v1.z) + 1); v2.set(C.x * .8, s2.y + mix(2, 4, e), C.z * .8); return dik ? 66 : 56 } });
    S.push({ f(u, v1, v2, dik) { const e = us(u), R = mix(dik ? 110 : 92, dik ? 98 : 80, e), q = d - .5 + u * .3; v1.set(Math.sin(q) * R, 0, Math.cos(q) * R); v1.y = Math.max(P.h * mix(.5, .8, e), W.h(v1.x, v1.z) + 2); v2.set(P.x * .5, P.h * .55, P.z * .5); return 50 } });
    const Y = s5.yol, i = Math.min(Y.length - 6, 34), [x, z] = Y[i], o = { x, z, y: W.h(x, z) }, [a] = aci(W, [], o, 6, 2.4); let ac = false; S.push({ odak: o, f(u, v1, v2, dik) { if (!ac && u > .04) { ac = true; s5.yarikAc(x, z, Y[i + 1][0] - Y[i - 1][0], Y[i + 1][1] - Y[i - 1][1]) } const R = mix(6.6, 5.4, us(u)) * (dik ? 1.25 : 1), q = a + u * .15; v1.set(x + Math.sin(q) * R, 0, z + Math.cos(q) * R); v1.y = Math.max(o.y + 2.3, W.h(v1.x, v1.z) + .6); v2.set(x, o.y + .5, z); return 54 } });
  } else {
    const c = s3.cicekYer, [a] = aci(W, agac, c, 3.2, .9); S.push({ f(u, v1, v2, dik) { const R = mix(3.4, 1.7, us(u)) * (dik ? 1.2 : 1), q = a + u * .25; v1.set(c.x + Math.sin(q) * R, 0, c.z + Math.cos(q) * R); v1.y = Math.max(c.y + mix(1.1, .6, us(u)), W.h(v1.x, v1.z) + .3); v2.set(c.x, c.y + .3, c.z); return 44 } });
    let o = null, oa = 0, b = 1e9; for (const q of s3.ocak.slice(0, -1)) { const [A, k] = aci(W, agac, q, 4.6, 1.5); if (k < b) { b = k; o = q; oa = A } }
    S.push({ odak: o, yak: o, f(u, v1, v2, dik) { const R = mix(5, 3.7, us(u)) * (dik ? 1.25 : 1), q = oa - .1 + u * .2; v1.set(o.x + Math.sin(q) * R, 0, o.z + Math.cos(q) * R); v1.y = Math.max(o.y + 1.7, W.h(v1.x, v1.z) + .4); v2.set(o.x, o.y + 1.0, o.z); return 50 } });
    const k = kisi(); if (k) S.push(k[0]);
  }
  return S;
}
