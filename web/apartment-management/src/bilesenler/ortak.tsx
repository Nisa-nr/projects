// Sayfalarda tekrar kullanılan arayüz parçaları
import type { ReactNode } from 'react';
import { bildir } from '../lib/katman';
import { AYLAR, KASELER, binaFotoAdresi, daireAd, donemAdi, ortam, para, tamBicim } from '../lib/temel';
import type { AylikSatir, DaireOzeti } from '../types';

// ── Çizgi ikonlar (24x24) ──
const IKONLAR: Record<string, string> = {
  bina: 'M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M15 10h3a1 1 0 0 1 1 1v10M3 21h18M8 8h1M11 8h1M8 12h1M11 12h1M8 16h1M11 16h1',
  pano: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
  aidat: 'M3 7a2 2 0 0 1 2-2h13v4M3 7v10a2 2 0 0 0 2 2h15V9H5a2 2 0 0 1-2-2zM16 14h.01',
  hatirlatma: 'M4 20l1.3-3.9A8 8 0 1 1 8 19.1L4 20zM9 10h.01M12 10h.01M15 10h.01',
  kasa: 'M3 20h18M6 20v-7M11 20V5M16 20v-10M21 20v-4',
  duyurular: 'M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1zM15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12',
  talepler: 'M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.6 2.6-2.4-.6-.6-2.4z',
  oylamalar: 'M4 4h16v16H4zM8 12l3 3 5-6',
  rezervasyon: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  kargo: 'M3 8l9-5 9 5v8l-9 5-9-5zM3 8l9 5 9-5M12 13v8',
  daireler: 'M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6 6 0 0 1 3.5 5.5',
  ayarlar: 'M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4',
  profil: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
  ay: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  cikis: 'M10 4H5v16h5M15 8l4 4-4 4M19 12H9',
  kopya: 'M9 9h11v11H9zM5 15H4V4h11v1',
  ok: 'M5 12h14M13 6l6 6-6 6',
  yildiz: 'M12 3l1.8 4.6L18.5 9l-4.7 1.4L12 15l-1.8-4.6L5.5 9l4.7-1.4zM19 15l.7 1.8 1.8.7-1.8.7L19 20l-.7-1.8-1.8-.7 1.8-.7z',
  menu: 'M4 6h16M4 12h16M4 18h16',
};
export const Ikon = ({ ad }: { ad: string }) => (
  <svg className="ikon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={IKONLAR[ad]} />
  </svg>
);

// Durum yazısı (renkli metin + işaret)
export const Kase = ({ durum, metin }: { durum: string; metin?: string }) => (
  <span className={`kase ${KASELER[durum]?.[1] || durum}`}>{metin || KASELER[durum]?.[0] || durum}</span>
);

// Üst çubuk (apartman / sayfa adı + sayfanın ana işlemleri) ve altında sayfa başlığı.
// alt === null ise başlık bloğu çizilmez (Genel Bakış kendi özet kartını kullanır).
export function SayfaBasi({ ad, alt, children }: { ad: string; alt?: ReactNode | null; children?: ReactNode }) {
  return (
    <>
      <header className="ust">
        <div className="kirinti"><span>{ortam.site?.ad}</span><i>/</i><strong>{ad}</strong></div>
        <div className="eylemler">{children}</div>
      </header>
      {alt !== null && <div className="sayfa-giris"><h1>{ad}</h1>{alt && <p>{alt}</p>}</div>}
    </>
  );
}

export const Bolum = ({ baslik, eylem, children }: { baslik: string; eylem?: ReactNode; children?: ReactNode }) => (
  <section className="bolum">
    <div className="bolum-bas"><h2>{baslik}</h2>{eylem}</div>
    {children}
  </section>
);

export const TumunuGor = ({ hedef, metin = 'Tümünü Gör' }: { hedef: string; metin?: string }) => (
  <a className="tumunu" href={`#/${hedef}`}>{metin} <Ikon ad="ok" /></a>
);

export const Bos = ({ children }: { children: ReactNode }) => <p className="bos">{children}</p>;

// Özet şeridi: [etiket, değer, alt yazı, sınıf (iyi/kotu)]
export type SeritOgesi = [string, ReactNode, ReactNode?, string?] | false | null | undefined;
export const Serit = ({ ogeler }: { ogeler: SeritOgesi[] }) => (
  <div className="serit">
    {ogeler.filter(Boolean).map((o, i) => {
      const [etiket, deger, alt, sinif] = o as [string, ReactNode, ReactNode?, string?];
      return <div key={i} className={sinif || undefined}><small>{etiket}</small><strong>{deger}</strong>{alt && <em>{alt}</em>}</div>;
    })}
  </div>
);

// Tablo: basliklar ['Ad', ['Tutar', 'sag']], satirlar hücre dizileri (satıra sınıf vermek için { sinif, hucreler })
export type TabloSatiri = ReactNode[] | { sinif?: string; hucreler: ReactNode[] };
export function Tablo({ basliklar, satirlar, bos = 'Kayıt yok.' }: { basliklar: (string | [string, string])[]; satirlar: TabloSatiri[]; bos?: ReactNode }) {
  if (!satirlar.length) return <Bos>{bos}</Bos>;
  const b = basliklar.map((x) => (Array.isArray(x) ? x : [x, '']));
  return (
    <div className="tablo-sar">
      <table className="defter">
        <thead><tr>{b.map(([ad, sinif], i) => <th key={i} className={sinif || undefined}>{ad}</th>)}</tr></thead>
        <tbody>
          {satirlar.map((s, i) => {
            const hucreler = Array.isArray(s) ? s : s.hucreler;
            return <tr key={i} className={Array.isArray(s) ? undefined : s.sinif}>{hucreler.map((h, j) => <td key={j} className={b[j]?.[1] || undefined}>{h}</td>)}</tr>;
          })}
        </tbody>
      </table>
    </div>
  );
}

// Bölümlü seçici
export function Sekmeler<T extends string>({ secenekler, secili, sec }: { secenekler: [T, string][]; secili: T; sec: (d: T) => void }) {
  return (
    <div className="sekmeler">
      {secenekler.map(([d, ad]) => <button key={d} type="button" aria-pressed={d === secili} onClick={() => sec(d)}>{ad}</button>)}
    </div>
  );
}

// Genel Bakış'ın vitrini: tam genişlikte bina fotoğrafı, üstünde büyük serif başlık ve işlemler,
// fotoğrafın altına bindirilmiş kartlar (öne çıkan bilgi, istatistikler, koyu çağrı kartı)
export function OzetKarti({ ust, baslik, ince, vurgu, aciklama, eylemler, yanBilgi = [], kartlar }: {
  ust: (string | false | null | undefined)[]; baslik: string; ince: string; vurgu: string; aciklama: string;
  eylemler?: ReactNode; yanBilgi?: (string | false | null | undefined)[]; kartlar?: ReactNode;
}) {
  const s = ortam.site!;
  return (
    <section className="vitrin">
      <img className="vitrin-foto" src={binaFotoAdresi()} alt={`${s.ad} dış cephe görünümü`} onError={(e) => e.currentTarget.remove()} />
      <div className="vitrin-ic">
        <div className="vitrin-sol">
          <p className="vitrin-etiket">{ust.filter(Boolean).map((x, i) => <span key={i}>{i > 0 && <i>—</i>}{x}</span>)}</p>
          <h1><span>{baslik}</span><span className="ince">{ince} <em>{vurgu}</em></span></h1>
          <p className="vitrin-aciklama">{aciklama}</p>
          {eylemler && <div className="vitrin-eylem">{eylemler}</div>}
        </div>
        {yanBilgi.some(Boolean) && <ul className="vitrin-yan">{yanBilgi.filter(Boolean).map((x, i) => <li key={i}>{x}</li>)}</ul>}
      </div>
      {kartlar && <div className="vitrin-kartlar">{kartlar}</div>}
    </section>
  );
}

// IBAN'ı panoya kopyalayan yuvarlak düğme (referanstaki "Watch Showreel" düğmesinin yerinde)
export function IbanDugmesi() {
  const s = ortam.site!;
  if (!s.iban) return null;
  const kopyala = async () => {
    try { await navigator.clipboard.writeText(s.iban.replace(/\s/g, '')); bildir('IBAN kopyalandı'); }
    catch { bildir('Kopyalanamadı; IBAN’ı elle seçip kopyalayın', true); }
  };
  return (
    <button type="button" className="daire-dugme" onClick={kopyala} title={s.iban}>
      <span className="daire-dugme-ikon"><Ikon ad="kopya" /></span>IBAN Kopyala
    </button>
  );
}

// Koyu hap düğme + sağda yuvarlak ok (referanstaki "Start a Project")
export const OkluDugme = ({ href, children }: { href: string; children: ReactNode }) => (
  <a className="oklu" href={href}>{children}<span className="oklu-ok"><Ikon ad="ok" /></span></a>
);

// Vitrin kartları
export const VitrinOne = ({ etiket, baslik, metin, sayac, href, link }: { etiket: string; baslik: string; metin: string; sayac?: string; href: string; link: string }) => (
  <article className="vk vk-one">
    <div className="vk-gorsel" style={{ backgroundImage: `url(${binaFotoAdresi()})` }}><span>{etiket}</span></div>
    <div className="vk-metin">
      <div className="vk-ust"><h3>{baslik}</h3>{sayac && <span className="sayi">{sayac}</span>}</div>
      <p>{metin}</p>
      <a href={href}>{link} <Ikon ad="ok" /></a>
    </div>
  </article>
);
export const VitrinSayilar = ({ ogeler }: { ogeler: ([string, ReactNode, string, string?] | false | null)[] }) => (
  <article className="vk vk-sayilar">
    {ogeler.filter(Boolean).map((o, i) => {
      const [ikonAd, deger, etiket, sinif] = o as [string, ReactNode, string, string?];
      return <div key={i} className={sinif}><Ikon ad={ikonAd} /><strong>{deger}</strong><small>{etiket}</small></div>;
    })}
  </article>
);
export const VitrinKoyu = ({ baslik, metin, href }: { baslik: string; metin: string; href: string }) => (
  <a className="vk vk-koyu" href={href}>
    <div className="vk-koyu-ust">
      <span className="vk-koyu-foto" style={{ backgroundImage: `url(${binaFotoAdresi()})` }} />
      <span className="vk-koyu-ok"><Ikon ad="ok" /></span>
    </div>
    <h3>{baslik}</h3>
    <p>{metin}</p>
  </a>
);

// ── Bina görünümü: her blok bir kart, her daire renk tonlu bir kare ──
export function Cephe({ daireler, tikla, benimId, durumGoster = true }: { daireler: Pick<DaireOzeti, 'id' | 'blok' | 'kat' | 'no' | 'durum' | 'sakinler'>[]; tikla?: (d: any) => void; benimId?: number | null; durumGoster?: boolean }) {
  const bloklar = [...new Set(daireler.map((d) => d.blok))];
  return (
    <div className="cephe">
      {bloklar.map((blok) => {
        const ds = daireler.filter((d) => d.blok === blok);
        const katlar = [...new Set(ds.map((d) => d.kat))].sort((a, b) => b - a);
        const bosSayi = ds.filter((d) => !d.sakinler.length).length;
        return (
          <div className="bina" key={blok}>
            <div className="cati"><span>{bloklar.length > 1 ? `${blok} Blok` : ortam.site?.ad}</span><small>{ds.length} daire{durumGoster && bosSayi ? ` · ${bosSayi} boş` : ''}</small></div>
            {katlar.map((kat) => (
              <div className="kat" key={kat}>
                <span className="katno" title={`${kat}. kat`}>K{kat}</span>
                {ds.filter((d) => d.kat === kat).map((d) => {
                  // Boş daire borç rengini almaz; borcu varsa köşedeki küçük nokta durumu gösterir
                  const bos = !d.sakinler.length;
                  const sakin = d.sakinler.map((s) => s.ad).join(', ') || 'Boş daire (kimse oturmuyor)';
                  const sinif = ['cam', bos ? 'bos' : durumGoster ? d.durum : '', d.id === benimId ? 'benim' : ''].filter(Boolean).join(' ');
                  return (
                    <button key={d.id} type="button" className={sinif} data-durum={bos && durumGoster && d.durum !== 'odendi' ? d.durum : undefined}
                      title={`${daireAd(d)} — ${sakin}${durumGoster ? ' — ' + KASELER[d.durum][0] : ''}`} onClick={tikla && (() => tikla(d))}>
                      {d.no}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}
export function CepheLejanti({ daireler }: { daireler?: { sakinler: unknown[] }[] }) {
  const bos = daireler ? daireler.filter((d) => !d.sakinler.length).length : null;
  return (
    <div className="lejant">
      <span><i className="cam odendi" />Borcu yok</span>
      <span><i className="cam" />Ödenmedi</span>
      <span><i className="cam bildirildi" />Onay bekliyor</span>
      <span><i className="cam gecikti" />Gecikti</span>
      <span className="lejant-bos"><i className="cam bos" />{bos == null ? 'Boş daire' : `Boş daire: ${bos}`}</span>
      {daireler && <span className="lejant-sayi">{daireler.length - bos!} dolu · {bos} boş</span>}
    </div>
  );
}

// Aylık gelir ve gider çubuk grafiği
export function AylikGrafik({ aylik: tumAylar }: { aylik: AylikSatir[] }) {
  // Baştaki boş ayları at (en az 6 ay kalsın) ki yeni kurulan apartmanda grafik boş görünmesin
  const ilkDolu = tumAylar.findIndex((a) => a.gelir || a.gider);
  const aylik = tumAylar.slice(Math.max(0, Math.min(ilkDolu < 0 ? 6 : ilkDolu, tumAylar.length - 6)));
  const G = 560, Y = 260, sol = 58, alt = 26, ust = 12;
  const enBuyuk = Math.max(100, ...aylik.flatMap((a) => [a.gelir, a.gider]));
  const basamak = 10 ** Math.floor(Math.log10(enBuyuk));
  const tavan = Math.ceil(enBuyuk / basamak) * basamak;
  const yuk = Y - alt - ust, grup = (G - sol) / aylik.length, gen = grup * 0.34;
  const y = (v: number) => ust + yuk - (v / tavan) * yuk;
  return (
    <div className="grafik-kart">
      <div className="grafik-lejant">
        <span><i style={{ background: 'var(--grafik-gelir)' }} />Gelir</span>
        <span><i style={{ background: 'var(--grafik-gider)' }} />Gider</span>
      </div>
      <svg className="grafik" viewBox={`0 0 ${G} ${Y}`} role="img" aria-label="Aylık gelir ve gider grafiği">
        {[0, 0.5, 1].map((o) => (
          <g key={o}>
            <line className="izgara" x1={sol} x2={G} y1={y(tavan * o)} y2={y(tavan * o)} />
            <text x={sol - 6} y={y(tavan * o) + 3} textAnchor="end">{tamBicim.format(tavan * o)}</text>
          </g>
        ))}
        {aylik.map((a, i) => {
          const x = sol + i * grup + grup * 0.14;
          return (
            <g key={a.ay}>
              <rect className="gelir" x={x} y={y(a.gelir)} width={gen} height={Math.max(0, y(0) - y(a.gelir))}><title>{`${donemAdi(a.ay)} gelir: ${para(a.gelir)}`}</title></rect>
              <rect className="gider" x={x + gen + 2} y={y(a.gider)} width={gen} height={Math.max(0, y(0) - y(a.gider))}><title>{`${donemAdi(a.ay)} gider: ${para(a.gider)}`}</title></rect>
              <text x={x + gen} y={Y - 8} textAnchor="middle">{AYLAR[Number(a.ay.slice(5)) - 1].slice(0, 3)}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// Yatay çubuklar (gider kategorileri, oylama sonuçları)
export const Cubuk = ({ etiket, oran, sag, soluk }: { etiket: ReactNode; oran: number; sag: ReactNode; soluk?: boolean }) => (
  <div className="cubuk">
    <span>{etiket}</span>
    <div className="iz"><div className={`dolgu${soluk ? ' murekkep' : ''}`} style={{ width: `${Math.max(0, Math.min(100, oran))}%` }} /></div>
    <span className="sayi">{sag}</span>
  </div>
);
