/* Örnek veri. Buradaki işletmeler, fiyatlar, puanlar ve yorumlar kurgudur.
   Gerçek sistemde bu dosyanın yerini /api/v1/search uç noktası alır (docs/SARTNAME.md). */
globalThis.AY = globalThis.AY || {};

AY.CITIES = {
  istanbul: { name: 'İstanbul', loc: "İstanbul'da", lat: 41.04, lng: 29.0 },
  ankara: { name: 'Ankara', loc: "Ankara'da", lat: 39.92, lng: 32.85 },
  izmir: { name: 'İzmir', loc: "İzmir'de", lat: 38.42, lng: 27.13 },
};

AY.CATS = {
  salon: { path: 'mekanlar', one: 'Salon', tab: 'Salonlar', many: 'Düğün salonları', seo: 'düğün salonları', slug: 'dugun-salonlari', unit: 'kiralama' },
  yemek: { path: 'yemek', one: 'Yemek', tab: 'Yemek & Catering', many: 'Yemek firmaları', seo: 'düğün yemeği ve catering firmaları', slug: 'catering-firmalari', unit: 'kişi başı' },
  muzik: { path: 'muzik', one: 'Müzik', tab: 'Müzik & Eğlence', many: 'Müzik ekipleri', seo: 'düğün orkestrası ve DJ ekipleri', slug: 'muzik-ekipleri', unit: 'etkinlik' },
};

/* f: "Başlayan fiyat" çarpanı */
AY.PACKS = {
  salon: [
    { name: 'Temel', f: 1, inc: '6 saat kullanım, masa ve sandalye' },
    { name: 'Standart', f: 1.25, inc: '7 saat, ışıklandırma, masa düzeni, gelin odası' },
    { name: 'Kapsamlı', f: 1.6, inc: '8 saat, süsleme, yağmur planı, vale' },
  ],
  yemek: [
    { name: 'Temel', f: 1, inc: '3 çeşit menü, meşrubat, servis ekibi' },
    { name: 'Standart', f: 1.3, inc: '5 çeşit menü, karşılama ikramı, tadım' },
    { name: 'Kapsamlı', f: 1.7, inc: '7 çeşit menü, canlı istasyon, gece ikramı' },
  ],
  muzik: [
    { name: '3 saat', f: 1, inc: 'Sahne süresi 3 saat, tek kurulum' },
    { name: '5 saat', f: 1.35, inc: 'Karşılama ve ilk dans dahil 5 saat' },
    { name: 'Tüm gece', f: 1.7, inc: '7 saat, after parti, istek listesi görüşmesi' },
  ],
};

AY.CANCEL = {
  esnek: { name: 'Esnek', text: 'Düğünden 60 gün öncesine kadar kaporanın tamamı iade edilir.' },
  orta: { name: 'Orta', text: 'Düğünden 90 gün öncesine kadar kaporanın yarısı iade edilir. Bir kez ücretsiz tarih değişikliği yapılır.' },
  siki: { name: 'Sıkı', text: 'Kapora iade edilmez. 120 gün öncesine kadar bir kez tarih değişikliği yapılır.' },
};

AY.FILTERS = {
  salon: [
    { k: 'style', label: 'Tarz', opts: ['Bohem', 'Rustik', 'Modern', 'Klasik', 'Lüks'] },
    { k: 'space', label: 'Alan', opts: ['İç mekan', 'Dış mekan'], all: true },
    { k: 'perks', label: 'Olanaklar', opts: ['Otopark', 'Vale', 'Konaklama', 'Engelli erişimi'], all: true },
  ],
  yemek: [
    { k: 'menu', label: 'Menü tipi', opts: ['Kokteyl', 'Oturmalı', 'Açık büfe'] },
    { k: 'cuisine', label: 'Mutfak', opts: ['Türk', 'Osmanlı', 'Ege', 'Akdeniz', 'Dünya'] },
    { k: 'diet', label: 'Diyet seçeneği', opts: ['Vegan', 'Vejetaryen', 'Helal', 'Glütensiz'], all: true },
  ],
  muzik: [
    { k: 'kind', label: 'Ekip türü', opts: ['DJ', 'Canlı orkestra', 'Solo sanatçı', 'Bando'] },
    { k: 'genre', label: 'Müzik türü', opts: ['Pop', 'Türk Sanat', 'Caz', 'Yöresel'] },
    { k: 'sound', label: 'Teknik', opts: ['Ses sistemi dahil', 'Işık sistemi dahil'], all: true },
  ],
};

{
  const S = (city, name, district, lat, lng, price, min, max, style, space, perks, art, cancel, resp, done, rating, n, verified, desc) =>
    ({ cat: 'salon', city, name, district, lat, lng, price, min, max, style, space, perks, art, cancel, resp, done, rating, n, verified, desc });
  const Y = (city, name, district, lat, lng, price, min, max, maxKm, cuisine, menu, diet, art, cancel, resp, done, rating, n, verified, desc) =>
    ({ cat: 'yemek', city, name, district, lat, lng, price, min, max, maxKm, cuisine, menu, diet, art, cancel, resp, done, rating, n, verified, desc });
  const M = (city, name, district, lat, lng, price, maxKm, kind, genre, sound, art, cancel, resp, done, rating, n, verified, desc) =>
    ({ cat: 'muzik', city, name, district, lat, lng, price, min: 0, max: 9999, maxKm, kind: [kind], genre, sound, art, cancel, resp, done, rating, n, verified, desc });
  const ic = 'İç mekan', dis = 'Dış mekan', oto = 'Otopark', vale = 'Vale', kon = 'Konaklama', eng = 'Engelli erişimi';
  const ko = 'Kokteyl', ot = 'Oturmalı', ab = 'Açık büfe', ses = 'Ses sistemi dahil', isik = 'Işık sistemi dahil';

  AY.VENDORS = [
    S('istanbul', 'Erguvan Yalı', 'Sarıyer', 41.108, 29.057, 620000, 100, 350, ['Lüks', 'Klasik'], [ic, dis], [vale, eng], 'yali', 'siki', 3, 214, 4.9, 128, true, 'Boğaz kıyısında rıhtımlı bir yalı. Tören rıhtımda, yemek deniz cepheli salonda yapılır.'),
    S('istanbul', 'Çınaraltı Bahçe', 'Beykoz', 41.134, 29.108, 285000, 80, 300, ['Bohem', 'Rustik'], [dis], [oto, eng], 'bahce', 'esnek', 5, 163, 4.7, 96, true, 'Yaşlı çınarların altında, ışık zincirli kır bahçesi. Yağmur için şeffaf çadır kurulur.'),
    S('istanbul', 'Taş Ambar', 'Şile', 41.168, 29.603, 190000, 60, 220, ['Rustik'], [ic, dis], [oto, kon], 'ambar', 'esnek', 8, 74, 4.6, 41, true, 'Taş duvarlı eski tahıl ambarı. On iki odalı konuk evi aynı bahçede.'),
    S('istanbul', 'Salon Meridyen', 'Beşiktaş', 41.061, 29.013, 480000, 200, 700, ['Modern', 'Lüks'], [ic], [oto, vale, eng], 'balo', 'orta', 2, 388, 4.8, 240, true, 'Sütunsuz, 700 kişilik balo salonu. Sahne ve LED duvar salonun parçasıdır.'),
    S('istanbul', 'Teras 34', 'Beyoğlu', 41.031, 28.977, 260000, 50, 160, ['Modern', 'Bohem'], [dis, ic], [vale], 'teras', 'orta', 4, 119, 4.5, 77, true, 'Haliç manzaralı çatı terası. Kış aylarında cam tavanla kapanır.'),
    S('istanbul', 'Kadıköy Nikâh Evi', 'Kadıköy', 40.986, 29.031, 145000, 40, 180, ['Klasik'], [ic], [eng], 'kosk', 'esnek', 12, 57, 4.3, 29, false, 'Mahalle ölçeğinde, küçük düğünler için sade bir salon. Metroya yürüme mesafesinde.'),
    S('istanbul', 'Bağlar Çiftliği', 'Çatalca', 41.143, 28.461, 230000, 100, 500, ['Rustik', 'Bohem'], [dis], [oto, kon], 'bag', 'orta', 9, 91, 4.4, 52, true, 'Üzüm bağlarının ortasında açık alan. Büyük davetler için üç ayrı çayır bulunur.'),
    S('istanbul', 'Pendik Kristal Davet', 'Pendik', 40.877, 29.235, 175000, 150, 600, ['Klasik'], [ic], [oto, eng], 'balo', 'orta', 6, 301, 4.2, 183, true, 'Geniş otoparklı, kalabalık aile düğünlerine uygun geleneksel davet salonu.'),

    S('ankara', 'Göl Köşkü', 'Gölbaşı', 39.795, 32.812, 210000, 80, 350, ['Klasik', 'Lüks'], [ic, dis], [oto, vale, eng], 'yali', 'orta', 4, 142, 4.7, 88, true, 'Mogan Gölü manzaralı köşk. Tören iskelede, yemek kış bahçesinde yapılır.'),
    S('ankara', 'Başkent Balo', 'Çankaya', 39.905, 32.862, 260000, 200, 800, ['Modern', 'Lüks'], [ic], [oto, vale, eng], 'balo', 'siki', 3, 276, 4.6, 171, true, 'Şehrin merkezinde, yüksek tavanlı 800 kişilik salon.'),
    S('ankara', 'İncek Kır Bahçesi', 'Gölbaşı', 39.822, 32.742, 155000, 60, 280, ['Bohem', 'Rustik'], [dis], [oto], 'bahce', 'esnek', 7, 83, 4.5, 46, true, 'Çim zeminli kır bahçesi. Gün batımı töreni için batı cepheli alan vardır.'),
    S('ankara', 'Etimesgut Tuğla Fabrika', 'Etimesgut', 39.948, 32.664, 130000, 100, 400, ['Modern', 'Rustik'], [ic], [oto, eng], 'ambar', 'esnek', 10, 38, 4.4, 22, false, 'Tuğla duvarlı, çelik çatılı eski üretim binası. Dekora açık boş alan.'),

    S('izmir', 'Zeytin Avlu', 'Urla', 38.322, 26.768, 240000, 60, 250, ['Bohem', 'Rustik'], [dis], [oto, kon], 'bahce', 'orta', 4, 131, 4.8, 90, true, 'Zeytin ağaçlarıyla çevrili taş avlu. Uzun masa düzeni için tasarlandı.'),
    S('izmir', 'Alaçatı Rüzgâr Evi', 'Çeşme', 38.283, 26.375, 390000, 50, 200, ['Lüks', 'Bohem'], [dis, ic], [vale, kon], 'kosk', 'siki', 3, 108, 4.9, 84, true, 'Taş ev, havuz başı ve denize inen bahçe. Yirmi konuk odası vardır.'),
    S('izmir', 'Kordon Davet', 'Konak', 38.43, 27.137, 220000, 120, 550, ['Klasik', 'Modern'], [ic], [oto, eng], 'balo', 'orta', 5, 254, 4.5, 149, true, 'Körfez manzaralı şehir salonu. Toplu taşımayla kolay ulaşılır.'),
    S('izmir', 'Bağarası', 'Seferihisar', 38.197, 26.838, 165000, 80, 320, ['Rustik'], [dis], [oto], 'bag', 'esnek', 9, 49, 4.4, 27, true, 'Bağ sıraları arasında, mandalina bahçesine komşu açık alan.'),

    Y('istanbul', 'Sini Sofra', 'Ümraniye', 41.024, 29.118, 1250, 50, 800, 60, ['Türk', 'Osmanlı'], [ot, ab], ['Helal', 'Vejetaryen', 'Glütensiz'], 'tabak', 'orta', 3, 342, 4.8, 201, true, 'Helal sertifikalı mutfak. Keşkek ve kuzu tandır menülerin merkezindedir.'),
    Y('istanbul', 'Limon Ağacı Mutfak', 'Kadıköy', 40.991, 29.036, 1680, 40, 300, 45, ['Akdeniz', 'Ege'], [ko, ot], ['Vegan', 'Vejetaryen', 'Glütensiz'], 'kokteyl', 'esnek', 4, 127, 4.9, 94, true, 'Mevsim sebzesi ağırlıklı Akdeniz menüsü. Tam vegan menü seçeneği vardır.'),
    Y('istanbul', 'Bereket Catering', 'Bakırköy', 40.982, 28.873, 920, 100, 1500, 90, ['Türk'], [ab, ot], ['Helal'], 'bufe', 'orta', 6, 517, 4.3, 288, true, 'Yüksek kapasiteli açık büfe. Kalabalık davetlerde kişi başı maliyeti düşürür.'),
    Y('istanbul', 'Atölye Tabak', 'Beşiktaş', 41.052, 29.008, 2450, 30, 220, 40, ['Dünya', 'Akdeniz'], [ot, ko], ['Vegan', 'Vejetaryen', 'Helal', 'Glütensiz'], 'tabak', 'siki', 2, 98, 4.9, 71, true, 'Şef menüsü, masaya tabak servisi. Her davet için ayrı tadım yapılır.'),
    Y('istanbul', 'Ot ve Köz', 'Sarıyer', 41.151, 29.041, 1390, 60, 400, 70, ['Ege', 'Türk'], [ab, ko], ['Vegan', 'Vejetaryen', 'Helal'], 'bufe', 'esnek', 7, 66, 4.5, 38, false, 'Açık ateşte pişirme istasyonları ve ot mezeleri. Kır düğünlerine uygundur.'),
    Y('istanbul', 'Lokma Kokteyl', 'Beyoğlu', 41.034, 28.981, 1120, 30, 350, 35, ['Dünya'], [ko], ['Vejetaryen', 'Glütensiz'], 'kokteyl', 'esnek', 5, 144, 4.4, 83, true, 'Ayakta davetler için tek lokmalık menü. Kişi başı 14 parça ikram verilir.'),

    Y('ankara', 'Ankara Sofrası Catering', 'Yenimahalle', 39.968, 32.781, 840, 80, 1200, 60, ['Türk', 'Osmanlı'], [ot, ab], ['Helal', 'Vejetaryen'], 'bufe', 'orta', 5, 296, 4.4, 162, true, 'Ankara tava ve düğün çorbasıyla bilinen, büyük davet deneyimli mutfak.'),
    Y('ankara', 'Kavaklı Mutfak', 'Çankaya', 39.898, 32.856, 1480, 40, 300, 40, ['Akdeniz', 'Dünya'], [ko, ot], ['Vegan', 'Vejetaryen', 'Glütensiz'], 'tabak', 'esnek', 3, 112, 4.8, 79, true, 'Tabak servisli modern menü. Alerjen listesi her davetliye ayrı hazırlanır.'),
    Y('ankara', 'Hasat Büfe', 'Etimesgut', 39.951, 32.671, 1060, 60, 600, 50, ['Türk', 'Ege'], [ab], ['Vegan', 'Vejetaryen', 'Helal', 'Glütensiz'], 'bufe', 'esnek', 8, 58, 4.5, 33, true, 'Yerel üreticiden alınan malzemeyle hazırlanan açık büfe.'),

    Y('izmir', 'Ege Otları', 'Urla', 38.331, 26.774, 1420, 40, 350, 80, ['Ege', 'Akdeniz'], [ot, ko], ['Vegan', 'Vejetaryen', 'Glütensiz'], 'tabak', 'esnek', 4, 103, 4.9, 76, true, 'Şevketibostan, enginar ve deniz ürünleriyle Ege menüsü.'),
    Y('izmir', 'Körfez Catering', 'Bornova', 38.468, 27.219, 890, 100, 1000, 90, ['Türk'], [ab, ot], ['Helal', 'Vejetaryen'], 'bufe', 'orta', 5, 331, 4.3, 190, true, 'Geniş ekipli, aynı gün iki davete servis verebilen catering firması.'),
    Y('izmir', 'İmbat Kokteyl', 'Konak', 38.418, 27.131, 1180, 30, 300, 85, ['Dünya', 'Ege'], [ko], ['Vegan', 'Vejetaryen'], 'kokteyl', 'orta', 6, 69, 4.6, 44, true, 'Sahil ve teras davetleri için kokteyl menüsü ve gezici servis.'),

    M('istanbul', 'Plak Gecesi', 'Beyoğlu', 41.033, 28.979, 58000, 80, 'DJ', ['Pop', 'Caz'], [ses, isik], 'dj', 'esnek', 2, 261, 4.8, 154, true, 'Plak ve dijital setle çalan DJ ikilisi. Türkçe pop ve funk ağırlıklıdır.'),
    M('istanbul', 'Meşk Topluluğu', 'Eyüpsultan', 41.047, 28.934, 165000, 70, 'Canlı orkestra', ['Türk Sanat', 'Yöresel'], [ses], 'keman', 'orta', 5, 138, 4.7, 87, true, 'Kanun, ud, keman ve vokalden oluşan yedi kişilik fasıl topluluğu.'),
    M('istanbul', 'Boğaz Caz Beşlisi', 'Beşiktaş', 41.045, 29.006, 142000, 60, 'Canlı orkestra', ['Caz', 'Pop'], [ses, isik], 'saks', 'orta', 3, 116, 4.9, 82, true, 'Karşılama kokteylinde caz, dans bölümünde Türkçe swing çalan beşli.'),
    M('istanbul', 'Defne Solo', 'Kadıköy', 40.988, 29.029, 46000, 50, 'Solo sanatçı', ['Pop', 'Türk Sanat'], [ses], 'mikrofon', 'esnek', 4, 93, 4.6, 58, true, 'Gitar ve vokal. Nikâh töreni ve küçük davetler için uygundur.'),
    M('istanbul', 'Davulcu Kardeşler', 'Ümraniye', 41.02, 29.12, 38000, 100, 'Bando', ['Yöresel'], [], 'davul', 'esnek', 9, 402, 4.4, 211, true, 'Davul, zurna ve klarnet. Gelin alma ve halay bölümü için tercih edilir.'),
    M('istanbul', 'Gece Vardiyası', 'Şişli', 41.06, 28.987, 74000, 90, 'DJ', ['Pop', 'Yöresel'], [ses, isik], 'dj', 'orta', 6, 178, 4.3, 101, false, 'Işık kulesi ve sis makinesi dahil DJ performansı. Halay seti hazırdır.'),

    M('ankara', 'Kavaklıdere Orkestrası', 'Çankaya', 39.903, 32.86, 128000, 60, 'Canlı orkestra', ['Pop', 'Türk Sanat'], [ses, isik], 'saks', 'orta', 4, 187, 4.7, 113, true, 'Dokuz kişilik düğün orkestrası. Alaturka ve pop bölümleri ayrı çalınır.'),
    M('ankara', 'DJ Ayaz', 'Yenimahalle', 39.965, 32.79, 42000, 80, 'DJ', ['Pop', 'Yöresel'], [ses, isik], 'dj', 'esnek', 2, 224, 4.6, 139, true, 'Kendi ses ve ışık sistemiyle gelir. İstek listesi önceden alınır.'),
    M('ankara', 'Seymen Bandosu', 'Keçiören', 39.981, 32.866, 35000, 70, 'Bando', ['Yöresel'], [], 'davul', 'esnek', 8, 156, 4.5, 72, true, 'Davul, zurna ve seymen gösterisi. Karşılama ve halay bölümünde çalar.'),

    M('izmir', 'Zeybek Topluluğu', 'Bornova', 38.462, 27.214, 88000, 90, 'Canlı orkestra', ['Yöresel', 'Türk Sanat'], [ses], 'keman', 'orta', 5, 119, 4.7, 68, true, 'Ege ezgileri ve zeybek repertuvarı çalan altı kişilik topluluk.'),
    M('izmir', 'Meltem DJ Set', 'Çeşme', 38.32, 26.304, 62000, 90, 'DJ', ['Pop', 'Caz'], [ses, isik], 'dj', 'orta', 3, 147, 4.8, 95, true, 'Gün batımı seti ve gece dansı. Açık alan ses düzenine hâkimdir.'),
    M('izmir', 'Liman Akustik', 'Konak', 38.423, 27.135, 39000, 80, 'Solo sanatçı', ['Pop', 'Caz'], [ses], 'mikrofon', 'esnek', 6, 62, 4.5, 35, true, 'Akustik gitar ve vokal. Tören ve yemek müziği için uygundur.'),
  ];
}

AY.REVIEWS = {
  salon: [['Elif ve Kerem', 5, 'Dışarıdan getirdiğimiz yemek firmasına mutfağı bir gün önceden açtılar.'], ['Buse ve Onur', 4, 'Alan fotoğraflardaki gibiydi. Otopark çıkışı gece sonunda biraz yavaşladı.']],
  yemek: [['Zeynep ve Can', 5, 'Tadımdaki porsiyon ile düğün akşamı gelen aynıydı. Vegan masamız unutulmadı.'], ['Ece ve Mert', 4, 'Servis hızlıydı. Tatlı geçişi planlanandan on dakika geç başladı.']],
  muzik: [['Selin ve Barış', 5, 'İstek listemizi önceden aldılar, pist hiç boşalmadı.'], ['İrem ve Deniz', 4, 'Kurulum zamanında bitti. Yemek bölümünde sesi bir kez kıstırdık.']],
};

/* Doğrudan cevaplar: her yanıt 40-60 kelimedir (test/engine.test.mjs denetler). */
AY.FAQ = [
  ['Kendi düğünümü ayrı ayrı nasıl planlarım?', 'Önce düğün tarihini, şehri ve tahmini kişi sayısını belirle. O tarihte müsait salonu seç, ardından salonun konumuna hizmet veren yemek firmasını ve müzik ekibini ekle. Üç kalemin toplamını tek planda gör ve hepsine aynı anda teklif isteği gönder. Üçünden de yazılı müsaitlik teyidi gelmeden hiçbirine kapora ödeme.'],
  ['Düğün salonu, yemek ve müzik maliyeti nasıl hesaplanır?', 'Tahmini toplam, salon kirası + (kişi başı yemek fiyatı × misafir sayısı) + müzik ücreti formülüyle bulunur. Örneğin 200 kişilik düğünde 320.000 TL salon, kişi başı 1.450 TL yemek ve 95.000 TL müzik toplam 705.000 TL eder. Ulaşım, süsleme, servis bedeli ve verginin fiyata dahil olup olmadığını teklifte ayrıca sor.'],
  ['Önce salonu mu, yemeği mi, müziği mi ayırtmalıyım?', 'Önce salonu ayırt. Salon hem tarihi hem kapasiteyi hem de diğer ekiplerin gideceği konumu belirler. Aynı salon bir günde genellikle tek düğün alır, bu yüzden en hızlı o dolar. Yemek firmasını ve müzik ekibini salon teyidiyle aynı hafta içinde seç. Kesin kişi sayısını yemek firmasına sözleşmede yazan tarihte bildir.'],
  ['Müsait ve opsiyonlu ne demek?', 'Müsait, tedarikçinin o tarihi takviminde boş gösterdiği ve kimseye söz vermediği anlamına gelir. Opsiyonlu ise tarihin başka bir çift için geçici olarak, en fazla 72 saat tutulduğunu gösterir. Opsiyon süresi dolarsa tarih yeniden müsait olur. Opsiyonlu tedarikçiye yine teklif isteği gönderebilirsin, ancak yanında mutlaka müsait bir favorin daha bulunsun.'],
  ['Yemek firması ve müzik ekibi salona ne kadar yakın olmalı?', 'Pratik bir başlangıç sınırı 40 kilometredir. Sistem seçtiğin salonu merkez alır, belirlediğin yarıçaptaki ekipleri gösterir ve hizmet alanı salona yetmeyen firmaları eler. Mesafe arttıkça sıcak yemeğin taşınması, ses sisteminin kurulumu ve gece dönüşü zorlaşır. Şehir dışı salonlarda yol ücretini ve kurulum saatini teklife mutlaka yazdır.'],
  ['Her şey dahil paket mi, ayrı ayrı planlamak mı daha uygun?', 'Tek muhatap ve az karar istiyorsan paket, menüyü, müziği ve bütçe dağılımını kendin belirlemek istiyorsan ayrı planlama uygundur. Ayrı planlama her zaman daha ucuz değildir. Avantajı, her kalemin fiyatını görüp yalnızca önemsediğin bölüme harcamandır. Karar vermeden önce aynı kişi sayısı ve aynı saatler için iki toplamı yan yana koy.'],
  ['Kapora ve iptal koşullarında neye bakmalıyım?', 'Her tedarikçiyle ayrı sözleşme yaptığın için üç iptal koşulunu birlikte oku. Salon iptal edilirse yemek ve müzik kaporasının ne olacağını yazılı sor. Profillerde koşullar üç düzeyde gösterilir: esnek planda 60 gün öncesine kadar tam iade, orta planda 90 gün öncesine kadar yarım iade, sıkı planda yalnızca tarih değişikliği vardır.'],
  ['Salon dışarıdan yemek firması kabul etmezse ne yapmalıyım?', 'Ayrı planlama yalnızca salon dış tedarikçiye izin veriyorsa mümkündür. Bu platforma, dışarıdan yemek firması ve müzik ekibi kabul ettiğini beyan eden salonlar alınır. Listede olmayan bir salonla görüşüyorsan sözleşmeden önce üç şeyi sor: dış catering ücreti var mı, mutfak kullanılabiliyor mu, müzik için saat ve desibel sınırı nedir?'],
];

/* Karşılaştırma tablosu: ayrı planlama ile paket */
AY.VERSUS = {
  head: ['Ölçüt', 'Ayrı ayrı planlama', 'Her şey dahil paket'],
  rows: [
    ['Fiyat görünürlüğü', 'Her kalem ayrı', 'Çoğunlukla tek toplam'],
    ['Menü ve müzik seçimi', 'Dilediğin firma', 'Mekanın anlaşmalı firmaları'],
    ['Sözleşme sayısı', 'Üç', 'Bir'],
    ['Koordinasyon', 'Sende, tek panelden', 'Mekanda'],
    ['Tek tedarikçi iptal ederse', 'Yalnızca o kalem değişir', 'Bütün plan etkilenir'],
    ['Kime uygun?', 'Seçimi kendi yapmak isteyen çift', 'Az karar vermek isteyen çift'],
  ],
};
