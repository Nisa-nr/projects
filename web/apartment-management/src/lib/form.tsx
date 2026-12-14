// alan listesi verince formu kendisi çiziyor, hata olursa formun altında yazıyor
// formPencere: formu popup olarak açıyor, kaydedince kapatıp sayfayı yeniliyor
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { pencere, yenile, useSurum } from './katman';
import { api, resimOku } from './temel';

export interface Alan {
  ad: string; etiket: string;
  tip?: 'text' | 'password' | 'number' | 'date' | 'tel' | 'select' | 'textarea' | 'checkbox' | 'resim';
  secenekler?: [string | number, string][];
  gerekli?: boolean; ipucu?: string; yarim?: boolean; min?: number | string; max?: number | string; adim?: number | string;
  ornek?: string; oto?: string; satir?: number; varsayilan?: unknown;
}
export type Degerler = Record<string, any>;

function AlanOgesi({ a, deger }: { a: Alan; deger?: Degerler }) {
  const v = deger?.[a.ad] ?? a.varsayilan ?? '';
  if (a.tip === 'checkbox') {
    return (
      <label className="onay">
        <input type="checkbox" name={a.ad} defaultChecked={!!v} />
        <span>{a.etiket}{a.ipucu && <small className="soluk"> — {a.ipucu}</small>}</span>
      </label>
    );
  }
  let girdi: ReactNode;
  if (a.tip === 'select') girdi = <select name={a.ad} defaultValue={String(v)} required={a.gerekli}>{a.secenekler!.map(([d, t]) => <option key={String(d)} value={d}>{t}</option>)}</select>;
  else if (a.tip === 'textarea') girdi = <textarea name={a.ad} rows={a.satir || 4} defaultValue={String(v)} placeholder={a.ornek} required={a.gerekli} />;
  else if (a.tip === 'resim') girdi = <input type="file" name={a.ad} accept="image/*" />;
  else girdi = <input type={a.tip || 'text'} name={a.ad} defaultValue={String(v)} min={a.min} max={a.max} step={a.adim} placeholder={a.ornek} autoComplete={a.oto || 'off'} required={a.gerekli} />;
  return (
    <label className={`alan${a.yarim ? ' yarim' : ''}`}>
      <span>{a.etiket}</span>
      {girdi}
      {a.ipucu && <small>{a.ipucu}</small>}
    </label>
  );
}

async function degerleriTopla(form: HTMLFormElement, alanlar: Alan[]) {
  const v: Degerler = {};
  for (const a of alanlar) {
    const g = form.elements.namedItem(a.ad) as HTMLInputElement;
    if (a.tip === 'checkbox') v[a.ad] = g.checked;
    else if (a.tip === 'resim') v[a.ad] = g.files?.[0] ? await resimOku(g.files[0]) : null;
    else if (a.tip === 'number') v[a.ad] = g.value === '' ? null : Number(g.value);
    else v[a.ad] = g.value.trim();
  }
  return v;
}

export function Form({ alanlar, deger, onKaydet, dugmeMetni = 'Kaydet', iptal, iptalMetni = 'Vazgeç', ek, onDegisim }: {
  alanlar: Alan[]; deger?: Degerler; onKaydet: (v: Degerler, form: HTMLFormElement) => Promise<unknown> | unknown;
  dugmeMetni?: string; iptal?: () => void; iptalMetni?: string; ek?: ReactNode; onDegisim?: (form: HTMLFormElement) => void;
}) {
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (ref.current && onDegisim) onDegisim(ref.current); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <form
      ref={ref}
      className="form"
      onInput={(e) => onDegisim?.(e.currentTarget)}
      onSubmit={async (e) => {
        e.preventDefault();
        const f = e.currentTarget;
        setHata(''); setMesgul(true);
        try { await onKaydet(await degerleriTopla(f, alanlar), f); }
        catch (err) { setHata((err as Error).message); }
        finally { setMesgul(false); }
      }}
    >
      {alanlar.map((a) => <AlanOgesi key={a.ad} a={a} deger={deger} />)}
      {ek}
      {hata && <p className="hata">{hata}</p>}
      <div className="form-alt">
        {iptal && <button type="button" className="dugme" onClick={iptal}>{iptalMetni}</button>}
        <button type="submit" className="dugme ana" disabled={mesgul}>{dugmeMetni}</button>
      </div>
    </form>
  );
}

export function formPencere(baslik: string, alanlar: Alan[], kaydet: (v: Degerler) => Promise<unknown>, sec: { dugmeMetni?: string; deger?: Degerler; genis?: boolean } = {}) {
  pencere({
    baslik, genis: sec.genis,
    icerik: (kapat) => (
      <Form alanlar={alanlar} deger={sec.deger} dugmeMetni={sec.dugmeMetni} iptal={kapat}
        onKaydet={async (v) => { await kaydet(v); kapat(); await yenile(); }} />
    ),
  });
}

// sayfanın verisini çekiyor, bir işlem yapınca tekrar çekiyor
export function useVeri<T = any>(yol: string | null) {
  const surum = useSurum();
  const [durum, setDurum] = useState<{ veri: T | null; hata: string; yol: string | null }>({ veri: null, hata: '', yol: null });
  useEffect(() => {
    if (!yol) return;
    let iptal = false;
    api<T>(yol).then((v) => { if (!iptal) setDurum({ veri: v, hata: '', yol }); }).catch((e) => { if (!iptal) setDurum((d) => ({ ...d, hata: e.message, yol })); });
    return () => { iptal = true; };
  }, [yol, surum]);
  return { veri: durum.veri, hata: durum.hata };
}
