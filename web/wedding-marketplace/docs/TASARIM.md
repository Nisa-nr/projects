# Tasarım

Hedef: Airbnb'nin kolaylığı, bir düğün dergisinin havası. Sayfada tek bir ana eylem öne çıkar, geri kalan sakin durur.

## Renkler

Bütün değerler `src/app.css` dosyasındaki `@theme` bloğundadır. Birincil rengi değiştirmek için `--color-sage` değerini düzenleyip `npm run css` çalıştırmak yeterlidir.

| Ad | Değer | Kullanım | Kontrast |
|---|---|---|---|
| `ivory` | `#FAF8F5` | Sayfa zemini | |
| `white` | `#FFFFFF` | Kartlar ve paneller | |
| `ink` | `#1F2421` | Başlıklar | 14,9:1 (ivory) |
| `mute` | `#5C6460` | Açıklamalar | 5,7:1 (ivory) |
| `sage` | `#3A5A40` | Seçili durum, bağlantı, adımlar | 7,7:1 (white) |
| `plum` | `#582F41` | Dolu kalp | 11,1:1 (white) |
| `gold` | `#C28E5C` | Ana düğmeler, yazısı `ink` | 5,5:1 |
| `free` / `free-bg` | `#14532D` / `#DDF3E6` | Müsait rozeti | 7,8:1 |
| `hold` / `hold-bg` | `#713F12` / `#FDEFC8` | Opsiyonlu (Son Şans) rozeti | 7,6:1 |

Altın düğmede beyaz yazı 2,9:1 verir ve WCAG AA sınırının (4,5:1) altında kalır; bu yüzden yazı kömür rengidir. Çiftler `npm test` ile denetlenir.

## Yazı tipleri

- **Playfair Display:** başlıklar ve işletme adları. Rakamlar satıra oturan biçimdedir (`lining-nums`).
- **Plus Jakarta Sans:** arayüz ve metin. Fiyat ve sayılarda `tabular-nums` açıktır; toplam değişirken rakamlar oynamaz.

## Bileşenler

| Bileşen | Davranış |
|---|---|
| Arama çubuğu | Tarih, il, ilçe ve kişi pencereleri sırayla açılır. Telefonda alttan çıkar. |
| İl ve ilçe seçici | Yazdıkça daralır, Türkçe karakter şart değildir ("sanliurfa" da bulur). İl kutusuna ilçe adı da yazılabilir. Her satırda o tarihteki müsait salon sayısı var. |
| Liste | 12 kart, sonra **Daha fazla göster**. İlçe seçiliyse komşu ilçeler ayrı başlıkta, uzaklığıyla. |
| Adımlar | Serbest geçiş. Seçim yapılan adımda onay işareti ve işletme adı görünür. |
| Kart | Üzerine gelince hafifçe yükselir. Rozet sol üstte, favori sağ üstte. |
| Pakete Ekle | Yeşile döner, onay işareti çizilir, bildirim bir sonraki adımı önerir. |
| Düğün Planım | Masaüstünde sağda, telefonda alt çubukta. Toplam misafir sayısıyla birlikte sayar. |
| Karşılaştır ve onayla | Seçimler ve favoriler yan yana, en iyi değerler yeşil, teklif formu yanda. |
| Giriş ve kayıt | Üstte müşteri / işletme sahibi sekmesi. Yazılanlar sekme değişince durur. Hata, ilgili alanın altında çıkar ve odak oraya gider. |
| Hesap düğmesi | Misafirde "Giriş Yap", girişte baş harf ve ad. Telefonda da menünün dışında, hep görünür. |

## Erişilebilirlik

- Dokunma alanları en az 44 piksel. Metin içi bağlantılar ve işletme adları bunun dışındadır. Dar telefonda takvim günleri 48 piksel yüksek, 26-43 piksel geniştir: yedi sütun yan yana ancak böyle sığar.
- Yatay tutulan telefonda üst menü sayfayla kayar, adımlar ve alt çubuk incelir; içerik ekranın çoğunu alır.
- Form yazıları en az 16 pikseldir, iPhone odaklanınca sayfayı yakınlaştırmaz.
- Bütün akış klavyeyle tamamlanır. Takvimde ve il, ilçe listesinde ok tuşları çalışır, arama kutusunda Enter ilk sonucu seçer, Esc açık pencereyi kapatır ve odağı geri verir.
- Durum yalnızca renkle anlatılmaz: dolu günün üstü çizilidir, opsiyonlu gün kesik çerçevelidir.
- Plan temizlenince veya il değişince bildirimde **Geri al** çıkar.
- Sistemde hareket azaltma açıksa animasyonlar kapanır.
