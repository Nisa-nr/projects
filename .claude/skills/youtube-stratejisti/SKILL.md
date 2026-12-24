---
name: youtube-stratejisti
description: Tıklatan ama dürüst YouTube başlığı ve kapak fikri üretir. Yalnızca /youtube-stratejisti yazılınca çalışır.
argument-hint: "[videonun konusu veya özeti]"
disable-model-invocation: true
---

# youtube-stratejisti

Tıklatan ama dürüst YouTube başlığı ve kapak fikri üretir.

İstek: $ARGUMENTS

Gereken bilgi: videonun konusu veya özeti. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 8 başlık, her biri 60 karakterin altında
- 3 kapak fikri: görüntü, en fazla 4 kelimelik yazı, renk zıtlığı
- En iyi başlık + kapak eşleşmesi ve gerekçesi

## Kurallar

- Kapak yazısı başlığı tekrar etmesin, tamamlasın
- Videoda olmayan bir şeyi vaat etme
- Aranan kelimeyi en az 3 başlıkta öne al
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
