// kargo ve ziyaretçi sayfası
import type { SayfaProps } from '../App';
import { Bolum, SayfaBasi, Tablo } from '../bilesenler/ortak';
import { formPencere, useVeri } from '../lib/form';
import { bildir, onay, yap } from '../lib/katman';
import { api, daireAd, tarih } from '../lib/temel';

export function Kargo({ D }: SayfaProps) {
  const { veri: v, hata } = useVeri<{ personel: boolean; daireler: any[]; kayitlar: any[] }>('/kayitlar');
  if (hata) return <><SayfaBasi ad="Kargo ve Ziyaretçi" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Kargo ve Ziyaretçi" alt="Yükleniyor…" />;
  const bekleyen = v.kayitlar.filter((k) => !k.teslim), gecmis = v.kayitlar.filter((k) => k.teslim);
  const yeni = () => formPencere('Yeni kayıt', [
    { ad: 'tur', etiket: 'Tür', tip: 'select', yarim: true, secenekler: [['kargo', 'Kargo / paket'], ['ziyaretci', 'Ziyaretçi']] },
    { ad: 'daire_id', etiket: 'Daire', tip: 'select', yarim: true, secenekler: v.daireler.map((d) => [d.id, daireAd(d)] as [number, string]) },
    { ad: 'aciklama', etiket: 'Açıklama', gerekli: true, ornek: 'Yurtiçi Kargo — orta boy koli' },
  ], async (f) => { await api('/kayitlar', f); bildir('Kayıt eklendi'); });
  const teslim = (k: any) => <button type="button" className="dugme kucuk ana" onClick={() => yap(() => api(`/kayitlar/${k.id}/teslim`, {}), 'Teslim işlendi')}>{v.personel ? 'Teslim edildi' : 'Teslim aldım'}</button>;
  const sil = (k: any) => D.ben.rol === 'yonetici' && <button type="button" className="dugme kucuk" onClick={async () => { if (await onay('Kayıt silinsin mi?', 'Sil')) yap(() => api(`/kayitlar/${k.id}`, undefined, 'DELETE'), 'Kayıt silindi'); }}>Sil</button>;
  return (
    <>
      <SayfaBasi ad="Kargo ve Ziyaretçi" alt={v.personel ? 'Görevliye bırakılan kargolar ve gelen ziyaretçiler' : `${daireAd(D.ben)} için bırakılan kargolar ve gelen ziyaretçiler`}>
        {v.personel && <button type="button" className="dugme ana" onClick={yeni}>Yeni kayıt</button>}
      </SayfaBasi>
      <Bolum baslik="Teslim Bekleyenler">
        <Tablo basliklar={v.personel ? ['Geliş', 'Daire', 'Açıklama', ['', 'sag']] : ['Geliş', 'Açıklama', ['', 'sag']]} bos="Teslim bekleyen kargo yok."
          satirlar={bekleyen.map((k) => [tarih(k.tarih), ...(v.personel ? [<strong>{daireAd(k)}</strong>] : []), k.aciklama, <div className="islem">{teslim(k)}{sil(k)}</div>])} />
      </Bolum>
      <Bolum baslik="Geçmiş">
        <Tablo basliklar={v.personel ? ['Tür', 'Daire', 'Açıklama', 'Geliş', 'Teslim', ['', 'sag']] : ['Tür', 'Açıklama', 'Geliş', 'Teslim']} bos="Geçmiş kayıt yok."
          satirlar={gecmis.map((k) => [
            k.tur === 'kargo' ? 'Kargo' : 'Ziyaretçi', ...(v.personel ? [daireAd(k)] : []), k.aciklama, tarih(k.tarih),
            k.tur === 'kargo' ? tarih(k.teslim) : <span className="soluk">—</span>, ...(v.personel ? [<div className="islem">{sil(k)}</div>] : []),
          ])} />
      </Bolum>
    </>
  );
}
