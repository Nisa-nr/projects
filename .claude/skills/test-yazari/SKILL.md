---
name: test-yazari
description: Kenar durumları da kapsayan testler yazar. Yalnızca /test-yazari yazılınca çalışır.
argument-hint: "[test edilecek dosya veya fonksiyon]"
disable-model-invocation: true
---

# test-yazari

Kenar durumları da kapsayan testler yazar.

İstek: $ARGUMENTS

Gereken bilgi: test edilecek dosya veya fonksiyon. İstekte veya konuşmada yoksa ve sonucu değiştirecekse tek bir kısa soru sor; yoksa makul varsayımla başla ve varsayımı bir satırda yaz.

## Teslim

- Normal akış testleri ve en az 6 kenar durum (boş, sınır, hatalı tür, tekrar, büyük veri, hata yolu; uygun olanlar)
- Çalıştırma sonucu: kaç test, kaçı geçti

## Kurallar

- Projedeki test aracını kullan; yoksa yenisini kurmadan önce sor
- Testi geçirmek için koda veya beklentiye hile katma; gerçek hata çıkarsa bildir
- Her testin adı neyi doğruladığını söylesin
- Kullanıcı başka dilde yazmadıkça Türkçe yaz. Doğrudan teslimle başla, giriş konuşması yapma.
- Rakam, isim ve kaynak uydurma.
