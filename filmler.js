// Bölümlerin filmleri. Alanlar hikaye.js'in başında anlatılır.
/* 2. bölümün sonu: Tanrı misafiri */
export const EV_FILMI = [
  { ad: 'e0{k}-aksam', sn: 3.8, yazi: [[.5, 'Güneş batıyor, çöle akşam iniyor.', 'dis']], kam: [.44, .5, 1.02, .52, .48, 1.16] },
  { ad: 'e1{k}-kapi', sn: 3.3, ses: 'ad1', bas: 1.35, yazi: [[0, 'Hoş geldin, buyur.', 'adam']], kam: [.5, .5, 1.02, .56, .46, 1.24], gur: [['kapi_ac', .9, .1]] },
  { ad: 'e2{k}-misafir', sn: 3.2, ses: '{k}1', bas: .4, yazi: [[0, 'Tanrı misafiri kabul eder misin?', 'evlat']], kam: [.52, .5, 1.03, .56, .40, 1.26] },
  { ad: 'e3-buyur', sn: 2.5, ses: 'ad2', bas: .4, yazi: [[0, 'Geç, buyur içeri.', 'adam']], kam: [.48, .46, 1.16, .5, .5, 1.03], gur: [['adim_tas0', .35, 1.9]] },
  { ad: 'e4{k}-sofra', sn: 4.2, yazi: [], kam: [.5, .56, 1.03, .42, .54, 1.30], gur: [['sofra', .9, .3]] },
  { ad: 'e5{k}-lokma', sn: 3.4, ses: '{k}2', bas: .45, yazi: [[0, 'Yalnız et on numara!', 'evlat']], kam: [.5, .5, 1.03, .44, .38, 1.28] },
  { ad: 'e6-demi', sn: 4.35, ses: 'ad3', bas: .35, yazi: [[0, 'Demi?', 'adam'], [1.5, 'Biz kuzudan başka yemeyiz yeğenim.', 'adam']], kam: [.5, .5, 1.03, .54, .36, 1.24], gur: [['sofra', .3, .2]] },
  { ad: 'e7-adam', sn: 5.4, ses: 'ad4', bas: .3, yazi: [[0, 'Bazıları bunun koktuğunu söyler…', 'adam'], [2.02, 'ama yenecek et de kuzu etidir.', 'adam']], kam: [.5, .5, 1.03, .5, .30, 1.34] },
  { ad: 'e8{k}-gece', sn: 5.6, ses: 'ad5', bas: .5, yazi: [[0, 'Gece vakti yola çıkılmaz yeğenim.', 'adam'], [2.12, 'Yatağın hazır, sabah ola hayrola.', 'adam']], kam: [.5, .5, 1.03, .58, .42, 1.22] },
  { ad: 'e9{k}-uyku', sn: 5, yazi: [], kam: [.42, .42, 1.06, .60, .66, 1.36], gur: [['kapi_ac', .25, .1, 1.1]] }];
/* 3. bölümün açılışı: Yolcu Yolunda Gerek */
/* 3. bölümün sabahı: ev sahibi orman yolunu gösterir, helalleşirler (sesler b3_) */
export const YOL_FILMI = [
  { ad: 'k1{k}-kapi', sn: 6.7, ses: 'e1', bas: .55, yazi: [[0, 'Şu ormanın içinden eski bir yol geçer yeğenim.', 'adam'], [3.28, 'Sis basarsa ağaçlardaki çentiklere bak.', 'adam']], kam: [.40, .5, 1.05, .30, .45, 1.24], gur: [['kapi_ac', .4, 0], ['kus0', .4, .4]] },
  { ad: 'k2{k}-helal', sn: 2.75, ses: '{k}1', bas: .2, yazi: [[0, 'Eyvallah amca. Hakkını helal et.', 'evlat']], kam: [.5, .5, 1.03, .5, .42, 1.18] },
  { ad: 'y1{k}-sabah', sn: 4, ses: 'e2', bas: .25, yazi: [[0, 'Helal olsun.', 'adam'], [1.3, 'Yolun açık olsun.', 'adam']], kam: [.62, .5, 1.2, .5, .5, 1.03], gur: [['adim_tas1', .3, .9], ['adim_tas2', .3, 1.5], ['adim_tas0', .3, 2.1], ['kus1', .35, 2.7]] },
  { ad: 'k3{k}-orman', sn: 4.8, yazi: [], kam: [.5, .62, 1.24, .5, .5, 1.02], gur: [...[0, 1, 2, 3, 4, 5].map(i => ['adim_top' + i % 4, .4 - i * .03, .3 + i * .6]), ['kus0', .3, 1.2], ['o_gicirti', .25, 3.4]] },
  { ad: 'k4{k}-tabela', sn: 4.6, yazi: [], kam: [.5, .5, 1.03, .66, .5, 1.28], gur: [['adim_ot0', .35, .2], ['adim_ot2', .3, .8], ['o_gicirti', .5, 1.7], ['o_geyik', .15, 3.2]] }];

/* mağaranın çıkışı: yaşlı yolcuyla karşılaşma */
export const TANIS_FILMI = [
  { ad: 'k5-yasli', sn: 3.1, ses: 'y1', bas: 1.3, yazi: [[0, 'Kim var orada?', 'adam']], kam: [.5, .5, 1.03, .48, .36, 1.3], gur: [['o_baston', .8, .2], ['o_baston', .7, .8]] },
  { ad: 'k6{k}-fener', sn: 2.7, ses: '{k}2', bas: .3, yazi: [[0, 'Korkma amca,', 'evlat'], [1.05, 'ben de yolcuyum.', 'evlat']], kam: [.5, .5, 1.03, .5, .4, 1.16] },
  { ad: 'k7{k}-kaya', sn: 3.7, ses: 'y2', bas: .3, yazi: [[0, 'Yolumu kaybettim evlat. Çantam da gitti.', 'adam']], kam: [.5, .5, 1.02, .62, .48, 1.22] },
  { ad: 'k6{k}-fener', sn: 2.5, ses: '{k}3', bas: .25, yazi: [[0, 'Sen otur, ben bulurum.', 'evlat']], kam: [.5, .38, 1.28, .5, .42, 1.12], gur: [['adim_ot1', .35, 1.7], ['adim_ot3', .35, 2.2]] }];

/* 3. bölümün sonu: kulenin tepesi, çalan çan, hanın anahtarı. Son söz yalnız yazıyla */
export const KOY_FILMI = [
  { ad: 'k8{k}-kule', sn: 4, ses: 'y5', bas: .9, yazi: [[0, 'Şu gördüğün köy yıllardır bomboş.', 'adam']], kam: [.45, .55, 1.03, .66, .5, 1.24] },
  { ad: 'k9-koy', sn: 6.2, yazi: [], kam: [.5, .6, 1.03, .5, .36, 1.5], gur: [['o_can', .85, .9], ['o_can', .9, 2.9], ['o_can', .95, 4.9]] },
  { ad: 'k10-saskin', sn: 3.9, ses: 'y6', bas: .4, yazi: [[0, 'Olamaz.', 'adam'], [1.2, 'O çanı çalacak kimse kalmadı ki.', 'adam']], kam: [.5, .45, 1.03, .5, .34, 1.26] },
  { ad: 'k11{k}-evlat', sn: 2.9, ses: '{k}5', bas: .35, yazi: [[0, 'Belki anam oradadır.', 'evlat'], [1.25, 'Ben gidiyorum.', 'evlat']], kam: [.45, .45, 1.03, .48, .36, 1.18] },
  { ad: 'k12{k}-anahtar', sn: 3.9, ses: 'y7', bas: .5, yazi: [[0, 'Al bunu.', 'adam'], [.9, 'Köydeki eski hanın anahtarı.', 'adam']], kam: [.5, .5, 1.03, .5, .6, 1.4], gur: [['o_anahtar', .7, .15], ['o_anahtar', .4, 2.9]] },
  { ad: 'k13{k}-yol', sn: 5.6, yazi: [], kam: [.42, .62, 1.24, .5, .5, 1.02], gur: [...[0, 1, 2, 3, 4, 5].map(i => ['adim_top' + i % 4, .4 - i * .04, .4 + i * .62]), ['o_can', .5, 1.6]] },
  { ad: 'k14-can', sn: 5.4, yazi: [[1, 'Çan sustu.', 'dis'], [2.5, 'Ama ipi hâlâ sallanıyordu.', 'dis']], kam: [.5, .28, 1.3, .56, .62, 1.26], gur: [['o_gicirti', .45, .9], ['o_gicirti', .35, 3.2, .85]] },
  { ad: 'k15-kara', sn: 3.8, yazi: [[.5, '4. Bölüm: Üç Başlı Yılan', 'dis']], kam: [.5, .5, 1, .5, .5, 1], gur: [['o_can', .3, .8]] }];

/* 4. bölüm: ışığı yanan evdeki aile. Kız oyuncunun kaydı (b4_w1, b4_w2) gelmedi, o zamana kadar onunki yalnız alt yazı. {hitap} kız oyuncuda Abla, oğlanda Amca */
export const AILE_FILMI = [
  { ad: 'f1{k}-kapi', sn: 4.3, ses: 'b1', bas: .8, yazi: [[0, 'Hoş geldin. Dışarısı soğuk, geç içeri.', 'adam']], kam: [.5, .5, 1.02, .52, .44, 1.2], gur: [['kapi_ac', .9, .1]] },
  { ad: 'f2{k}-sofra', sn: 4.6, ses: '{k}1', bas: 1, yazi: [[0, 'Uzun yoldan geliyorum. Anamı arıyorum.', 'evlat']], kam: [.5, .5, 1.03, .46, .46, 1.2], gur: [['d_tabak', .7, .2], ['d_ocak', .5, .1]] },
  { ad: 'f3{k}-baba', sn: 4.9, ses: 'b2', bas: .5, yazi: [[0, 'Yolun uzun belli. Önce karnını doyur, biraz dinlen.', 'adam']], kam: [.5, .5, 1.03, .5, .38, 1.24], gur: [['d_ocak', .4, .1]] },
  { ad: 'f4{k}-emanet', sn: 7, ses: 'b3', bas: .5, yazi: [[0, 'Al şu feneri, karanlıkta lazım olur.', 'adam'], [2.45, 'Bu kılıç da yanında dursun. Taş geçit tekin değildir.', 'adam']], kam: [.5, .5, 1.03, .5, .56, 1.3], gur: [['o_cakmak', .5, .9], ['d_cek', .4, 2.5]] },
  { ad: 'f5{k}-kolye', sn: 6.4, ses: 'd{k}', bas: .8, yazi: [[0, '{hitap}! Bunu sana vermek istiyoruz. Al, sana uğur getirsin!', 'kiz']], kam: [.5, .5, 1.02, .5, .42, 1.14], gur: [['adim_top0', .4, 0], ['adim_top1', .4, .22], ['adim_top2', .4, .44], ['d_kolye', .5, 5.5]] },
  { ad: 'f6{k}-veda', sn: 5.8, ses: '{k}2', bas: .7, yazi: [[0, 'Çok teşekkür ederim. Bunu hep saklayacağım.', 'evlat']], kam: [.5, .5, 1.24, .5, .5, 1.02], gur: [['adim_top3', .3, 3.6], ['adim_top1', .28, 4.2], ['adim_top2', .24, 4.8]] }];
