// aidat sayfası (yönetici ve sakin için ayrı)
import { useState } from 'react';
import type { SayfaProps } from '../App';
import { Bolum, Bos, Kase, SayfaBasi, Sekmeler, Serit, Tablo } from '../bilesenler/ortak';
import { makbuz, odemeAl } from '../bilesenler/pencereler';
import { formPencere, useVeri } from '../lib/form';
import { bildir, onay, yap } from '../lib/katman';
import { YONTEM_ADI, api, borcDurumu, daireAd, donemAdi, ortam, para, paraKisa, tarih, tarihKisa } from '../lib/temel';
import type { Borc, DaireOzeti, Tahsilat } from '../types';

export function Aidat({ D }: SayfaProps) {
  return D.ben.rol === 'yonetici' ? <AidatYonetici /> : <AidatSakin D={D} />;
}

type Filtre = 'hepsi' | 'odenmedi' | 'bildirildi' | 'odendi';

function AidatYonetici() {
  const [donemSecim, setDonem] = useState<string | null>(null);
  const [filtre, setFiltre] = useState<Filtre>('hepsi');
  const { veri: v, hata } = useVeri<{ donemler: string[]; donem: string; tahsilat: Tahsilat; borclar: Borc[] }>('/borclar' + (donemSecim ? `?donem=${donemSecim}` : ''));
  if (hata) return <><SayfaBasi ad="Aidat" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Aidat" alt="Yükleniyor…" />;
  const t = v.tahsilat;
  const say = (d: string) => v.borclar.filter((b) => borcDurumu(b) === d).length;
  const gorunen = v.borclar.filter((b) => filtre === 'hepsi' || borcDurumu(b) === filtre || (filtre === 'odenmedi' && borcDurumu(b) === 'gecikti'));
  const donemler = [...new Set([v.donem, ...v.donemler])].sort().reverse();

  const borclandir = () => {
    const ay = (n: number) => { const d = new Date(ortam.bugun); d.setDate(1); d.setMonth(d.getMonth() + n); return d.toISOString().slice(0, 7); };
    formPencere('Dönem borçlandır', [{
      ad: 'donem', etiket: 'Dönem', tip: 'select', secenekler: [1, 0, -1, -2].map((n) => [ay(n), donemAdi(ay(n))] as [string, string]), varsayilan: ay(0),
      ipucu: `Her daireye aidat borcu açılır (${para(ortam.site!.aidat)}, özel aidatı olan dairelere kendi tutarı). Daha önce borçlandırılan daireler atlanır.`,
    }], async (f) => { const r = await api('/borclar/tahakkuk', f); setDonem(f.donem); bildir(`${r.eklenen} daire borçlandırıldı`); }, { dugmeMetni: 'Borçlandır' });
  };
  const ekTahsilat = async () => {
    const { daireler } = await api<{ daireler: DaireOzeti[] }>('/daireler');
    const d = new Date(ortam.bugun); d.setDate(d.getDate() + 15);
    formPencere('Ek tahsilat', [
      { ad: 'aciklama', etiket: 'Açıklama', gerekli: true, ornek: 'Dış cephe boyası 1. taksit' },
      { ad: 'tutar', etiket: 'Daire başına tutar', tip: 'number', min: 0.01, adim: 0.01, gerekli: true, yarim: true },
      { ad: 'son_odeme', etiket: 'Son ödeme tarihi', tip: 'date', gerekli: true, yarim: true, varsayilan: d.toISOString().slice(0, 10) },
      { ad: 'daire_id', etiket: 'Kime', tip: 'select', secenekler: [['', 'Tüm daireler'], ...daireler.map((x) => [x.id, daireAd(x)] as [number, string])] },
    ], async (f) => { const r = await api('/borclar/ek', f); setDonem(f.son_odeme.slice(0, 7)); bildir(`${r.eklenen} daireye borç yazıldı`); }, { dugmeMetni: 'Borç yaz' });
  };

  return (
    <>
      <SayfaBasi ad="Aidat" alt="Borçlandırma, tahsilat ve makbuz">
        <select style={{ width: 'auto' }} aria-label="Dönem" value={v.donem} onChange={(e) => setDonem(e.target.value)}>
          {donemler.map((d) => <option key={d} value={d}>{donemAdi(d)}</option>)}
        </select>
        <button type="button" className="dugme" onClick={borclandir}>Dönem borçlandır</button>
        <button type="button" className="dugme ana" onClick={ekTahsilat}>Ek tahsilat</button>
      </SayfaBasi>
      <Serit ogeler={[
        ['Tahsilat oranı', `%${t.oran}`, donemAdi(v.donem)],
        ['Borçlandırılan', paraKisa(t.toplam), `${t.adet} kalem`],
        ['Tahsil edilen', paraKisa(t.odenen), `${t.odeyen} kalem`, 'iyi'],
        ['Kalan', paraKisa(t.toplam - t.odenen), `${t.adet - t.odeyen} kalem`, t.toplam - t.odenen > 0 ? 'kotu' : ''],
      ]} />
      <div style={{ marginBottom: 14 }}>
        <Sekmeler<Filtre> secili={filtre} sec={setFiltre} secenekler={[
          ['hepsi', `Hepsi ${v.borclar.length}`], ['odenmedi', `Ödenmedi ${say('odenmedi') + say('gecikti')}`],
          ['bildirildi', `Onay bekliyor ${say('bildirildi')}`], ['odendi', `Ödendi ${say('odendi')}`],
        ]} />
      </div>
      <Tablo basliklar={['Daire', 'Sakin', 'Açıklama', 'Son ödeme', ['Tutar', 'sag'], 'Durum', ['', 'sag']]}
        bos={v.borclar.length ? 'Bu filtrede kayıt yok.' : 'Bu dönem için borç yok. “Dönem borçlandır” ile başlayın.'}
        satirlar={gorunen.map((b) => [
          <strong>{daireAd(b)}</strong>,
          b.sakin || <span className="soluk">Boş</span>,
          <>{b.aciklama}{b.bildirim_notu && b.durum === 'bildirildi' && <div className="soluk kucuk">“{b.bildirim_notu}”</div>}</>,
          b.durum === 'odendi' ? <span className="soluk">{tarihKisa(b.odeme_tarih)} ödendi</span> : tarihKisa(b.son_odeme),
          <>{para(b.durum === 'odendi' ? b.odenen : b.tutar + b.gecikme)}{b.gecikme > 0 && <div className="soluk kucuk">{para(b.gecikme)} zam</div>}</>,
          <Kase durum={borcDurumu(b)} />,
          <div className="islem">
            {b.durum === 'odendi' ? (
              <>
                <button type="button" className="dugme kucuk" onClick={() => makbuz(b)}>Makbuz</button>
                <button type="button" className="dugme kucuk" onClick={async () => { if (await onay(`${daireAd(b)} — ${b.aciklama} ödemesi geri alınsın mı? Kasadaki gelir satırı da silinir.`, 'Geri al')) yap(() => api(`/borclar/${b.id}/geri-al`, {}), 'Ödeme geri alındı'); }}>Geri al</button>
              </>
            ) : (
              <>
                <button type="button" className="dugme kucuk ana" onClick={() => odemeAl(b)}>{b.durum === 'bildirildi' ? 'Onayla' : 'Ödeme al'}</button>
                {b.durum === 'bildirildi' && <button type="button" className="dugme kucuk" onClick={() => yap(() => api(`/borclar/${b.id}/reddet`, {}), 'Bildirim reddedildi')}>Reddet</button>}
                <button type="button" className="dugme kucuk" onClick={async () => { if (await onay(`${daireAd(b)} — ${b.aciklama} borcu silinsin mi?`, 'Sil')) yap(() => api(`/borclar/${b.id}`, undefined, 'DELETE'), 'Borç silindi'); }}>Sil</button>
              </>
            )}
          </div>,
        ])} />
    </>
  );
}

function AidatSakin({ D }: SayfaProps) {
  const { veri: v, hata } = useVeri<{ borclar: Borc[] }>('/borclar');
  const s = D.site;
  if (hata) return <><SayfaBasi ad="Aidat" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="Aidat" alt="Yükleniyor…" />;
  const acik = v.borclar.filter((b) => b.durum !== 'odendi').reverse();
  const odenen = v.borclar.filter((b) => b.durum === 'odendi');
  const toplam = acik.reduce((t, b) => t + b.tutar + b.gecikme, 0);
  const bildirForm = (b: Borc) => formPencere('Ödeme bildir', [{
    ad: 'notu', etiket: `${b.aciklama} · ${para(b.tutar + b.gecikme)}`, tip: 'textarea', satir: 3, ornek: 'Örnek: Bugün 14.20’de havale yaptım.',
    ipucu: 'Ödemeyi yaptıktan sonra bildirin. Yönetici hesabı kontrol edip onayladığında borcunuz kapanır.',
  }], async (f) => { await api(`/borclar/${b.id}/bildir`, f); bildir('Bildiriminiz yöneticiye iletildi'); }, { dugmeMetni: 'Bildir' });
  return (
    <>
      <SayfaBasi ad="Aidat" alt={`${daireAd(D.ben)} borç ve ödeme geçmişi`} />
      <Serit ogeler={[
        ['Güncel borç', para(toplam), acik.length ? `${acik.length} kalem` : 'borcunuz yok', toplam > 0 ? 'kotu' : 'iyi'],
        ['Aylık aidat', para(v.borclar.find((b) => b.tur === 'aidat')?.tutar ?? s.aidat), `her ayın ${s.sonOdemeGunu}. gününe kadar`],
        s.gecikmeOrani ? ['Gecikme zammı', `%${s.gecikmeOrani}`, 'aylık'] : null,
      ]} />
      <div className="iki">
        <Bolum baslik="Ödenecekler">
          <Tablo basliklar={['Açıklama', 'Son ödeme', ['Tutar', 'sag'], 'Durum', ['', 'sag']]} bos="Ödenmemiş borcunuz yok."
            satirlar={acik.map((b) => [
              <strong>{b.aciklama}</strong>, tarih(b.son_odeme),
              <>{para(b.tutar + b.gecikme)}{b.gecikme > 0 && <div className="soluk kucuk">{para(b.gecikme)} zam dahil</div>}</>,
              <Kase durum={borcDurumu(b)} />,
              <div className="islem">{b.durum === 'odenmedi'
                ? <button type="button" className="dugme kucuk ana" onClick={() => bildirForm(b)}>Ödeme bildir</button>
                : <span className="soluk kucuk">Yönetici onayı bekleniyor</span>}</div>,
            ])} />
        </Bolum>
        <Bolum baslik="Nereye Ödenir?">
          {s.iban || s.bankaAdi ? (
            <dl className="bilgi">
              {s.bankaAdi && <><dt>Banka</dt><dd>{s.bankaAdi}</dd></>}
              {s.hesapSahibi && <><dt>Hesap</dt><dd>{s.hesapSahibi}</dd></>}
              {s.iban && <><dt>IBAN</dt><dd className="sayi" style={{ whiteSpace: 'normal' }}>{s.iban}</dd></>}
              <dt>Açıklama</dt><dd>{daireAd(D.ben)} aidat</dd>
            </dl>
          ) : <Bos>Yönetim henüz banka bilgisi girmedi. Ödemenizi yöneticiye elden yapabilirsiniz.</Bos>}
        </Bolum>
      </div>
      <Bolum baslik="Ödeme Geçmişi">
        <Tablo basliklar={['Açıklama', 'Ödeme tarihi', 'Yöntem', ['Tutar', 'sag'], ['', 'sag']]} bos="Henüz ödeme kaydı yok."
          satirlar={odenen.map((b) => [
            b.aciklama, tarih(b.odeme_tarih), YONTEM_ADI[b.odeme_yontemi || ''] || '—', para(b.odenen),
            <div className="islem"><button type="button" className="dugme kucuk" onClick={() => makbuz({ ...b, sakin: D.ben.ad })}>Makbuz</button></div>,
          ])} />
      </Bolum>
    </>
  );
}
