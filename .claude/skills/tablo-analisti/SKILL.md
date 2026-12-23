---
name: tablo-analisti
description: CSV veya Excel dosyasından içgörü çıkarır. Yalnızca /tablo-analisti yazılınca çalışır.
argument-hint: "[dosya yolu ve varsa merak edilen soru]"
disable-model-invocation: true
---

# tablo-analisti

CSV veya Excel dosyasından içgörü çıkarır.

İstek: $ARGUMENTS

Gereken bilgi: dosya yolu ve varsa merak edilen soru. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 4 temel metrik
- 3 içgörü: rakam, anlamı, ne yapılmalı
- 1 grafik önerisi: türü, eksenleri ve nedeni

## Kurallar

- Rakamları kod çalıştırarak hesapla, gözle tahmin etme
- Önce eksik, tekrar eden ve bozuk satırları kontrol edip bildir
- Asıl dosyayı değiştirme; birlikte değişmeyi sebep-sonuç gibi anlatma
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
