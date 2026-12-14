// birkaç sayfada kullanılan popup pencereler
import { useState } from 'react';
import { Form, formPencere, useVeri } from '../lib/form';
import { bildir, onay, pencere, yap, yenile } from '../lib/katman';
import { ROL_ADI, TIP_ADI, YONTEM_ADI, api, daireAd, ortam, para, tarih } from '../lib/temel';
import type { Borc, DaireOzeti } from '../types';
import { Bos, Kase } from './ortak';

// --- aidat ---
export function odemeAl(b: Borc) {
  formPencere(`Ödeme al — ${daireAd(b)}`, [
    { ad: 'yontem', etiket: `${b.aciklama} · ${para(b.tutar)}`, tip: 'select', secenekler: Object.entries(YONTEM_ADI), varsayilan: b.durum === 'bildirildi' ? 'havale' : 'nakit' },
    ...(b.gecikme > 0 ? [{ ad: 'gecikmeAl', tip: 'checkbox' as const, etiket: `Gecikme zammını da tahsil et (${para(b.gecikme)})`, varsayilan: true }] : []),
  ], async (v) => { await api(`/borclar/${b.id}/ode`, v); bildir('Ödeme kaydedildi'); }, { dugmeMetni: 'Ödendi olarak kaydet' });
}

export function makbuz(b: Borc) {
  const s = ortam.site!;
  pencere({
    baslik: 'Makbuz', genis: true,
    icerik: () => (
      <div>
        <div className="makbuz">
          <div className="ust">
            <div><h3>{s.ad}</h3><div className="kucuk">{s.adres}</div></div>
            <div style={{ textAlign: 'right' }}><strong>TAHSİLAT MAKBUZU</strong><div className="sayi">No: {String(b.id).padStart(6, '0')}</div><div className="kucuk">{tarih(b.odeme_tarih)}</div></div>
          </div>
          <dl className="bilgi">
            <dt>Daire</dt><dd>{daireAd(b)}</dd>
            {b.sakin && <><dt>Sakin</dt><dd>{b.sakin}</dd></>}
            <dt>Ödeme</dt><dd>{YONTEM_ADI[b.odeme_yontemi || ''] || '—'}</dd>
          </dl>
          <table><tbody>
            <tr><td>{b.aciklama}</td><td>{para(b.tutar)}</td></tr>
            {b.gecikme > 0 && <tr><td>Gecikme zammı</td><td>{para(b.gecikme)}</td></tr>}
            <tr className="toplam"><td>Toplam</td><td>{para(b.odenen)}</td></tr>
          </tbody></table>
          <div className="imza">Bu makbuz apartman yönetimi tarafından düzenlenmiştir.</div>
          <span className="kase">Ödendi</span>
        </div>
        <div className="form-alt yazdirma-yok" style={{ marginTop: 14 }}>
          <button type="button" className="dugme ana" onClick={() => window.print()}>Yazdır / PDF</button>
        </div>
      </div>
    ),
  });
}

// --- kişiler ---
export function parolaGoster(r: { kullaniciAdi: string; parola: string }, yeni?: boolean) {
  pencere({
    baslik: yeni ? 'Hesap oluşturuldu' : 'Parola sıfırlandı',
    icerik: () => (
      <>
        <p>Bu bilgileri ilgili kişiye iletin. Geçici parola güvenlik nedeniyle bir daha gösterilmez; kişi ilk girişten sonra Hesabım sayfasından değiştirebilir.</p>
        <div className="cerceve"><dl className="bilgi"><dt>Kullanıcı adı</dt><dd className="sayi">{r.kullaniciAdi}</dd><dt>Geçici parola</dt><dd className="sayi" style={{ fontSize: 20 }}>{r.parola}</dd></dl></div>
      </>
    ),
  });
}

export async function kisiFormu(kisi?: any, varsayilan: Record<string, unknown> = {}) {
  const { daireler } = await api<{ daireler: DaireOzeti[] }>('/daireler');
  formPencere(kisi ? `${kisi.ad} — düzenle` : 'Kişi ekle', [
    { ad: 'ad', etiket: 'Ad soyad', gerekli: true, yarim: true },
    ...(!kisi ? [{ ad: 'kullanici_adi', etiket: 'Kullanıcı adı', gerekli: true, yarim: true, ornek: 'ayse.yilmaz', ipucu: 'Girişte kullanılır.' }] : []),
    { ad: 'rol', etiket: 'Rol', tip: 'select', yarim: true, secenekler: [['sakin', 'Sakin'], ['gorevli', 'Görevli'], ['yonetici', 'Yönetici']] },
    { ad: 'daire_id', etiket: 'Daire', tip: 'select', yarim: true, secenekler: [['', '— (görevli için boş)'], ...daireler.map((d) => [d.id, daireAd(d)] as [number, string])] },
    { ad: 'sakin_tipi', etiket: 'Oturma şekli', tip: 'select', yarim: true, secenekler: Object.entries(TIP_ADI) },
    { ad: 'telefon', etiket: 'Telefon', tip: 'tel', yarim: true },
    { ad: 'plaka', etiket: 'Araç plakası', yarim: true },
  ], async (v) => {
    if (kisi) { await api(`/kullanicilar/${kisi.id}`, v, 'PUT'); bildir('Kişi güncellendi'); }
    else parolaGoster(await api('/kullanicilar', v), true);
  }, { deger: kisi ? { ...kisi, daire_id: kisi.daire_id ?? '', sakin_tipi: kisi.sakin_tipi || 'ev_sahibi' } : { rol: 'sakin', sakin_tipi: 'ev_sahibi', daire_id: '', ...varsayilan } });
}

export function kisiPenceresi(k: any) {
  const ben = ortam.benId;
  pencere({
    baslik: k.ad,
    icerik: (kapat) => (
      <>
        <dl className="bilgi">
          <dt>Rol</dt><dd>{ROL_ADI[k.rol]}{k.sakin_tipi ? ` · ${TIP_ADI[k.sakin_tipi]}` : ''}</dd>
          <dt>Kullanıcı adı</dt><dd className="sayi">{k.kullanici_adi}</dd>
          <dt>Telefon</dt><dd>{k.telefon || '—'}</dd>
          <dt>Plaka</dt><dd>{k.plaka || '—'}</dd>
        </dl>
        <div className="eylemler" style={{ marginTop: 18 }}>
          <button type="button" className="dugme" onClick={() => { kapat(); kisiFormu(k); }}>Düzenle</button>
          <button type="button" className="dugme" onClick={async () => {
            if (!await onay(`${k.ad} için yeni bir geçici parola üretilsin mi? Eski parolası geçersiz olur.`, 'Sıfırla')) return;
            try { const r = await api(`/kullanicilar/${k.id}/parola`, {}); kapat(); parolaGoster(r); } catch (e) { bildir((e as Error).message, true); }
          }}>Parola sıfırla</button>
          {k.id !== ben && (
            <button type="button" className="dugme ana" onClick={async () => {
              try { await api(`/taklit/${k.id}`, {}); kapat(); location.hash = '#/pano'; await yenile(); } catch (e) { bildir((e as Error).message, true); }
            }}>Bu kişi olarak görüntüle</button>
          )}
          {k.id !== ben && (
            <button type="button" className="dugme tehlike" onClick={async () => {
              if (await onay(`${k.ad} hesabı silinsin mi? Kişi artık giriş yapamaz.`, 'Sil')) { kapat(); yap(() => api(`/kullanicilar/${k.id}`, undefined, 'DELETE'), 'Hesap silindi'); }
            }}>Sil</button>
          )}
        </div>
        {k.id !== ben && <p className="soluk kucuk" style={{ marginTop: 12 }}>“Bu kişi olarak görüntüle” ile siteyi onun gözünden görür, sorununu yerinde inceleyebilirsiniz.</p>}
      </>
    ),
  });
}

// --- daireler ---
export function daireDuzenle(d: DaireOzeti) {
  formPencere(`${daireAd(d)} — düzenle`, [
    { ad: 'tip', etiket: 'Tip', tip: 'select', yarim: true, secenekler: [['konut', 'Konut'], ['isyeri', 'İş yeri / dükkân']] },
    { ad: 'ozel_aidat', etiket: 'Özel aidat', tip: 'number', min: 0, adim: 0.01, yarim: true, ipucu: `Boş bırakılırsa genel tutar geçerli: ${para(ortam.site!.aidat)}` },
    { ad: 'notu', etiket: 'Not', tip: 'textarea', satir: 2 },
  ], async (v) => { await api(`/daireler/${d.id}`, v, 'PUT'); bildir('Daire güncellendi'); }, { deger: { tip: d.tip, ozel_aidat: d.ozel_aidat ?? '', notu: d.notu || '' } });
}
export function daireDetay(d: DaireOzeti) {
  pencere({
    baslik: daireAd(d),
    icerik: (kapat) => (
      <>
        <dl className="bilgi">
          <dt>Kat</dt><dd>{d.kat}</dd>
          <dt>Tip</dt><dd>{d.tip === 'isyeri' ? 'İş yeri' : 'Konut'}</dd>
          <dt>Aidat</dt><dd>{para(d.aidat)}{d.ozel_aidat != null ? ' (özel)' : ''}</dd>
          <dt>Borç</dt><dd>{para(d.borc)} <Kase durum={d.durum} /></dd>
          {d.notu && <><dt>Not</dt><dd>{d.notu}</dd></>}
        </dl>
        <h2 style={{ margin: '18px 0 8px' }}>Sakinler</h2>
        {d.sakinler.length ? (
          <ul className="kayitlar">
            {d.sakinler.map((s) => (
              <li key={s.id}>
                <div className="govde"><strong>{s.ad}</strong><div className="soluk kucuk">{[TIP_ADI[s.sakin_tipi || ''], s.telefon, s.plaka].filter(Boolean).join(' · ')}</div></div>
                <div className="sag"><button type="button" className="dugme kucuk" onClick={() => { kapat(); kisiPenceresi(s); }}>Aç</button></div>
              </li>
            ))}
          </ul>
        ) : <Bos>Bu dairede kayıtlı kimse yok.</Bos>}
        <div className="eylemler" style={{ marginTop: 16 }}>
          <button type="button" className="dugme ana" onClick={() => { kapat(); kisiFormu(null, { daire_id: d.id }); }}>Sakin ekle</button>
          <button type="button" className="dugme" onClick={() => { kapat(); daireDuzenle(d); }}>Daireyi düzenle</button>
        </div>
      </>
    ),
  });
}

// --- talep detayı ---
function TalepDetay({ id, gorevliler, kapat, rol }: { id: number; gorevliler: { id: number; ad: string }[]; kapat: () => void; rol: string }) {
  const { veri: t, hata } = useVeri<any>(`/talepler/${id}`);
  const [gorevli, setGorevli] = useState<string>('');
  if (hata) return <p className="hata">{hata}</p>;
  if (!t) return <p className="soluk">Yükleniyor…</p>;
  const yetkili = rol === 'yonetici' || rol === 'gorevli';
  const islem = (fn: () => Promise<unknown>, mesaj: string) => yap(fn, mesaj);
  const secilenGorevli = gorevli || String(t.atanan_id || gorevliler[0]?.id || '');
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', flexWrap: 'wrap' }}>
        <h3 style={{ fontSize: 22 }}>{t.baslik}</h3><Kase durum={t.durum} />
      </div>
      <dl className="bilgi" style={{ margin: '12px 0' }}>
        <dt>Yer</dt><dd>{daireAd(t)}</dd>
        <dt>Kategori</dt><dd>{t.kategori}</dd>
        <dt>Açan</dt><dd>{t.acan || '—'}{yetkili && t.acan_telefon ? ` · ${t.acan_telefon}` : ''}</dd>
        <dt>Açılış</dt><dd>{tarih(t.tarih)}</dd>
        <dt>Görevli</dt><dd>{t.atanan || 'Henüz atanmadı'}</dd>
        {t.kapanis && <><dt>Kapanış</dt><dd>{tarih(t.kapanis)}</dd></>}
      </dl>
      <p style={{ whiteSpace: 'pre-wrap' }}>{t.aciklama}</p>
      {t.foto && <img className="foto" src={t.foto} alt="Talep fotoğrafı" />}
      {yetkili && (
        <div className="eylemler" style={{ margin: '14px 0' }}>
          {rol === 'yonetici' && gorevliler.length > 0 && (
            <>
              <select style={{ width: 'auto' }} aria-label="Görevli" value={secilenGorevli} onChange={(e) => setGorevli(e.target.value)}>
                {gorevliler.map((g) => <option key={g.id} value={g.id}>{g.ad}</option>)}
              </select>
              <button type="button" className="dugme kucuk" onClick={() => islem(() => api(`/talepler/${id}/ata`, { gorevli_id: Number(secilenGorevli) }), 'Görevli atandı')}>{t.atanan_id ? 'Görevliyi değiştir' : 'Görevlendir'}</button>
            </>
          )}
          {rol === 'yonetici' && !gorevliler.length && <span className="soluk kucuk">Atama için önce Daireler sayfasından bir görevli hesabı ekleyin.</span>}
          {t.durum !== 'cozuldu' && <button type="button" className="dugme kucuk ana" onClick={() => islem(() => api(`/talepler/${id}/durum`, { durum: 'cozuldu' }), 'Talep kapatıldı')}>Çözüldü</button>}
          {t.durum === 'cozuldu' && <button type="button" className="dugme kucuk" onClick={() => islem(() => api(`/talepler/${id}/durum`, { durum: t.atanan_id ? 'atandi' : 'acik' }), 'Talep yeniden açıldı')}>Yeniden aç</button>}
          {rol === 'yonetici' && <button type="button" className="dugme kucuk tehlike" onClick={async () => { if (await onay('Bu talep ve notları silinsin mi?', 'Sil')) { kapat(); yap(() => api(`/talepler/${id}`, undefined, 'DELETE'), 'Talep silindi'); } }}>Sil</button>}
        </div>
      )}
      <h2 style={{ marginTop: 18 }}>Geçmiş</h2>
      {t.notlar.length ? (
        <ul className="akis">{t.notlar.map((n: any) => <li key={n.id}><small>{n.yazan || 'Silinmiş kullanıcı'}{n.rol ? ` (${ROL_ADI[n.rol]})` : ''} · {tarih(n.tarih)}</small>{n.metin}</li>)}</ul>
      ) : <p className="soluk" style={{ margin: '10px 0' }}>Henüz not yok.</p>}
      <Form key={t.notlar.length} alanlar={[{ ad: 'metin', etiket: 'Not ekle', tip: 'textarea', satir: 2, gerekli: true }]} dugmeMetni="Notu ekle"
        onKaydet={async (v, f) => { await api(`/talepler/${id}/not`, v); f.reset(); bildir('Not eklendi'); await yenile(); }} />
    </>
  );
}
export function talepDetay(id: number, gorevliler: { id: number; ad: string }[], rol: string) {
  pencere({ baslik: `Talep #${id}`, genis: true, icerik: (kapat) => <TalepDetay id={id} gorevliler={gorevliler} kapat={kapat} rol={rol} /> });
}
