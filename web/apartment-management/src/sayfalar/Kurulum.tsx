// ilk kurulum ekranı (3 adım)
import { useState } from 'react';
import { Cephe } from '../bilesenler/ortak';
import { KapiEkrani } from '../bilesenler/KapiEkrani';
import { Form, type Degerler } from '../lib/form';
import { yenile } from '../lib/katman';
import { api, ortam } from '../lib/temel';

const ADIMLAR = ['Apartman', 'Bina', 'Yönetici'];
const BASLIKLAR = ['Apartmanınızı tanıyalım', 'Bina kaç daire?', 'Yönetici hesabı'];

export function Kurulum() {
  const [adim, setAdim] = useState(0);
  const [k, setK] = useState<Degerler>({ bloklar: 'A', katSayisi: 5, kattaDaire: 2, aidat: 750, ornekVeri: true });
  const [onizleme, setOnizleme] = useState({ bloklar: ['A'], kat: 5, kd: 2 });
  const ileri = (v: Degerler) => { setK({ ...k, ...v }); setAdim(adim + 1); };
  const geri = adim > 0 ? () => setAdim(adim - 1) : undefined;

  // kurulumda bina önizlemesi için geçici site bilgisi
  ortam.site = { ...(ortam.site || {}), ad: k.ad || 'Apartman', bloklar: onizleme.bloklar, paraBirimi: '₺' } as any;
  const ornekDaireler = onizleme.bloklar.flatMap((blok) => Array.from({ length: onizleme.kat * onizleme.kd }, (_, i) => ({
    id: Number(`${onizleme.bloklar.indexOf(blok)}${i}`), blok, no: i + 1, kat: Math.ceil((i + 1) / onizleme.kd), durum: 'odendi', sakinler: [{}] as any[],
  })));

  return (
    <KapiEkrani baslik="Apartman Yönetim" foto metin="Aidat, gider, duyuru, arıza ve ortak kararlar tek yerde. Üç adımda kendi apartmanınıza göre kurun.">
      <div className="adimlar">{ADIMLAR.map((a, i) => <span key={a} className={i === adim ? 'simdi' : undefined}>{i + 1} {a}</span>)}</div>
      <h2>{BASLIKLAR[adim]}</h2>
      {adim === 0 && (
        <Form key="a0" deger={k} dugmeMetni="İleri" onKaydet={ileri} alanlar={[
          { ad: 'ad', etiket: 'Apartman adı', gerekli: true, ornek: 'Güneş Apartmanı' },
          { ad: 'adres', etiket: 'Adres', ornek: 'Çiçek Sok. No: 14, Kadıköy / İstanbul', ipucu: 'İsteğe bağlı; makbuzlarda ve arama sonuçlarında görünür.' },
        ]} />
      )}
      {adim === 1 && (
        <Form key="a1" deger={k} dugmeMetni="İleri" iptal={geri} iptalMetni="Geri" onKaydet={ileri}
          onDegisim={(f) => {
            const e = f.elements as any;
            setOnizleme({
              bloklar: String(e.bloklar.value).split(',').map((x) => x.trim().toLocaleUpperCase('tr')).filter(Boolean).slice(0, 8),
              kat: Math.min(40, Number(e.katSayisi.value) || 0), kd: Math.min(12, Number(e.kattaDaire.value) || 0),
            });
          }}
          ek={<div className="onizleme">Toplam <strong>{ornekDaireler.length}</strong> daire
            {ornekDaireler.length > 0 && ornekDaireler.length <= 240 && <div style={{ marginTop: 10 }}><Cephe daireler={ornekDaireler} durumGoster={false} /></div>}</div>}
          alanlar={[
            { ad: 'bloklar', etiket: 'Blok adları', gerekli: true, ipucu: 'Birden fazla blok varsa virgülle ayırın: A, B, C' },
            { ad: 'katSayisi', etiket: 'Kat sayısı', tip: 'number', min: 1, max: 40, gerekli: true, yarim: true },
            { ad: 'kattaDaire', etiket: 'Her kattaki daire', tip: 'number', min: 1, max: 12, gerekli: true, yarim: true },
            { ad: 'aidat', etiket: 'Aylık aidat (₺)', tip: 'number', min: 0, adim: 0.01, gerekli: true, ipucu: 'Hepsini sonradan Ayarlar sayfasından değiştirebilirsiniz.' },
          ]} />
      )}
      {adim === 2 && (
        <Form key="a2" deger={k} dugmeMetni="Kurulumu bitir" iptal={geri} iptalMetni="Geri"
          onKaydet={async (v) => {
            if (v.parola !== v.tekrar) throw new Error('Parolalar birbirini tutmuyor');
            await api('/kurulum', { ...k, ...v, tekrar: undefined });
            location.hash = '#/pano';
            await yenile();
          }}
          alanlar={[
            { ad: 'yoneticiAd', etiket: 'Adınız soyadınız', gerekli: true, yarim: true },
            { ad: 'kullaniciAdi', etiket: 'Kullanıcı adı', gerekli: true, yarim: true, ornek: 'yonetici', oto: 'username' },
            { ad: 'parola', etiket: 'Parola', tip: 'password', gerekli: true, yarim: true, oto: 'new-password', ipucu: 'En az 6 karakter.' },
            { ad: 'tekrar', etiket: 'Parola (tekrar)', tip: 'password', gerekli: true, yarim: true, oto: 'new-password' },
            { ad: 'ornekVeri', etiket: 'Örnek verilerle doldur', tip: 'checkbox', ipucu: 'sakinler, 7 aylık aidat ve gider, duyuru, talep, oylama — denemek ve sunum yapmak için' },
          ]} />
      )}
    </KapiEkrani>
  );
}
