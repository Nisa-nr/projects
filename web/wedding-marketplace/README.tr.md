# Ayrıca: düğünü ayrı ayrı planlama platformu

Tarih, il, ilçe ve kişi sayısı girin; o gün müsait düğün salonlarını, yemek firmalarını ve müzik ekiplerini görün. 81 il ve 973 ilçenin hepsi seçilebilir. Üçünü tek planda toplayın, toplam bütçeyi izleyin, hepsinden bir kerede teklif isteyin.

HTML, JavaScript ve Tailwind CSS 4 ile yazıldı. Derlenmiş `styles.css` depoda durur, siteyi açmak için kurulum gerekmez.

## Çalıştırma

- **Hızlı bakış:** `index.html` dosyasına çift tıklayın.
- **SEO sayfalarıyla birlikte:** [Node.js](https://nodejs.org) 20 veya üstüyle `npm start`, sonra http://localhost:4173.
- **Testler:** `npm test`
- **Görünümü değiştirmek:** `src/app.css` dosyasını veya sayfadaki sınıfları düzenleyin, bir kez `npm install`, sonra `npm run css` çalıştırın.

## Beş dakikalık sunum akışı

1. Arama çubuğunda **Tarih** alanını açın; günlerin altındaki müsait salon sayılarını gösterin. **İl** alanına "bodrum" yazın: ilçe adıyla da bulunduğunu gösterin. Kişi sayısını seçip **Müsaitleri Bul** düğmesine basın.
2. Bir salonda **Pakete Ekle** düğmesine basın, sonra **Düğün Planım** içinde **Salona en uygun ikiliyi bul** ile yemeği ve müziği tamamlayın.
3. Misafir sayısını artı düğmesiyle değiştirip toplamı izleyin. 400 yapınca kapasite uyarısı çıkar, onay düğmesi kapanır.
4. Bir iki karta kalp verin, **Teklifleri Karşılaştır & Onayla** ile yan yana bakın. Teklif istemek için hesap gerekir: **Kayıt Ol** ile müşteri hesabı açın, plan yerinde kalır. İsteği gönderin.
5. **Tekliflerim** içinde **İşletme olarak yanıtla** düğmesiyle karşı tarafa geçin, isteği teyit edin, üstteki düğmeyle müşteriye dönüp kabul edin. Tarih aramadan düşer.
6. Çıkış yapıp **İşletmeler** bölümünden bir işletme kaydı açın. İşletme o ilçenin aramasında "Yeni" etiketiyle hemen görünür; panelden bir günü dolu yapınca o tarihte kaybolur.
7. **SEO** bölümünde o sayfanın başlığını ve JSON-LD çıktısını gösterin.

## Hesaplar

| | Müşteri | İşletme sahibi |
|---|---|---|
| Kayıtta istenen | Ad, e-posta, parola | Yetkili adı, işletme bilgileri, e-posta, parola |
| Girişsiz yapabildiği | Arama, plan, karşılaştırma | Tanıtım sayfası |
| Girişle açılan | Teklif isteme, Tekliflerim, kayıtlı plan | Kendi takvimi, gelen istekler, ilan bilgileri |

Kayıt olmadan denemek için giriş sayfasında **Örnek müşteriyle dene** ve **Örnek işletmeyle dene** düğmeleri var.

Hesaplar yalnızca kullanılan tarayıcıda durur; başka cihazdan girilemez, tarayıcı verisi silinince kaybolur. Parola düz metin saklanmaz (tuzlu PBKDF2 özeti), 5 hatalı denemeden sonra bekleme başlar, 2 saat işlem yapılmayan oturum kapanır. Yine de sunucu olmadığı için bu gerçek bir güvenlik değildir: bilgisayarı kullanan kişi kayıtları görebilir. Gerçek bir parola kullanmayın. E-posta doğrulama ve parola sıfırlama sunucu ister, prototipte yoktur; tasarımı [şartnamede](docs/SARTNAME.md#11-hesaplar-ve-giriş).

## Cihaz ve tarayıcı uyumu

280 pikselden 2560 piksele kadar 19 ekran boyutunda denendi: telefon (dikey ve yatay), katlanır telefon, tablet, dizüstü, masaüstü. Bütün akış Chrome, Firefox ve WebKit (Safari'nin motoru) ile çalışır.

En eski sürümler: Safari / iOS 16.4, Chrome / Edge 111, Firefox 128. Daha eskilerde görünüm bozulabilir; sınırı Tailwind CSS 4 belirler.

## Belgeler

- [Teknik şartname](docs/SARTNAME.md): mimari, veri modeli, API, müsaitlik motoru, tedarikçi paneli
- [SEO ve AEO stratejisi](docs/SEO-AEO.md): adresler, meta, JSON-LD blokları, yanıt motorları
- [Tasarım](docs/TASARIM.md): renkler, yazı tipleri, bileşenler, erişilebilirlik

## Dosyalar

| Dosya | İş |
|---|---|
| `js/places.js` | 81 il ve 973 ilçe, koordinatlarıyla |
| `js/data.js` | Elle yazılmış 40 örnek tedarikçi, filtreler, SSS |
| `js/samples.js` | Bütün ilçelere örnek tedarikçi üretir |
| `js/credits.js` | Fotoğraf künyeleri ve alt metinleri |
| `js/engine.js` | Müsaitlik, mesafe, bütçe, çakışma, eşleştirme |
| `js/seo.js` | Meta etiketleri ve JSON-LD |
| `js/account.js` | Kayıt, giriş, işletme formunu ilana çevirme |
| `js/app.js` | Arayüz |
| `src/app.css` | Tasarım kaynağı; renk ve yazı tipi değerleri burada |
| `styles.css` | Derlenmiş CSS, elle düzenlenmez |
| `tools/build.mjs` | Statik sayfalar, `sitemap.xml`, `robots.txt`, `llms.txt` |

SSS veya fiyat verisini değiştirdikten sonra `npm run build` çalıştırın; `index.html` ve belgelerdeki örnekler yenilenir.

## Not

Fotoğraflar gerçektir: Google Open Images arşivinden seçilmiş, CC BY 2.0 lisanslı Flickr fotoğraflarıdır. Temsilidirler; karedeki mekân ve kişilerin sitedeki kurgu işletmelerle ilgisi yoktur. Lisans, fotoğrafçının adını göstermeyi şart koşar, bu yüzden künyeler sitede durmalıdır.

Bir fotoğrafı değiştirmek için `img/` içindeki aynı adlı dosyayı (960×720 WebP) değiştirin, `js/credits.js` içindeki satırını düzeltin ve `npm run build` çalıştırın.

İlçe adları [turkey-neighbourhoods](https://www.npmjs.com/package/turkey-neighbourhoods) (MIT) paketinden, koordinatlar [GeoNames](https://www.geonames.org/) (CC BY 4.0) veritabanından alındı; 55 ilçenin konumu elle tamamlandı. Konumlar yaklaşıktır, uzaklıklar kuş uçuşudur.

Okul projesidir. İşletmelerin 40'ı elle yazıldı, kalanı `js/samples.js` tarafından üretildi; aynı fotoğraf birden çok işletmede görünür. İşletmeler, fiyatlar, puanlar ve yorumlar kurgudur; gerçek mesaj gönderilmez. Bu yüzden sayfalar `noindex` etiketi taşır.
