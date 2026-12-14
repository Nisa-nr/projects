# Apartman Yönetim Sistemi

Apartman ve siteler için yaptığım bir yönetim sitesi. Yönetici aidatları yazıyor, ödemeleri alıyor, gelir giderleri tutuyor, duyuru yapıyor ve arızalara görevli atıyor. Sakinler borçlarını görüyor, arıza bildiriyor, oylamaya katılıyor ve ortak alanları rezerve ediyor. Aidat hatırlatmaları da WhatsApp'tan kişiye özel mesajla gönderiliyor.

React 19, TypeScript, Vite ve Tailwind CSS kullandım. Veritabanı yok, bütün veriler proje klasöründeki `veri.json` dosyasında tutuluyor.

## Hızlıca denemek için

1. Aşağıdaki iki komutla siteyi açın.
2. Kurulum ekranında bilgileri doldurup "Örnek verilerle doldur" kutusunu işaretleyin.
3. Kurulumda oluşturduğunuz yönetici hesabıyla ya da sakin olarak `a1` / `apartman123` ile giriş yapın.

## Çalıştırmak için

Bilgisayarda [Node.js](https://nodejs.org) (22 veya üstü) kurulu olmalı. Yazı tipleri ve WhatsApp bağlantıları için internet de lazım.

Proje klasöründe terminal açıp önce paketleri kurun:

```bash
npm install --legacy-peer-deps
```

Sonra siteyi başlatın:

```bash
npx vite --port 5173
```

Tarayıcıdan http://localhost:5173 adresine girince site açılıyor. Kapatmak için terminalde Ctrl + C.

`npm install` sadece ilk seferde gerekiyor, sonraki açılışlarda sadece ikinci komut yeterli.

### Telefondan açmak

Telefon ve bilgisayar aynı Wi-Fi'da olmalı. Siteyi şöyle başlatın:

```bash
npx vite --port 5173 --host
```

Terminalde `Network:` yazan satırdaki adresi (`http://192.168.x.x:5173` gibi) telefonun tarayıcısına yazın. Veriler tek dosyada olduğu için telefon ve bilgisayar aynı şeyleri görüyor.

### İlk açılış

`veri.json` yoksa site kurulum ekranıyla açılıyor. 3 adımda apartman adı ve adresi, blok/kat/daire sayısı, aidat tutarı ve yönetici hesabı giriliyor. "Örnek verilerle doldur" işaretlenirse sunum için hazır veriler geliyor: sakinler, 7 aylık aidat ve giderler, duyurular, arızalar, oylamalar.

Örnek verilerle gelen hesaplar:

| Rol | Kullanıcı adı | Şifre |
|---|---|---|
| Sakinler | daire kodu: `a1`, `a2`, `b3` ... | `apartman123` |
| Görevliler | `gorevli1`, `gorevli2` | `apartman123` |
| Yönetici | kurulumda siz belirliyorsunuz | kurulumda siz belirliyorsunuz |

## Çıkabilecek hatalar

| Hata | Neden | Ne yapmalı |
|---|---|---|
| `npm error ERESOLVE` | Paket sürümleri çakışıyor | Kurulumu `--legacy-peer-deps` ile yapın |
| `Cannot find package '@tailwindcss/vite'` | Paketler kurulmamış | Önce `npm install --legacy-peer-deps` |
| `'npm' is not recognized` | Node.js kurulu değil | Node.js'i kurup terminali yeniden açın |
| `Port 5173 is in use` | Site zaten başka bir terminalde açık olabilir | O terminali kullanın ya da başka port deneyin: `npx vite --port 5180` |
| `npm run dev` port hatası veriyor | Bazı Windows bilgisayarlarda bazı portlar kapalı | `npx vite --port 5173` ya da başka bir port kullanın |
| Sayfada "Sunucuya ulaşılamadı" yazıyor | Terminal kapanmış | Komutu tekrar çalıştırın |
| Verilerim vardı ama kurulum ekranı geldi | Komut proje klasörünün dışında çalıştırılmış | Önce proje klasörüne geçin. Terminalde `Veriler:` satırı hangi dosyanın kullanıldığını gösteriyor |
| Terminalde `JSON` hatası | `veri.json` elle düzenlenirken bozulmuş | Yedeği geri koyun ya da dosyayı silip kurulumu baştan yapın |
| Şifremi unuttum | | Sakin ve görevli şifrelerini yönetici Daireler ve Sakinler sayfasından sıfırlayabiliyor. Yönetici şifresi unutulduysa `veri.json` silinip kurulum baştan yapılıyor |
| "Çok fazla hatalı deneme" | 8 kere yanlış şifre girildi | 5 dakika bekleyin |
| Telefondan açılmıyor | `--host` eklenmemiş ya da güvenlik duvarı engelliyor | `--host` ile başlatın, güvenlik duvarı sorarsa izin verin, iki cihaz aynı Wi-Fi'da olsun |
| WhatsApp butonu bir şey yapmıyor | Tarayıcı açılır pencereyi engelledi | Adres çubuğundan bu siteye izin verin ya da ekranda çıkan "WhatsApp'tan haber ver" butonuna basın |
| WhatsApp yanlış numarayı açıyor | Telefon numarası eksik ya da yanlış | Numarayı `0532 123 45 67` şeklinde girin |
| "AI ile yaz" butonu yok | API anahtarı tanımlı değil | Aşağıdaki AI bölümüne bakın, anahtar yokken hazır mesajlar kullanılıyor |

## Sitede neler var

Yönetici için:

- **Genel Bakış:** kasa, bu ayın tahsilat oranı, toplam alacak, açık arızalar, son 6 ayın gelir gider grafiği ve hangi dairenin borcu olduğunu gösteren bina görünümü (boş daireler ayrıca belli oluyor).
- **Aidat:** her ay aidat yazma (istenirse otomatik), ek ücret, nakit/havale/kart ile ödeme alma, gecikme zammı, ödemeyi geri alma ve yazdırılabilir makbuz.
- **WhatsApp Hatırlatma:** son ödeme günü yaklaşınca ya da geçince borçlu sakinlere kişiye özel mesaj. Nazik, resmi, gecikme uyarısı gibi tonlar seçilebiliyor, kime gönderildiği takip ediliyor.
- **Hesap Defteri:** gelir gider kaydı, fiş fotoğrafı ve kategorilere göre gider dağılımı.
- **Duyurular:** sabitlenebilen duyurular ve kaç dairenin okuduğu.
- **Arıza ve Talepler:** görevli atama, not ekleme ve durum takibi (Açık, İşlemde, Çözüldü).
- **Oylamalar:** her dairenin bir oyu var, oy vermeyen sonucu göremiyor.
- **Ortak Alanlar:** saatlik rezervasyon, en fazla 4 saat ve çakışma kontrolü var.
- **Kargo ve Ziyaretçi:** görevlinin teslim aldığı kargoların takibi.
- **Daireler ve Sakinler:** kişi ekleme, şifre sıfırlama, dolu/boş daire filtresi, kayıt isteklerini onaylama. Bir de "Bu kişi olarak görüntüle" var, siteyi bir sakinin ya da görevlinin gözünden görmek için. Sunumda rolleri göstermek için kullanışlı.
- **Ayarlar:** apartman adı ve adresi, blok/kat/daire sayısı, aidat tutarı, son ödeme günü, gecikme oranı, banka bilgisi, bina fotoğrafı, site rengi, hangi bölümlerin açık olacağı ve her şeyi sıfırlama.

Sakin borçlarını ve makbuzlarını görebiliyor, ödeme bildirebiliyor, fotoğraflı arıza açabiliyor, oy verebiliyor, rezervasyon yapabiliyor ve kargosunu teslim aldım diye işaretleyebiliyor. Giriş sayfasından kayıt isteği de gönderebiliyor, yönetici onaylayınca hesabı açılıyor.

Görevli kendisine atanan arızaları ve kargo/ziyaretçi kayıtlarını görüyor.

Bunların dışında açık ve koyu tema var, telefon, tablet ve bilgisayarda düzgün görünüyor. Giriş sayfası arama motorları için hazırlandı (başlık, açıklama, schema.org bilgileri, sık sorulan sorular, `robots.txt` ve `sitemap.xml`).

## Veriler

Bütün veriler `veri.json` dosyasında: ayarlar, daireler, kullanıcılar, borçlar, kasa hareketleri, duyurular, arızalar, oylamalar, rezervasyonlar.

- Yedek almak için site kapalıyken `veri.json`'u başka bir yere kopyalamak yeterli.
- Geri yüklemek için siteyi kapatıp yedeği `veri.json` adıyla proje klasörüne koyun.
- Baştan başlamak için Ayarlar'dan sıfırlayın ya da site kapalıyken `veri.json`'u silin.
- Kayıt yapılırken dosya önce geçici bir dosyaya yazılıp sonra adı değiştiriliyor, böylece yazma sırasında bir şey olsa bile dosya bozulmuyor.
- Şifreler dosyada açık halde durmuyor, scrypt ile hashlenmiş halleri saklanıyor.

## AI ile mesaj yazdırma (isteğe bağlı)

WhatsApp Hatırlatma sayfasındaki "AI ile yaz" butonu hatırlatma mesajını Claude'a yazdırıyor. Açmak için Claude API anahtarını proje klasöründe `claude-anahtar.txt` diye bir dosyaya tek satır olarak yazıp siteyi yeniden başlatmak gerekiyor. Anahtar yoksa seçilen tona göre hazır mesajlar kullanılıyor, sitenin geri kalanı aynı şekilde çalışıyor. Anahtar dosyası `.gitignore`'da olduğu için GitHub'a yüklenmiyor.

## Dosyalar

```
index.html              sayfanın iskeleti (SEO etiketlerini sunucu ekliyor)
vite.config.ts          Vite ayarları, sunucu kısmını burada yüklüyor
veri.json               bütün veriler (ilk kurulumda oluşuyor)
public/img/             bina fotoğrafı ve site ikonu
server/                 sunucu kısmı (ayrı bir program değil, Vite'ın içinde çalışıyor)
  eklenti.ts            Vite eklentisi: api, ana sayfa, robots.txt, sitemap
  depo.ts               veri.json okuma ve yazma
  api.ts                bütün api adresleri ve rol kontrolü
  is.ts                 aidat, gecikme zammı, tahsilat, bina yapısı hesapları
  hatirlatma.ts         WhatsApp hatırlatma mesajları ve AI
  seo.ts                SEO, schema.org ve sık sorulan sorular
  ornek.ts              örnek veriler
  yardimci.ts           tarih, form kontrolleri, şifre, WhatsApp linki
src/
  main.tsx              uygulamanın başladığı yer
  App.tsx               menü ve sayfa geçişleri
  index.css             Tailwind ve sitenin tasarımı
  types/                TypeScript tipleri
  lib/                  api istekleri, formlar, pencereler, bildirimler
  bilesenler/           ortak parçalar (tablo, kartlar, bina görünümü, grafik)
  sayfalar/             bütün sayfalar
```

## Notlar

- Bu bir ödev projesi. Örnek verilerdeki isimler, telefonlar ve IBAN gerçek değil.
- WhatsApp mesajları kendiliğinden gitmiyor. Site WhatsApp'ı alıcı ve mesaj hazır şekilde açıyor, Gönder'e kişi basıyor. Otomatik göndermek için ücretli WhatsApp Business API gerekiyor.
- `veri.json` sakinlerin isim ve telefonlarını içerdiği için paylaşırken dikkat etmek lazım.
- Sitenin Google'da çıkması için internette bir alan adıyla yayınlanması gerekiyor, localhost sadece o bilgisayarda çalışıyor.
- Bina fotoğrafı örnek, Ayarlar'dan değiştirilebiliyor.
