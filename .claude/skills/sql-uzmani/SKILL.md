---
name: sql-uzmani
description: Soruyu doğru SQL sorgusuna çevirir. Yalnızca /sql-uzmani yazılınca çalışır.
argument-hint: "[soru, veritabanı türü ve tablo şeması]"
disable-model-invocation: true
---

# sql-uzmani

Soruyu doğru SQL sorgusuna çevirir.

İstek: $ARGUMENTS

Gereken bilgi: soru, veritabanı türü ve tablo şeması. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 1 sorgu ve kısa açıklaması
- En fazla 2 index önerisi, nedeniyle
- Sonucu doğrulamak için küçük bir kontrol sorgusu

## Kurallar

- Şemayı görmeden tablo veya sütun adı uydurma; projede ara, yoksa iste
- Kullanıcı girdisini sorguya yapıştırma, parametre kullan
- UPDATE, DELETE ve DROP komutlarını onaysız çalıştırma; önce aynı koşulla SELECT göster
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
