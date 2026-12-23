/* Ayrıca veritabanı şeması (SQLite). server/database.mjs ilk açılışta çalıştırır.
   Günler 'YYYY-AA-GG' metni, anlar 1970'ten beri geçen milisaniyedir. */

/* ---- Yer bilgisi: 81 il, 973 ilçe ---- */
CREATE TABLE provinces (
  id    TEXT PRIMARY KEY,                       -- 'istanbul'
  name  TEXT NOT NULL UNIQUE,
  lat   REAL NOT NULL,
  lng   REAL NOT NULL
) STRICT;

CREATE TABLE districts (
  province_id TEXT NOT NULL REFERENCES provinces,
  id          TEXT NOT NULL,                    -- 'kadikoy'; ilçe adı tekil değildir, anahtar il + ilçedir
  name        TEXT NOT NULL,
  lat         REAL NOT NULL,
  lng         REAL NOT NULL,
  PRIMARY KEY (province_id, id)
) STRICT;

/* ---- Hesaplar ---- */
CREATE TABLE users (
  id            TEXT PRIMARY KEY,
  role          TEXT NOT NULL CHECK (role IN ('musteri', 'isletme')),
  name          TEXT NOT NULL CHECK (length(name) BETWEEN 2 AND 80),
  email         TEXT NOT NULL CHECK (email = lower(email) AND length(email) <= 120),
  password_hash TEXT,                           -- scrypt özeti; boşsa parolayla girilemez (örnek müşteri)
  created_at    INTEGER NOT NULL,
  UNIQUE (email, role)                          -- aynı kişi hem müşteri hem işletme hesabı açabilir
) STRICT;

/* ---- İşletmeler ---- */
CREATE TABLE vendors (
  id             TEXT PRIMARY KEY,              -- 'erguvan-yali'
  owner_id       TEXT UNIQUE REFERENCES users ON DELETE CASCADE, -- boşsa örnek işletmedir
  category       TEXT NOT NULL CHECK (category IN ('salon', 'yemek', 'muzik')),
  name           TEXT NOT NULL,
  description    TEXT,
  province_id    TEXT NOT NULL,
  district_id    TEXT NOT NULL,
  lat            REAL NOT NULL,
  lng            REAL NOT NULL,
  base_price     INTEGER NOT NULL CHECK (base_price BETWEEN 1 AND 10000000), -- TL; yemekte kişi başı
  min_guests     INTEGER NOT NULL,
  max_guests     INTEGER NOT NULL,
  service_km     INTEGER CHECK (service_km > 0), -- salonda boş
  cancel_policy  TEXT NOT NULL CHECK (cancel_policy IN ('esnek', 'orta', 'siki')),
  photo          TEXT NOT NULL,                 -- img/<photo>.webp; işletmenin kendi fotoğrafı vendor_photos içindedir
  response_hours INTEGER NOT NULL DEFAULT 24,
  weddings_done  INTEGER NOT NULL DEFAULT 0,
  rating         REAL NOT NULL DEFAULT 0 CHECK (rating BETWEEN 0 AND 5),
  review_count   INTEGER NOT NULL DEFAULT 0,
  verified       INTEGER NOT NULL DEFAULT 0 CHECK (verified IN (0, 1)),
  created_at     INTEGER NOT NULL,
  FOREIGN KEY (province_id, district_id) REFERENCES districts,
  CHECK (min_guests >= 0 AND max_guests > min_guests),
  CHECK ((category = 'salon') = (service_km IS NULL))
) STRICT;
CREATE INDEX vendors_by_place ON vendors (province_id, category, district_id);

CREATE TABLE vendor_photos (
  vendor_id TEXT PRIMARY KEY REFERENCES vendors ON DELETE CASCADE,
  mime      TEXT NOT NULL CHECK (mime IN ('image/webp', 'image/jpeg', 'image/png')),
  data      BLOB NOT NULL CHECK (length(data) <= 800000),
  version   TEXT NOT NULL                       -- adres değişsin diye: tarayıcı eski fotoğrafı göstermez
) STRICT;

/* Süzgeç seçenekleri ve hangi işletmede bulundukları (çoka çok ilişki) */
CREATE TABLE features (
  id       INTEGER PRIMARY KEY,
  category TEXT NOT NULL CHECK (category IN ('salon', 'yemek', 'muzik')),
  kind     TEXT NOT NULL,                       -- 'style', 'diet', 'genre' ...
  label    TEXT NOT NULL,                       -- 'Tarz', 'Diyet seçeneği' ...
  value    TEXT NOT NULL,                       -- 'Bohem', 'Vegan' ...
  UNIQUE (category, kind, value)
) STRICT;

CREATE TABLE vendor_features (
  vendor_id  TEXT NOT NULL REFERENCES vendors ON DELETE CASCADE,
  feature_id INTEGER NOT NULL REFERENCES features,
  pos        INTEGER NOT NULL,                  -- ekrandaki sıra
  PRIMARY KEY (vendor_id, feature_id)
) STRICT, WITHOUT ROWID;
CREATE INDEX vendor_features_by_feature ON vendor_features (feature_id);

/* Her kategoride üç paket. Fiyat saklanmaz, vendor_prices görünümünde hesaplanır. */
CREATE TABLE packages (
  category TEXT NOT NULL CHECK (category IN ('salon', 'yemek', 'muzik')),
  tier     INTEGER NOT NULL CHECK (tier BETWEEN 0 AND 2),
  name     TEXT NOT NULL,
  includes TEXT NOT NULL,
  factor   REAL NOT NULL CHECK (factor >= 1),   -- başlayan fiyatın kaç katı
  PRIMARY KEY (category, tier)
) STRICT;

/* ---- Teklif istekleri ---- */
CREATE TABLE requests (
  id          TEXT PRIMARY KEY,
  user_id     TEXT NOT NULL REFERENCES users ON DELETE CASCADE,
  day         TEXT NOT NULL CHECK (day IS date(day)),
  province_id TEXT NOT NULL REFERENCES provinces,
  district_id TEXT,                             -- boşsa ilin tamamı
  guests      INTEGER NOT NULL CHECK (guests BETWEEN 20 AND 1500),
  note        TEXT NOT NULL DEFAULT '' CHECK (length(note) <= 500),
  created_at  INTEGER NOT NULL,
  FOREIGN KEY (province_id, district_id) REFERENCES districts
) STRICT;
CREATE INDEX requests_by_user ON requests (user_id, created_at);

CREATE TABLE request_items (
  id          INTEGER PRIMARY KEY,
  request_id  TEXT NOT NULL REFERENCES requests ON DELETE CASCADE,
  vendor_id   TEXT NOT NULL REFERENCES vendors ON DELETE CASCADE,
  tier        INTEGER NOT NULL CHECK (tier BETWEEN 0 AND 2),
  role        TEXT NOT NULL CHECK (role IN ('secim', 'aday')),      -- plandaki seçim veya favori
  status      TEXT NOT NULL DEFAULT 'bekliyor' CHECK (status IN ('bekliyor', 'teyit', 'red', 'kabul', 'serbest')),
  price       INTEGER NOT NULL,                 -- istek anındaki tutar; işletme sonradan zam yapsa da değişmez
  answered_at INTEGER,
  UNIQUE (request_id, vendor_id)
) STRICT;
CREATE INDEX request_items_by_vendor ON request_items (vendor_id, status);

/* ---- Takvim ----
   Birincil anahtar işletme + gündür: aynı gün için ikinci satır açılamaz, tarih iki çifte satılamaz.
   Satırı olmayan gün müsaittir. Örnek işletmelerde satırı olmayan günün durumunu engine.js üretir (kurgu takvim). */
CREATE TABLE availability (
  vendor_id  TEXT NOT NULL REFERENCES vendors ON DELETE CASCADE,
  day        TEXT NOT NULL CHECK (day IS date(day)),
  status     TEXT NOT NULL CHECK (status IN ('free', 'hold', 'booked')),
  item_id    INTEGER REFERENCES request_items ON DELETE SET NULL,   -- günü ayıran istek; işletme elle işaretlediyse boş
  hold_until INTEGER,                                               -- teyitten 72 saat sonra opsiyon düşer
  PRIMARY KEY (vendor_id, day),
  CHECK (hold_until IS NULL OR status = 'hold')
) STRICT, WITHOUT ROWID;
CREATE INDEX availability_by_item ON availability (item_id);
CREATE INDEX availability_expiring ON availability (hold_until) WHERE hold_until IS NOT NULL;

/* İstek silinince ayırdığı gün açılır (hesap silinince de çalışır). */
CREATE TRIGGER release_hold BEFORE DELETE ON request_items WHEN OLD.status = 'teyit'
BEGIN
  UPDATE availability SET status = 'free', item_id = NULL, hold_until = NULL WHERE item_id = OLD.id AND status = 'hold';
END;

/* ---- Müşterinin kayıtlı planı ---- */
CREATE TABLE plans (
  user_id     TEXT PRIMARY KEY REFERENCES users ON DELETE CASCADE,
  province_id TEXT NOT NULL REFERENCES provinces,
  district_id TEXT,
  day         TEXT NOT NULL CHECK (day IS date(day)),
  guests      INTEGER NOT NULL CHECK (guests BETWEEN 20 AND 1500),
  budget      INTEGER NOT NULL DEFAULT 0 CHECK (budget >= 0),
  filters     TEXT NOT NULL DEFAULT '{}' CHECK (json_valid(filters)),
  updated_at  INTEGER NOT NULL,
  FOREIGN KEY (province_id, district_id) REFERENCES districts
) STRICT;

CREATE TABLE plan_items (
  user_id   TEXT NOT NULL REFERENCES plans ON DELETE CASCADE,
  vendor_id TEXT NOT NULL REFERENCES vendors ON DELETE CASCADE,
  role      TEXT NOT NULL CHECK (role IN ('secim', 'aday')),
  tier      INTEGER NOT NULL DEFAULT 0 CHECK (tier BETWEEN 0 AND 2),
  pos       INTEGER NOT NULL,
  PRIMARY KEY (user_id, vendor_id, role)
) STRICT, WITHOUT ROWID;

/* ---- Oturum ve deneme sınırı ---- */
CREATE TABLE sessions (
  token_hash     TEXT PRIMARY KEY,              -- çerezin SHA-256 özeti: dosyayı gören oturum çalamaz
  user_id        TEXT REFERENCES users ON DELETE CASCADE,
  demo_vendor_id TEXT REFERENCES vendors ON DELETE CASCADE,  -- örnek işletme oturumu
  back_user_id   TEXT REFERENCES users ON DELETE SET NULL,   -- örnek işletmeden dönülecek müşteri
  created_at     INTEGER NOT NULL,
  last_seen_at   INTEGER NOT NULL,
  CHECK ((user_id IS NULL) <> (demo_vendor_id IS NULL))
) STRICT;

CREATE TABLE login_attempts (
  key     TEXT PRIMARY KEY,                     -- e-postanın veya IP adresinin özeti
  fails   INTEGER NOT NULL,
  last_at INTEGER NOT NULL
) STRICT;

/* ---- Görünümler ---- */
/* Paket fiyatı: başlayan fiyat × çarpan, okunur bir tutara yuvarlanır. engine.js içindeki price() ile aynı sonucu verir. */
CREATE VIEW vendor_prices AS
SELECT vendor_id, category, tier, name, includes,
       CASE WHEN factor = 1 THEN base_price ELSE max(base_price, CAST(round(raw / step) AS INTEGER) * step) END AS price,
       CASE category WHEN 'yemek' THEN 'kişi başı' WHEN 'salon' THEN 'kiralama' ELSE 'etkinlik' END AS unit
FROM (SELECT v.id AS vendor_id, v.category, v.base_price, p.tier, p.name, p.includes, p.factor, v.base_price * p.factor AS raw,
             CASE WHEN v.category = 'yemek' THEN 10 WHEN v.base_price * p.factor < 20000 THEN 100 ELSE 1000 END AS step
      FROM vendors v JOIN packages p ON p.category = v.category);

/* İstekler, okunur biçimde: DB Browser gibi bir programda bakmak için */
CREATE VIEW request_list AS
SELECT r.id AS request_id, datetime(r.created_at / 1000, 'unixepoch', 'localtime') AS sent_at, u.name AS customer, r.day,
       pr.name AS province, d.name AS district, r.guests, v.category, v.name AS vendor, p.name AS package, i.price, i.role, i.status
FROM requests r
JOIN users u ON u.id = r.user_id
JOIN provinces pr ON pr.id = r.province_id
LEFT JOIN districts d ON d.province_id = r.province_id AND d.id = r.district_id
JOIN request_items i ON i.request_id = r.id
JOIN vendors v ON v.id = i.vendor_id
JOIN packages p ON p.category = v.category AND p.tier = i.tier;
