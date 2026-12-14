// ortak alan rezervasyonu (en fazla 4 saat)
import { useState } from 'react';
import type { SayfaProps } from '../App';
import { Bolum, Bos, SayfaBasi } from '../bilesenler/ortak';
import { formPencere, useVeri } from '../lib/form';
import { bildir, onay, yap } from '../lib/katman';
import { AYLAR, GUNLER, api, daireAd, ortam, tarih } from '../lib/temel';

const saat = (n: number) => String(n).padStart(2, '0') + ':00';

export function Rezervasyon({ D }: SayfaProps) {
  const [secTarih, setTarih] = useState<string | null>(null);
  const { veri: v, hata } = useVeri<{ tarih: string; alanlar: any[]; rezervasyonlar: any[]; benimkiler: any[] }>('/rezervasyonlar' + (secTarih ? `?tarih=${secTarih}` : ''));
  const yonetici = D.ben.rol === 'yonetici';
  if (hata) return <><SayfaBasi ad="Ortak Alanlar" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Ortak Alanlar" alt="Yükleniyor…" />;

  const gunler = Array.from({ length: 14 }, (_, i) => { const d = new Date(ortam.bugun); d.setDate(d.getDate() + i); return d; });
  const iso = (d: Date) => d.toISOString().slice(0, 10);
  const gecmisSaat = (n: number) => v.tarih === ortam.bugun && n <= new Date().getHours();
  const ayir = (alan: any, bas: number) => {
    const sonraki = v.rezervasyonlar.filter((r) => r.alan_id === alan.id && r.baslangic > bas).map((r) => r.baslangic);
    const sinir = Math.min(alan.kapanis, bas + 4, ...sonraki);
    formPencere(`${alan.ad} — ${tarih(v.tarih)}`, [
      { ad: 'bitis', etiket: `Başlangıç ${saat(bas)} · bitiş`, tip: 'select', secenekler: Array.from({ length: sinir - bas }, (_, i) => [bas + i + 1, `${saat(bas + i + 1)} (${i + 1} saat)`] as [number, string]) },
      { ad: 'notu', etiket: 'Not', ornek: 'Doğum günü, misafir aracı…', ipucu: 'İsteğe bağlı. Yalnızca siz ve yönetici görür.' },
    ], async (f) => { await api('/rezervasyonlar', { alan_id: alan.id, tarih: v.tarih, baslangic: bas, bitis: Number(f.bitis), notu: f.notu }); bildir('Rezervasyon yapıldı'); }, { dugmeMetni: 'Ayır' });
  };
  const iptal = async (r: any, ad: string) => {
    if (await onay(`${ad} — ${tarih(r.tarih)} ${saat(r.baslangic)}–${saat(r.bitis)} rezervasyonu iptal edilsin mi?`, 'İptal et')) yap(() => api(`/rezervasyonlar/${r.id}`, undefined, 'DELETE'), 'Rezervasyon iptal edildi');
  };

  return (
    <>
      <SayfaBasi ad="Ortak Alanlar" alt="Saat seçerek yer ayırın — en fazla 4 saat">{yonetici && <a className="dugme" href="#/ayarlar">Alanları düzenle</a>}</SayfaBasi>
      {!v.alanlar.length ? (
        <Bos>{yonetici ? 'Henüz ortak alan tanımlanmadı. Ayarlar sayfasından toplantı salonu, misafir otoparkı gibi alanlar ekleyin.' : 'Yönetim henüz rezerve edilebilir bir ortak alan tanımlamadı.'}</Bos>
      ) : (
        <>
          <div className="gunler">
            {gunler.map((d) => (
              <button key={iso(d)} type="button" aria-pressed={iso(d) === v.tarih} onClick={() => setTarih(iso(d))}>
                <small>{GUNLER[d.getUTCDay()]}</small><strong>{d.getUTCDate()}</strong><small>{AYLAR[d.getUTCMonth()].slice(0, 3)}</small>
              </button>
            ))}
          </div>
          {v.alanlar.map((alan) => (
            <Bolum key={alan.id} baslik={alan.ad}>
              <div className="saatler">
                {Array.from({ length: alan.kapanis - alan.acilis }, (_, i) => {
                  const n = alan.acilis + i;
                  const r = v.rezervasyonlar.find((x) => x.alan_id === alan.id && x.baslangic <= n && x.bitis > n);
                  if (r) {
                    const izinli = r.benim || yonetici;
                    return (
                      <button key={n} type="button" className={`saat dolu${r.benim ? ' benim' : ''}`} disabled={!izinli}
                        title={izinli ? `İptal etmek için tıklayın${r.notu ? ' — ' + r.notu : ''}` : 'Dolu'} onClick={() => iptal(r, alan.ad)}>
                        {saat(n)}<small>{r.benim ? 'Sizin' : daireAd(r)}</small>
                      </button>
                    );
                  }
                  return <button key={n} type="button" className="saat" disabled={gecmisSaat(n)} onClick={() => ayir(alan, n)}>{saat(n)}<small>{gecmisSaat(n) ? 'Geçti' : 'Boş'}</small></button>;
                })}
              </div>
            </Bolum>
          ))}
        </>
      )}
      {v.benimkiler.length > 0 && (
        <Bolum baslik="Rezervasyonlarım">
          <ul className="kayitlar">
            {v.benimkiler.map((r) => (
              <li key={r.id}>
                <div className="govde"><strong>{r.alan}</strong><div className="soluk kucuk">{tarih(r.tarih)} · {saat(r.baslangic)}–{saat(r.bitis)}{r.notu ? ` · ${r.notu}` : ''}</div></div>
                <div className="sag"><button type="button" className="dugme kucuk" onClick={() => iptal(r, r.alan)}>İptal et</button></div>
              </li>
            ))}
          </ul>
        </Bolum>
      )}
    </>
  );
}
