# Ayrıca: düğünü ayrı ayrı planlama platformu

Tarih, şehir ve kişi sayısı girin; o gün müsait düğün salonlarını, yemek firmalarını ve müzik ekiplerini görün. Üçünü tek sepette toplayın, toplam bütçeyi izleyin, hepsinden bir kerede teklif isteyin.

HTML, CSS ve JavaScript ile yazıldı. Kurulacak paket yoktur.

## Çalıştırma

- **Hızlı bakış:** `index.html` dosyasına çift tıklayın.
- **SEO sayfalarıyla birlikte:** [Node.js](https://nodejs.org) 20 veya üstüyle `npm start`, sonra http://localhost:4173.
- **Testler:** `npm test`

## Beş dakikalık sunum akışı

1. Tarihi değiştirin; yakın tarihler şeridindeki sayıları gösterin.
2. Bir salon seçin, **Salona en uygun ikiliyi bul** düğmesine basın. Misafir sayısını değiştirip toplamı izleyin.
3. Misafir sayısını 400 yapın; kapasite uyarısını ve kapanan teklif düğmesini gösterin.
4. Bir iki aday ekleyip **Karşılaştır** bölümünü açın, teklif isteyin.
5. **Tedarikçi paneli** bölümünde isteği teyit edin, **Tekliflerim** bölümünde kabul edin. Tarih aramadan düşer.
6. **SEO görünümü** bölümünde o sayfanın başlığını ve JSON-LD çıktısını gösterin.

## Belgeler

- [Teknik şartname](docs/SARTNAME.md): mimari, veri modeli, API, müsaitlik motoru, tedarikçi paneli
- [SEO ve AEO stratejisi](docs/SEO-AEO.md): adresler, meta, JSON-LD blokları, yanıt motorları

## Dosyalar

| Dosya | İş |
|---|---|
| `js/data.js` | Örnek tedarikçiler, filtreler, SSS |
| `js/engine.js` | Müsaitlik, mesafe, bütçe, çakışma, eşleştirme |
| `js/seo.js` | Meta etiketleri ve JSON-LD |
| `js/app.js` | Arayüz |
| `tools/build.mjs` | Statik sayfalar, `sitemap.xml`, `robots.txt`, `llms.txt` |

SSS veya fiyat verisini değiştirdikten sonra `npm run build` çalıştırın; `index.html` ve belgelerdeki örnekler yenilenir.

## Not

Okul projesidir. İşletmeler, fiyatlar, puanlar ve yorumlar kurgudur; gerçek mesaj gönderilmez. Bu yüzden sayfalar `noindex` etiketi taşır.
