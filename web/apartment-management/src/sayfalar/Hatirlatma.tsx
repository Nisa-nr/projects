// whatsapp hatırlatma sayfası. ai varsa mesajı o yazıyor, yoksa hazır mesaj seçiliyor
// gönder e basınca kişiye özel mesajla whatsapp açılıyor
import { useEffect, useRef, useState } from 'react';
import type { SayfaProps } from '../App';
import { Bolum, Ikon, Kase, SayfaBasi, Sekmeler, Serit, Tablo } from '../bilesenler/ortak';
import { useVeri } from '../lib/form';
import { bildir, yap, yenile } from '../lib/katman';
import { api, daireAd, para, paraKisa, tarih, tarihKisa } from '../lib/temel';

// ai yokken kullanılan hazır mesajlar
const HAZIR_MESAJLAR: Record<string, string> = {
  nazik: 'Merhaba {ad}, umarız iyisinizdir. {apartman} yönetimi olarak küçük bir hatırlatma: {daire} için {donem} aidatınız {tutar}, son ödeme tarihi {son_odeme}. {odeme_bilgisi}Ödediyseniz bu mesajı dikkate almayın. Teşekkür ederiz.',
  resmi: 'Sayın {ad}, {daire} dairesine ait {donem} aidat borcu {tutar} tutarındadır. Son ödeme tarihi {son_odeme}. {odeme_bilgisi}Bilgilerinize sunarız. {apartman} Yönetimi',
  gecikme: 'Merhaba {ad}, {daire} için {donem} aidatınızın son ödeme tarihi ({son_odeme}) geçmiştir. Güncel borcunuz {tutar}. Gecikme zammı uygulanmaması için ödemenizi en kısa sürede yapmanızı rica ederiz. {odeme_bilgisi}{apartman} Yönetimi',
  bayram: 'Merhaba {ad}, {apartman} yönetimi olarak bayramınızı kutlar, sağlıklı ve mutlu günler dileriz. Bu vesileyle hatırlatmak isteriz: {daire} için {donem} aidatınız {tutar}, son ödeme tarihi {son_odeme}. {odeme_bilgisi}İyi bayramlar!',
};
const TON_ADI: Record<string, string> = { nazik: 'Nazik', resmi: 'Resmi', gecikme: 'Gecikme uyarısı', bayram: 'Bayram tebrikli' };

export function Hatirlatma({ D }: SayfaProps) {
  const [hedef, setHedef] = useState<'borclu' | 'herkes'>('borclu');
  const { veri: v, hata } = useVeri<any>(`/hatirlatma?hedef=${hedef}`);
  const [sablon, setSablon] = useState('');
  const [ton, setTon] = useState('nazik');
  const [ek, setEk] = useState('');
  const [yaziyor, setYaziyor] = useState(false);
  const ilkYukleme = useRef(true);
  useEffect(() => { if (v && ilkYukleme.current) { setSablon(v.sablon); ilkYukleme.current = false; } }, [v]);
  if (hata) return <><SayfaBasi ad="WhatsApp Hatırlatma" /><p className="hata">{hata}</p></>;
  if (!v) return <SayfaBasi ad="WhatsApp Hatırlatma" alt="Yükleniyor…" />;

  const s = D.site;
  const ornek = v.alicilar.find((k: any) => k.borclu) || v.alicilar[0];
  const onizleme = ornek
    ? sablon.replace(/\{ad\}/g, ornek.ad.split(/\s+/)[0]).replace(/\{daire\}/g, daireAd(ornek)).replace(/\{tutar\}/g, para(ornek.tutar || s.aidat))
      .replace(/\{son_odeme\}/g, tarih(ornek.son_odeme)).replace(/\{donem\}/g, ornek.donemMetni).replace(/\{apartman\}/g, s.ad)
      .replace(/\{odeme_bilgisi\}/g, s.iban ? `Ödeme için IBAN: ${s.iban}. ` : '')
    : 'Listede kimse yok.';
  const aiYaz = async () => {
    setYaziyor(true);
    try { const r = await api('/hatirlatma/ai', { ton, ek }); setSablon(r.sablon); bildir('AI mesajı yazdı; kontrol edip kaydedin'); }
    catch (e) { bildir((e as Error).message, true); }
    finally { setYaziyor(false); }
  };
  // whatsapp ı aç ve gönderildi olarak işaretle
  const gonder = (k: any) => {
    window.open(k.whatsapp, '_blank', 'noopener');
    api(`/hatirlatma/gonderildi/${k.id}`, {}).then(() => yenile()).catch((e) => bildir(e.message, true));
  };
  const gonderilebilir = v.alicilar.filter((k: any) => k.telefonGecerli && k.borclu);
  const kalan = gonderilebilir.filter((k: any) => !k.son_gonderim);
  const toplamBorc = v.alicilar.reduce((t: number, k: any) => t + k.tutar, 0);

  return (
    <>
      <SayfaBasi ad="WhatsApp Hatırlatma" alt={`Aidat ödeme gününü sakinlere WhatsApp’tan hatırlatın. ${v.ai ? 'Mesajı AI yazar' : 'Tona göre hazır mesaj seçin'}, siz kontrol edip gönderirsiniz.`}>
        {kalan[0] && <button type="button" className="dugme ana" onClick={() => gonder(kalan[0])}>Sıradakine gönder ({kalan.length} kaldı)</button>}
      </SayfaBasi>
      <Serit ogeler={[
        ['Hatırlatılacak', `${v.alicilar.filter((k: any) => k.borclu).length} kişi`, hedef === 'borclu' ? 'borcu olan sakinler' : `${v.alicilar.length} sakinden ödemeyenler`],
        ['Bu ay gönderilen', `${gonderilebilir.length - kalan.length} / ${gonderilebilir.length}`, 'WhatsApp mesajı'],
        ['Toplam borç', paraKisa(toplamBorc), 'listede görünenler', toplamBorc > 0 ? 'kotu' : ''],
        ['Son ödeme günü', `${s.sonOdemeGunu}.`, 'her ayın bu günü (Ayarlar’dan değişir)'],
      ]} />
      <Bolum baslik="Mesaj">
        <div className="eylemler" style={{ marginBottom: 12 }}>
          <select style={{ width: 'auto' }} aria-label="Ton" value={ton} onChange={(e) => setTon(e.target.value)}>
            {v.tonlar.map((t: string) => <option key={t} value={t}>{TON_ADI[t] || t}</option>)}
          </select>
          {v.ai ? (
            <>
              <input type="text" placeholder="Ek istek (isteğe bağlı): ör. asansör bakımına da değin" aria-label="Ek istek" style={{ flex: '1 1 240px', width: 'auto' }} value={ek} onChange={(e) => setEk(e.target.value)} />
              <button type="button" className="dugme ana" disabled={yaziyor} onClick={aiYaz}><Ikon ad="yildiz" />{yaziyor ? 'Yazılıyor…' : 'AI ile yaz'}</button>
            </>
          ) : (
            <button type="button" className="dugme" onClick={() => { setSablon(HAZIR_MESAJLAR[ton] || v.varsayilan); bildir('Hazır mesaj yüklendi; kontrol edip kaydedin'); }}>Hazır mesajı getir</button>
          )}
        </div>
        {!v.ai && <p className="soluk kucuk" style={{ margin: '0 0 12px' }}>AI bağlı değil; tona göre hazır mesajlar kullanılıyor. Proje klasörüne Claude API anahtarı (claude-anahtar.txt) eklendiğinde burada “AI ile yaz” düğmesi ve ek istek kutusu çıkar.</p>}
        <textarea rows={5} value={sablon} onChange={(e) => setSablon(e.target.value)} aria-label="Mesaj şablonu" />
        <p className="soluk kucuk" style={{ margin: '8px 0 0' }}>Kişiye göre doldurulan alanlar: {v.yerTutucular.map((x: string) => `{${x}}`).join('  ')}</p>
        <div className="cerceve kucuk" style={{ whiteSpace: 'pre-wrap', marginTop: 12, background: 'var(--vurgu-soluk)' }}>
          <strong>Önizleme{ornek ? ` (${ornek.ad})` : ''}: </strong>{onizleme}
        </div>
        <div className="form-alt" style={{ marginTop: 14 }}>
          <button type="button" className="dugme" onClick={() => setSablon(v.varsayilan)}>Hazır mesaja dön</button>
          <button type="button" className="dugme ana" onClick={() => yap(() => api('/hatirlatma/sablon', { sablon }, 'PUT'), 'Mesaj kaydedildi; liste güncellendi')}>Mesajı kaydet</button>
        </div>
      </Bolum>
      <Bolum baslik="Alıcılar" eylem={<Sekmeler secili={hedef} sec={setHedef} secenekler={[['borclu', 'Borcu olanlar'], ['herkes', 'Tüm sakinler']]} />}>
        <Tablo basliklar={['Daire', 'Sakin', 'Telefon', ['Borç', 'sag'], 'Son ödeme', 'Bu ay', ['', 'sag']]}
          bos={hedef === 'borclu' ? 'Borcu olan sakin yok.' : 'Kayıtlı sakin yok.'}
          satirlar={v.alicilar.map((k: any) => [
            <strong>{daireAd(k)}</strong>, k.ad, k.telefon || <span className="soluk">yok</span>,
            k.borclu ? para(k.tutar) : <span className="soluk">—</span>,
            <>{tarihKisa(k.son_odeme)}{k.gecikti && <div className="kucuk" style={{ color: 'var(--kotu)' }}>gecikti</div>}</>,
            !k.borclu ? <Kase durum="iyi" metin="Ödedi" /> : k.son_gonderim ? <Kase durum="vurgu" metin="Gönderildi" /> : <Kase durum="notr" metin="Gönderilmedi" />,
            <div className="islem">
              {!k.borclu ? <span className="soluk kucuk">Hatırlatma gerekmez</span>
                : k.telefonGecerli ? <button type="button" className={`dugme kucuk${k.son_gonderim ? '' : ' ana'}`} onClick={() => gonder(k)}>{k.son_gonderim ? 'Tekrar gönder' : 'Gönder'}</button>
                  : <span className="soluk kucuk">Telefon eksik</span>}
            </div>,
          ])} />
      </Bolum>
      <p className="soluk kucuk">WhatsApp her kişi için mesajı hazır açar; “Gönder”e basmanız yeterli. Toplu ve tamamen otomatik gönderim için ücretli WhatsApp Business API gerekir.</p>
    </>
  );
}
