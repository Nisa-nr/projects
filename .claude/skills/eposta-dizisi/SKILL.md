---
name: eposta-dizisi
description: Yeni aboneyi 5 mailde satışa ısıtır. Yalnızca /eposta-dizisi yazılınca çalışır.
argument-hint: "[ürün, abonelik sebebi ve teklif]"
disable-model-invocation: true
---

# eposta-dizisi

Yeni aboneyi 5 mailde satışa ısıtır.

İstek: $ARGUMENTS

Gereken bilgi: ürün, abonelik sebebi ve teklif. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 9 güne yayılmış 5 mail: gün, konu satırı, metin, tek link
- Akış: hoş geldin, sorun, örnek, itiraz, teklif
- Teklif yalnızca 5. mailde açıkça yapılsın

## Kurallar

- Her mail 150 kelimeyi geçmesin
- Gerçek olmayan son tarih veya stok baskısı kurma
- Her mailin altında abonelikten çıkma satırı bulunsun
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
