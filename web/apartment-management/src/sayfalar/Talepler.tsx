// arıza ve talepler sayfası
import { useState } from 'react';
import type { SayfaProps } from '../App';
import { Kase, SayfaBasi, Sekmeler, Tablo } from '../bilesenler/ortak';
import { talepDetay } from '../bilesenler/pencereler';
import { formPencere, useVeri } from '../lib/form';
import { bildir } from '../lib/katman';
import { api, daireAd, tarihKisa } from '../lib/temel';
import type { DaireOzeti } from '../types';

export function Talepler({ D }: SayfaProps) {
  const [filtre, setFiltre] = useState<'acik' | 'cozuldu' | 'hepsi'>('acik');
  const { veri: v, hata } = useVeri<{ gorevliler: { id: number; ad: string }[]; talepler: any[] }>('/talepler');
  const rol = D.ben.rol;
  if (hata) return <><SayfaBasi ad="Arıza ve Talepler" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Arıza ve Talepler" alt="Yükleniyor…" />;
  const acikMi = (t: any) => t.durum !== 'cozuldu';
  const gorunen = v.talepler.filter((t) => filtre === 'hepsi' || (filtre === 'acik' ? acikMi(t) : !acikMi(t)));

  const yeni = async () => {
    const daireler = rol === 'yonetici' ? (await api<{ daireler: DaireOzeti[] }>('/daireler')).daireler : [];
    formPencere('Yeni talep', [
      ...(rol === 'yonetici' ? [{ ad: 'daire_id', etiket: 'Yer', tip: 'select' as const, yarim: true, secenekler: [['', 'Ortak alan'], ...daireler.map((d) => [d.id, daireAd(d)] as [number, string])] as [string | number, string][] }] : []),
      { ad: 'kategori', etiket: 'Kategori', tip: 'select', yarim: true, secenekler: D.site.talepKategorileri.map((k) => [k, k] as [string, string]) },
      { ad: 'baslik', etiket: 'Kısaca sorun', gerekli: true, ornek: 'Mutfak musluğu damlatıyor' },
      { ad: 'aciklama', etiket: 'Ayrıntı', tip: 'textarea', gerekli: true, ornek: 'Ne zamandır var, nerede, ne zaman müsaitsiniz?' },
      { ad: 'foto', etiket: 'Fotoğraf', tip: 'resim', ipucu: 'İsteğe bağlı. Sorunu gösteren bir fotoğraf işi hızlandırır.' },
    ], async (f) => { await api('/talepler', f); setFiltre('acik'); bildir('Talebiniz alındı'); }, { dugmeMetni: 'Gönder' });
  };

  return (
    <>
      <SayfaBasi ad="Arıza ve Talepler" alt={rol === 'gorevli' ? 'Size atanan işler' : rol === 'yonetici' ? 'Tüm daireler ve ortak alanlar' : 'Dairenizle ilgili arıza ve istekler'}>
        {rol !== 'gorevli' && <button type="button" className="dugme ana" onClick={yeni}>Yeni talep</button>}
      </SayfaBasi>
      <div style={{ marginBottom: 14 }}>
        <Sekmeler secili={filtre} sec={setFiltre} secenekler={[
          ['acik', `Devam eden ${v.talepler.filter(acikMi).length}`], ['cozuldu', `Çözülen ${v.talepler.filter((t) => !acikMi(t)).length}`], ['hepsi', 'Hepsi'],
        ]} />
      </div>
      <Tablo basliklar={['No', 'Konu', 'Yer', 'Açılış', 'Görevli', 'Durum', ['', 'sag']]} bos="Bu listede talep yok."
        satirlar={gorunen.map((t) => [
          <span className="sayi">#{t.id}</span>,
          <><strong>{t.baslik}</strong><div className="soluk kucuk">{t.kategori}{t.acan ? ` · ${t.acan}` : ''}</div></>,
          daireAd(t), tarihKisa(t.tarih), t.atanan || <span className="soluk">—</span>, <Kase durum={t.durum} />,
          <div className="islem"><button type="button" className="dugme kucuk" onClick={() => talepDetay(t.id, v.gorevliler, rol)}>Aç</button></div>,
        ])} />
    </>
  );
}
