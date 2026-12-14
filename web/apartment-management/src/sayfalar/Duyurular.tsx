// duyurular sayfası
import { useEffect } from 'react';
import type { SayfaProps } from '../App';
import { Bos, Kase, SayfaBasi } from '../bilesenler/ortak';
import { formPencere, useVeri } from '../lib/form';
import { bildir, onay, uygulama, yap } from '../lib/katman';
import { AYLAR, api } from '../lib/temel';

export function Duyurular({ D }: SayfaProps) {
  const { veri: v, hata } = useVeri<{ doluDaire: number; duyurular: any[] }>('/duyurular');
  const yonetici = D.ben.rol === 'yonetici';
  // sayfa açılınca hepsini okundu yap
  useEffect(() => {
    if (v?.duyurular.some((d) => !d.okundu)) api('/duyurular/okundu', {}).then(() => uygulama.durumYenile()).catch(() => {});
  }, [v]);
  if (hata) return <><SayfaBasi ad="Duyurular" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Duyurular" alt="Yükleniyor…" />;

  const form = (d?: any) => formPencere(d ? 'Duyuruyu düzenle' : 'Yeni duyuru', [
    { ad: 'baslik', etiket: 'Başlık', gerekli: true },
    { ad: 'metin', etiket: 'Metin', tip: 'textarea', satir: 6, gerekli: true },
    { ad: 'onemli', etiket: 'Önemli', tip: 'checkbox', ipucu: 'kırmızı çizgiyle vurgulanır' },
    { ad: 'sabit', etiket: 'Başa sabitle', tip: 'checkbox', ipucu: 'yeni duyurular gelse de en üstte kalır' },
  ], async (f) => { await api(d ? `/duyurular/${d.id}` : '/duyurular', f, d ? 'PUT' : 'POST'); bildir(d ? 'Duyuru güncellendi' : 'Duyuru yayınlandı'); }, { deger: d, dugmeMetni: d ? 'Kaydet' : 'Yayınla' });

  return (
    <>
      <SayfaBasi ad="Duyurular" alt="Yönetimden apartman sakinlerine">{yonetici && <button type="button" className="dugme ana" onClick={() => form()}>Yeni duyuru</button>}</SayfaBasi>
      {v.duyurular.length ? v.duyurular.map((d) => (
        <article key={d.id} className={`ilan${d.onemli ? ' onemli' : ''}`}>
          <div className="gun"><strong>{Number(d.tarih.slice(8, 10))}</strong><span>{AYLAR[Number(d.tarih.slice(5, 7)) - 1].slice(0, 3)}</span></div>
          <div>
            <h3>{d.baslik}</h3>
            <div className="metin">{d.metin}</div>
            <div className="alt">
              {!d.okundu && <Kase durum="vurgu" metin="Yeni" />}
              {d.onemli ? <Kase durum="kotu" metin="Önemli" /> : null}
              {d.sabit ? <Kase durum="notr" metin="Sabit" /> : null}
              <span>{d.yazan || 'Yönetim'} · {d.tarih.slice(11, 16)}</span>
              {yonetici && <span>{d.okuyan} / {v.doluDaire} daire okudu</span>}
              {yonetici && <button type="button" className="dugme kucuk" onClick={() => form(d)}>Düzenle</button>}
              {yonetici && <button type="button" className="dugme kucuk" onClick={async () => { if (await onay(`“${d.baslik}” duyurusu silinsin mi?`, 'Sil')) yap(() => api(`/duyurular/${d.id}`, undefined, 'DELETE'), 'Duyuru silindi'); }}>Sil</button>}
            </div>
            {yonetici && v.doluDaire > 0 && <div className="oran" style={{ maxWidth: 260 }} title="Okunma oranı"><i style={{ width: `${d.okuyan / v.doluDaire * 100}%` }} /></div>}
          </div>
        </article>
      )) : <Bos>Henüz duyuru yok.</Bos>}
    </>
  );
}
