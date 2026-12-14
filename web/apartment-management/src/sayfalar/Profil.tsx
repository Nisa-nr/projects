// hesabım sayfası
import type { SayfaProps } from '../App';
import { Bolum, SayfaBasi } from '../bilesenler/ortak';
import { Form } from '../lib/form';
import { bildir, yenile } from '../lib/katman';
import { ROL_ADI, TIP_ADI, api, daireAd } from '../lib/temel';

export function Profil({ D }: SayfaProps) {
  const ben = D.ben;
  return (
    <>
      <SayfaBasi ad="Hesabım" alt={`${ben.ad} · ${ROL_ADI[ben.rol]}`} />
      <div className="iki">
        <Bolum baslik="Bilgilerim">
          <dl className="bilgi" style={{ marginBottom: 18 }}>
            <dt>Kullanıcı adı</dt><dd className="sayi">{ben.kullanici_adi}</dd>
            {ben.no != null && <><dt>Daire</dt><dd>{daireAd(ben)} · {ben.kat}. kat · {TIP_ADI[ben.sakin_tipi || ''] || ''}</dd></>}
          </dl>
          <Form deger={ben as any} onKaydet={async (f) => { await api('/profil', f, 'PUT'); bildir('Bilgileriniz güncellendi'); await yenile(); }} alanlar={[
            { ad: 'telefon', etiket: 'Telefon', tip: 'tel', yarim: true }, { ad: 'plaka', etiket: 'Araç plakası', yarim: true },
          ]} />
        </Bolum>
        <Bolum baslik="Parola Değiştir">
          <Form dugmeMetni="Parolayı değiştir" onKaydet={async (f, form) => {
            if (f.yeni !== f.tekrar) throw new Error('Yeni parolalar birbirini tutmuyor');
            await api('/profil/parola', f); form.reset(); bildir('Parolanız değişti');
          }} alanlar={[
            { ad: 'eski', etiket: 'Mevcut parola', tip: 'password', gerekli: true, oto: 'current-password' },
            { ad: 'yeni', etiket: 'Yeni parola', tip: 'password', gerekli: true, oto: 'new-password', ipucu: 'En az 6 karakter.' },
            { ad: 'tekrar', etiket: 'Yeni parola (tekrar)', tip: 'password', gerekli: true, oto: 'new-password' },
          ]} />
        </Bolum>
      </div>
    </>
  );
}
