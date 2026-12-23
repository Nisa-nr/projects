# Ayrıca: teknik şartname

Düğün salonunu, yemeği ve müziği **ayrı ayrı** seçmek isteyen çiftler için pazaryeri. Çift tarih, il, ilçe ve kişi sayısı girer; sistem o gün müsait tedarikçileri listeler, üç kalemi tek sepette toplar ve hepsine tek seferde teklif isteği gönderir.

"Ayrıca" çalışma adıdır. SEO ve AEO ayrıntıları: [SEO-AEO.md](SEO-AEO.md).

## 1. Prototip neyi yapıyor, neyi yapmıyor

Site iki biçimde açılır. `npm start` ile kayıtlar [SQLite veritabanına](VERITABANI.md) yazılır ve kuralları sunucu uygular. `index.html` dosyasına çift tıklanınca sunucu yoktur, kayıtlar o tarayıcıda durur.

| Konu | Prototipte | Gerçek sistemde |
|---|---|---|
| Müsaitlik, filtre, yarıçap, bütçe, çakışma denetimi | Çalışıyor (`js/engine.js`); istek gönderilirken sunucu yeniden denetler | Arama da sunucuda |
| Teklif isteği, tedarikçi teyidi, opsiyon, rezervasyon | Veritabanıyla uçtan uca çalışıyor; dosyadan açılınca tek tarayıcıda | Bildirim ve e-posta ile |
| Opsiyonun 72 saat sonra düşmesi | Çalışır; her istekte denetlenir | Zamanlanmış iş |
| Tedarikçiler, fiyatlar, puanlar, yorumlar | Kurgu: 40'ı elle yazıldı, 7 binden fazlası 973 ilçeye üretildi (`js/samples.js`) | Doğrulanmış işletme kaydı |
| Statik SEO sayfaları, JSON-LD, site haritası | Üretiliyor (`npm run build`) | Sunucu tarafında üretilir |
| Ödeme ve kapora | Yok | 2. aşama |

## 2. Örnek alınan platformlar

| Platform | Aldığımız fikir | Bizdeki karşılığı |
|---|---|---|
| The Knot | Kartta "başlayan fiyat", profilden teklif isteme | Başlayan fiyat + üç paket, toplu teklif |
| Bridebook | Konum, tarz ve bütçeye göre salon arama | Kategoriye özel filtreler |
| Sharetribe | Tedarikçinin yönettiği müsaitlik takvimi ve istisna günler | Üç durumlu takvim |
| Zola | Planlama araçlarının tek hesapta toplanması | Sepet, karşılaştırma ve teklifler tek yerde |

Farkımız sıralamada: bu sistemde **tarih ilk filtredir**, arama sonucu değil. Üç kategori birbirine bağlıdır; salon seçilince yemek ve müzik listesi salonun konumuna göre yeniden hesaplanır.

## 3. Kullanıcılar ve kabul ölçütleri

| Rol | Hikâye | Kabul ölçütü |
|---|---|---|
| Çift | Tarihimde boş olanları görmek istiyorum | Dolu tedarikçi hiçbir listede çıkmaz; gizlenen sayısı ve nedeni yazılır |
| Çift | Tarihim esnek | Seçili günün üç gün öncesi ve sonrası için kategori başına uygun sayı görünür |
| Çift | Toplamı bilmek istiyorum | Kişi sayısı veya paket değişince toplam hemen güncellenir |
| Çift | Uyumsuz seçim yapmayayım | Kapasite, hizmet alanı veya doluluk çakışması varsa teklif düğmesi kapanır ve neden yazılır |
| Çift | Tek seferde sormak istiyorum | Tek form, seçilen üçlüye ve istenirse favorilere gider |
| Çift | Hesap açmadan bakmak istiyorum | Arama, plan ve karşılaştırma girişsiz çalışır; hesap yalnızca teklif isterken istenir ve kurulan plan kaybolmaz |
| Tedarikçi | İşletmemi eklemek istiyorum | Tek formla kaydolur; ilan "Yeni" ve "Doğrulama bekliyor" etiketiyle aramada çıkar |
| Tedarikçi | Takvimimi yönetmek istiyorum | Bir güne dokununca durum değişir ve aramaya yansır |
| Tedarikçi | İstekleri yanıtlamak istiyorum | Teyit tarihi opsiyonlar; dolu yanıtı tarihi kapatır |
| Yönetici | Sahte işletme istemiyorum | Belgesi onaylanmayan işletme doğrulama rozeti alamaz |

## 4. Mimari

Aşağıdaki çizim hedeflenen yayın sürümüdür. Prototipte uygulama katmanı Node.js sunucusu (`server/`), veri katmanı SQLite dosyasıdır.

```mermaid
flowchart LR
  subgraph Istemci
    C[Çift arayüzü]
    P[Tedarikçi paneli]
  end
  subgraph Uygulama
    W[Next.js<br/>SSR/ISR sayfalar + JSON-LD]
    API[API<br/>arama, sepet, teklif, takvim]
    J[Zamanlanmış işler<br/>opsiyon süresi, hatırlatma]
  end
  subgraph Veri
    DB[(PostgreSQL + PostGIS)]
    R[(Redis<br/>arama önbelleği)]
    S[(Nesne deposu<br/>fotoğraflar)]
  end
  B[Arama ve yanıt motorları] --> W
  C --> W --> API
  P --> API
  API --> DB
  API --> R
  J --> DB
  API --> M[E-posta / SMS / bildirim]
  W --> S
```

**Teknoloji önerisi:** Next.js (sunucuda üretilen sayfa SEO için şart), TypeScript, PostgreSQL + PostGIS (yarıçap sorgusu ve kesin rezervasyon kısıtı aynı veritabanında), Redis. Başlangıçta tek uygulama yeterlidir; mikroservise gerek yoktur.

**Prototip neden çerçevesiz?** Hesap kuralları DOM'dan ayrı, saf JavaScript dosyalarındadır. Aynı dosyayı tarayıcı, statik sayfa üretici ve testler kullanır. Next.js'e geçerken `engine.js` ve `seo.js` taşınır, yalnızca `app.js` yeniden yazılır.

## 5. Müsaitlik motoru

### Durumlar

```mermaid
stateDiagram-v2
  [*] --> Musait
  Musait --> Opsiyonlu: teyit (72 saat)
  Musait --> Dolu: doğrudan rezervasyon
  Opsiyonlu --> Dolu: çift kabul etti
  Opsiyonlu --> Musait: süre doldu / vazgeçildi
  Dolu --> Musait: iptal
```

| Durum | Aramada | Teklif istenebilir mi | Takvim rengi |
|---|---|---|---|
| Müsait | Görünür, önde | Evet | Yeşil |
| Opsiyonlu | Görünür, arkada; gizlenebilir | Evet, yanına bir favori önerilir | Sarı, kesik çerçeve |
| Dolu | Görünmez | Hayır | Gri, üstü çizili |

Renk tek başına kullanılmaz: biçim de değişir, geniş ekranda her günde durum adı yazar, ekran okuyucu durumu okur.

### Arama sırası

1. İl ve kategori
2. Kapasite: `min ≤ misafir ≤ max`
3. Yemek ve müzik için mesafe: `mesafe ≤ min(kullanıcı yarıçapı, tedarikçinin hizmet alanı)`. Merkez, seçili salondur; salon yoksa ilçe merkezi, ilçe de seçilmediyse il merkezi.
   Salonda mesafe yalnızca ilçe seçilince uygulanır: ilçedeki salonların hepsi, komşu ilçelerden yarıçap içindekiler gelir.
4. Tarih durumu: dolu olan elenir
5. Kategori filtreleri. Tarz, menü ve müzik türünde seçeneklerden biri yeter; diyet, alan ve olanaklarda hepsi aranır.
6. Sıralama: önce seçilen ilçe, sonra müsait olanlar, sonra puan ve yorum sayısı

Bir ilçede o gün boş işletme kalmadıysa liste boş gösterilmez; durum yazılır ve komşu ilçeler uzaklıklarıyla sıralanır.

### SQL karşılığı

PostgreSQL için yazılmıştır. SQLite karşılığı `server/database.mjs` içindeki `search()` işlevidir.

```sql
SELECT v.id, v.name, ST_Distance(v.geo, :merkez) / 1000 AS km,
       COALESCE(a.status, 'free') AS status
FROM vendors v
LEFT JOIN availability a ON a.vendor_id = v.id AND a.day = :tarih
WHERE v.category = 'yemek' AND v.published
  AND :misafir BETWEEN v.min_guests AND v.max_guests
  AND ST_DWithin(v.geo, :merkez, LEAST(:yaricap_km, v.service_km) * 1000)
  AND (COALESCE(a.status, 'free') = 'free'
       OR (a.status = 'hold'))
ORDER BY (COALESCE(a.status, 'free') = 'hold'), v.rating DESC;
```

### Aynı tarihi iki kişiye satmamak

Arama sonucu eskiyebilir, bu yüzden kesin karar veritabanındadır. `availability` tablosunda `(vendor_id, day, slot)` birincil anahtardır. Opsiyon şu tek komutla alınır; satır dönmezse tarih kapılmıştır:

```sql
INSERT INTO availability (vendor_id, day, slot, status, hold_request_id, hold_until)
VALUES (:v, :gun, :slot, 'hold', :istek, now() + interval '72 hours')
ON CONFLICT (vendor_id, day, slot) DO UPDATE
  SET status = 'hold', hold_request_id = EXCLUDED.hold_request_id, hold_until = EXCLUDED.hold_until
  WHERE availability.status = 'free'
     OR (availability.status = 'hold' AND availability.hold_until < now())
RETURNING vendor_id;
```

`slot`, aynı gün birden çok iş alabilen ekipler içindir: salon 1 slot, iki ekipli catering firması 2 slot açar. Prototip tek slot kullanır.

## 6. Bütçe hesabı

```
Tahmini toplam = salon kirası + (kişi başı yemek × misafir sayısı) + müzik ücreti
```

- Her tedarikçinin başlayan fiyatı ve üç paketi vardır. Sepette paket değiştirilebilir.
- Bütçe hedefi girilirse sepet farkı gösterir.
- **Salona en uygun ikiliyi bul:** salonun çevresindeki müsait yemek ve müzik ekiplerinin bütün eşleşmelerini dener. Bütçeye sığanlar içinde puanı en yüksek olanı, hiçbiri sığmıyorsa en ucuzunu seçer.
- Ulaşım, süsleme ve ek hizmetler dahil değildir; arayüzde yazılıdır.

## 7. Veri modeli

Bu bölüm hedeflenen yayın sürümünü anlatır. Çalışan tablolar [VERITABANI.md](VERITABANI.md) ve `db/schema.sql` içindedir. Henüz kurulmayanlar: `bookings` (şimdilik `request_items.status = 'kabul'`), `reviews`, `verifications` ve gün içi `slot`.

```mermaid
erDiagram
  VENDORS ||--o{ PACKAGES : sunar
  VENDORS ||--o{ AVAILABILITY : yonetir
  VENDORS ||--o{ REVIEWS : alir
  VENDORS ||--o{ VERIFICATIONS : belgeler
  USERS ||--o{ REQUESTS : olusturur
  USERS ||--o{ PLANS : kaydeder
  USERS ||--o| VENDORS : yonetir
  USERS ||--o{ SESSIONS : acar
  REQUESTS ||--|{ REQUEST_ITEMS : icerir
  VENDORS ||--o{ REQUEST_ITEMS : yanitlar
  REQUEST_ITEMS ||--o| BOOKINGS : donusur
  BOOKINGS ||--o| REVIEWS : dogrular
```

| Tablo | Önemli alanlar |
|---|---|
| `provinces`, `districts` | Resmi 81 il ve 973 ilçe: name, slug, geo (merkez noktası). İlçe adı tekil değildir, anahtar il + ilçedir |
| `users` | role (`musteri` / `isletme`), name, email, password_hash, email_verified_at, created_at. Tekil anahtar: email + role |
| `sessions` | user_id, token_hash, expires_at, last_seen_at |
| `plans` | user_id, province_id, district_id, day, guests, budget, items (jsonb) |
| `vendors` | owner_id, category, name, slug, district_id, geo, min_guests, max_guests, service_km, base_price, attrs (jsonb), allows_outside_vendors, cancel_policy, published |
| `packages` | vendor_id, name, includes, price, unit (`event` / `person`) |
| `availability` | vendor_id, day, slot, status, hold_request_id, hold_until |
| `requests` | user_id, day, province_id, district_id (boş olabilir), guests, note, created_at |
| `request_items` | request_id, vendor_id, package_id, role (`secim` / `aday`), status, quoted_price, answered_at |
| `bookings` | request_item_id, deposit, contract_url, cancelled_at |
| `reviews` | booking_id, rating, text. Rezervasyonu olmayan yorum yazamaz |
| `verifications` | vendor_id, type (vergi levhası, işletme belgesi, helal sertifikası), status, valid_until |

`allows_outside_vendors` zorunlu alandır. Dışarıdan yemek firması kabul etmeyen salon bu iş modeline uymaz ve yayına alınmaz.

## 8. API

Yayın sürümünün uçları. Çalışanların listesi [VERITABANI.md](VERITABANI.md#api) içindedir.

| Uç nokta | İş |
|---|---|
| `GET /api/v1/search?cat=&city=&district=&date=&guests=&venue=&radius=&…` | Liste ve gizlenen sayıları |
| `GET /api/v1/search/days?city=&from=&to=&guests=` | Yakın tarihler şeridi |
| `GET /api/v1/vendors/{slug}` | Profil, paketler, yorumlar |
| `GET /api/v1/vendors/{id}/calendar?month=2027-06` | Aylık durum. Neden dolu olduğu dışarı verilmez |
| `POST /api/v1/cart/check` | Çakışma ve toplam |
| `POST /api/v1/auth/register`, `/login`, `/logout` | Kayıt, giriş, çıkış. Kayıtta `role` zorunludur |
| `POST /api/v1/auth/verify-email`, `/forgot`, `/reset` | E-posta doğrulama ve parola sıfırlama, tek kullanımlık ve süreli bağlantıyla |
| `GET`, `PATCH`, `DELETE /api/v1/me` | Hesap bilgisi, düzenleme, silme |
| `GET`, `PUT /api/v1/me/plan` | Müşterinin kayıtlı planı |
| `POST /api/v1/requests` | Toplu teklif isteği. `Idempotency-Key` ile çift gönderim önlenir |
| `POST /api/v1/requests/{id}/accept` | Kabul: seçilen bütün tarihler tek işlemde dolu yapılır, biri başarısızsa hiçbiri yazılmaz |
| `PUT /api/v1/vendor/calendar` | Tedarikçi takvimi, toplu gün güncelleme |
| `POST /api/v1/vendor/request-items/{id}/answer` | Teyit, fiyat veya dolu yanıtı |

## 9. Sayfa yapısı

| Adres | İçerik | Dizine açık |
|---|---|---|
| `/` | Arama, liste, sepet, fiyat tablosu, SSS | Evet |
| `/iller/` | 81 il, her birinin üç listesine bağlantı | Evet |
| `/mekanlar/istanbul/` | İldeki bütün salonlar, ilçe bağlantıları | Evet |
| `/mekanlar/istanbul/15-haziran-2027-musait-dugun-salonlari/` | O gün uygun olanlar | En az 3 müsait seçenek varsa |
| `/mekanlar/istanbul/erguvan-yali/` | Salon profili | Evet |
| `/yemek/…`, `/muzik/…` | Aynı yapı | Aynı kural |
| Karşılaştırma, teklifler | Kişiye özel | Hayır |
| `/giris/`, `/kayit/`, `/hesap/` | Müşteri ve işletme girişi, kayıt, hesap bilgileri | Hayır |
| `/isletmeler/` | İşletme sahiplerine tanıtım | Evet |
| `/panel/` | Tedarikçi paneli | Hayır |

Ana ekran sırası: arama çubuğu (tarih, il, ilçe, kişi), üç numaralı adım, filtre + liste + Düğün Planım. Plan masaüstünde sağda, telefonda altta sabittir. Renk, yazı tipi ve bileşen kararları [TASARIM.md](TASARIM.md) belgesindedir.

## 10. Tedarikçi paneli

| Bölüm | İşlev |
|---|---|
| Takvim | Renk kodlu ay görünümü, güne dokunarak durum değiştirme, aylık müsait/opsiyonlu/dolu sayısı |
| Gelen istekler | Tarih, kişi sayısı, paket, tutar, not; teyit veya dolu yanıtı |
| Profil ve paketler | Fotoğraf, açıklama, üç paket, iptal koşulu |
| Doğrulama | Belge yükleme, onay durumu, geçerlilik tarihi |
| Takvim eşitleme (2. aşama) | Google Calendar / iCal ile iki yönlü |

Takvimin güncel kalması ürünün en zor kısmıdır. Önlemler: 14 gündür açılmayan takvim için hatırlatma, 30 günde "müsaitlik teyit edilmedi" etiketi, yanıt süresinin sıralamaya etkisi.

## 11. Hesaplar ve giriş

| Sayfa | Misafir | Müşteri | İşletme sahibi |
|---|---|---|---|
| Planla, profil | Açık | Açık | Açık |
| Karşılaştır | Açık, form yerine kayıt daveti | Teklif formu açık | Form kapalı, nedeni yazılır |
| Tekliflerim | Giriş ister | Yalnızca kendi istekleri | Panele yönlendirir |
| İşletme paneli | Tanıtım sayfası | Tanıtım sayfası | Yalnızca kendi işletmesi |

- Aynı e-postayla hem müşteri hem işletme hesabı açılabilir. Bilgiler diğer türe aitse bu, yalnızca parola doğruysa söylenir.
- Hatalı parola ile kayıtsız e-posta aynı iletiyi alır.
- İşletme kategorisi kayıttan sonra değişmez; paketler ve gelen istekler ona bağlıdır.
- Hesap silinince ilan, gelen istekler ve kayıtlı plan da silinir; o hesap için ayrılmış günler açılır.
- Parola en az 10 karakterdir. Yalnızca rakam, bilinen kalıplar (parola123, qwerty, takım adları) ve kişinin adı veya e-postası kabul edilmez. Büyük harf ya da simge zorunluluğu yoktur.
- E-posta, parola ve hesap silme için şimdiki parola yeniden istenir. Açık kalmış bir oturumla hesap ele geçirilemez.
- Çıkışta arama, plan, süzgeç, not ve onay kutusu sıfırlanır; aynı bilgisayardaki sonraki kişiye kalmaz.
- Bir sekmede yapılan çıkış, silme ve parola değişikliği açık olan öbür sekmelere de yansır.
- Sahibi olan işletmeye örnek hesap düğmesiyle girilemez. Örnek işletme hesabı gerçek hesapların isteklerini görmez.

| Konu | Dosyadan açılınca | `npm start` ile | Yayın sürümü |
|---|---|---|---|
| Hesap kaydı | Tarayıcının `localStorage` alanı | SQLite | PostgreSQL |
| Parola | PBKDF2-SHA-256, 600.000 tur, kişiye özel tuz | scrypt (N=2^17), kişiye özel tuz, sunucuda | argon2id |
| Oturum | Tarayıcıdaki hesap kimliği | `HttpOnly`, `SameSite=Strict` çerez; iptal edilebilir | Ayrıca `Secure` |
| Oturum süresi | 2 saat işlemsiz | 2 saat işlemsiz, en çok 24 saat | Aynı |
| Deneme sınırı | E-posta başına 5 hatadan sonra 30 saniye, her hatada iki katı, en çok 15 dakika | Aynısı, ayrıca IP başına 30 | Aynı |
| E-posta doğrulama, parola sıfırlama | Yok | Yok | Var |
| Yetki | Arayüz gizler | Sunucu her istekte denetler | Ayrıca satır düzeyinde yetki |

**Dosyadan açılan sitenin sınırı.** Sunucu olmadığı için önlemler yalnızca siteyi arayüzünden kullanan birine karşıdır, şunlar kapatılamaz:

- Bilgisayarı kullanan kişi geliştirici araçlarından kayıtları okuyabilir, değiştirebilir, oturumu ve deneme sayacını elle ayarlayabilir.
- Kayıtlı ad, e-posta ve notlar şifreli değildir; yalnızca parola özetlenir.
- E-postanın kişiye ait olduğu doğrulanmaz, unutulan parola yenilenemez.
- Aynı alan adındaki başka sayfalar (örneğin aynı kullanıcının öbür GitHub Pages projeleri) aynı depoyu okuyabilir.

`npm start` ile açılan sitede ilk ve son madde geçerli değildir: kayıtlar veritabanındadır, oturum ve sayaç sunucudadır. Yine de e-posta doğrulanmaz ve bağlantı şifreli değildir; gerçek kullanıcıyla yayına almadan önce [eksik olanlar](VERITABANI.md#güvenlik) tamamlanmalıdır.

## 12. Güven, hukuk, güvenlik

- **Doğrulama rozeti** yalnızca vergi kaydı ve işletme belgesi onaylanınca verilir. "Helal" etiketi geçerli sertifika ister.
- **Yorum** yalnızca platformda tamamlanan rezervasyondan sonra yazılır.
- **KVKK:** iletişim bilgisi yalnızca istek gönderilen tedarikçiye açılır; aydınlatma metni ve açık rıza ayrı tutulur; düğünden 12 ay sonra anonimleştirilir (süre önerisidir).
- **Cayma hakkı:** Mesafeli Sözleşmeler Yönetmeliği md. 15, belirli tarihte yapılması gereken bazı hizmetleri (yiyecek-içecek tedariki, eğlence gibi) cayma hakkı dışında tutar. Düğün hizmetlerinin her birinin bu kapsama girip girmediği yayından önce bir hukukçuya sorulmalıdır.
- **Güvenlik, prototipte olanlar:** kullanıcı metinleri kaçışlanarak basılır; tarayıcıdan okunan her kayıt alan alan denetlenir; içerik güvenlik politikası (CSP) yalnızca sitenin kendi betiklerine izin verir ve sayfanın başka adreslere veri göndermesini kapatır; veritabanı sorguları bağlı değişkenlerle çalışır ve her uçta yetki denetlenir; yüklenen fotoğraf yeniden çizilir, içindeki konum bilgisi kalmaz; sunucu yalnızca bu bilgisayara açıktır ve güvenlik başlıklarını gönderir. Denetimler `test/security.test.mjs` ve `test/api.test.mjs` dosyalarındadır.
- **Güvenlik, yayınla gelecekler:** HTTPS ve HSTS, `Secure` çerez, veritabanında satır düzeyinde yetki, yedekleme, kayıt izleri.
- **Dış kaynak:** yazı tipleri Google Fonts'tan gelir, ziyaretçinin IP adresi Google'a iletilir. Yayından önce yazı tipleri siteye taşınmalıdır (KVKK).

## 13. Kalite hedefleri

| Ölçüt | Hedef |
|---|---|
| LCP / INP / CLS (75. yüzdelik) | ≤ 2,5 sn / ≤ 200 ms / ≤ 0,1 |
| Arama yanıtı (95. yüzdelik) | ≤ 300 ms |
| Erişilebilirlik | WCAG 2.2 AA; klavyeyle tam kullanım |
| Çifte rezervasyon | 0 |
| Tedarikçi yanıt süresi (ortanca) | ≤ 6 saat |

Bunlar hedeftir; prototipte yalnızca hesap kuralları, veritabanı, API ve sayfa üretimi testlidir.

## 14. Yol haritası

1. **MVP:** tek şehir, 60 tedarikçi, arama + sepet + teklif + tedarikçi takvimi. Başarı ölçüsü: isteklerin yarısından çoğuna 24 saatte yanıt.
2. **Rezervasyon:** kapora ödemesi, sözleşme, takvim eşitleme, yorumlar.
3. **Genişleme:** yeni şehirler; fotoğraf, süsleme, gelin arabası gibi yeni kalemler; koordinatör eşliği.

Gelir modeli önerisi: çift için ücretsiz; tedarikçiden tamamlanan rezervasyon başına komisyon veya aylık üyelik. Ücretli sıralama yapılırsa "Reklam" etiketiyle ayrılır.
