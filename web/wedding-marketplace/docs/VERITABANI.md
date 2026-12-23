# Veritabanı

Site `npm start` ile açıldığında bütün kayıtlar SQLite veritabanına yazılır: hesaplar, oturumlar, planlar, teklif istekleri, işletmeler ve takvimleri. Veritabanı tek dosyadır (`db/ayrica.db`), ilk açılışta kendiliğinden kurulur ve örnek verilerle dolar.

**Neden SQLite?** Ayrı bir veritabanı programı kurmak gerekmez; Node.js 22.13 ve üstünde hazır gelir, projeyi indiren herkes tek komutla çalıştırır. Aynı anda çok kişinin yazdığı gerçek bir yayında PostgreSQL daha uygundur; geçiş [aşağıda](#postgresqle-geçiş).

## Kullanım

| Komut | Ne yapar |
|---|---|
| `npm start` | Siteyi ve API'yi açar, gerekirse veritabanını kurar |
| `npm run db` | Tabloları, satır sayılarını ve bütünlük denetimini gösterir |
| `npm run db -- "SELECT name FROM provinces LIMIT 5"` | Tek sorgu çalıştırır, yalnızca okur |
| `npm run db:reset` | Siler ve baştan kurar. **Kayıtlı hesaplar ve istekler de silinir** |

Tabloları gözle görmek için [DB Browser for SQLite](https://sqlitebrowser.org) programında `db/ayrica.db` dosyasını açın. Denenecek 10 sorgu [`db/ornek-sorgular.sql`](../db/ornek-sorgular.sql) içindedir. Bir salonun `base_price` değerini değiştirip kaydedin, sayfayı yenileyin: yeni fiyat sitede görünür.

`db/ayrica.db` kişisel veri içerir. Program dosyanın yanına bir `.gitignore` koyar, böylece Git onu depoya eklemez. Dosyaları GitHub'a elle yüklüyorsanız `.db` dosyasını seçmeyin. Depoda yalnızca şema ve veriyi üreten kod bulunur.

## Nasıl bağlanır

```mermaid
flowchart LR
  T[Tarayıcı<br/>js/app.js, js/db.js] -- "fetch /api/v1/..." --> A[server/api.mjs<br/>yetki ve kurallar]
  A --> G[server/auth.mjs<br/>parola, oturum]
  A --> D[server/database.mjs<br/>şema, sorgular]
  G --> D
  D --> S[(db/ayrica.db)]
```

`index.html` dosyasına çift tıklanınca sunucu olmaz; site o zaman eskisi gibi tarayıcı deposuyla (`js/account.js`) çalışır. İki yol aynı arayüzü ve aynı kayıt kurallarını (`js/rules.js`) kullanır.

## Tablolar

```mermaid
erDiagram
  provinces ||--|{ districts : icerir
  districts ||--o{ vendors : bulunur
  users ||--o| vendors : yonetir
  vendors ||--o| vendor_photos : ekler
  vendors ||--o{ vendor_features : tasir
  features ||--o{ vendor_features : secilir
  users ||--o{ requests : gonderir
  requests ||--|{ request_items : icerir
  vendors ||--o{ request_items : yanitlar
  vendors ||--o{ availability : isaretler
  request_items |o--o{ availability : ayirir
  users ||--o| plans : kaydeder
  plans ||--o{ plan_items : icerir
  vendors ||--o{ plan_items : girer
  users ||--o{ sessions : acar
```

| Tablo | İçerik | Başlangıçta |
|---|---|---|
| `provinces`, `districts` | İl ve ilçeler, merkez koordinatları | 81 il, 973 ilçe |
| `users` | Müşteri ve işletme hesapları. Aynı e-posta iki türde birer hesap açabilir | 1 örnek müşteri |
| `vendors` | Salon, yemek firması, müzik ekibi. `owner_id` boşsa örnek işletmedir | 7.119 işletme |
| `vendor_photos` | İşletmenin yüklediği fotoğraf | Boş |
| `features`, `vendor_features` | Süzgeç seçenekleri ve hangi işletmede bulundukları (çoka çok) | 33 seçenek |
| `packages` | Kategori başına üç paket ve fiyat çarpanı | 9 paket |
| `requests`, `request_items` | Teklif isteği ve isteğin gittiği her işletme | Boş |
| `availability` | Opsiyonlu, dolu veya elle açılmış günler | Boş |
| `plans`, `plan_items` | Müşterinin kayıtlı planı ve favorileri | Boş |
| `sessions`, `login_attempts` | Açık oturumlar ve hatalı deneme sayacı | Boş |

İki görünüm okumayı kolaylaştırır: `vendor_prices` paket fiyatlarını hesaplar, `request_list` istekleri ad ve yer bilgisiyle listeler.

## Tasarım kararları

- **Bir gün iki çifte satılamaz.** `availability` tablosunun birincil anahtarı `(vendor_id, day)` çiftidir. Kabul işlemi tek bir hareket (transaction) içinde yapılır: ya bütün takvimler dolar ya hiçbiri.
- **Tekrarlanan bilgi yoktur.** İl, ilçe ve özellik adları birer kez yazılır. Paket fiyatı saklanmaz, başlayan fiyattan hesaplanır. İstekteki `price` bilerek kopyalanır: işletme sonradan zam yapsa da gönderilen istekteki tutar değişmez.
- **Kurallar tablolardadır.** `CHECK`, `UNIQUE` ve yabancı anahtarlar hatalı kaydı programdan bağımsız olarak geri çevirir: olmayan tarih, eksi fiyat, başka ilin ilçesi, sahipsiz istek yazılamaz. Tablolar `STRICT` olduğu için sayı sütununa metin girmez.
- **Silmek temiz siler.** Hesap silinince ilan, plan, istek ve oturum `ON DELETE CASCADE` ile gider; `release_hold` tetikleyicisi o hesaba ayrılmış günleri açar.
- **Örnek işletmelerin takvimi kurgudur** ve formülle üretilir (`js/engine.js`). 7.119 işletmenin her günü için satır yazmak yerine yalnızca gerçek değişiklikler saklanır.

## API

Sayfanın kullandığı uçlar. Hepsi `/api/v1/` altındadır, JSON alır ve verir.

| Uç nokta | İş | Kim |
|---|---|---|
| `POST auth/register`, `auth/login`, `auth/logout` | Kayıt, giriş, çıkış | Herkes |
| `POST auth/demo`, `auth/back` | Örnek hesaba geçiş ve dönüş | Herkes |
| `GET me` | Hesap, istekler, takvim değişiklikleri | Herkes, yalnızca kendi kaydı |
| `PATCH me`, `PUT me/login`, `DELETE me` | Bilgiler, e-posta ve parola, silme | Hesap sahibi |
| `PUT me/plan` | Planı kaydetme | Müşteri |
| `POST requests`, `DELETE requests/{id}`, `POST requests/{id}/accept` | İstek gönderme, silme, kabul | Müşteri, kendi isteği |
| `POST vendor/requests/{id}/answer` | Teyit veya dolu yanıtı | İşletme, kendine gelen istek |
| `PUT`, `DELETE vendor/calendar` | Günü işaretleme, takvimi başa döndürme | İşletme, kendi takvimi |
| `GET search?cat=&city=&district=&date=&guests=&radius=&sort=` | SQL ile arama | Herkes |
| `GET vendors/{id}`, `vendors/{id}/photo`, `catalog.js` | Profil, fotoğraf, işletme listesi | Herkes |

Örnek: <http://localhost:4173/api/v1/search?cat=salon&city=bursa&date=2027-06-12&guests=200>

## Güvenlik

- **SQL enjeksiyonu:** Değerler sorguya hiçbir zaman eklenmez, `?` ile bağlanır. Sıralama ölçütü istekten alınmaz, sabit bir listeden seçilir.
- **Yetki:** İsteği yapan kişi oturum çerezinden okunur. Her sorgu `user_id` veya `vendor_id` ile sınırlıdır; başkasının kaydı "bulunamadı" yanıtı alır. İşletme, isteğin gittiği öbür işletmeleri görmez.
- **Parola:** scrypt (N=131072, r=8, p=1) ve kişiye özel tuz. Veritabanını gören biri parolayı okuyamaz.
- **Oturum:** Rastgele 256 bit anahtar `HttpOnly`, `SameSite=Strict` çerezdedir; tabloda yalnızca özeti durur. 2 saat işlemsizlikte veya 24 saatte kapanır. Parola değişince öbür oturumlar düşer.
- **Deneme sınırı:** E-posta başına 5, IP başına 30 hatadan sonra artan bekleme.
- **Başka site adına istek (CSRF):** Kaynak denetlenir, yalnızca JSON kabul edilir.
- **Sunucu yalnızca bu bilgisayara açıktır.** Ağa açılırsa (`HOST=0.0.0.0`) parola uçları kapanır, çünkü bağlantı şifreli değildir.

**Yayına almadan önce eksik olanlar:** HTTPS ve `Secure` çerez, e-posta doğrulama ve parola sıfırlama, yedekleme, kayıt izleri, vekil sunucu arkasında gerçek IP. Bu sürüm okul sunumu içindir.

## PostgreSQL'e geçiş

Şema standart SQL'e yakındır. Değişecek yerler: `STRICT` ve `WITHOUT ROWID` kalkar; milisaniye sütunları `timestamptz`, `day` sütunları `date`, 0/1 sütunu `boolean`, `filters` alanı `jsonb` olur; `INTEGER PRIMARY KEY` yerine `GENERATED ALWAYS AS IDENTITY` gelir; uzaklık PostGIS ile hesaplanır. Sorgular `server/` klasöründe toplandığı için arayüz değişmez.

## Testler

`npm test` şemayı ve API'yi de dener (`test/db.test.mjs`, `test/api.test.mjs`). SQL araması, tarayıcıdaki arama motoruyla 315 ayrı aramada karşılaştırılır; aynı işletmeleri aynı sırada vermek zorundadır.
