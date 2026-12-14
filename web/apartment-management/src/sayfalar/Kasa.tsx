// hesap defteri (gelir gider ve grafikler)
import { useState } from 'react';
import type { SayfaProps } from '../App';
import { AylikGrafik, Bolum, Bos, Cubuk, SayfaBasi, Sekmeler, Serit, Tablo } from '../bilesenler/ortak';
import { formPencere, useVeri } from '../lib/form';
import { bildir, onay, pencere, yap } from '../lib/katman';
import { api, donemAdi, ortam, para, paraKisa, tarihKisa } from '../lib/temel';
import type { AylikSatir, Tahsilat } from '../types';

interface KasaVerisi {
  yonetici: boolean; kasa: number; aylik: AylikSatir[]; tahsilat: Tahsilat; kategoriler: { kategori: string; tutar: number }[];
  hareketler: { id: number; tur: 'gelir' | 'gider'; kategori: string; aciklama: string; tutar: number; tarih: string; borc_id: number | null; belge_var: boolean }[];
}

export function Kasa({ D }: SayfaProps) {
  const [filtre, setFiltre] = useState<'hepsi' | 'gelir' | 'gider'>('hepsi');
  const { veri: v, hata } = useVeri<KasaVerisi>('/kasa');
  if (hata) return <><SayfaBasi ad="Hesap Defteri" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Hesap Defteri" alt="Yükleniyor…" />;
  const gelir = v.aylik.reduce((s, a) => s + a.gelir, 0), gider = v.aylik.reduce((s, a) => s + a.gider, 0);
  const enBuyuk = Math.max(1, ...v.kategoriler.map((k) => k.tutar));
  const gorunen = v.hareketler.filter((x) => filtre === 'hepsi' || x.tur === filtre);

  const hareketEkle = (tur: 'gelir' | 'gider') => formPencere(tur === 'gider' ? 'Gider ekle' : 'Gelir ekle', [
    { ad: 'kategori', etiket: 'Kategori', tip: 'select', yarim: true, secenekler: (tur === 'gider' ? D.site.giderKategorileri : D.site.gelirKategorileri).map((k) => [k, k] as [string, string]) },
    { ad: 'tarih', etiket: 'Tarih', tip: 'date', gerekli: true, yarim: true, varsayilan: ortam.bugun, max: ortam.bugun },
    { ad: 'aciklama', etiket: 'Açıklama', gerekli: true, ornek: tur === 'gider' ? 'Kasım ayı ortak alan elektrik faturası' : 'Çatı baz istasyonu kirası' },
    { ad: 'tutar', etiket: 'Tutar', tip: 'number', min: 0.01, adim: 0.01, gerekli: true, yarim: true },
    { ad: 'belge', etiket: 'Fatura / fiş fotoğrafı', tip: 'resim', yarim: true, ipucu: 'İsteğe bağlı. Sakinler de görebilir.' },
  ], async (f) => { await api('/hareketler', { ...f, tur }); bildir('Kaydedildi'); });
  const belgeAc = async (x: KasaVerisi['hareketler'][number]) => {
    try { const r = await api(`/hareketler/${x.id}/belge`); pencere({ baslik: x.aciklama, genis: true, icerik: () => <img className="foto" src={r.belge} alt="Belge görseli" /> }); }
    catch (e) { bildir((e as Error).message, true); }
  };

  return (
    <>
      <SayfaBasi ad="Hesap Defteri" alt={v.yonetici ? 'Gelir, gider ve kasa — son 12 ay' : 'Aidatınız nereye gidiyor? Son 12 ayın gelir ve giderleri'}>
        {v.yonetici && <><button type="button" className="dugme" onClick={() => hareketEkle('gelir')}>Gelir ekle</button><button type="button" className="dugme ana" onClick={() => hareketEkle('gider')}>Gider ekle</button></>}
      </SayfaBasi>
      <Serit ogeler={[
        ['Kasa bakiyesi', paraKisa(v.kasa), 'bugün itibarıyla', v.kasa < 0 ? 'kotu' : ''],
        ['12 aylık gelir', paraKisa(gelir)], ['12 aylık gider', paraKisa(gider)],
        [`${donemAdi(v.tahsilat.donem)} tahsilatı`, `%${v.tahsilat.oran}`, `${v.tahsilat.odeyen} / ${v.tahsilat.adet} borç`],
      ]} />
      <div className="iki">
        <Bolum baslik="Aylık Gelir ve Gider"><AylikGrafik aylik={v.aylik} /></Bolum>
        <Bolum baslik="Giderler Nereye Gitti?">
          {v.kategoriler.length ? (
            <div className="cubuklar">
              {v.kategoriler.map((k) => <Cubuk key={k.kategori} etiket={k.kategori} oran={k.tutar / enBuyuk * 100} sag={`${paraKisa(k.tutar)} · %${Math.round(k.tutar / (gider || 1) * 100)}`} />)}
            </div>
          ) : <Bos>Henüz gider kaydı yok.</Bos>}
        </Bolum>
      </div>
      <Bolum baslik={v.yonetici ? 'Hareketler' : 'Gider ve Gelir Kayıtları'}
        eylem={<Sekmeler secili={filtre} sec={setFiltre} secenekler={[['hepsi', 'Hepsi'], ['gider', 'Giderler'], ['gelir', 'Gelirler']]} />}>
        <Tablo basliklar={['Tarih', 'Kategori', 'Açıklama', 'Belge', ['Tutar', 'sag'], ...(v.yonetici ? [['', 'sag'] as [string, string]] : [])]}
          satirlar={gorunen.map((x) => [
            <span className="sayi">{tarihKisa(x.tarih)} {x.tarih.slice(2, 4)}</span>, x.kategori, x.aciklama,
            x.belge_var ? <button type="button" className="baglanti" onClick={() => belgeAc(x)}>Görüntüle</button> : <span className="soluk">—</span>,
            <span style={{ color: x.tur === 'gider' ? 'var(--kotu)' : 'var(--iyi)' }}>{x.tur === 'gider' ? '− ' : '+ '}{para(x.tutar)}</span>,
            ...(v.yonetici ? [<div className="islem">{x.borc_id ? <span className="soluk kucuk">aidat ödemesi</span>
              : <button type="button" className="dugme kucuk" onClick={async () => { if (await onay(`“${x.aciklama}” kaydı silinsin mi?`, 'Sil')) yap(() => api(`/hareketler/${x.id}`, undefined, 'DELETE'), 'Kayıt silindi'); }}>Sil</button>}</div>] : []),
          ])} />
        {!v.yonetici && <p className="soluk kucuk" style={{ marginTop: 10 }}>Aidat ödemeleri kişisel bilgi olduğu için burada tek tek listelenmez; aylık toplamları grafikte görebilirsiniz.</p>}
      </Bolum>
    </>
  );
}
