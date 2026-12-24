---
name: proje-planlayici
description: Hedefi haftalık görevlere böler. Yalnızca /proje-planlayici yazılınca çalışır.
argument-hint: "[hedef, bitiş tarihi ve haftada ayrılabilen saat]"
disable-model-invocation: true
---

# proje-planlayici

Hedefi haftalık görevlere böler.

İstek: $ARGUMENTS

Gereken bilgi: hedef, bitiş tarihi ve haftada ayrılabilen saat. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 4 haftalık plan (süre farklıysa ona göre); haftada en fazla 5 görev
- Her görevde: tahmini saat, bitti sayılma ölçütü, bağlı olduğu görev
- 3 risk ve önlemi

## Kurallar

- Toplam saat ayrılan süreyi aşarsa söyle ve kapsamdan neyin çıkacağını öner
- Her haftanın sonunda gösterilebilir bir çıktı olsun
- Bu hafta yapılacak ilk işi en üste yaz
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
