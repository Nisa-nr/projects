// ana bileşen: giriş yapılmış mı bakıp kurulum, giriş ya da paneli gösteriyor
// sayfalar #/aidat gibi adreslerle değişiyor
import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { Ikon } from './bilesenler/ortak';
import { Katmanlar, uygulama, yenile } from './lib/katman';
import { ROL_ADI, api, daireAd, ortamAyarla, renkUygula, temaAyarla, temaOku } from './lib/temel';
import type { Durum, Kisi, Site } from './types';
import { Pano } from './sayfalar/Pano';
import { Aidat } from './sayfalar/Aidat';
import { Hatirlatma } from './sayfalar/Hatirlatma';
import { Kasa } from './sayfalar/Kasa';
import { Duyurular } from './sayfalar/Duyurular';
import { Talepler } from './sayfalar/Talepler';
import { Oylamalar } from './sayfalar/Oylamalar';
import { Rezervasyon } from './sayfalar/Rezervasyon';
import { Kargo } from './sayfalar/Kargo';
import { Daireler } from './sayfalar/Daireler';
import { Ayarlar } from './sayfalar/Ayarlar';
import { Profil } from './sayfalar/Profil';
import { Giris } from './sayfalar/Giris';
import { Kurulum } from './sayfalar/Kurulum';

export interface SayfaProps { D: Durum & { ben: Kisi; site: Site } }

// menüdeki sayfalar ve kimlerin görebileceği
const SAYFALAR: { id: string; ad: string; gor: (ben: Kisi, site: Site) => boolean; Bilesen: ComponentType<SayfaProps> }[] = [
  { id: 'pano', ad: 'Genel Bakış', gor: () => true, Bilesen: Pano },
  { id: 'aidat', ad: 'Aidat', gor: (b) => b.rol === 'yonetici' || (b.rol === 'sakin' && !!b.daire_id), Bilesen: Aidat },
  { id: 'hatirlatma', ad: 'WhatsApp Hatırlatma', gor: (b) => b.rol === 'yonetici', Bilesen: Hatirlatma },
  { id: 'kasa', ad: 'Hesap Defteri', gor: (b, s) => b.rol === 'yonetici' || s.moduller.seffaflik, Bilesen: Kasa },
  { id: 'duyurular', ad: 'Duyurular', gor: () => true, Bilesen: Duyurular },
  { id: 'talepler', ad: 'Arıza ve Talepler', gor: () => true, Bilesen: Talepler },
  { id: 'oylamalar', ad: 'Oylamalar', gor: (b, s) => b.rol === 'yonetici' || (b.rol === 'sakin' && s.moduller.oylama), Bilesen: Oylamalar },
  { id: 'rezervasyon', ad: 'Ortak Alanlar', gor: (b, s) => b.rol === 'yonetici' || (b.rol === 'sakin' && s.moduller.rezervasyon), Bilesen: Rezervasyon },
  { id: 'kargo', ad: 'Kargo ve Ziyaretçi', gor: (b, s) => b.rol === 'yonetici' || (s.moduller.kargo && (b.rol === 'gorevli' || !!b.daire_id)), Bilesen: Kargo },
  { id: 'daireler', ad: 'Daireler ve Sakinler', gor: (b) => b.rol === 'yonetici', Bilesen: Daireler },
  { id: 'ayarlar', ad: 'Ayarlar', gor: (b) => b.rol === 'yonetici', Bilesen: Ayarlar },
  { id: 'profil', ad: 'Hesabım', gor: () => true, Bilesen: Profil },
];

const hashSayfa = () => location.hash.replace(/^#\/?/, '').split('?')[0] || 'pano';

export default function App() {
  const [D, setD] = useState<Durum | null>(null);
  const [hata, setHata] = useState('');
  const [sayfa, setSayfa] = useState(hashSayfa());
  const [menuAcik, setMenuAcik] = useState(false);
  const [tema, setTema] = useState(temaOku());

  const durumYukle = useCallback(async () => {
    try {
      const d = await api<Durum>('/durum');
      ortamAyarla(d);
      if (d.site) {
        renkUygula(d.site.renk);
        document.title = d.site.ad ? `${d.site.ad} | Apartman Yönetim Sistemi` : 'Apartman Yönetim';
      }
      setD(d);
      setHata('');
    } catch (e) {
      setHata((e as Error).message);
    }
  }, []);
  uygulama.durumYenile = durumYukle;

  useEffect(() => { temaAyarla(tema); }, [tema]);
  useEffect(() => { durumYukle(); }, [durumYukle]);
  useEffect(() => {
    const degisti = () => { setSayfa(hashSayfa()); setMenuAcik(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', degisti);
    return () => window.removeEventListener('hashchange', degisti);
  }, []);

  if (hata && !D) return <p className="hata" style={{ padding: 40 }}>Sunucuya ulaşılamadı: {hata}. Terminalde <code>npx vite --port 5173</code> komutunun çalıştığından emin olun.</p>;
  if (!D) return <main className="ssr"><p className="soluk">Yükleniyor…</p></main>;
  if (!D.kurulu) return <><Kurulum /><Katmanlar /></>;
  if (!D.ben) return <><Giris D={D} /><Katmanlar /></>;

  const Dk = D as SayfaProps['D'];
  const gorunur = SAYFALAR.filter((s) => s.gor(Dk.ben, Dk.site));
  const secili = gorunur.find((s) => s.id === sayfa) || gorunur[0];
  const sayac = Dk.sayaclar || {};
  const basHarf = Dk.ben.ad.split(/\s+/).slice(0, 2).map((x) => x[0]).join('').toLocaleUpperCase('tr');

  return (
    <div className={`kabuk${menuAcik ? ' menu-acik' : ''}`} onClick={(e) => { if (e.target === e.currentTarget) setMenuAcik(false); }}>
      <aside className="yan">
        <div className="marka">
          <span className="marka-ikon"><Ikon ad="bina" /></span>
          <div><strong>{Dk.site.ad}</strong><span>{Dk.daireSayisi} daire{Dk.site.adres ? ` · ${Dk.site.adres}` : ''}</span></div>
        </div>
        <nav aria-label="Ana menü">
          <ul className="menu">
            {gorunur.map((s) => (
              <li key={s.id}>
                <a href={`#/${s.id}`} className={s.id === secili.id ? 'secili' : undefined} aria-current={s.id === secili.id ? 'page' : undefined}>
                  <Ikon ad={s.id} /><span>{s.ad}</span>{sayac[s.id] ? <b>{sayac[s.id]}</b> : null}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="yan-alt">
          <div className="kim">
            <span className="avatar">{basHarf}</span>
            <div><strong>{Dk.ben.ad}</strong><span className="soluk">{ROL_ADI[Dk.ben.rol]}{Dk.ben.no != null ? ` · ${daireAd(Dk.ben)}` : ''}</span></div>
          </div>
          <div className="satir">
            <button type="button" className="hayalet" onClick={() => setTema(tema === 'koyu' ? 'acik' : 'koyu')}><Ikon ad="ay" />{tema === 'koyu' ? 'Açık Tema' : 'Koyu Tema'}</button>
            <button type="button" className="hayalet" onClick={async () => { await api('/cikis', {}); location.hash = ''; location.reload(); }}><Ikon ad="cikis" />Çıkış</button>
          </div>
        </div>
      </aside>
      <div>
        <div className="ust-cubuk">
          <strong>{Dk.site.ad}</strong>
          <button type="button" className="dugme kucuk" onClick={() => setMenuAcik(!menuAcik)} aria-expanded={menuAcik}>Menü</button>
        </div>
        <main className="icerik" id="icerik">
          {Dk.taklit && (
            <div className="taklit-seridi">
              <span>Şu an {Dk.ben.ad} ({ROL_ADI[Dk.ben.rol]}) olarak görüntülüyorsunuz.</span>
              <button type="button" className="dugme kucuk" onClick={async () => { await api('/taklit-bitir', {}); location.hash = '#/daireler'; await yenile(); }}>Yönetici hesabına dön</button>
            </div>
          )}
          <secili.Bilesen key={secili.id} D={Dk} />
        </main>
      </div>
      <Katmanlar />
    </div>
  );
}
