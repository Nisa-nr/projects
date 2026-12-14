// ayarlar sayfası: ad, adres, daire sayısı, aidat, renk vs.
import { useState } from 'react';
import type { SayfaProps } from '../App';
import { Bolum, Bos, SayfaBasi } from '../bilesenler/ortak';
import { Form, formPencere, useVeri, type Degerler } from '../lib/form';
import { bildir, onay, pencere, yap, yenile } from '../lib/katman';
import { api, binaFotoAdresi, resimOku } from '../lib/temel';

const RENKLER: [string, string][] = [['#8b5e3c', 'Bronz'], ['#0f766e', 'Turkuaz'], ['#1f3f8f', 'Çini mavisi'], ['#a8431f', 'Kiremit'], ['#1d5c45', 'Şişe yeşili'], ['#6b2346', 'Mürdüm'], ['#0f5560', 'Petrol'], ['#3a3833', 'Kömür']];
const MODULLER: [string, string, string][] = [
  ['seffaflik', 'Hesap Defteri', 'sakinler gelir ve giderleri görebilir'], ['oylama', 'Oylamalar', ''], ['rezervasyon', 'Ortak alan rezervasyonu', ''],
  ['kargo', 'Kargo ve ziyaretçi kaydı', ''], ['kayit', 'Sakinler kendi kayıt isteğini gönderebilsin', 'giriş ekranında “Kayıt isteği gönderin” görünür; her istek sizin onayınızı bekler'],
];
const satirlar = (v: string) => v.split('\n').map((x) => x.trim()).filter(Boolean);

export function Ayarlar({ D }: SayfaProps) {
  const s = D.site;
  const { veri: rz } = useVeri<{ alanlar: any[] }>('/rezervasyonlar');
  const [toplam, setToplam] = useState(D.daireSayisi);
  const kaydet = (donustur: (f: Degerler) => Degerler = (f) => f) => async (f: Degerler) => { await api('/ayarlar', donustur(f), 'PUT'); bildir('Ayarlar kaydedildi'); await yenile(); };
  const renkSec = (renk: string) => yap(() => api('/ayarlar', { renk }, 'PUT'), 'Renk değişti');
  const alanFormu = (a?: any) => formPencere(a ? 'Alanı düzenle' : 'Ortak alan ekle', [
    { ad: 'ad', etiket: 'Alan adı', gerekli: true, ornek: 'Toplantı Salonu' },
    { ad: 'acilis', etiket: 'Açılış saati', tip: 'number', min: 0, max: 23, gerekli: true, yarim: true },
    { ad: 'kapanis', etiket: 'Kapanış saati', tip: 'number', min: 1, max: 24, gerekli: true, yarim: true },
  ], async (f) => { await api(a ? `/alanlar/${a.id}` : '/alanlar', f, a ? 'PUT' : 'POST'); bildir('Kaydedildi'); }, { deger: a || { acilis: 9, kapanis: 22 } });
  const sifirla = () => pencere({
    baslik: 'Her şeyi sil ve baştan kur',
    icerik: (kapat) => (<>
      <p>Tüm daireler, sakinler, borçlar, ödemeler, duyurular ve ayarlar kalıcı olarak silinir (veri.json boşaltılır). Bu işlem geri alınamaz. Ardından kurulum ekranı yeniden açılır.</p>
      <Form alanlar={[
        { ad: 'onay', etiket: `Onay için apartman adını yazın: ${s.ad}`, gerekli: true },
        { ad: 'parola', etiket: 'Parolanız', tip: 'password', gerekli: true, oto: 'current-password' },
      ]} dugmeMetni="Kalıcı olarak sil" iptal={kapat} onKaydet={async (f) => { await api('/sifirla', f); kapat(); location.hash = ''; location.reload(); }} />
    </>),
  });

  return (
    <>
      <SayfaBasi ad="Ayarlar" alt="Apartmana özel her şey buradan değişir" />
      <div style={{ maxWidth: 780 }}>
        <Bolum baslik="Apartman Kimliği">
          <Form deger={s} onKaydet={kaydet()} alanlar={[
            { ad: 'ad', etiket: 'Apartman adı', gerekli: true, yarim: true },
            { ad: 'yoneticiTelefon', etiket: 'Yönetim telefonu (WhatsApp)', tip: 'tel', yarim: true, ornek: '0532 123 45 67', ipucu: 'Kayıt isteği gönderen sakinler bu numaraya WhatsApp’tan haber verir.' },
            { ad: 'adres', etiket: 'Adres' },
          ]} />
        </Bolum>
        <Bolum baslik="Bina Yapısı">
          <Form deger={{ ...s, bloklar: s.bloklar.join(', ') }} dugmeMetni="Yapıyı uygula"
            onDegisim={(f) => {
              const e = f.elements as any;
              setToplam(String(e.bloklar.value).split(',').filter((x) => x.trim()).length * (Number(e.katSayisi.value) || 0) * (Number(e.kattaDaire.value) || 0));
            }}
            ek={<div className="onizleme">Toplam <strong>{toplam}</strong> daire (şu an {D.daireSayisi})</div>}
            onKaydet={async (f) => {
              const yeni = String(f.bloklar).split(',').filter((x) => x.trim()).length * f.katSayisi * f.kattaDaire;
              if (yeni < D.daireSayisi! && !await onay(`Daire sayısı ${D.daireSayisi} → ${yeni} olacak. Fazla kalan daireler borç kayıtlarıyla birlikte silinir (sakini olan daire silinmez). Devam edilsin mi?`, 'Uygula')) return;
              const r = await api('/ayarlar/yapi', f, 'PUT');
              bildir(`Yapı güncellendi: ${r.eklenen} daire eklendi, ${r.silinen} daire silindi`);
              await yenile();
            }}
            alanlar={[
              { ad: 'bloklar', etiket: 'Blok adları', ipucu: 'Virgülle ayırın. Tek blok için yalnızca A yazın.', ornek: 'A, B' },
              { ad: 'katSayisi', etiket: 'Kat sayısı', tip: 'number', min: 1, max: 40, gerekli: true, yarim: true },
              { ad: 'kattaDaire', etiket: 'Her kattaki daire', tip: 'number', min: 1, max: 12, gerekli: true, yarim: true },
            ]} />
        </Bolum>
        <Bolum baslik="Aidat">
          <Form deger={s} onKaydet={kaydet()} alanlar={[
            { ad: 'aidat', etiket: `Aylık aidat (${s.paraBirimi})`, tip: 'number', min: 0, adim: 0.01, gerekli: true, yarim: true },
            { ad: 'sonOdemeGunu', etiket: 'Son ödeme günü (ayın kaçı)', tip: 'number', min: 1, max: 31, gerekli: true, yarim: true },
            { ad: 'gecikmeOrani', etiket: 'Aylık gecikme zammı (%)', tip: 'number', min: 0, max: 50, adim: 0.1, gerekli: true, yarim: true, ipucu: '0 yazarsanız zam uygulanmaz.' },
            { ad: 'paraBirimi', etiket: 'Para birimi simgesi', gerekli: true, yarim: true },
            { ad: 'otomatikTahakkuk', etiket: 'Her ay başında daireleri otomatik borçlandır', tip: 'checkbox' },
            { ad: 'buAyiGuncelle', etiket: 'Bu ayın ödenmemiş aidatlarına da uygula', tip: 'checkbox', ipucu: 'tutar ve son ödeme günü' },
          ]} />
        </Bolum>
        <Bolum baslik="Banka Bilgileri">
          <p className="soluk kucuk">Sakinlerin Aidat sayfasında “Nereye ödenir?” başlığı altında görünür.</p>
          <Form deger={s} onKaydet={kaydet()} alanlar={[
            { ad: 'bankaAdi', etiket: 'Banka', yarim: true }, { ad: 'hesapSahibi', etiket: 'Hesap sahibi', yarim: true },
            { ad: 'iban', etiket: 'IBAN', ornek: 'TR00 0000 0000 0000 0000 0000 00' },
          ]} />
        </Bolum>
        <Bolum baslik="Arama Motorları ve Paylaşım">
          <p className="soluk kucuk">Yalnızca giriş sayfası arama motorlarında görünür: apartman adı, adres ve sık sorulan sorular. Borçlar, sakinler ve diğer sayfalar hiçbir zaman listelenmez.</p>
          <Form deger={s} onKaydet={kaydet()} alanlar={[
            { ad: 'aramadaGorunsun', etiket: 'Giriş sayfası Google ve diğer arama motorlarında görünsün', tip: 'checkbox' },
            { ad: 'seoAciklama', etiket: 'Arama sonucunda görünen açıklama', tip: 'textarea', satir: 2, ornek: 'Boş bırakırsanız apartman adı ve adresiyle otomatik yazılır.', ipucu: 'En fazla 160 karakter. WhatsApp ve sosyal medyada link paylaşıldığında da bu açıklama görünür.' },
          ]} />
        </Bolum>
        <Bolum baslik="Bina Fotoğrafı">
          <p className="soluk kucuk">Genel Bakış’ta ve giriş ekranında görünür. Kendi apartmanınızın fotoğrafını yükleyebilirsiniz.</p>
          <div className="foto-ayar">
            <img src={binaFotoAdresi()} alt="Şu anki bina fotoğrafı" />
            <div className="eylemler">
              <label className="dugme ana">Fotoğraf yükle
                <input type="file" accept="image/*" hidden onChange={async (e) => {
                  const dosya = e.target.files?.[0];
                  if (!dosya) return;
                  try { await api('/ayarlar/foto', { foto: await resimOku(dosya, 1600) }, 'PUT'); bildir('Bina fotoğrafı güncellendi'); await yenile(); }
                  catch (err) { bildir((err as Error).message, true); }
                }} />
              </label>
              <button type="button" className="dugme" onClick={() => yap(() => api('/ayarlar/foto', undefined, 'DELETE'), 'Varsayılan fotoğrafa dönüldü')}>Varsayılana dön</button>
            </div>
          </div>
        </Bolum>
        <Bolum baslik="Görünüm">
          <p className="soluk kucuk">Vurgu rengi tüm kullanıcılar için değişir.</p>
          <div className="renkler">
            {RENKLER.map(([renk, ad]) => <button key={renk} type="button" title={ad} aria-label={ad} aria-pressed={s.renk === renk} style={{ background: renk }} onClick={() => renkSec(renk)} />)}
            <label className="kucuk soluk">ya da özel: <input type="color" defaultValue={s.renk} aria-label="Özel renk" onChange={(e) => renkSec(e.target.value)} /></label>
          </div>
        </Bolum>
        <Bolum baslik="Bölümler">
          <p className="soluk kucuk">Kullanmadığınız bölümleri kapatın; sakinlerin ve görevlilerin menüsünden kalkar.</p>
          <Form deger={s.moduller} onKaydet={kaydet((f) => ({ moduller: f }))} alanlar={MODULLER.map(([ad, etiket, ipucu]) => ({ ad, etiket, ipucu, tip: 'checkbox' as const }))} />
        </Bolum>
        <Bolum baslik="Listeler">
          <p className="soluk kucuk">Formlardaki seçenekler. Her satıra bir tane yazın.</p>
          <Form onKaydet={kaydet((f) => Object.fromEntries(Object.entries(f).map(([k, v]) => [k, satirlar(v)])))}
            deger={{ giderKategorileri: s.giderKategorileri.join('\n'), talepKategorileri: s.talepKategorileri.join('\n'), gelirKategorileri: s.gelirKategorileri.join('\n') }}
            alanlar={[
              { ad: 'giderKategorileri', etiket: 'Gider kategorileri', tip: 'textarea', satir: 6, yarim: true },
              { ad: 'talepKategorileri', etiket: 'Talep kategorileri', tip: 'textarea', satir: 6, yarim: true },
              { ad: 'gelirKategorileri', etiket: 'Aidat dışı gelir kategorileri', tip: 'textarea', satir: 3 },
            ]} />
        </Bolum>
        <Bolum baslik="Ortak Alanlar" eylem={<button type="button" className="dugme kucuk" onClick={() => alanFormu()}>Alan ekle</button>}>
          {rz?.alanlar.length ? (
            <ul className="kayitlar">
              {rz.alanlar.map((a) => (
                <li key={a.id}>
                  <div className="govde"><strong>{a.ad}</strong><span className="soluk"> · {String(a.acilis).padStart(2, '0')}:00–{String(a.kapanis).padStart(2, '0')}:00</span></div>
                  <div className="sag">
                    <button type="button" className="dugme kucuk" onClick={() => alanFormu(a)}>Düzenle</button>
                    <button type="button" className="dugme kucuk" onClick={async () => { if (await onay(`“${a.ad}” ve rezervasyonları silinsin mi?`, 'Sil')) yap(() => api(`/alanlar/${a.id}`, undefined, 'DELETE'), 'Alan silindi'); }}>Sil</button>
                  </div>
                </li>
              ))}
            </ul>
          ) : <Bos>Rezerve edilebilir alan yok. Toplantı salonu, misafir otoparkı, spor salonu gibi alanlar ekleyebilirsiniz.</Bos>}
        </Bolum>
        <Bolum baslik="Sıfırlama">
          <p className="soluk">Denemeleri bitirip gerçek verilerle başlamak için tüm kayıtları silebilirsiniz.</p>
          <button type="button" className="dugme tehlike" onClick={sifirla}>Her şeyi sil ve baştan kur</button>
        </Bolum>
      </div>
    </>
  );
}
