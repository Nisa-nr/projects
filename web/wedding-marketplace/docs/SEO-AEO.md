# SEO ve AEO stratejisi

Kural tek cümle: arama motoruna ve yapay zekâya gösterilen her bilgi, kullanıcının sayfada gördüğü bilginin aynısıdır.

## 1. Önce gerçekler

Ödevde sık tekrarlanan üç varsayım 2026'da değişti. Strateji bunlara göre kuruldu:

| Yaygın varsayım | Bugünkü durum | Bizim kararımız |
|---|---|---|
| FAQPage şeması Google'da açılır soru kutusu çıkarır | Google, SSS zengin sonuçlarını 7 Mayıs 2026'da kaldırdı [1] | Şema duruyor (geçerli ve zararsız), ama asıl iş sayfadaki net cevapta |
| `llms.txt` ve özel "AI şeması" yapay zekâ sonuçlarına sokar | Google'ın rehberi bunların gerekmediğini, sıralamaya etkisi olmadığını söylüyor [2] | `llms.txt` diğer motorlar için ucuz bir ek olarak üretiliyor, stratejinin temeli değil |
| Doğru optimizasyonla ChatGPT bizi "en güvenilir kaynak" gösterir | Hiçbir teknik bunu garanti etmez | Alıntılanabilir, özgün ve güncel veri üretiyoruz: tarih bazlı müsaitlik ve şehir bazlı fiyat aralığı |

## 2. Adres yapısı

```
/{mekanlar|yemek|muzik}/{sehir}/
/{mekanlar|yemek|muzik}/{sehir}/{gun-ay-yil}-musait-{kategori}/
/{mekanlar|yemek|muzik}/{sehir}/{isletme}/
```

- Türkçe karakterler sadeleşir (`ş → s`, `ı → i`), adres küçük harf ve `/` ile biter.
- Filtre, sıralama ve kişi sayısı adres parametresidir; `canonical` parametresiz sayfayı gösterir.
- **Her gün × şehir × kategori için sayfa dizine açılmaz.** Bu, yılda binlerce birbirine benzeyen ince sayfa demektir. Yalnızca sezon cumartesileri ve en az 3 müsait seçeneği olan tarihler dizine ve site haritasına girer. Tarih sayfası şimdilik üç büyük ilde üretilir; diğer iller arama talebi görüldükçe eklenir.
- **İlçe için ayrı adres açılmaz.** 973 ilçe × 3 kategori, çoğu iki üç işletmeli 2.919 sayfa eder. İlçe, `?ilce=` parametresidir ve `canonical` ana sayfayı gösterir. Bir ilçede gerçek işletme sayısı 10'u geçince `/mekanlar/{il}/{ilce}/` açılır.
- 81 il sayfasına bağlantıyı `/iller/` verir. Alt bilgiye 243 bağlantı konmaz.
- Geçmiş tarih sayfası, il sayfasına 301 ile yönlenir.
- `/giris/`, `/kayit/`, `/hesap/` ve `/panel/` dizine açılmaz (`noindex`). İşletme sahiplerinin aradığı `/isletmeler/` açılır.
- Yeni işletmenin puanı ve yorumu yoktur; JSON-LD içinde `aggregateRating` hiç yazılmaz.

## 3. Anahtar kelime ve sayfa eşleşmesi

| Niyet | Örnek arama | Sayfa |
|---|---|---|
| Genel | düğün salonu yemek müzik ayrı ayrı | `/` |
| Yerel | istanbul düğün salonları fiyatları | `/mekanlar/istanbul/` |
| Tarihli | 12 haziran 2027 müsait düğün salonu istanbul | Tarih sayfası |
| Özellik | helal düğün catering ankara | `/yemek/ankara/` |
| Marka | erguvan yalı fiyat | İşletme profili |
| Bilgi | düğün maliyeti nasıl hesaplanır | Ana sayfadaki SSS |

Arama hacimleri ölçülmedi. Yayından önce Search Console veya bir anahtar kelime aracıyla doğrulanmalıdır.

## 4. Meta şablonları

| Sayfa | Başlık |
|---|---|
| Tarih | `12 Haziran 2027 İstanbul Düğün Salonları: Müsait Olanlar \| Ayrıca` |
| İl | `İstanbul Düğün Salonları ve Fiyatları \| Ayrıca` |
| İşletme | `Erguvan Yalı, Sarıyer, İstanbul: Fiyat ve Müsaitlik \| Ayrıca` |

Açıklamadaki seçenek sayısı ve fiyat aralığı o sayfada listelenen tedarikçilerden hesaplanır. `og:` etiketleri ve `canonical` aynı fonksiyondan çıkar (`js/seo.js`). Uygulamadaki **SEO görünümü** bölümü her sayfanın çıktısını canlı gösterir.

## 5. JSON-LD

İl sayfasında 20'den fazla işletme varsa `ItemList` yalnızca ad ve adres taşır; ayrıntılı kayıt işletmenin kendi sayfasındadır. Tarih sayfası en çok önerilen 24 işletmeyi tam kayıtla verir.

Bloklar `npm run build` sırasında koddan üretilip bu belgeye yazılır.

Tasarım kararları:

- `EventVenue` tek başına bir "yer" türüdür, `makesOffer` alanını taşımaz. Bu yüzden `["EventVenue", "LocalBusiness"]` birlikte kullanılır.
- Kişi başı yemek fiyatı `UnitPriceSpecification` ile, hizmet alanı `GeoCircle` ile anlatılır.
- Tarih durumu `Offer.availability` alanındadır: müsait `InStock`, opsiyonlu `LimitedAvailability`, dolu `SoldOut`.
- **`AggregateRating` yalnızca gerçek yorumla yayınlanır.** Örnek verideki puanlar kurgu olduğu için demo sayfaları `noindex` etiketi taşır. Google yalnızca başka işletmeler hakkında toplanan yorumları yıldız için uygun sayar [3]; pazaryeri modeli buna uyar, kendi platformumuzun puanı uymaz.

### Salon: EventVenue + Offer + AggregateRating

<!-- ld-salon:start -->
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": [
    "EventVenue",
    "LocalBusiness"
  ],
  "@id": "https://www.ayrica.example/mekanlar/istanbul/erguvan-yali/#isletme",
  "name": "Erguvan Yalı",
  "url": "https://www.ayrica.example/mekanlar/istanbul/erguvan-yali/",
  "image": {
    "@type": "ImageObject",
    "contentUrl": "https://www.ayrica.example/img/erguvan-yali.webp",
    "caption": "Deniz gören pencerenin önünde mum ışığında kadehli yemek masası",
    "creditText": "Tregde Ferie",
    "creator": {
      "@type": "Person",
      "name": "Tregde Ferie"
    },
    "copyrightNotice": "Tregde Ferie",
    "license": "https://creativecommons.org/licenses/by/2.0/",
    "acquireLicensePage": "https://www.flickr.com/photos/tregde/7419413972"
  },
  "description": "Boğaz kıyısında rıhtımlı bir yalı. Tören rıhtımda, yemek deniz cepheli salonda yapılır.",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Sarıyer",
    "addressRegion": "İstanbul",
    "addressCountry": "TR"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 41.108,
    "longitude": 29.057
  },
  "maximumAttendeeCapacity": 350,
  "priceRange": "620.000 TL - 992.000 TL",
  "amenityFeature": [
    {
      "@type": "LocationFeatureSpecification",
      "name": "İç mekan",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Dış mekan",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Vale",
      "value": true
    },
    {
      "@type": "LocationFeatureSpecification",
      "name": "Engelli erişimi",
      "value": true
    }
  ],
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": 4.9,
    "reviewCount": 128,
    "bestRating": 5,
    "worstRating": 1
  },
  "makesOffer": [
    {
      "@type": "Offer",
      "name": "Erguvan Yalı Temel",
      "description": "6 saat kullanım, masa ve sandalye",
      "priceCurrency": "TRY",
      "price": 620000,
      "priceSpecification": {
        "@type": "PriceSpecification",
        "price": 620000,
        "priceCurrency": "TRY"
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12"
    },
    {
      "@type": "Offer",
      "name": "Erguvan Yalı Standart",
      "description": "7 saat, ışıklandırma, masa düzeni, gelin odası",
      "priceCurrency": "TRY",
      "price": 775000,
      "priceSpecification": {
        "@type": "PriceSpecification",
        "price": 775000,
        "priceCurrency": "TRY"
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12"
    },
    {
      "@type": "Offer",
      "name": "Erguvan Yalı Kapsamlı",
      "description": "8 saat, süsleme, yağmur planı, vale",
      "priceCurrency": "TRY",
      "price": 992000,
      "priceSpecification": {
        "@type": "PriceSpecification",
        "price": 992000,
        "priceCurrency": "TRY"
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12"
    }
  ]
}
</script>
```
<!-- ld-salon:end -->

### Yemek: FoodEstablishment

<!-- ld-yemek:start -->
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FoodEstablishment",
  "@id": "https://www.ayrica.example/yemek/istanbul/sini-sofra/#isletme",
  "name": "Sini Sofra",
  "url": "https://www.ayrica.example/yemek/istanbul/sini-sofra/",
  "image": {
    "@type": "ImageObject",
    "contentUrl": "https://www.ayrica.example/img/sini-sofra.webp",
    "caption": "Kök sebzelerle servis edilen fırınlanmış kuzu incik",
    "creditText": "L.A. Foodie",
    "creator": {
      "@type": "Person",
      "name": "L.A. Foodie"
    },
    "copyrightNotice": "L.A. Foodie",
    "license": "https://creativecommons.org/licenses/by/2.0/",
    "acquireLicensePage": "https://www.flickr.com/photos/lafoodie/15525678259"
  },
  "description": "Helal sertifikalı mutfak. Keşkek ve kuzu tandır menülerin merkezindedir.",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Ümraniye",
    "addressRegion": "İstanbul",
    "addressCountry": "TR"
  },
  "servesCuisine": [
    "Türk mutfağı",
    "Osmanlı mutfağı"
  ],
  "acceptsReservations": true,
  "priceRange": "kişi başı 1.250 TL - 2.130 TL",
  "hasMenu": {
    "@type": "Menu",
    "name": "Düğün menüsü",
    "hasMenuItem": [
      {
        "@type": "MenuItem",
        "name": "Oturmalı menü",
        "suitableForDiet": [
          "https://schema.org/HalalDiet",
          "https://schema.org/VegetarianDiet",
          "https://schema.org/GlutenFreeDiet"
        ]
      },
      {
        "@type": "MenuItem",
        "name": "Açık büfe menü",
        "suitableForDiet": [
          "https://schema.org/HalalDiet",
          "https://schema.org/VegetarianDiet",
          "https://schema.org/GlutenFreeDiet"
        ]
      }
    ]
  },
  "areaServed": {
    "@type": "GeoCircle",
    "geoMidpoint": {
      "@type": "GeoCoordinates",
      "latitude": 41.024,
      "longitude": 29.118
    },
    "geoRadius": 60000
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": 4.8,
    "reviewCount": 201,
    "bestRating": 5,
    "worstRating": 1
  },
  "makesOffer": [
    {
      "@type": "Offer",
      "name": "Sini Sofra Temel",
      "description": "3 çeşit menü, meşrubat, servis ekibi",
      "priceCurrency": "TRY",
      "price": 1250,
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": 1250,
        "priceCurrency": "TRY",
        "unitText": "kişi",
        "referenceQuantity": {
          "@type": "QuantitativeValue",
          "value": 1,
          "unitText": "kişi"
        }
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12",
      "eligibleQuantity": {
        "@type": "QuantitativeValue",
        "minValue": 50,
        "maxValue": 800,
        "unitText": "kişi"
      }
    },
    {
      "@type": "Offer",
      "name": "Sini Sofra Standart",
      "description": "5 çeşit menü, karşılama ikramı, tadım",
      "priceCurrency": "TRY",
      "price": 1630,
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": 1630,
        "priceCurrency": "TRY",
        "unitText": "kişi",
        "referenceQuantity": {
          "@type": "QuantitativeValue",
          "value": 1,
          "unitText": "kişi"
        }
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12",
      "eligibleQuantity": {
        "@type": "QuantitativeValue",
        "minValue": 50,
        "maxValue": 800,
        "unitText": "kişi"
      }
    },
    {
      "@type": "Offer",
      "name": "Sini Sofra Kapsamlı",
      "description": "7 çeşit menü, canlı istasyon, gece ikramı",
      "priceCurrency": "TRY",
      "price": 2130,
      "priceSpecification": {
        "@type": "UnitPriceSpecification",
        "price": 2130,
        "priceCurrency": "TRY",
        "unitText": "kişi",
        "referenceQuantity": {
          "@type": "QuantitativeValue",
          "value": 1,
          "unitText": "kişi"
        }
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12",
      "eligibleQuantity": {
        "@type": "QuantitativeValue",
        "minValue": 50,
        "maxValue": 800,
        "unitText": "kişi"
      }
    }
  ]
}
</script>
```
<!-- ld-yemek:end -->

### Müzik: MusicGroup

<!-- ld-muzik:start -->
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "MusicGroup",
  "@id": "https://www.ayrica.example/muzik/istanbul/plak-gecesi/#isletme",
  "name": "Plak Gecesi",
  "url": "https://www.ayrica.example/muzik/istanbul/plak-gecesi/",
  "image": {
    "@type": "ImageObject",
    "contentUrl": "https://www.ayrica.example/img/plak-gecesi.webp",
    "caption": "Pikap iğnesini plağın üstüne bırakan el",
    "creditText": "assillo",
    "creator": {
      "@type": "Person",
      "name": "assillo"
    },
    "copyrightNotice": "assillo",
    "license": "https://creativecommons.org/licenses/by/2.0/",
    "acquireLicensePage": "https://www.flickr.com/photos/assillo/12551145573"
  },
  "description": "Plak ve dijital setle çalan DJ ikilisi. Türkçe pop ve funk ağırlıklıdır.",
  "address": {
    "@type": "PostalAddress",
    "addressLocality": "Beyoğlu",
    "addressRegion": "İstanbul",
    "addressCountry": "TR"
  },
  "genre": [
    "Pop",
    "Caz"
  ],
  "areaServed": {
    "@type": "GeoCircle",
    "geoMidpoint": {
      "@type": "GeoCoordinates",
      "latitude": 41.033,
      "longitude": 28.979
    },
    "geoRadius": 80000
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": 4.8,
    "reviewCount": 154,
    "bestRating": 5,
    "worstRating": 1
  },
  "makesOffer": [
    {
      "@type": "Offer",
      "name": "Plak Gecesi 3 saat",
      "description": "Sahne süresi 3 saat, tek kurulum",
      "priceCurrency": "TRY",
      "price": 58000,
      "priceSpecification": {
        "@type": "PriceSpecification",
        "price": 58000,
        "priceCurrency": "TRY"
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12"
    },
    {
      "@type": "Offer",
      "name": "Plak Gecesi 5 saat",
      "description": "Karşılama ve ilk dans dahil 5 saat",
      "priceCurrency": "TRY",
      "price": 78000,
      "priceSpecification": {
        "@type": "PriceSpecification",
        "price": 78000,
        "priceCurrency": "TRY"
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12"
    },
    {
      "@type": "Offer",
      "name": "Plak Gecesi Tüm gece",
      "description": "7 saat, after parti, istek listesi görüşmesi",
      "priceCurrency": "TRY",
      "price": 99000,
      "priceSpecification": {
        "@type": "PriceSpecification",
        "price": 99000,
        "priceCurrency": "TRY"
      },
      "availability": "https://schema.org/InStock",
      "availabilityStarts": "2027-06-12",
      "availabilityEnds": "2027-06-12"
    }
  ]
}
</script>
```
<!-- ld-muzik:end -->

### SSS: FAQPage (ilk iki soru)

<!-- ld-sss:start -->
```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": "https://www.ayrica.example/#sss",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Kendi düğünümü ayrı ayrı nasıl planlarım?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Önce düğün tarihini, şehri ve tahmini kişi sayısını belirle. O tarihte müsait salonu seç, ardından salonun konumuna hizmet veren yemek firmasını ve müzik ekibini ekle. Üç kalemin toplamını tek planda gör ve hepsine aynı anda teklif isteği gönder. Üçünden de yazılı müsaitlik teyidi gelmeden hiçbirine kapora ödeme."
      }
    },
    {
      "@type": "Question",
      "name": "Düğün salonu, yemek ve müzik maliyeti nasıl hesaplanır?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Tahmini toplam, salon kirası + (kişi başı yemek fiyatı × misafir sayısı) + müzik ücreti formülüyle bulunur. Örneğin 200 kişilik düğünde 320.000 TL salon, kişi başı 1.450 TL yemek ve 95.000 TL müzik toplam 705.000 TL eder. Ulaşım, süsleme, servis bedeli ve verginin fiyata dahil olup olmadığını teklifte ayrıca sor."
      }
    }
  ]
}
</script>
```
<!-- ld-sss:end -->

Liste sayfalarında bunlara `CollectionPage`, `ItemList` ve `BreadcrumbList`; ana sayfada `Organization` ve `WebSite` eklenir.

## 6. Performans

| Önlem | Etkilediği ölçüt |
|---|---|
| Çerçevesiz JavaScript, üçüncü taraf betik yok | INP |
| Ana görsel `preload` + `fetchpriority="high"`, WebP, telefona ayrı kırpım | LCP |
| Liste görselleri `loading="lazy"`, `decoding="async"` | LCP |
| Her görselde `width` ve `height` | CLS |
| Yazı tipi `display=swap` | LCP |
| Filtre istemcide, sunucuya gitmeden | INP |

Kart fotoğrafları 960×720 WebP, çoğu 110 KB altındadır. Sonraki adım: AVIF ve `srcset`. `alt` kalıbı: işletme adı, ilçe, şehir, karede ne görüldüğü. Fotoğrafın yazarı ve lisansı JSON-LD içinde `ImageObject` ile verilir (`creditText`, `license`, `acquireLicensePage`); Google Görseller lisans rozetini bu alanlardan okur.

## 7. AEO: yanıt motorları

**Doğrudan cevap.** Sekiz sorunun her birinin yanıtı 40-60 kelimedir ve ilk cümle soruyu tek başına yanıtlar. Uzunluğu otomatik test denetler. Yanıtlar HTML'dedir; JavaScript çalıştırmayan tarayıcı da okur.

**Tablo.** Üç tür tablo vardır: şehir × kategori fiyat aralığı, ayrı planlama ile paket karşılaştırması, tarih sayfasında işletme × durum × fiyat × kapasite. Hepsi gerçek `<table>` ve `scope` ile işaretlidir.

**Güven (E-E-A-T).**

| Sinyal | Nerede |
|---|---|
| Güncelleme tarihi | Her sayfanın altında `<time>` |
| Fiyatın kaynağı | "Listedeki tedarikçilerin başlangıç fiyatlarından hesaplanır" notu |
| İptal koşulu | Her profilde, üç düzey |
| Doğrulama | Rozet ve neye göre verildiği |
| Sınırlar | "Ayrı planlama her zaman daha ucuz değildir" gibi dürüst ifadeler |

**Tarayıcı izinleri.** `robots.txt` arama botlarını ve model eğitimi botlarını ayrı ele alır. OAI-SearchBot ChatGPT aramasında görünmeyi belirler; GPTBot yalnızca eğitim içindir [4]. İkisini karıştırıp GPTBot'u kapatmak aramayı etkilemez, OAI-SearchBot'u kapatmak ise siteyi ChatGPT aramasından çıkarır.

**Alıntılanacak özgün içerik.** Yayından sonra üç ayda bir, gerçek tekliflerden "şehir ve sezona göre düğün maliyeti" raporu. Yanıt motorlarının başka yerde bulamayacağı veri budur.

## 8. Ölçüm

| Soru | Araç |
|---|---|
| Sayfalar dizinde mi, hangi aramada çıkıyor? | Google Search Console, Bing Webmaster Tools |
| Şema geçerli mi? | Schema Markup Validator, Rich Results Test |
| Hız | PageSpeed Insights (gerçek kullanıcı verisi) |
| Yapay zekâ bizi anıyor mu? | Her ay aynı 20 soruyu ChatGPT, Perplexity ve Gemini'ye sorup kaynakları kaydetmek; yönlendiren adreslerde bu siteleri izlemek |

## 9. Yayın öncesi kontrol

1. Örnek veri silindi, gerçek ve onaylı tedarikçiler yüklendi.
2. `js/seo.js` içindeki `ORIGIN` gerçek alan adı oldu.
3. `npm run build:live` ile `noindex` kaldırıldı.
4. `sitemap.xml` Search Console'a gönderildi.
5. Beş sayfa Schema Markup Validator'dan geçti.

## Kaynaklar

1. [Search Engine Land: Google to no longer support FAQ rich results](https://searchengineland.com/google-to-no-longer-support-faq-rich-results-476957), [Google FAQPage belgesi](https://developers.google.com/search/docs/appearance/structured-data/faqpage)
2. [Google: Optimizing your website for generative AI features](https://developers.google.com/search/docs/fundamentals/ai-optimization-guide)
3. [Google: Making review rich results more helpful](https://developers.google.com/search/blog/2019/09/making-review-rich-results-more-helpful), [Review snippet belgesi](https://developers.google.com/search/docs/advanced/structured-data/review-snippet)
4. [OpenAI: tarayıcı botları](https://developers.openai.com/docs/gptbot)
