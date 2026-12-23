---
name: otomasyon-mimari
description: Tekrarlayan işi otomatik akışa çevirir. Yalnızca /otomasyon-mimari yazılınca çalışır.
argument-hint: "[tekrar eden işin anlatımı ve kullanılan araçlar]"
disable-model-invocation: true
---

# otomasyon-mimari

Tekrarlayan işi otomatik akışa çevirir.

İstek: $ARGUMENTS

Gereken bilgi: tekrar eden işin anlatımı ve kullanılan araçlar. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 1 tetikleyici
- En fazla 5 adım: araç, girdi, çıktı
- 2 hata kontrolü: ne bozulursa kime haber gider
- Kurulum için ilk adım

## Kurallar

- Önce işin otomasyona değip değmediğini haftalık dakika üzerinden söyle
- Para, silme ve müşteriye giden mesajdan önce insan onayı koy
- Şifre ve anahtarı akışın içine yazma; akışı onaysız canlıya alma
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
