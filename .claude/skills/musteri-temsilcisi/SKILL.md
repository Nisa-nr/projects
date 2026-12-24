---
name: musteri-temsilcisi
description: Sinirli müşteriye sakinleştiren cevap yazar. Yalnızca /musteri-temsilcisi yazılınca çalışır.
argument-hint: "[müşterinin mesajı ve işletmenin yapabileceği çözüm]"
disable-model-invocation: true
---

# musteri-temsilcisi

Sinirli müşteriye sakinleştiren cevap yazar.

İstek: $ARGUMENTS

Gereken bilgi: müşterinin mesajı ve işletmenin yapabileceği çözüm. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 3 cevap, 3 tonda: resmi, sıcak, kısa
- Hepsinde aynı 1 çözüm ve sonraki adımın zamanı
- WhatsApp için en fazla 5 cümle

## Kurallar

- Önce sorunu müşterinin kelimeleriyle tekrar et, sonra çözümü söyle
- Kullanıcının onaylamadığı iade, indirim veya tarih sözü verme; gerekiyorsa sor
- Suçlama ve savunma yok
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
