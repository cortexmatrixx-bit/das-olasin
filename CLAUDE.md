# Daş Olasın: proje hafızası

Three.js ile yazılmış 3B tarayıcı oyunu. Derleme yok: `index.html` + ES modülleri doğrudan çalışır, three `lib/` içindedir.
Bu depo herkese açık: buraya şifre, anahtar, e-posta, özel bağlantı yazma.
Ayrıntı proje notlarındadır (`/channel_private/`, aşağıda "not:" ile gösterilir). Bu dosya kısa kalsın, notları buraya kopyalama.

## Çalışma kuralları
- Yalnız işle ilgili dosyayı oku. `oyun.js` 230 KB: bütününü açma, `grep -n` ile yerini bul (satırlar uzun, `cut -c1-250` kullan).
- Küçük, hedefli değişiklik. Yeni mimari, yeni kütüphane, çalışan sistemi baştan yazma yok. Kalite, özellik ve test eksilmez.
- Yalnız değişikliğin etkilediği yeri dene. Uzun plan ve açıklama yok.
- Bilmediğin dosyanın görevini tahmin etme, ilk satırlarındaki açıklamaya bak.
- İş bitince burada değişen satırı güncelle. Rapor: yapılan işlem, değişen dosyalar, test sonucu, kalan sorun.

## Mimari
- **Ortak motor `oyun.js`**: döngü (`step`, `draw`), yürüme ve tırmanma (`stepMe`), taşlaşma (`me.petr`), kamera, menü, ekran modu (`mode`), bölüm geçişi, kayıt. Her şey buradan bağlanır.
- **`sev` numarası**: 1-5 eski seviyeler, 6 Sonsuz Dağ, 7 yarış (çok oyunculu), 8 = 2. bölüm, 9 = 3. bölüm ve sonrası (sahne numarası `k` ile ayrılır).
- **Bölüm sahneleri**: `bolum3.js` içindeki `Yolcu` yönetir, bellekte tek sahne durur. Bölüm dosyası `sahneEkle(k, Sınıf)` ile kaydolur, `yukleN` ile kaynaklarını yükler.
- **Kayıt**: localStorage, anahtar `das-olasin-v3` (`dunya.js` `store`). `cfg.hik` = {bit: biten son bölüm, b: sıradaki, k: aşama, var}, `cfg.env` = eşyalar, `cfg.sev` = eski seviyeler.
- **Çok oyunculu**: `oda.js` Supabase Realtime (tablo yok) + WebRTC, `yaris.js` tur ve skor, `sohbet.js` sesli konuşma (odada V mikrofon, kamera K; ses yalnız doğrudan WebRTC'den gider, TURN yok). Kurucunun ayarları `D.ay` (`dunya.js` `yogunluk`, tohumlu: herkeste aynı dağ), Rastgele'de her tur başka dağ (`cek`), yarışta ok ve fener yönü yok. Oyuncular arası mesaj değişirse `oda.js` konu adını yükselt (şimdi `oda4-`, açık oda listesi `das-lobi4`). not: dag-oyunu-multiplayer.md
- **Telefon**: `telefon.js` `HAFIF` hafif yolu seçer (`?hafif` / `?tam` zorlar). Yeni sahne telefonda yaklaşık 240 bin üçgeni geçmesin. not: dag-oyunu-telefon-hiz.md
- **Yayın**: `main`e giden her şey Vercel'de canlıya çıkar (`vercel.json`). Canlı adres: https://dasolasinemi.vercel.app/
- **Android**: aynı dosyalar uygulamanın içine kopyalanıp yalnız kopyada uyarlanır, reklam kodu bu depoya girmez. not: dag-oyunu-android.md

## Dosyalar
| Dosya | Görev |
|---|---|
| `menu.js`, `menu.css` | Kapak ve oyuncunun ortak menü sahnesi, menü müziği, karakter dönüşü ve görünüm (`cfg.stil`), açık oda listesi görünümü |
| `index.html`, `stil.css` | sayfa, menü, Lisanslar bölümü; görünüş |
| `oyun.js` | ortak motor |
| `dunya.js` | dağın yükseklik alanı, taş insanlar, kayıt |
| `insan.js`, `atki.js`, `sac.js` | insan pozları ve hareketleri; atkı; saç tutamları. Bir şeye dokunan el hep buradan: `kavra` (sırık), `yasla` (avuç), `yetis` (uzaksa gövde eğilir), `dizCok`, `sik` / `parmakla` (parmak kapanışı), `durumBul` (yer, kalkış, hava, konuş, tırman, düş). Zıplama pozu `sicra` (yalnız `S.vy` varsa; odadaki rakipler eski hareketi kullanır). not: dag-oyunu-hareket-sistemi.md |
| `golge.js` | malzemeler, parmak bükme (`yum`, `uYum`, `uEl`), gökyüzü, yağmur, son görüntü |
| `telefon.js` | telefon için hafif çizim |
| `ses.js`, `agiz.js` | sesler ve müzik; konuşan ağızlar, `gulumse(who, 0..1.8)` (yalnız w, m) |
| `env.js` | çanta: fener, kılıç, kolye, harita; kutuya dokunuş `sec` ile önce sahnenin `esya(i)`sine gider |
| `bolum.js` | bölüm listesi, kilitler, `DENEME` |
| `hikaye.js`, `filmler.js`, `tanit.js` | film oynatıcı ve açılış; bölüm filmleri; seviye tanıtımı |
| `seviye.js`, `seviye2-5.js`, `kademe.js` | "Görevler" haritası; eski seviyeler; ilk bölümün üç kademesi |
| `bolum2.js` ... `bolum18.js` | bölümler (18’in 66-70’i tek dünyadır, 17'nin 64-65'i `bolum17b.js`; 3'ün son üç sahnesi `bolum3b.js`, 16'nın giden trendeki 58-60'ı `bolum16b.js`; 58-60 tek dünyadır, aralarında yeniden yükleme yok). `bolum3.js`: `Yolcu.darKam` dar yer kamerası (sahnenin `dolu`su varsa hep çalışır, oyuncuyu gösteren açıyı arar; `Engel` eşyaların ızgarası; kendi kamerasını yazan sahne `this.kisalt(p)` çağırır), `Yolcu.koru` KAMERA KURALI: `oyun.js` `camera` sonunda her sahnede çalışır, kamerayı gövdelerden, yüzeylerden ve yerden dışarı iter; `darKam` oyuncu bir şeyin ya da ağacın arkasında kalınca (`gz`) açık yana döner; sahne `kamSinir(p)` ile kesin sınır koyabilir (17'nin vagonu), Karabaş'ı kendi kamerasıyla izleyen sahne `this.kop = { km9: 1 }` taşır (`koru` onu görür; adı `kop` olan yöntem sayılmaz), `Yolcu.gecis` ışınlamadan yumuşak yer değiştirme, `ormanPerde` çıkıştaki sisli orman. 7'nin vadisi (`yer7`, `dereKur`) 8'in başında da kurulur |
| `bolum19.js` | Karabaş’ın Peşinde, 71–75 tek dünya (`Ada`). Fener kıyısı, kaya, orman, gözlem, beş tuzağı elle kurma (74: malzeme topla, taşı, `yapim19.js` ile kur, tetik ipini kazığa bağla) ve gece nöbeti. Tuzaklar `tuzak[i]`: 0 ağ, 1 kafes, 2 çamur, 3 kovuk, 4 kulübe; merkez `kampN(i,29)`, yerel +Z dışarı, −Z kampa, kazık yerel (5.2, 2.6); `hazir` 0 / 1 (malzeme tamam) / 2 (kurulu), `adimNo`, `mal`. `isaretle` bunları, oyuncunun yerini ve devriyeyi `das-olasin-19-kapan-v1` anahtarına yazar (v 2), yarım kurulum kaldığı adımdan sürer. Karabaş kasada kalır (`KASA_YON`). |
| `yapim19.js` | Tuzak yapımı: `TARIF` (malzemeler, adımlar, kamera), `yapi` (parçalar; `q.kapi`, `q.ag`, `q.ortu`, `q.kapali`), `Kurulum` (`#yapim.y19` üstünde imleç ve dokunma: diz, bağ, çek, ov, çıkar, çak, ger; `ipucu()` sıradaki hareketi verir, parmak işareti ve bot kullanır). Kurulurken imleç kilidinin kalkması ayarları açmaz. |
| `bolum20.js` | Karabaş Operasyonu, 76–82 tek dünya (`Operasyon extends Ada`): 76 ağ, 77 kafes, 78 çamur, 79 kovuk, 80 kaptan ve kulübe, 81 kasa, 82 harita ve kayalık. `IS` görev adımları, `SOZ` cümleler, `KOL` tetik kazığı, `tetik20` / `film20` yakalama, `kapan` tuzağın kapanışı, `tuzakYol` kapalı tuzağın içinden çekim, `git(durum)` film ve oyun geçişi. Kaydı `das-olasin-20-operasyon-v1`. Bitiş `ESIK20`. |
| `bolum21.js` | Karşı Kıyı, 83–88 tek dünya (`Kiyi extends Deniz`): 83 iniş (film `giris` içinde köyün ışıkları söner, `sonuk`), 84 sal, 85 boğaz (`salAdim`: dümen `dum`, akıntı `CIZGI`'de döner), 86 köy, 87 üç fener (`F[i].s`, 9 bitti; rıhtımın yağı `yag`), 88 dönenler (`uc`, `isik`, `yakala`, `cek`, `kavus`, `son`). `durum` oyna / film / elde tutulan iş (`kolTut`), `adim21` görev adımı, `KARA` üst kapının ardındaki yol. +z köye bakar, +x oyuncunun solu. Karabaş iskeleye yalnız baştan girer (`kopYolu`, `kuru`). Kaydı `das-olasin-21-kiyi-v1` (v 2). Bitiş `ESIK21`. |
| `is21.js` | 21'in el işleri, `Kiyi`ye katılır: `a84` sal onarımı (0 bak, 1 üç parça `par`, 2 tahta, 3 bin, 4 pim, 5 pala, 6 halat, 7 boşluk, 8 üç kısa ışık, 9 fener as, 10 mandal), `agIs` palaya dolanan ağ (`agD` 1-2 takılı, 3 kurtuldu), 88: 0 çan (`canIs`), 1-2 sandallara ışık (`f_isik`, `KAYA`), 3 ip yeri, 4 yakala, 5 çek, 6 bağla, 7 üst kapı. Sandallar `tekAdim` / `tekKisi`, çandan önce görünmez; kürek `kurekYaz` / `kurekPoz` |
| `koy21.js` | 21'in parçaları: `Koy` (evler, pencere ve kepenk), `KoyFener`, `Sal`, `kayik` (içi tek parça döşeme, `kurek` iki kürek). Salda araya giren direk, tahta ve halat `orman.js` `aradaSaydam(m)` ile noktalanıp saydamlaşır; sal kıpırdadığı için `Engel`de yoktur, kamerası `kamYer` ve `kamSinir`dedir. Yanaşınca tahtayı `kopIndir` indirir |
| `bolum22.js` | Köy Yolu, 89–94 tek dünya (`KoyYolu extends Kiyi`): 89 yükleme, 90 araba ve iki geçit, 91 çöken yol (kasada denge), 92 düğün köyü, 93 atla önünü kesme, 94 kavuşma ve halay. Kurulum, kayıttan dönüş (`basla`: ara adımlar sağlam duruma alınır), `git(durum)`, kişiler, kamera kancaları. Son sahne bilerek sözsüzdür. Kaydı `das-olasin-22-koyyolu-v1`. Bitiş `ESIK22`. |
| `is22.js`, `araba22.js`, `koy22.js` | 22'nin görevleri (`a89`–`a94`) ve filmleri (`f_` oynanış, `c_` kamera); at arabası, atlar ve binicilik (`arSur`, `arYerel`, `binYaz`); yollar (`YOL`), dere, köy, dam, ağaçlar. Oynanan arazi 97 m yarıçaplı dairedir, ötesi `ufuk22`. Düğün müziği `ses/f22_dugun.mp3` kendi bestemizdir (`kaynak-model/v2/bolum22/ses/dugun.py`) |
| `korsan20.js` | `Devriye` (rota, görüş, şüphe, kovalama; `hal`: devriye, kuskulu, sasir, gel, bak, gir, incele, cik, kovala, tutuldu) ve `Izgara` (engelleri dolaşan yol) |
| `orman.js`, `yapi9.js` | 3. bölümden beri ortak orman, zemin, gök, yaşlı yolcu; su, basamak, kenara tutunma, `aksiyon()` müziği |
| `ana.js`, `kadin.js`, `eskiya.js`, `cadi.js` | ana; kadınlar; eşkıya, atlı ve kervancı (`Adam`); cadı |
| `hayvan.js`, `at.js`, `kus.js` | geyik, ayı, kurt (`deri`/`nokta`/`yuzey`: gövdedeki noktanın yeri; `uBo`/`uBa`/`uGk`: boyun, baş ve çene, göz kısma; kurt koşumu `Kosum` bolum14.js'te); at; güvercin |
| `hazir.js`, `model/hz_*.bin`, `model/hz_*.webp` | Poly Haven modelleri; yükleme, paylaşılmış geometri ve malzemeler, telefon için hafif çeşitler |
| `canavar.js`, `yilan.js`, `muhafiz.js` | kum canavarı; üç başlı yılan; Taş Muhafız |
| `gemi.js` | 67-70’te kullanılan Dutch gemisi (+X burun). `korsanGemisi` burun, gövde, kıç ve üç direği ayrı gruplarda tutar. `adim(t,ac)` hareketi ve top kapaklarını yönetir. `korsan.js` Rocketbox kaptan ve tayfayı (kp, ks1–ks4) Adam ile kurar. korsanYukle, telefonda _az dokularını seçer. |
| `karabas.js`, `tren.js` | Karabaş (`Karabas`: havla, otur, takip, künye; gövdesi `model/kangal*`); siyah kazanlı buharlı tren, siyah dumanlı (`Tren`, `rayKur`, `SuKulesi`, `Makas`, `sahanlik`) |
| `ev.js`, `koyev.js`, `yikik.js`, `cesme.js` | zirvedeki ev; köy evi; yıkık ev; çeşme |
| `ipler.js`, `kanat.js`, `yapim7.js`, `sihir.js` | kopan ipler; kanat; kanat yapımı; sihirli harita |
| `yuzme.js`, `fok.js`, `batik.js` | deniz (17'den beri): dalga ve su yüzü (`SU`, `dalga`, `uBd` tek büyük dalga), su altı ışığı (`suAlti`, `kumMat`), yüzen oyuncu (`Yuzucu`, hareketler `model/yuz.json`); fok, yavru, köpekbalığı (`Yuzen`); batık gemi, yosun, balık sürüsü, kaya, kemer. Denizde geçen sahnenin sınıfı `Deniz` (bolum17.js) |
| `kol.js` | KAMERA KOLU, 3. bölümden beri oynanan her sahnenin ve 19-20 filmlerinin kamerası: `adim` oyuncunun başından istenen yere uzanır, yüzeye, gövdeye, yere değmeden durur; dar yerde açık yön arar; `film` çekim başında açık açı seçer. Kamera hatasında sahneye sayı ekleme, buraya bak. Sahne kancaları: `kolYok = 1` (eski `darKam`), `kolGercek` (daireler yerine gerçek yüzeyler), `filmKolu`, `kamYer(x,z)`, `yakinAgaclar`, `govdeleri(p,B)`. Araya giren yaprak ve gövde noktalanarak saydamlaşır (`SAY.uSy`, `orman.js`). `Engel` (bolum3.js) `basla()`dan SONRA kurulur (`engelKur`), ince ip ve eğrelti sayılmaz (`userData.ince`), `hazirCok` kayaları sayılır; `Engel.govde` 19-20'de oyuncuyu gerçek yüzeylerden dışarıda tutar (`adaSinir`) |
| `hedef.js` | görev çemberi: sahne `isYeri()` ile sıradaki işin yerini söyler (`[x, z, y?, yarıçap?]` listesi ya da null), `Yolcu.ciz` çizer |
| `kalp.js`, `fener.js`, `kar.js`, `kart.js` | altın kalp; yol fenerleri; kar, çam, alev, kızak; paylaşım kartı |
| `oda.js`, `yaris.js`, `sohbet.js`, `yarishava.js` | bağlantı; yarış; sesli konuşma; yarış dağlarının havası |
| `kilik.js` | yarışta seçilen karakterler (`KILIK`, ana, cadı, kurt ve 5 kişi): yalnız görünüş, hız ve çarpma aynı; seçim `cfg.kar`, odaya `kr` diye gider; resimleri `yaris/k_*.jpg` (`avci/kilik-foto.cjs`) |
| `model/` (`*_el.json` parmaklar: yeni kişiye `el_bake.mjs`), `ses/`, `hikaye/`, `orman/` | gövde ve hayvan modelleri; ses kayıtları; film kareleri ve kapaklar; dokular |
| `harita/`, `kademe/`, `yaris/`, `simge/` | seviye resimleri; hazır kademe dağları; hazır yarış dağları; simgeler |

## Bölümler (60 planlandı, not: dag-oyunu-60-bolum.md)
| No | Ad | Sahne `k` |
|---|---|---|
| 1 | Daş Olasın | motor + `kademe.js` (sev 1) |
| 2 | Kuşlar | sev 8 |
| 3 | Kayıp Yolcu | 1-6 |
| 4 | Üç Başlı Yılan | 7-9 |
| 5 | Değirmenin Sırrı | 10-13 |
| 6 | Kırık Köprü | 14-17 |
| 7 | Kanatların Peşinde | 18-21 |
| 8 | Mühürlü Eşik | 22-25 |
| 9 | Çöken Su Kemeri | 26-29 |
| 10 | Rüzgâr Köprüsü ve Kamp Ateşi | 30-33 |
| 11 | Uzaktaki Işık | 34-37 |
| 12 | Eşkıya Ormanı | 38-41 |
| 13 | Kaçış | 42-45 |
| 14 | Karlı Geçit | 46-49 |
| 15 | Donmuş Göl | 50-53 |
| 16 | Kara Tren | 54-60 |
| 17 | Derin Deniz | 61-65 |
| 18 | Fener | 66-70 |
| 19 | Karabaş'ın Peşinde | 71-75 |
| 20 | Karabaş Operasyonu | 76-82 |
| 21 | Karşı Kıyı | 83-88 |
| 22 | Köy Yolu | 89-94 |

1-22 hazır. 20, 21 ve 22 yalnız oğlan sesiyle (kızın sesi kaydedilmedi); 21, `ESIK20` ile kayalıkta başlar; 22, `ESIK21` ile şafakta köyün üst kapısından, Karabaş'la kara yoluna başlar; 23, `ESIK22` ile yayla yolunun ağzında başlar (sahne 95, atı yalnız dönen Ahmet aranacak). 21'in kadını (`balikciK`, gövde `n`) Ege ağzıyla konuşur, kocası gövde `b`. 18, `ESIK17` ve `fenerKulesi` ile denizde açılır. `bolum18.js` içinde `Fener.gir` kapıda `asama(67)` çağırır. `basamak(i,r)` dört tur, 144 basamak. 68 aynı dünyada `kacBasla` ile açılır. `kacAdim`, `sallan`, `kovala`, `disari` inişi yönetir. 69’da `sessizBasla`, `kurekAdim`, `kurekPoz`, `sessizKam` aynı denizde sürer. 70’te `disliBasla` aynı kayıkla devam eder. `disliAdim` geçitleri, girdabı ve kıyıyı, `carp70` ve `gemi70` batışı yönetir. `ESIK18` 19’a kumsalı devreder (x,y,z,yaw, yüzenler için y su yüzüdür). 18’in bitişi 19’a geçer. 68’de kamera açık çeyrekten kuyuya iner. 69–70’te `gemiIzi` köpüğü suya çizer. 70’te disliBasla kar çizgisini ada ağaçlarının üstüne taşır, Fener.kapat eski değeri geri yükler. 18'in sesleri `ses.js` içinde `SES18` (`f18_*`), sözsüz tayfa sesi `yukle18` içinde. Eski 17 (tren) 16'ya katıldı, `b17_*` sesleri 16'da, `b18_*` 17'dedir. 15 ile 16 arasında "1 ay sonra" resmi çıkar (`#ay9`, `hikaye/n0w-ay`, `n0m-ay`). Karabaş 16'dan beri oyuncunun yanındadır. Kurtlar 15'in sonunda ayrıldı, oyuncuda ananın bir eldiveni vardır; ana taşlaşmaz, 30'a kadar bulunmaz. Her bölümün notu: dag-oyunu-bolumN.md. 12-22 gerçek telefonda denenmedi.

## Yeni bölüm bağlama
Önce not: dag-oyunu-yeni-bolum-rehberi.md ve dag-oyunu-gorsel-kurallar.md.
1. `bolumN.js`: önceki bölümün dışa verdiği bitiş yerinden başla (23 için sahne 95, `ESIK22`), sahneleri `sahneEkle` ile kaydet, `yukleN` ver.
2. `oyun.js`: import, `ILK9`, `bol9`, `basla9`, `sahne9` içindeki taş sıfırlama listesi, `gec9`, `bolumNBit`.
3. Sahneye `yumusak = 1` koy (17'den beri): kısa sahnelerde de duruşlar arası geçiş yumuşar. `isYeri()` yaz: sıradaki işin yeri (alma, takma, kapı); yoksa üst sınıfınki kalır.
4. `bolum.js`: `BOLUM` satırı ve `BOL` sahne adları. `bolum3.js`: `GOREV` başlıkları. `hikaye/`: kız ve oğlan kapağı.
5. Görev ve yardım yazısı sağ üste değil ortadaki büyük kutuya gider: `hud()` `b` ve `c` döndürür, 18'den beri `oyun.js` `gorevKutu` (`#gorK`) yazar, içindeki yüzde çubuk olur.
6. Sesin adı `ses.js` listesinde yoksa yüklenmez.

## Yayın ve deneme
`D=/mnt/project-files/dag-biziz` (depoda değil: `D/avci` testler, `D/kaynak-model/v2` model ve ses betikleri, `D/oyun` ayna).
- Yayın: `bash $D/avci/ver.sh "mesaj"`. İki sohbet aynı anda çalışıyorsa `ver8.sh` (önce `pull --rebase`). İçindeki oturum satırını kendininkiyle değiştir.
- Sözdizimi: dosyayı `.mjs` adıyla kopyalayıp `node --check`.
- Hata taraması: `SURE=200 bash $D/avci/tara/tara.sh "<bölümler>" "<tohumlar>" 4` botu dürterek oynatır; sıçrama, sıkışma, geri dönüş döngüsü, kamera ve hata yazar (`/tmp/t`). Yeni bölüme `bNbot.cjs` ve `tara.sh` içine sahne numaraları gerekir.
- Kamera ve iç içe geçme: `avci/kamera/kos2.sh <etiket> <sn>` (serbest gezme ve hızlı fare, `gez.cjs` + bağımsız denetçi `izle.js`), `filmler.sh <etiket> "<sahneler>" <sn>` (her çekimden resim), `acik.cjs <bölüm> <kısım>` (oyuncunun parçaya girebildiği yerler), `kars.cjs` (eski ve yeni görüntü).
- Bölüm denemesi: `export OYUN=/home/user/das-olasin; node $D/avci/bNbot.cjs <w|m> <sahne>` (`OYUN` verilmezse eski ayna denenir). Telefon yükü: `ucgN.cjs`.
- `CLAUDE.md` ve `.vercelignore` siteye, aynaya, zip'e ve uygulamaya girmez (`esit.py`, `zipla.py`, `hazirla.py` atlar).

## Dokunma
- Poz 22 kemiktir (`NB`, `LEN`, `pack`): taş insanlar, `kademe/`, `yaris/` ve odalar buna bağlı, artırma. Parmaklar ayrıdır.
- Kayıt biçimi ve `das-olasin-v3` anahtarı: değişirse oyuncuların ilerlemesi gider. `dunya.js` kayıt biçimi değişirse `yaris/` ve `kademe/` dağları yeniden üretilir.
- Android betiğinin aradığı satırlar aynen kalsın: `bolum.js` `export const DENEME = 1;`, `oyun.js` `function reset() { `, `petr > 3.2` satırı, `finish` içindeki `if (sev === 7)`, `oda.js` sunucu adresi.
- `DENEME = 1` geçicidir, bütün bölümleri açar. Kullanıcı isteyince ve mağazadan önce 0 olur.
- `carp` içinde oyuncuyu bir karede uzağa koyma (ışınlanma görünür), geri dönüş yerini kenara koyma.
- `Basamakli` alt sınıfında `kenar`, `tutKenar`, `tutun` adlı yöntem açma.
- Kamera hiçbir gövdenin, duvarın ya da eşyanın içine girmez, içinden geçmez (kullanıcının kuralı, 2026-12-28). `koru`yu atlayan kamera yazma.
- Oyuna dış adres ekleme. Lisanslar bölümündeki isimleri silme (MIT, CC BY).
- Kullanıcının diğer Supabase projesi başka uygulamanındır.
