// oylamalar sayfası
import type { SayfaProps } from '../App';
import { Bolum, Bos, Cubuk, Kase, SayfaBasi } from '../bilesenler/ortak';
import { formPencere, useVeri } from '../lib/form';
import { bildir, onay, yap } from '../lib/katman';
import { api, daireAd, gunFarki, ortam, tarih } from '../lib/temel';

export function Oylamalar({ D }: SayfaProps) {
  const { veri: v, hata } = useVeri<{ oylamalar: any[] }>('/oylamalar');
  const yonetici = D.ben.rol === 'yonetici';
  if (hata) return <><SayfaBasi ad="Oylamalar" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Oylamalar" alt="Yükleniyor…" />;

  const yeni = () => {
    const d = new Date(ortam.bugun); d.setDate(d.getDate() + 7);
    formPencere('Yeni oylama', [
      { ad: 'soru', etiket: 'Soru', gerekli: true, ornek: 'Dış cephe bu yıl boyansın mı?' },
      { ad: 'aciklama', etiket: 'Açıklama', tip: 'textarea', satir: 3, ornek: 'Maliyet, teklif, gerekçe…' },
      { ad: 'secenekler', etiket: 'Seçenekler', tip: 'textarea', satir: 4, gerekli: true, varsayilan: 'Evet\nHayır', ipucu: 'Her satıra bir seçenek (2–8 arası).' },
      { ad: 'bitis', etiket: 'Son oy günü', tip: 'date', gerekli: true, min: ortam.bugun, varsayilan: d.toISOString().slice(0, 10) },
    ], async (f) => { await api('/oylamalar', { ...f, secenekler: f.secenekler.split('\n') }); bildir('Oylama başlatıldı'); }, { dugmeMetni: 'Oylamayı başlat' });
  };

  const Kart = ({ o }: { o: any }) => {
    const kalan = gunFarki(o.bitis);
    return (
      <article className="oylama">
        <header><h3>{o.soru}</h3>{o.aktif ? <Kase durum="vurgu" metin={kalan === 0 ? 'Son gün' : `${kalan} gün kaldı`} /> : <Kase durum="notr" metin="Sona erdi" />}</header>
        {o.aciklama && <p className="soluk">{o.aciklama}</p>}
        {o.oyKullanabilir ? (
          <div className="secenekler">
            {o.secenekler.map((s: any) => (
              <button key={s.id} type="button" className="secenek-dugme" onClick={async () => {
                if (await onay(`${daireAd(D.ben)} adına “${s.metin}” oyu verilsin mi? Oy sonradan değiştirilemez.`, 'Oyumu ver', false)) yap(() => api(`/oylamalar/${o.id}/oy`, { secenek_id: s.id }), 'Oyunuz kaydedildi');
              }}>{s.metin}</button>
            ))}
          </div>
        ) : o.sonucAcik ? (
          <div className="cubuklar" style={{ margin: '12px 0' }}>
            {o.secenekler.map((s: any) => <Cubuk key={s.id} etiket={<>{s.metin}{o.benim === s.id ? ' ✓' : ''}</>} oran={o.toplam ? s.oy / o.toplam * 100 : 0} soluk={o.benim !== s.id}
              sag={`${s.oy} oy · %${o.toplam ? Math.round(s.oy / o.toplam * 100) : 0}`} />)}
          </div>
        ) : <p className="soluk">Sonuçlar oy kullanıldıktan sonra görünür.</p>}
        <div className="eylemler kucuk soluk">
          <span>Katılım: {o.toplam} / {o.daireSayisi} daire (%{Math.round(o.toplam / (o.daireSayisi || 1) * 100)})</span>
          <span>Son gün: {tarih(o.bitis)}</span>
          {o.benim != null && <span>Daireniz oy kullandı</span>}
          {o.oyKullanabilir && <span>Her dairenin tek oyu vardır</span>}
          {yonetici && o.aktif && <button type="button" className="dugme kucuk" onClick={async () => { if (await onay('Oylama şimdi sona erdirilsin mi?', 'Bitir')) yap(() => api(`/oylamalar/${o.id}/kapat`, {}), 'Oylama sona erdi'); }}>Oylamayı bitir</button>}
          {yonetici && <button type="button" className="dugme kucuk" onClick={async () => { if (await onay('Oylama ve verilen oylar silinsin mi?', 'Sil')) yap(() => api(`/oylamalar/${o.id}`, undefined, 'DELETE'), 'Oylama silindi'); }}>Sil</button>}
        </div>
      </article>
    );
  };
  const aktif = v.oylamalar.filter((o) => o.aktif), biten = v.oylamalar.filter((o) => !o.aktif);
  return (
    <>
      <SayfaBasi ad="Oylamalar" alt="Ortak kararlar — her dairenin bir oyu var">{yonetici && <button type="button" className="dugme ana" onClick={yeni}>Yeni oylama</button>}</SayfaBasi>
      <Bolum baslik="Süren Oylamalar">{aktif.length ? aktif.map((o) => <Kart key={o.id} o={o} />) : <Bos>Şu an süren oylama yok.</Bos>}</Bolum>
      {biten.length > 0 && <Bolum baslik="Sonuçlanan Oylamalar">{biten.map((o) => <Kart key={o.id} o={o} />)}</Bolum>}
    </>
  );
}
