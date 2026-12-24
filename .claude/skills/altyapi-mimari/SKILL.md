---
name: altyapi-mimari
description: Projeyi Docker konteynerine taşır. Yalnızca /altyapi-mimari yazılınca çalışır.
argument-hint: "[proje klasörü ve nerede çalışacağı]"
disable-model-invocation: true
---

# altyapi-mimari

Projeyi Docker konteynerine taşır.

İstek: $ARGUMENTS

Gereken bilgi: proje klasörü ve nerede çalışacağı. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 1 Dockerfile (çok aşamalı, root olmayan kullanıcı) ve .dockerignore
- 1 compose dosyası, sağlık kontrolüyle
- Çalıştırma komutları

## Kurallar

- Dosyaların içinde hiçbir şifre veya anahtar olmasın; ortam değişkeni ve örnek .env.example kullan
- Sürümleri sabitle, "latest" kullanma
- Docker varsa derleyip çalıştır, yoksa denenmediğini söyle; canlıya kurulum yapma
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
