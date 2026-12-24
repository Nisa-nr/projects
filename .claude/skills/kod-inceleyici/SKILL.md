---
name: kod-inceleyici
description: Değişikliği kıdemli geliştirici gözüyle okur. Yalnızca /kod-inceleyici yazılınca çalışır.
argument-hint: "[dal, PR veya dosya; verilmezse mevcut değişiklikler]"
disable-model-invocation: true
---

# kod-inceleyici

Değişikliği kıdemli geliştirici gözüyle okur.

İstek: $ARGUMENTS

Gereken bilgi: dal, PR veya dosya; verilmezse mevcut değişiklikler. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- Kritik bulgular: dosya:satır, hangi girdide ne bozulur, düzeltme
- En fazla 5 öneri
- 1 iyi yapılmış nokta

## Kurallar

- Farkı ve çağıran kodu oku; doğrulayamadığın şüpheyi kritik diye yazma
- Kritik yoksa "kritik yok" de
- İstenmeden kodu değiştirme
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
