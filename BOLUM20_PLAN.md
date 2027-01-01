# 20. bölüm — Karabaş Operasyonu
## Açılış ve hedef
19'un bitiş durumundan gece aynı ada/kamp, oyuncu güvenli konumda, Karabaş kasada, 5 hazırlık hazır, 5 korsan serbest ve ayrı devriye. Önceki bölüm hazırlıklarını tekrar yaptırma; menüden doğrudan 20 açıldığında da aynı kanonik başlangıç durumunu kur. 19'u kullanıcı test edip onaylayana kadar bu bölümü geliştirme. Hedef 15–20 dk ve yüzde 85 oyuncu kontrolü; süreyi boş tekrarlarla doldurma.
## Devriye ve oyuncunun gerçek kontrolü
- Her kişinin feneri, yürüyüş animasyonu, farklı ama anlaşılır devriye rotası; görüş alanı duvar/kaya/çalı ile örtülür, gölgelenme/kamuflaj tutarlı. NPC'ler çadır/kaya/ağaç ve tuzak geometri içinden geçemez. Bir kişi diğerinin hedefini üstlenmez. Beş kişi aynı yerde toplanmaz.
- Oyuncu karanlıkta gizlice yaklaşır, güvenli yönde kendi hareketiyle ilgiyi çekip yol üzerindeki oyun içi yönlendirme noktalarını kullanır. Fil dişi yok; doğal oyun içi dikkat çekme (çevrede kısa ses veya görünme etkileşimi) kullan; ağır gerçek dünya tuzak tekniği değil. Fener görüş alanından kaçın, siperler arasında hareket et. Gerekli etkileşim mesafesinde doğru anda kendi tuşuna basarak tuzağı çalıştır. Otomatik yakalama veya uzun film yerine kullanıcı bu anı yönetir.
- Korsan yakalama şartı: ilgili korsan işaretli oyun alanında, mekanizma hazırlanmış, oyuncu doğru etkileşim alanında ve basmış. Hatalı basışta yeniden deneme; hedef yeniden doğal devriyeye döner. Alarm halinde son güvenli kontrol noktası/kaçış, tamamlanmış olanları sıfırlama yok. Basılı tutma/tuş girdi ve dokunmatik aynı sonucu verir.
## Beş ayrı mini sinematik
Her tuzak çalıştırıldığında 2–5 saniyelik kısa sinematik (ses/animasyon süreleriyle uyumlu), oyuncu bizzat işlemi başlatmış olarak görünür; kamera geçici olarak korsanı gösterir, tepki ve naturel hareket, sonra oyuncuya aynı konumda kontrol döner. NPC etkisiz, öldürülmez. Aşağıdaki diyaloglar öneridir, oyun sesine ve karaktere uydur:
1. Balıkçı ağı: korsan oyun animasyonuyla ağda kalır, öfkeyle bağırır. "Hey! Çıkarın beni buradan!"
2. Ahşap kafes: içeri girince oyun kapısı kapanır; kapıyı sarsar. "Bu da ne böyle!"
3. Çamurlu alan: ayağı yerle uyumlu geçici saplanma, komik şaşkınlık. "Ula! Ayaklarum gitmiy!"
4. Boş ağaç gövdesi: içeride kalır, yardım ister. "Hey! Beni duyan var mı?"
5. Erzak kulübesi: son korsan içeride kalır, öfkelenir. "Seni yakalayacağım!"
- Şiveli replik yalnız 19'da fıkrayı anlatan tayfaya verilir; kim hangi tuzağa düşecek eşleştirmesini buna göre yap veya repliği düzelt. Kaptan şivesizdir. Sesleri mevcut yetkili karakter sesiyle, doğal tepki ve ağız senkronuyla kullan. Sinematik fail durumlarında atlanabilir/bitirilebilir, ilerleme bir kere kaydedilir. Yakalananlar görünür durumda kalır; sıradaki korsan devriyesi ve Karabaş korunur.
- HUD "Etkisiz hale getirilen korsanlar: X/5"; durum doğru, mobilde okunur, oyun görünümünü kaplamaz. Beş tuzak arasında kontrol geri verilir.
## Karabaş'ı kurtarma
- Beş korsan etkisiz olunca oyuncunun kampın merkezine kendisi ulaşması gerekir. Kasa kapısını etkileşimle açar; Karabaş zemine doğal iner/çıkar, yürüyerek yaklaşır. Oyuncu diz çöker, başını okşar, Karabaş kuyruk sallar ve yüzünü yalar. El/baş temasında çakışma ve ışınlanma yok. Kısa kavuşma: "Karabaş'ım! Seni çok korkuttular mı oğlum? Bir daha seni bırakmayacağım." Önceki karakter sesi kullanılır.
- Sonrasında Karabaş tekrar takipçi; geçişler, yürüyüş ve koşu, engel dolaşma ve zemin tutarlı.
## Ayrılış ve sonraki bölüm bağlantısı
- Oyuncu kampı kısa süre araştırır ve mantıklı bir noktada eski yerleşimi gösteren haritayı bulur (21 için önerilen bağlantı; önceki hikâyeyle çelişirse değiştirmeden kullanıcıya bildir). Mevcut envanter/haritayı bozma. Oyuncu Karabaş ile kampı terk eder, doğal yüksek gözlem kayalığına ulaşır. Uzakta dağlar arasında bir yerleşimin ışıkları görünür. Oyuncu: "Hadi Karabaş. Daha yolumuz uzun." Kamera arkadan manzaraya yönelip kararır. Bu son bağlantı 21'in ayrıntısını belirlemez; anneye ulaşma yok. Mevcut kayık varsa mekân ve ulaşım devamlılığını koru; yeni 21 hikâyesi yazma.
- 20 bitti ekranı ve doğru kayıt, 21'e hazır eşik: oyuncu ve Karabaş konumu/yönü, çevre durumu, varsa harita. 21 henüz uygulanmadıysa menüye dön.
## Kabul
19→20 kesintisiz geçiş ve doğrudan 20 başlangıcı, 5 etkileşim/5 kısa film, hatalı/erken etkileşim, saklanma ve alarm, her yakalama sonrası menü/devam, 5/5 kurtarma, Karabaş takibi ve final; eski kayıtlarla güvenli çalışma; telefon, FPS ve görsel test. Her şey tamamlanınca bağımsız commit ve Vercel yayın doğrulaması. Kullanıcı onayından sonra Unity'ye geçiş konuşulur.
