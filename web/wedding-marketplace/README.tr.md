# Ayrıca: düğünü ayrı ayrı planlama platformu

Tarih, il, ilçe ve kişi sayısı girin; o gün müsait düğün salonlarını, yemek firmalarını ve müzik ekiplerini görün. 81 il ve 973 ilçenin hepsi seçilebilir. Üçünü tek planda toplayın, toplam bütçeyi izleyin, hepsinden bir kerede teklif isteyin.

HTML, JavaScript ve Tailwind CSS 4 ile yazıldı. Kayıtlar SQLite veritabanında durur. Derlenmiş `styles.css` depodadır, ek paket kurmak gerekmez.

## Çalıştırma

- **Veritabanıyla:** [Node.js](https://nodejs.org) 22.13 veya üstünü kurun, bu klasörde `npm start` yazın, sonra http://localhost:4173 adresini açın. Veritabanı ilk açılışta kendiliğinden kurulur.
- **Hızlı bakış:** `index.html` dosyasına çift tıklayın. Sunucu ve veritabanı olmadan çalışır, kayıtlar o tarayıcıda kalır.
- **Tabloları görmek:** `npm run db` veya DB Browser for SQLite ile `db/ayrica.db`. Ayrıntılar: [Veritabanı](docs/VERITABANI.md)
- **Testler:** `npm test`
- **Görünümü değiştirmek:** `src/app.css` dosyasını veya sayfadaki sınıfları düzenleyin, bir kez `npm install`, sonra `npm run css` çalıştırın.

## Beş dakikalık sunum akışı

1. Arama çubuğunda **Tarih** alanını açın; günlerin altındaki müsait salon sayılarını gösterin. **İl** alanına "bodrum" yazın: ilçe adıyla da bulunduğunu gösterin. Kişi sayısını seçip **Müsaitleri Bul** düğmesine basın.
2. Bir salonda **Pakete Ekle** düğmesine basın, sonra **Düğün Planım** içinde **Salona en uygun ikiliyi bul** ile yemeği ve müziği tamamlayın.
3. Misafir sayısını artı düğmesiyle değiştirip toplamı izleyin. 400 yapınca kapasite uyarısı çıkar, onay düğmesi kapanır.
4. Bir iki karta kalp verin, **Teklifleri Karşılaştır & Onayla** ile yan yana bakın. Teklif istemek için hesap gerekir: **Kayıt Ol** ile müşteri hesabı açın, plan yerinde kalır. İsteği gönderin.
5. **Tekliflerim** içinde **İşletme olarak yanıtla** düğmesiyle karşı tarafa geçin, isteği teyit edin, üstteki düğmeyle müşteriye dönüp kabul edin. Tarih aramadan düşer.
6. Çıkış yapıp **İşletmeler** bölümünden bir işletme kaydı açın. İşletme o ilçenin aramasında "Yeni" etiketiyle hemen görünür; panelden bir günü dolu yapınca o tarihte kaybolur.
7. Veritabanını gösterin: DB Browser'da `users` tablosunda yeni hesabı ve parola özetini, `request_list` görünümünde gönderdiğiniz isteği açın. Bir salonun `base_price` değerini değiştirip kaydedin, sayfayı yenileyin.
8. **SEO** bölümünde o sayfanın başlığını ve JSON-LD çıktısını gösterin.

## Hesaplar

| | Müşteri | İşletme sahibi |
|---|---|---|
| Kayıtta istenen | Ad, e-posta, parola | Yetkili adı, işletme bilgileri, e-posta, parola |
| Girişsiz yapabildiği | Arama, plan, karşılaştırma | Tanıtım sayfası |
| Girişle açılan | Teklif isteme, Tekliflerim, kayıtlı plan | Kendi takvimi, gelen istekler, ilan bilgileri |

Kayıt olmadan denemek için giriş sayfasında **Örnek müşteriyle dene** ve **Örnek işletmeyle dene** düğmeleri var.

`npm start` ile açılan sitede hesaplar veritabanındadır: hangi tarayıcıdan girilirse girilsin plan ve teklifler gelir. Parola düz metin saklanmaz (tuzlu scrypt özeti), yetkiyi sunucu denetler, 5 hatalı denemeden sonra bekleme başlar, 2 saat işlem yapılmayan oturum kapanır.

`index.html` dosyasına çift tıklanınca hesaplar yalnızca o tarayıcıda durur ve gerçek bir güvenlik sağlamaz; bilgisayarı kullanan kişi kayıtları görebilir. İki durumda da gerçek bir parola kullanmayın. E-posta doğrulama ve parola sıfırlama yoktur; tasarımı [şartnamede](docs/SARTNAME.md#11-hesaplar-ve-giriş).

## Cihaz ve tarayıcı uyumu

280 pikselden 2560 piksele kadar 19 ekran boyutunda denendi: telefon (dikey ve yatay), katlanır telefon, tablet, dizüstü, masaüstü. Bütün akış Chrome, Firefox ve WebKit (Safari'nin motoru) ile çalışır.

En eski sürümler: Safari / iOS 16.4, Chrome / Edge 111, Firefox 128. Daha eskilerde görünüm bozulabilir; sınırı Tailwind CSS 4 belirler.

## Belgeler

- [Veritabanı](docs/VERITABANI.md): tablolar, ilişkiler, örnek sorgular, API, güvenlik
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
| `js/rules.js` | Kayıt kuralları, işletme formunu ilana çevirme; tarayıcı ve sunucu ortak kullanır |
| `js/account.js` | Sunucusuz açılışta kayıt ve giriş |
| `js/db.js` | Sunuculu açılışta API bağlantısı |
| `js/app.js` | Arayüz |
| `src/app.css` | Tasarım kaynağı; renk ve yazı tipi değerleri burada |
| `styles.css` | Derlenmiş CSS, elle düzenlenmez |
| `db/schema.sql` | Tablolar, kısıtlar, görünümler |
| `db/ornek-sorgular.sql` | Denenecek 10 sorgu |
| `server/database.mjs` | Veritabanını kurar, doldurur, okur |
| `server/auth.mjs`, `server/api.mjs` | Parola ve oturum, API |
| `tools/serve.mjs`, `tools/db.mjs` | `npm start` ve `npm run db` komutları |
| `tools/build.mjs` | Statik sayfalar, `sitemap.xml`, `robots.txt`, `llms.txt` |

SSS veya fiyat verisini değiştirdikten sonra `npm run build` çalıştırın; `index.html` ve belgelerdeki örnekler yenilenir.

## Not

Fotoğraflar gerçektir: Google Open Images arşivinden seçilmiş, CC BY 2.0 lisanslı Flickr fotoğraflarıdır. Temsilidirler; karedeki mekân ve kişilerin sitedeki kurgu işletmelerle ilgisi yoktur. Lisans, fotoğrafçının adını göstermeyi şart koşar, bu yüzden künyeler sitede durmalıdır.

Bir fotoğrafı değiştirmek için `img/` içindeki aynı adlı dosyayı (960×720 WebP) değiştirin, `js/credits.js` içindeki satırını düzeltin ve `npm run build` çalıştırın.

İlçe adları [turkey-neighbourhoods](https://www.npmjs.com/package/turkey-neighbourhoods) (MIT) paketinden, koordinatlar [GeoNames](https://www.geonames.org/) (CC BY 4.0) veritabanından alındı; 55 ilçenin konumu elle tamamlandı. Konumlar yaklaşıktır, uzaklıklar kuş uçuşudur.

Okul projesidir. İşletmelerin 40'ı elle yazıldı, kalanı `js/samples.js` tarafından üretildi; aynı fotoğraf birden çok işletmede görünür. İşletmeler, fiyatlar, puanlar ve yorumlar kurgudur; gerçek mesaj gönderilmez. Bu yüzden sayfalar `noindex` etiketi taşır.
