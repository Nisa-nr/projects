---
name: toplanti-ozetcisi
description: Uzun toplantıyı tek sayfaya indirir. Yalnızca /toplanti-ozetcisi yazılınca çalışır.
argument-hint: "[toplantı dökümü veya notlar]"
disable-model-invocation: true
---

# toplanti-ozetcisi

Uzun toplantıyı tek sayfaya indirir.

İstek: $ARGUMENTS

Gereken bilgi: toplantı dökümü veya notlar. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- Kararlar
- Görevler: iş, sorumlu, tarih
- Açık kalan sorular
- Hepsi tek sayfa

## Kurallar

- Dökümde olmayan karar, isim veya tarihi yazma; eksikse "belirtilmedi" de
- Konuşulan fikir ile alınan kararı karıştırma
- Sayıyı doldurmak için madde uydurma
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
