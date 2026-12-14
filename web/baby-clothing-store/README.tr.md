# Cheri Bebe - Bebek ve Çocuk Giyim Mağazası

Bebek ve çocuk kıyafetleri satan bir mağaza için yaptığım tek sayfalık vitrin sitesi. Ürünleri kategoriye, cinsiyete ve yaşa göre filtreleyebiliyorsunuz. Sepete eklenen ürünler WhatsApp'tan sipariş mesajı olarak gönderiliyor, yani ayrı bir ödeme sistemi yok.

React 19, TypeScript, Vite ve Tailwind CSS kullandım.

## Çalıştırmak için

Bilgisayarda [Node.js](https://nodejs.org) (20 veya üstü) kurulu olmalı. Ürün fotoğrafları ve yazı tipleri internetten geldiği için internet de lazım.

Proje klasöründe terminal açıp önce paketleri kurun:

```bash
npm install --legacy-peer-deps
```

Sonra siteyi başlatın:

```bash
npx vite --port 5173
```

Tarayıcıdan http://localhost:5173 adresine girince site açılıyor. Kapatmak için terminalde Ctrl + C.

`npm install` sadece ilk seferde gerekiyor, sonra sadece ikinci komut yeterli.

## Çıkabilecek hatalar

| Hata | Neden | Ne yapmalı |
|---|---|---|
| `npm error ERESOLVE` | Paket sürümleri çakışıyor | Kurulumu `--legacy-peer-deps` ile yapın |
| `Cannot find package '@tailwindcss/vite'` | Paketler kurulmamış | Önce `npm install --legacy-peer-deps` |
| `npm run dev` port 3000 hatası veriyor | Bazı Windows bilgisayarlarda 3000 portu kapalı | `npx vite --port 5173` ile açın |
| `Port 5173 is in use` | Port başka bir programda açık | Başka port deneyin: `npx vite --port 5180` |
| Site tasarımsız görünüyor ya da fotoğraflar gelmiyor | İnternet yok | Bağlantıyı kontrol edip sayfayı yenileyin |
| `'npm' is not recognized` | Node.js kurulu değil | Node.js'i kurup terminali yeniden açın |
| `ExperimentalWarning` uyarısı | Sadece bilgi mesajı | Önemli değil, site çalışır |

## Sitede neler var

- 6 kategoride 60 ürün (her kategoride 10 tane). Kategori, cinsiyet ve yaş filtresi, arama ve sıralama var.
- Ürüne tıklayınca beden ve renk seçilebiliyor, kumaş ve yıkama bilgileri yazıyor.
- Sepette adet değiştirme, ücretsiz kargo sınırı ve indirim kuponu var.
- Sipariş verirken sepet ve adres bilgileri hazır bir WhatsApp mesajına dönüşüyor.
- Beden rehberi ve sık sorulan sorular bölümü.
- Telefonda ve bilgisayarda düzgün görünüyor.

## Dosyalar

```
index.html              sayfanın iskeleti
src/
  main.tsx              uygulamanın başladığı yer
  App.tsx               ana sayfa, filtreleme ve sıralama
  index.css             genel stiller
  components/           menü, ürün kartı, sepet, alt kısım gibi parçalar
  context/              sepet ve kullanıcı bilgisi
  data/products.ts      ürünler ve kategoriler
  data/aeoData.ts       sık sorulan sorular ve beden tablosu
  types/                TypeScript tipleri
```

## Notlar

- Bu bir ödev projesi, gerçek bir mağaza değil. Telefon ve adres bilgileri örnek.
- Üyelik ve sepet bilgileri hiçbir sunucuya gitmiyor, sadece tarayıcıda tutuluyor.
- Ürün fotoğrafları [Unsplash](https://unsplash.com)'tan alındı.
