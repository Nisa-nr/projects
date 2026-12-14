// giriş sayfası + kayıt isteği + sss
import { useEffect, useState } from 'react';
import { KapiEkrani } from '../bilesenler/KapiEkrani';
import { Form } from '../lib/form';
import { yenile } from '../lib/katman';
import { TIP_ADI, api, daireAd } from '../lib/temel';
import { whatsappSekmesi } from '../lib/whatsapp';
import type { Durum } from '../types';

function SSS({ liste }: { liste?: { soru: string; cevap: string }[] }) {
  if (!liste?.length) return null;
  return (
    <section className="sss" aria-labelledby="sss-baslik">
      <h2 id="sss-baslik">Sık sorulan sorular</h2>
      {liste.map((x, i) => <details key={i} open={i === 0}><summary><h3>{x.soru}</h3></summary><p>{x.cevap}</p></details>)}
    </section>
  );
}

export function Giris({ D }: { D: Durum }) {
  const [ekran, setEkran] = useState<'giris' | 'kayit'>('giris');
  const site = D.site!;
  if (ekran === 'kayit') return <Kayit D={D} geri={() => setEkran('giris')} />;
  return (
    <KapiEkrani baslik={site.ad} metin={site.adres || 'Apartman yönetim sistemi'} foto ek={<SSS liste={D.sss} />}>
      <h2>Giriş</h2>
      <Form dugmeMetni="Giriş yap" onKaydet={async (v) => { await api('/giris', v); await yenile(); }} alanlar={[
        { ad: 'kullaniciAdi', etiket: 'Kullanıcı adı', gerekli: true, oto: 'username' },
        { ad: 'parola', etiket: 'Parola', tip: 'password', gerekli: true, oto: 'current-password' },
      ]} />
      {site.kayitAcik && <p style={{ marginTop: 22 }}>Bu apartmanda oturuyor ama hesabınız yok mu? <button type="button" className="baglanti" onClick={() => setEkran('kayit')}>Kayıt isteği gönderin</button></p>}
      <p className="soluk kucuk" style={{ marginTop: 10 }}>Parolanızı unuttuysanız apartman yöneticinize başvurun.</p>
    </KapiEkrani>
  );
}

// sakin kayıt formu, yönetici onaylayınca hesap açılıyor
function Kayit({ D, geri }: { D: Durum; geri: () => void }) {
  const [daireler, setDaireler] = useState<{ id: number; blok: string; no: number }[] | null>(null);
  const [hata, setHata] = useState('');
  const [sonuc, setSonuc] = useState<{ whatsapp: string | null } | null>(null);
  const site = D.site!;
  useEffect(() => { api('/kayit/daireler').then((v) => setDaireler(v.daireler)).catch((e) => setHata(e.message)); }, []);
  const geriDugme = <p style={{ marginTop: 18 }}><button type="button" className="baglanti" onClick={geri}>Giriş ekranına dön</button></p>;

  if (sonuc) return (
    <KapiEkrani baslik={site.ad} metin="Kayıt isteğiniz alındı." foto>
      <h2>İsteğiniz yöneticiye iletildi</h2>
      <p>Yönetici isteğinizi onayladığında, belirlediğiniz kullanıcı adı ve parolayla giriş yapabilirsiniz. Onaylanınca size WhatsApp’tan haber verilir.</p>
      {sonuc.whatsapp ? (
        <>
          <p>Yöneticinin isteğinizi hemen görmesi için WhatsApp mesajını gönderin (mesaj hazır, yalnızca “Gönder”e basın):</p>
          <p><a className="dugme ana" href={sonuc.whatsapp} target="_blank" rel="noopener">Yöneticiye WhatsApp’tan bildir</a></p>
        </>
      ) : <p className="soluk">Yönetici isteğinizi panelinde görecek.</p>}
      {geriDugme}
    </KapiEkrani>
  );

  return (
    <KapiEkrani baslik={site.ad} metin="Sakin kaydı. İsteğiniz apartman yöneticisinin onayından sonra etkinleşir." foto>
      <h2>Kayıt isteği</h2>
      {hata && <p className="hata">{hata}</p>}
      {daireler && (
        <Form dugmeMetni="Kayıt isteği gönder" onKaydet={async (f) => {
          if (f.parola !== f.tekrar) throw new Error('Parolalar birbirini tutmuyor');
          const sekme = whatsappSekmesi();
          try { const r = await api('/kayit', { ...f, tekrar: undefined }); sekme.git(r.whatsapp); setSonuc(r); }
          catch (e) { sekme.kapat(); throw e; }
        }} alanlar={[
          { ad: 'ad', etiket: 'Ad soyad', gerekli: true, yarim: true, oto: 'name' },
          { ad: 'telefon', etiket: 'Telefon (WhatsApp)', tip: 'tel', gerekli: true, yarim: true, ornek: '0532 123 45 67', oto: 'tel' },
          { ad: 'daire_id', etiket: 'Daireniz', tip: 'select', gerekli: true, yarim: true, secenekler: [['', 'Seçin…'], ...daireler.map((d) => [d.id, daireAd(d)] as [number, string])] },
          { ad: 'sakin_tipi', etiket: 'Oturma şekli', tip: 'select', yarim: true, secenekler: Object.entries(TIP_ADI), varsayilan: 'ev_sahibi' },
          { ad: 'plaka', etiket: 'Araç plakası', yarim: true, ipucu: 'İsteğe bağlı.' },
          { ad: 'kullanici_adi', etiket: 'Kullanıcı adı', gerekli: true, yarim: true, ornek: 'ayse.yilmaz', oto: 'username' },
          { ad: 'parola', etiket: 'Parola', tip: 'password', gerekli: true, yarim: true, oto: 'new-password', ipucu: 'En az 6 karakter.' },
          { ad: 'tekrar', etiket: 'Parola (tekrar)', tip: 'password', gerekli: true, yarim: true, oto: 'new-password' },
        ]} />
      )}
      {geriDugme}
    </KapiEkrani>
  );
}
