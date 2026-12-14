// genel bakış (yönetici, sakin, görevli için ayrı)
import type { SayfaProps } from '../App';
import {
  AylikGrafik, Bolum, Bos, Cephe, CepheLejanti, IbanDugmesi, Ikon, Kase, OkluDugme, OzetKarti, SayfaBasi, TumunuGor, VitrinKoyu, VitrinOne, VitrinSayilar,
} from '../bilesenler/ortak';
import { daireDetay, odemeAl } from '../bilesenler/pencereler';
import { useVeri } from '../lib/form';
import { yap } from '../lib/katman';
import { api, borcDurumu, daireAd, donemAdi, gunFarki, ilkAd, para, paraKisa, tarih, tarihKisa } from '../lib/temel';
import type { Borc } from '../types';

export function Pano({ D }: SayfaProps) {
  const { veri: p, hata } = useVeri<any>('/pano');
  if (hata) return <><SayfaBasi ad="Genel Bakış" /><p className="hata">{hata}</p></>;
  if (!p) return <SayfaBasi ad="Genel Bakış" alt={null} />;
  if (p.rol === 'yonetici') return <PanoYonetici D={D} p={p} />;
  if (p.rol === 'gorevli') return <PanoGorevli D={D} p={p} />;
  return <PanoSakin D={D} p={p} />;
}

const ArizaDugmesi = () => <a className="dugme ana" href="#/talepler">Arıza Kaydı Aç</a>;

function DuyuruOzetleri({ liste }: { liste: any[] }) {
  if (!liste.length) return <Bos>Henüz duyuru yok.</Bos>;
  return (
    <ul className="kayitlar">
      {liste.map((d) => (
        <li key={d.id}>
          <div className="govde">
            <strong>{d.baslik}</strong> {d.onemli ? <Kase durum="kotu" metin="Önemli" /> : null}
            <div className="soluk kucuk">{d.metin.length > 110 ? d.metin.slice(0, 110) + '…' : d.metin}</div>
          </div>
          <div className="sag soluk kucuk">{tarihKisa(d.tarih)}</div>
        </li>
      ))}
    </ul>
  );
}

// son ödeme günü yaklaşınca ya da geçince uyarı göster
function HatirlatmaUyarisi({ D, t }: { D: SayfaProps['D']; t: any }) {
  const odemeyen = t.adet - t.odeyen;
  if (!odemeyen) return null;
  const son = new Date(D.bugun!.slice(0, 8) + String(Math.min(D.site.sonOdemeGunu, 28)).padStart(2, '0'));
  const kalan = Math.round((son.getTime() - new Date(D.bugun!).getTime()) / 864e5);
  if (kalan > 3) return null;
  const durum = kalan < 0 ? `Son ödeme günü ${-kalan} gün önce geçti` : kalan === 0 ? 'Bugün son ödeme günü' : `Son ödeme gününe ${kalan} gün kaldı`;
  return (
    <div className="uyari vurgu">
      <span><strong>{durum}. </strong>{odemeyen} daire henüz ödemedi.</span>
      <a className="dugme" href="#/hatirlatma"><Ikon ad="hatirlatma" />WhatsApp’tan hatırlat</a>
    </div>
  );
}

function PanoYonetici({ D, p }: { D: SayfaProps['D']; p: any }) {
  const t = p.tahsilat, s = D.site;
  const bos = p.daireler.filter((d: any) => !d.sakinler.length).length;
  return (
    <>
      <SayfaBasi ad="Genel Bakış" alt={null}><ArizaDugmesi /></SayfaBasi>
      <OzetKarti
        ust={[s.bloklar.length > 1 ? `${s.bloklar.join(' ve ')} Blok` : 'Tek blok', `${D.daireSayisi} Daire`, donemAdi(t.donem)]}
        baslik={s.ad} ince="Yönetim" vurgu="Özeti"
        aciklama={`${s.adres ? s.adres + '. ' : ''}Aidat tahsilatı, kasa dengesi ve bakım süreçleri tek ekranda.`}
        eylemler={<><OkluDugme href="#/aidat">Aidatları Yönet</OkluDugme><IbanDugmesi /></>}
        yanBilgi={[`Aidat ${paraKisa(s.aidat)}`, `Son ödeme ${s.sonOdemeGunu}. gün`, `${bos} boş daire`, s.yoneticiTelefon]}
        kartlar={<>
          <VitrinOne etiket="Bina durumu" baslik={`${D.daireSayisi} Daire`} sayac={`%${t.oran}`}
            metin={`${D.daireSayisi! - bos} dolu, ${bos} boş. Bu ay ${t.adet - t.odeyen} daire henüz ödemedi.`} href="#/daireler" link="Daireleri Gör" />
          <VitrinSayilar ogeler={[
            ['kasa', paraKisa(p.kasa), 'Kasa bakiyesi', p.kasa < 0 ? 'kotu' : undefined],
            ['aidat', `%${t.oran}`, `${donemAdi(t.donem)} tahsilatı`],
            ['hatirlatma', paraKisa(p.alacak), 'Toplam alacak', p.alacak > 0 ? 'kotu' : undefined],
            ['talepler', p.acikTalep, 'Açık talep'],
          ]} />
          <VitrinKoyu baslik="Aidatları Hatırlat" metin={`Ödemeyen ${t.adet - t.odeyen} daireye WhatsApp’tan kişiye özel mesaj gönderin.`} href="#/hatirlatma" />
        </>}
      />
      <HatirlatmaUyarisi D={D} t={t} />
      {D.sayaclar?.daireler ? (
        <div className="uyari bekle"><span><strong>{D.sayaclar.daireler} kayıt isteği onayınızı bekliyor. </strong><a href="#/daireler">İstekleri gör</a></span></div>
      ) : null}
      <div className="iki">
        <div>
          <Bolum baslik="Son 6 Ay Gelir ve Gider Dengesi">
            <p className="soluk" style={{ margin: '-10px 0 16px' }}>Aylık tahsilat ile işletme giderlerinin karşılaştırması</p>
            <AylikGrafik aylik={p.aylik} />
          </Bolum>
        </div>
        <div>
          <Bolum baslik="Tahsilat Bekleyen Daireler" eylem={<TumunuGor hedef="aidat" />}>
            {p.bekleyenler.length ? (
              <ul className="kayitlar">
                {p.bekleyenler.map((b: Borc) => (
                  <li key={b.id}>
                    <div className="govde">
                      <strong>{b.sakin || 'Boş daire'}</strong>
                      <div className="kucuk"><span className="soluk">{daireAd(b)} · {b.aciklama}</span>{b.gecikti && <span style={{ color: 'var(--kotu)', fontWeight: 500 }}> · Gecikmiş</span>}</div>
                    </div>
                    <div className="sag"><span className="sayi">{para(b.tutar + b.gecikme)}</span><button type="button" className="dugme kucuk" onClick={() => odemeAl(b)}>Tahsil Et</button></div>
                  </li>
                ))}
              </ul>
            ) : <Bos>Ödenmemiş borç yok.</Bos>}
          </Bolum>
        </div>
      </div>
      <Bolum baslik="Bina Durumu" eylem={<TumunuGor hedef="daireler" />}>
        <p className="soluk" style={{ margin: '-10px 0 16px' }}>Her kare bir daire; rengi borç durumunu gösterir. Tıklayınca sakinleri ve borcu açılır.</p>
        <Cephe daireler={p.daireler} tikla={daireDetay} />
        <CepheLejanti daireler={p.daireler} />
      </Bolum>
      <div className="iki">
        <div>
          <Bolum baslik="Onay Bekleyen Ödemeler" eylem={<TumunuGor hedef="aidat" />}>
            {p.bildirimler.length ? (
              <ul className="kayitlar">
                {p.bildirimler.map((b: Borc) => (
                  <li key={b.id}>
                    <div className="govde"><strong>{daireAd(b)}</strong> · {b.aciklama}<div className="soluk kucuk">{b.bildirim_notu || 'Not yazılmamış'}</div></div>
                    <div className="sag">
                      <span className="sayi">{para(b.tutar + b.gecikme)}</span>
                      <button type="button" className="dugme kucuk ana" onClick={() => odemeAl(b)}>Onayla</button>
                      <button type="button" className="dugme kucuk" onClick={() => yap(() => api(`/borclar/${b.id}/reddet`, {}), 'Bildirim reddedildi')}>Reddet</button>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <Bos>Bekleyen ödeme bildirimi yok.</Bos>}
          </Bolum>
        </div>
        <div>
          <Bolum baslik="Son Hareketler" eylem={<TumunuGor hedef="kasa" />}>
            {p.hareketler.length ? (
              <ul className="kayitlar">
                {p.hareketler.map((x: any) => (
                  <li key={x.id}>
                    <div className="govde">{x.aciklama}<div className="soluk kucuk">{tarihKisa(x.tarih)} · {x.kategori}</div></div>
                    <div className="sag sayi" style={{ color: x.tur === 'gider' ? 'var(--kotu)' : 'var(--iyi)' }}>{x.tur === 'gider' ? '− ' : '+ '}{para(x.tutar)}</div>
                  </li>
                ))}
              </ul>
            ) : <Bos>Henüz hareket yok.</Bos>}
          </Bolum>
        </div>
      </div>
    </>
  );
}

function PanoSakin({ D, p }: { D: SayfaProps['D']; p: any }) {
  const s = D.site;
  const toplam = p.borclar.reduce((t: number, b: Borc) => t + b.tutar + b.gecikme, 0);
  const enYakin = p.borclar.find((b: Borc) => b.durum === 'odenmedi');
  const kalan = enYakin ? gunFarki(enYakin.son_odeme) : null;
  return (
    <>
      <SayfaBasi ad="Genel Bakış" alt={null}><ArizaDugmesi /></SayfaBasi>
      <OzetKarti
        ust={[s.ad, D.ben.no != null && daireAd(D.ben), tarih(D.bugun)]}
        baslik="Hoş geldiniz," ince="" vurgu={ilkAd(D.ben.ad)}
        aciklama={`${toplam > 0 ? `Güncel borcunuz ${para(toplam)}.` : 'Ödenmemiş borcunuz yok.'} Borçlarınızı, duyuruları ve taleplerinizi buradan takip edin.`}
        eylemler={<><OkluDugme href="#/aidat">{toplam > 0 ? 'Ödeme Bildir' : 'Borçlarım'}</OkluDugme><IbanDugmesi /></>}
        yanBilgi={[D.ben.no != null && `${daireAd(D.ben)} · ${D.ben.kat}. kat`, `Aidat ${paraKisa(s.aidat)}`, `Son ödeme ${s.sonOdemeGunu}. gün`, s.yoneticiTelefon && `Yönetim ${s.yoneticiTelefon}`]}
        kartlar={<>
          <VitrinOne etiket="Borcunuz" baslik={para(toplam)} metin={enYakin ? `${enYakin.aciklama} · son ödeme ${tarih(enYakin.son_odeme)}` : 'Ödenmemiş borcunuz yok, teşekkürler.'} href="#/aidat" link="Aidat Sayfası" />
          <VitrinSayilar ogeler={[
            enYakin && ['rezervasyon', tarihKisa(enYakin.son_odeme), kalan! < 0 ? `${-kalan!} gün gecikti` : `${kalan} gün kaldı`, kalan! < 0 ? 'kotu' : undefined],
            p.tahsilat && ['kasa', `%${p.tahsilat.oran}`, 'Apartman tahsilatı'],
            ['kargo', p.kargolar.filter((k: any) => k.tur === 'kargo').length, 'Bekleyen kargo'],
            ['talepler', p.talepler.length, 'Açık talebim'],
          ]} />
          <VitrinKoyu baslik="Arıza Bildir" metin="Dairenizdeki ya da ortak alandaki bir sorunu fotoğrafla bildirin." href="#/talepler" />
        </>}
      />
      {enYakin && kalan! <= 3 && (
        <div className={`uyari ${kalan! < 0 ? 'kotu' : 'bekle'}`}>
          <span><strong>{kalan! < 0 ? 'Gecikmiş borcunuz var. ' : kalan === 0 ? 'Bugün son ödeme günü. ' : `Son ödeme gününe ${kalan} gün kaldı. `}</strong>
            {enYakin.aciklama}: {para(enYakin.tutar + enYakin.gecikme)}. <a href="#/aidat">Borçlarıma git</a></span>
        </div>
      )}
      <div className="iki">
        <div>
          <Bolum baslik="Borçlarım" eylem={p.borclar.length ? <a className="dugme kucuk ana" href="#/aidat">Ödeme bildir</a> : undefined}>
            {p.borclar.length ? (
              <ul className="kayitlar">
                {p.borclar.map((b: Borc) => (
                  <li key={b.id}>
                    <div className="govde"><strong>{b.aciklama}</strong><div className="soluk kucuk">Son ödeme {tarih(b.son_odeme)}{b.gecikme ? ` · gecikme zammı ${para(b.gecikme)}` : ''}</div></div>
                    <div className="sag"><span className="sayi">{para(b.tutar + b.gecikme)}</span><Kase durum={borcDurumu(b)} /></div>
                  </li>
                ))}
              </ul>
            ) : <Bos>Ödenmemiş borcunuz yok.</Bos>}
          </Bolum>
          <Bolum baslik="Son Duyurular" eylem={<TumunuGor hedef="duyurular" />}><DuyuruOzetleri liste={p.duyurular} /></Bolum>
        </div>
        <div>
          <Bolum baslik="Ödeme Bilgileri">
            {s.iban || s.bankaAdi ? (
              <dl className="bilgi">
                {s.bankaAdi && <><dt>Banka</dt><dd>{s.bankaAdi}</dd></>}
                {s.hesapSahibi && <><dt>Hesap</dt><dd>{s.hesapSahibi}</dd></>}
                {s.iban && <><dt>IBAN</dt><dd className="sayi" style={{ whiteSpace: 'normal' }}>{s.iban}</dd></>}
                {s.yoneticiTelefon && <><dt>Yönetim</dt><dd>{s.yoneticiTelefon}</dd></>}
              </dl>
            ) : <Bos>Yönetim henüz banka bilgisi girmedi.</Bos>}
          </Bolum>
          <Bolum baslik="Açık Taleplerim" eylem={<TumunuGor hedef="talepler" />}>
            {p.talepler.length ? (
              <ul className="kayitlar">
                {p.talepler.map((t: any) => (
                  <li key={t.id}><div className="govde"><a href="#/talepler">{t.baslik}</a><div className="soluk kucuk">{tarih(t.tarih)}</div></div><div className="sag"><Kase durum={t.durum} /></div></li>
                ))}
              </ul>
            ) : <Bos>Açık talebiniz yok.</Bos>}
          </Bolum>
          {p.kargolar.length > 0 && (
            <Bolum baslik="Bekleyen Kargolar">
              <ul className="kayitlar">
                {p.kargolar.map((k: any) => (
                  <li key={k.id}>
                    <div className="govde">{k.aciklama}<div className="soluk kucuk">{tarih(k.tarih)}</div></div>
                    <div className="sag"><button type="button" className="dugme kucuk" onClick={() => yap(() => api(`/kayitlar/${k.id}/teslim`, {}), 'Teslim alındı')}>Teslim aldım</button></div>
                  </li>
                ))}
              </ul>
            </Bolum>
          )}
        </div>
      </div>
    </>
  );
}

function PanoGorevli({ D, p }: { D: SayfaProps['D']; p: any }) {
  return (
    <>
      <SayfaBasi ad="Genel Bakış" alt={null} />
      <OzetKarti ust={[D.site.ad, 'Görevli', tarih(D.bugun)]} baslik="Hoş geldiniz," ince="" vurgu={ilkAd(D.ben.ad)}
        aciklama="Size atanan işleri ve teslim bekleyen kargoları buradan takip edin."
        eylemler={<OkluDugme href="#/talepler">İşlerim</OkluDugme>}
        yanBilgi={[D.site.yoneticiTelefon && `Yönetim ${D.site.yoneticiTelefon}`]}
        kartlar={<>
          <VitrinSayilar ogeler={[['talepler', p.talepler.length, 'Bana atanan iş'], ['kargo', p.kargolar.length, 'Teslim bekleyen kargo']]} />
          <VitrinKoyu baslik="Kargo Kaydet" metin="Gelen kargoyu ya da ziyaretçiyi daireye kaydedin." href="#/kargo" />
        </>} />
      <div className="iki">
        <div>
          <Bolum baslik="Bana Atanan İşler" eylem={<TumunuGor hedef="talepler" />}>
            {p.talepler.length ? (
              <ul className="kayitlar">
                {p.talepler.map((t: any) => (
                  <li key={t.id}><div className="govde"><a href="#/talepler">{t.baslik}</a><div className="soluk kucuk">{daireAd(t)} · {t.kategori} · {tarih(t.tarih)}</div></div><div className="sag"><Kase durum={t.durum} /></div></li>
                ))}
              </ul>
            ) : <Bos>Size atanmış açık iş yok.</Bos>}
          </Bolum>
        </div>
        <div>
          <Bolum baslik="Teslim Bekleyen Kargolar" eylem={<TumunuGor hedef="kargo" />}>
            {p.kargolar.length ? (
              <ul className="kayitlar">
                {p.kargolar.map((k: any) => <li key={k.id}><div className="govde"><strong>{daireAd(k)}</strong> · {k.aciklama}</div><div className="sag soluk kucuk">{tarihKisa(k.tarih)}</div></li>)}
              </ul>
            ) : <Bos>Bekleyen kargo yok.</Bos>}
          </Bolum>
          <Bolum baslik="Son Duyurular" eylem={<TumunuGor hedef="duyurular" />}><DuyuruOzetleri liste={p.duyurular} /></Bolum>
        </div>
      </div>
    </>
  );
}
