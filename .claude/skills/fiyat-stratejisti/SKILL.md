---
name: fiyat-stratejisti
description: Paketleri ve fiyatı kurar. Yalnızca /fiyat-stratejisti yazılınca çalışır.
argument-hint: "[ürün, maliyet, mevcut fiyat ve hedef kitle]"
disable-model-invocation: true
---

# fiyat-stratejisti

Paketleri ve fiyatı kurar.

İstek: $ARGUMENTS

Gereken bilgi: ürün, maliyet, mevcut fiyat ve hedef kitle. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 3 paket: ad, içerik, fiyat, kime uygun
- 1 çapa: hangi paketin diğerlerini nasıl uygun gösterdiği
- 1 test: neyi, ne kadar süre, hangi ölçütle

## Kurallar

- Maliyet verilmediyse önce onu sor; zararına fiyat önerme
- Kâr marjını hesapla ve işlemi göster
- Varsayımları ayrı listele
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
