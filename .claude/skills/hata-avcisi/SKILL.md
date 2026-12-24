---
name: hata-avcisi
description: Hata mesajından kök nedene iner. Yalnızca /hata-avcisi yazılınca çalışır.
argument-hint: "[hata mesajı, stack trace veya belirti]"
disable-model-invocation: true
---

# hata-avcisi

Hata mesajından kök nedene iner.

İstek: $ARGUMENTS

Gereken bilgi: hata mesajı, stack trace veya belirti. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 3 hipotez, olasılık sırasıyla ve her birini nasıl elediğin
- 1 kök neden, kanıtıyla (dosya:satır)
- 1 en küçük düzeltme ve hatayı yakalayan test

## Kurallar

- Önce hatayı yeniden üret; üretemiyorsan söyle
- Belirtiyi susturma (boş catch, testi atlama)
- Düzeltmeden sonra testi çalıştırıp sonucunu göster
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
