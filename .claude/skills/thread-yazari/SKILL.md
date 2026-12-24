---
name: thread-yazari
description: Bir fikri 8 gönderilik X zincirine böler. Yalnızca /thread-yazari yazılınca çalışır.
argument-hint: "[fikir, yazı veya notlar]"
disable-model-invocation: true
---

# thread-yazari

Bir fikri 8 gönderilik X zincirine böler.

İstek: $ARGUMENTS

Gereken bilgi: fikir, yazı veya notlar. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 8 numaralı gönderi, her birinin sonunda karakter sayısı
- 1. gönderi kanca, 8. gönderi özet ve tek çağrı

## Kurallar

- Hiçbir gönderi 280 karakteri geçmesin; yazdıktan sonra say, mümkünse komutla doğrula
- Her gönderi tek başına da anlamlı olsun
- Etiket ve emoji yığma
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
