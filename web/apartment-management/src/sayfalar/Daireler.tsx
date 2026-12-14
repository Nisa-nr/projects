// daireler ve sakinler sayfası
import { useState } from 'react';
import type { SayfaProps } from '../App';
import { Bolum, Cephe, CepheLejanti, Kase, SayfaBasi, Sekmeler, Tablo, type TabloSatiri } from '../bilesenler/ortak';
import { daireDetay, kisiFormu, kisiPenceresi } from '../bilesenler/pencereler';
import { useVeri } from '../lib/form';
import { bildir, onay, pencere, yenile } from '../lib/katman';
import { ROL_ADI, TIP_ADI, api, daireAd, para, tarih } from '../lib/temel';
import { whatsappSekmesi } from '../lib/whatsapp';
import type { DaireOzeti } from '../types';

export function Daireler(_: SayfaProps) {
  const [filtre, setFiltre] = useState<'hepsi' | 'dolu' | 'bos'>('hepsi');
  const { veri: v, hata } = useVeri<{ daireler: DaireOzeti[]; istekler: any[]; personel: any[] }>('/daireler');
  if (hata) return <><SayfaBasi ad="Daireler ve Sakinler" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Daireler ve Sakinler" alt="Yükleniyor…" />;
  const dolu = v.daireler.filter((d) => d.sakinler.length).length;
  const KisiBag = ({ k }: { k: any }) => <button type="button" className="baglanti" onClick={() => kisiPenceresi(k)}>{k.ad}</button>;

  // onaylayınca/reddedince kişiye whatsapp mesajı açılıyor
  const istekIslem = async (i: any, onayla: boolean) => {
    if (!onayla && !await onay(`${i.ad} adlı kişinin kayıt isteği reddedilsin mi?`, 'Reddet')) return;
    const adres = onayla ? i.whatsappOnay : i.whatsappRet;
    const sekme = whatsappSekmesi();
    try {
      await api(`/kayit-istekleri/${i.id}/${onayla ? 'onayla' : 'reddet'}`, {});
      const acildi = sekme.git(adres);
      bildir(onayla ? `${i.ad} artık giriş yapabilir` : 'İstek reddedildi');
      await yenile();
      if (!acildi && adres) pencere({
        baslik: onayla ? 'Kayıt onaylandı' : 'İstek reddedildi',
        icerik: () => (<>
          <p>{i.ad} adlı kişiye WhatsApp’tan haber verin. Mesaj hazır, yalnızca “Gönder”e basmanız yeterli.</p>
          <p><a className="dugme ana" href={adres} target="_blank" rel="noopener">WhatsApp’tan haber ver</a></p>
        </>),
      });
    } catch (e) { sekme.kapat(); bildir((e as Error).message, true); }
  };

  const satirlar: TabloSatiri[] = v.daireler
    .filter((d) => filtre === 'hepsi' || (filtre === 'bos') === !d.sakinler.length)
    .map((d) => {
      const bos = !d.sakinler.length;
      const hucreler = [
        <strong>{daireAd(d)}</strong>, d.kat,
        bos ? <span className="bos-etiket">Boş daire</span>
          : d.sakinler.map((s) => <div key={s.id}><KisiBag k={s} /><span className="soluk kucuk"> · {TIP_ADI[s.sakin_tipi || ''] || ''}{s.telefon ? ` · ${s.telefon}` : ''}{s.plaka ? ` · ${s.plaka}` : ''}</span></div>),
        para(d.aidat), para(d.borc), <Kase durum={d.durum} />,
        <div className="islem">
          {bos && <button type="button" className="dugme kucuk ana" onClick={() => kisiFormu(null, { daire_id: d.id })}>Sakin ekle</button>}
          <button type="button" className="dugme kucuk" onClick={() => daireDetay(d)}>Aç</button>
        </div>,
      ];
      return bos ? { sinif: 'bos-satir', hucreler } : hucreler;
    });

  return (
    <>
      <SayfaBasi ad="Daireler ve Sakinler" alt={`${v.daireler.length} daire · ${dolu} dolu · ${v.daireler.length - dolu} boş`}>
        <button type="button" className="dugme ana" onClick={() => kisiFormu()}>Kişi ekle</button>
      </SayfaBasi>
      {v.istekler.length > 0 && (
        <Bolum baslik={`Onay Bekleyen Kayıt İstekleri (${v.istekler.length})`}>
          <p className="soluk" style={{ margin: '-10px 0 16px' }}>Onayladığınızda kişi giriş yapabilir ve WhatsApp, ona yazılmış hazır mesajla açılır.</p>
          <ul className="kayitlar">
            {v.istekler.map((i) => (
              <li key={i.id}>
                <div className="govde">
                  <strong>{i.ad}</strong> <Kase durum="bekle" metin="Onay bekliyor" />
                  <div className="soluk kucuk">{daireAd(i)} · {TIP_ADI[i.sakin_tipi]} · {i.telefon}{i.plaka ? ` · ${i.plaka}` : ''} · kullanıcı adı: {i.kullanici_adi} · {tarih(i.tarih)}</div>
                </div>
                <div className="sag">
                  <button type="button" className="dugme kucuk ana" onClick={() => istekIslem(i, true)}>Onayla</button>
                  <button type="button" className="dugme kucuk" onClick={() => istekIslem(i, false)}>Reddet</button>
                </div>
              </li>
            ))}
          </ul>
        </Bolum>
      )}
      <Bolum baslik="Bina">
        <Cephe daireler={v.daireler} tikla={daireDetay} />
        <CepheLejanti daireler={v.daireler} />
      </Bolum>
      <Bolum baslik="Daire Listesi" eylem={<Sekmeler secili={filtre} sec={setFiltre} secenekler={[['hepsi', `Hepsi ${v.daireler.length}`], ['dolu', `Dolu ${dolu}`], ['bos', `Boş ${v.daireler.length - dolu}`]]} />}>
        <Tablo basliklar={['Daire', 'Kat', 'Sakinler', ['Aidat', 'sag'], ['Borç', 'sag'], 'Durum', ['', 'sag']]} satirlar={satirlar}
          bos={filtre === 'bos' ? 'Boş daire yok; tüm dairelerde kayıtlı sakin var.' : 'Bu filtrede daire yok.'} />
      </Bolum>
      <Bolum baslik="Yönetim ve Görevliler">
        <Tablo basliklar={['Ad', 'Rol', 'Kullanıcı adı', 'Telefon']}
          satirlar={v.personel.map((k) => [<KisiBag k={k} />, ROL_ADI[k.rol] + (k.no != null ? ` · ${daireAd(k)}` : ''), <span className="sayi">{k.kullanici_adi}</span>, k.telefon || '—'])} />
      </Bolum>
    </>
  );
}
