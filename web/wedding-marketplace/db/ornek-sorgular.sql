/* Örnek sorgular. DB Browser for SQLite programında db/ayrica.db dosyasını aç, "SQL Kodunu Yürüt" sekmesine yapıştır.
   Hepsi yalnızca okur, veriyi değiştirmez. */

-- 1) Kategoriye göre işletme sayısı ve fiyat aralığı
SELECT category, count(*) AS isletme, min(base_price) AS en_ucuz, round(avg(base_price)) AS ortalama, max(base_price) AS en_pahali
FROM vendors GROUP BY category;

-- 2) En çok düğün salonu olan 10 il
SELECT p.name AS il, count(*) AS salon
FROM vendors v JOIN provinces p ON p.id = v.province_id
WHERE v.category = 'salon' GROUP BY p.id ORDER BY salon DESC, il LIMIT 10;

-- 3) İstanbul'da 200 kişilik, dış mekanı ve otoparkı olan salonlar (iki özelliği birden taşıyanlar)
SELECT v.name AS salon, d.name AS ilce, v.base_price AS fiyat, v.rating AS puan
FROM vendors v
JOIN districts d ON d.province_id = v.province_id AND d.id = v.district_id
JOIN vendor_features vf ON vf.vendor_id = v.id
JOIN features f ON f.id = vf.feature_id
WHERE v.province_id = 'istanbul' AND v.category = 'salon' AND 200 BETWEEN v.min_guests AND v.max_guests
  AND f.value IN ('Dış mekan', 'Otopark')
GROUP BY v.id HAVING count(*) = 2
ORDER BY v.rating DESC, v.base_price;

-- 4) Bir işletmenin paketleri ve 200 kişilik düğündeki tutarı
SELECT name AS paket, includes AS icerik, price AS fiyat, unit AS birim, price * CASE unit WHEN 'kişi başı' THEN 200 ELSE 1 END AS tutar_200_kisi
FROM vendor_prices WHERE vendor_id = 'sini-sofra' ORDER BY tier;

-- 5) Ortalamanın üstünde puan alan, kendi ilindeki ortalama fiyattan ucuz yemek firmaları
WITH ort AS (SELECT province_id, avg(base_price) AS fiyat, avg(rating) AS puan FROM vendors WHERE category = 'yemek' GROUP BY province_id)
SELECT p.name AS il, v.name AS firma, v.base_price AS fiyat, round(ort.fiyat) AS il_ortalamasi, v.rating AS puan
FROM vendors v JOIN ort ON ort.province_id = v.province_id JOIN provinces p ON p.id = v.province_id
WHERE v.category = 'yemek' AND v.base_price < ort.fiyat AND v.rating > ort.puan
ORDER BY v.rating DESC, v.base_price LIMIT 20;

-- 6) Her ilin en yüksek puanlı müzik ekibi (pencere işlevi)
SELECT il, ekip, puan, yorum FROM (
  SELECT p.name AS il, v.name AS ekip, v.rating AS puan, v.review_count AS yorum,
         row_number() OVER (PARTITION BY v.province_id ORDER BY v.rating DESC, v.review_count DESC) AS sira
  FROM vendors v JOIN provinces p ON p.id = v.province_id WHERE v.category = 'muzik')
WHERE sira = 1 ORDER BY il;

-- 7) Gönderilen teklif istekleri (siteden istek gönderince dolar)
SELECT * FROM request_list ORDER BY sent_at DESC;

-- 8) İşletmelerin isteklere yanıt oranı
SELECT v.name AS isletme, count(*) AS istek, sum(i.status <> 'bekliyor') AS yanitlanan, sum(i.status = 'kabul') AS rezervasyon, sum(CASE i.status WHEN 'kabul' THEN i.price ELSE 0 END) AS ciro
FROM request_items i JOIN vendors v ON v.id = i.vendor_id GROUP BY v.id ORDER BY istek DESC;

-- 9) Takvimde ayrılmış günler ve kime ayrıldığı
SELECT v.name AS isletme, a.day AS gun, a.status AS durum, u.name AS musteri, datetime(a.hold_until / 1000, 'unixepoch', 'localtime') AS opsiyon_bitisi
FROM availability a
JOIN vendors v ON v.id = a.vendor_id
LEFT JOIN request_items i ON i.id = a.item_id
LEFT JOIN requests r ON r.id = i.request_id
LEFT JOIN users u ON u.id = r.user_id
WHERE a.status <> 'free' ORDER BY a.day;

-- 10) Kayıtlı hesaplar (parola sütununda yalnızca özet vardır, parola geri çıkarılamaz)
SELECT name, email, role, substr(password_hash, 1, 16) || '…' AS ozet, datetime(created_at / 1000, 'unixepoch', 'localtime') AS kayit FROM users ORDER BY created_at DESC;
