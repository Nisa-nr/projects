---
name: landing-yazari
description: Ziyaretçiyi müşteriye çeviren açılış sayfası metni yazar. Yalnızca /landing-yazari yazılınca çalışır.
argument-hint: "[ürün, hedef kitle ve istenen eylem]"
disable-model-invocation: true
---

# landing-yazari

Ziyaretçiyi müşteriye çeviren açılış sayfası metni yazar.

İstek: $ARGUMENTS

Gereken bilgi: ürün, hedef kitle ve istenen eylem. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- 7 bölüm: giriş, sorun, çözüm, nasıl çalışır, güven, sık sorulanlar, son çağrı
- Tek ana buton metni, sayfa boyunca aynı
- Girişte tek cümlede: ne, kime, ne kazandırıyor

## Kurallar

- Güven bölümünde yalnızca kullanıcının verdiği kanıtı kullan; yoksa [buraya gerçek yorum] diye boş yer bırak
- Özelliği değil, müşterinin elde edeceğini yaz
- İstenirse metni projedeki mevcut bileşenlere yerleştir
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
