---
name: reklam-metincisi
description: A/B testi için 5 açıdan 15 reklam metni yazar. Yalnızca /reklam-metincisi yazılınca çalışır.
argument-hint: "[ürün, hedef kitle, fiyat ve platform]"
disable-model-invocation: true
---

# reklam-metincisi

A/B testi için 5 açıdan 15 reklam metni yazar.

İstek: $ARGUMENTS

Gereken bilgi: ürün, hedef kitle, fiyat ve platform. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 5 açı (ör. sorun, sonuç, itiraz, karşılaştırma, kanıt)
- Her açıda 3 metin: başlık (40 karakter), ana metin (125 karakter), buton
- Test planı: ilk hangi iki açı, hangi ölçüt, ne zaman karar verilecek

## Kurallar

- Kullanıcının vermediği müşteri yorumu, indirim veya istatistiği yazma
- Kişinin özel durumunu yüzüne vuran ifade kullanma ("Kilolu musun?" gibi); reklam reddedilir
- Sağlık ve kazanç vaadinde kesin sonuç sözü verme
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
