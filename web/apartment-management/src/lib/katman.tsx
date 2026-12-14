// bildirimler, popup pencereler ve sayfa yenileme burada
// kullanımı: bildir('Kaydedildi'), pencere({...}), onay('Silinsin mi?')
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';

// basit bir state deposu
function depoOlustur<T>(baslangic: T) {
  let deger = baslangic;
  const dinleyiciler = new Set<() => void>();
  return {
    al: () => deger,
    ayarla: (fn: (eski: T) => T) => { deger = fn(deger); dinleyiciler.forEach((d) => d()); },
    abone: (d: () => void) => { dinleyiciler.add(d); return () => { dinleyiciler.delete(d); }; },
  };
}
type Depo<T> = ReturnType<typeof depoOlustur<T>>;
const useDepo = <T,>(d: Depo<T>) => useSyncExternalStore(d.abone, d.al, d.al);

// --- yenile: işlemden sonra sayfadaki verileri tekrar çekiyor ---
const surumDepo = depoOlustur(0);
export const useSurum = () => useDepo(surumDepo);
export const uygulama = { durumYenile: async () => {} };   // App.tsx içinde dolduruluyor
export async function yenile() {
  await uygulama.durumYenile();
  surumDepo.ayarla((n) => n + 1);
}

// --- bildirimler ---
const bildirimDepo = depoOlustur<{ id: number; metin: string; kotu?: boolean }[]>([]);
let bildirimNo = 0;
export function bildir(metin: string, kotu?: boolean) {
  const id = ++bildirimNo;
  bildirimDepo.ayarla((l) => [...l, { id, metin, kotu }]);
  setTimeout(() => bildirimDepo.ayarla((l) => l.filter((b) => b.id !== id)), kotu ? 5000 : 2600);
}
// işlemi yapıyor, hata varsa gösteriyor, yoksa mesaj verip yeniliyor
export async function yap(islem: () => Promise<unknown>, mesaj?: string) {
  try { await islem(); if (mesaj) bildir(mesaj); await yenile(); }
  catch (e) { bildir((e as Error).message, true); }
}

// --- popup pencereler ---
interface Pencere { id: number; baslik: string; genis?: boolean; icerik: (kapat: () => void) => ReactNode }
const pencereDepo = depoOlustur<Pencere[]>([]);
const kapanisFn = new Map<number, () => void>();
let pencereNo = 0;
function pencereKapat(id: number) {
  pencereDepo.ayarla((l) => l.filter((p) => p.id !== id));
  kapanisFn.get(id)?.();
  kapanisFn.delete(id);
}
// pencere açıp kapatma fonksiyonunu döndürüyor
export function pencere(t: { baslik: string; genis?: boolean; icerik: (kapat: () => void) => ReactNode; kapaninca?: () => void }) {
  const id = ++pencereNo;
  if (t.kapaninca) kapanisFn.set(id, t.kapaninca);
  pencereDepo.ayarla((l) => [...l, { id, baslik: t.baslik, genis: t.genis, icerik: t.icerik }]);
  return () => pencereKapat(id);
}
export function onay(metin: string, dugmeMetni = 'Evet', tehlike = true): Promise<boolean> {
  return new Promise((coz) => {
    let sonuc = false;
    pencere({
      baslik: 'Emin misiniz?',
      kapaninca: () => coz(sonuc),
      icerik: (kapat) => (
        <>
          <p>{metin}</p>
          <div className="form-alt">
            <button type="button" className="dugme" onClick={kapat}>Vazgeç</button>
            <button type="button" className={`dugme ${tehlike ? 'tehlike' : 'ana'}`} onClick={() => { sonuc = true; kapat(); }}>{dugmeMetni}</button>
          </div>
        </>
      ),
    });
  });
}

// <dialog> kullandık, esc ile kapanıyor
function PencereKutusu({ p }: { p: Pencere }) {
  const ref = useRef<HTMLDialogElement>(null);
  const kapat = () => pencereKapat(p.id);
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  return (
    <dialog ref={ref} className={`kutu${p.genis ? ' genis' : ''}`} onCancel={(e) => { e.preventDefault(); kapat(); }}>
      <header>
        <h2>{p.baslik}</h2>
        <button type="button" className="kapat" aria-label="Kapat" onClick={kapat}>×</button>
      </header>
      <div className="kutu-govde">{p.icerik(kapat)}</div>
    </dialog>
  );
}

export function Katmanlar() {
  const bildirimler = useDepo(bildirimDepo);
  const pencereler = useDepo(pencereDepo);
  return (
    <>
      {pencereler.map((p) => <PencereKutusu key={p.id} p={p} />)}
      <div id="bildirim" role="status" aria-live="polite">
        {bildirimler.map((b) => <div key={b.id} className={b.kotu ? 'kotu' : undefined}>{b.metin}</div>)}
      </div>
    </>
  );
}
