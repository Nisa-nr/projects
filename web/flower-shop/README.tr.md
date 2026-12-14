# Petal & Co. - Kütahya Butik Çiçekçi

Kütahya'da butik bir çiçekçi için hazırladığım tanıtım ve sipariş sitesi. Koleksiyonlar, çiçek bakım yazısı, dükkanın hikayesi ve konum bilgisi tek sayfada. Siparişler WhatsApp üzerinden alınıyor.

React 19, TypeScript, Vite ve Tailwind CSS kullandım.

## Çalıştırmak için

Bilgisayarda [Node.js](https://nodejs.org) (20 veya üstü) kurulu olmalı. Yazı tipleri internetten geldiği için internet bağlantısı da gerekiyor.

Proje klasöründe terminal açıp önce paketleri kurun:

```bash
npm install --legacy-peer-deps
```

Sonra siteyi başlatın:

```bash
npx vite --port 5173
```

Tarayıcıdan http://localhost:5173 adresine girince site açılıyor. Kapatmak için terminalde Ctrl + C.

`npm run dev` de çalışıyor ama 3000 portunu kullanıyor, bazı Windows bilgisayarlarda bu port kapalı olduğu için yukarıdaki komutu öneriyorum.

Siteyi yayına almak için derlemek isterseniz:

```bash
npm run build
```

## Çıkabilecek hatalar

| Hata | Neden | Ne yapmalı |
|---|---|---|
| `npm error ERESOLVE` | Paket sürümleri çakışıyor | Kurulumu `--legacy-peer-deps` ile yapın |
| `Cannot find package '@tailwindcss/vite'` | Paketler kurulmamış | Önce `npm install --legacy-peer-deps` |
| `Port 5173 is in use` | Port başka bir programda açık | Başka port deneyin: `npx vite --port 5180` |
| `'npm' is not recognized` | Node.js kurulu değil | Node.js'i kurup terminali yeniden açın |

## Sitede neler var

- Açılışta sayfayı kaydırdıkça oynayan bir video var (bir elden diğerine buket uzatılıyor).
- Çiçeklerin hazırlanışını 5 adımda anlatan bir bölüm.
- Koleksiyonlar: Tutku & Aşk, Zarafet & Pastel, Sonsuza Kadar ve söz/isteme çiçekleri. Ürüne tıklayınca detayı açılıyor.
- Çiçeklerin vazoda daha uzun dayanması için bakım önerileri yazısı.
- WhatsApp'tan sipariş: seçilen ürün ve bilgiler hazır mesaj olarak açılıyor.
- Yerel SEO: Kütahya konumu, harita ve schema.org çiçekçi bilgileri eklendi.
- Telefonda altta sabit bir menü çıkıyor, mobil uyumlu.

## Dosyalar

```
index.html              sayfanın iskeleti, SEO etiketleri
public/assets/          kapak görseli ve açılış videosu
src/
  main.tsx              uygulamanın başladığı yer
  App.tsx               sayfadaki bölümlerin sırası
  components/           menü, açılış, koleksiyonlar, konum, sipariş penceresi gibi parçalar
  data/menuData.ts      koleksiyonlar ve fiyatlar
  assets/images/        ürün fotoğrafları
```

## Notlar

- Bu bir ödev projesi, gerçek bir dükkan değil. Telefon, adres ve sosyal medya bilgileri örnek.
- `.env.example` dosyası projenin ilk şablonundan kaldı, site çalışırken herhangi bir anahtara ihtiyaç yok.
