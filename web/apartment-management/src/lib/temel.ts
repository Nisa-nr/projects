// api isteği, para/tarih formatı gibi ortak şeyler
import type { Durum, Site } from '../types';

// site ayarları ve bugünün tarihi (App güncelliyor)
export const ortam: { site: Site | null; bugun: string; benId: number | null } = { site: null, bugun: new Date().toISOString().slice(0, 10), benId: null };
export function ortamAyarla(d: Durum) {
  ortam.site = d.site ?? null;
  ortam.benId = d.ben?.id ?? null;
  if (d.bugun) ortam.bugun = d.bugun;
}

// api isteği. sunucu GET dışındaki isteklerde json istiyor,
// o yüzden DELETE de bile boş {} gönderiyoruz
export async function api<T = any>(yol: string, govde?: unknown, metot?: string): Promise<T> {
  const yontem = metot || (govde !== undefined ? 'POST' : 'GET');
  const govdeli = yontem !== 'GET';
  const r = await fetch('/api' + yol, {
    method: yontem,
    headers: govdeli ? { 'content-type': 'application/json' } : {},
    body: govdeli ? JSON.stringify(govde ?? {}) : undefined,
    credentials: 'same-origin',
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && ortam.benId) location.reload(); // oturum düştüyse girişe at
    throw new Error(j.hata || 'Bir hata oluştu');
  }
  return j as T;
}

// --- format fonksiyonları ---
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const sayiBicim = new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const tamBicim = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 0 });
export const para = (n: number | null | undefined) => `${sayiBicim.format(n || 0)} ${ortam.site?.paraBirimi || '₺'}`;
export const paraKisa = (n: number | null | undefined) => `${tamBicim.format(n || 0)} ${ortam.site?.paraBirimi || '₺'}`;
export const tarih = (s: string | null | undefined) =>
  s ? `${Number(s.slice(8, 10))} ${AYLAR[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}${s.length > 10 ? ' · ' + s.slice(11, 16) : ''}` : '—';
export const tarihKisa = (s: string | null | undefined) => (s ? `${Number(s.slice(8, 10))} ${AYLAR[Number(s.slice(5, 7)) - 1].slice(0, 3)}` : '—');
export const donemAdi = (d: string) => `${AYLAR[Number(d.slice(5, 7)) - 1]} ${d.slice(0, 4)}`;
export const daireAd = (x: { blok?: string | null; no?: number | null } | null | undefined) =>
  x?.no == null ? 'Ortak alan' : (ortam.site?.bloklar?.length || 1) > 1 ? `${x.blok}-${x.no}` : `Daire ${x.no}`;
export const gunFarki = (s: string) => Math.round((Date.parse(s.slice(0, 10)) - Date.parse(ortam.bugun)) / 864e5);
export const ilkAd = (ad: string) => ad.split(/\s+/)[0];

export const ROL_ADI: Record<string, string> = { yonetici: 'Yönetici', sakin: 'Sakin', gorevli: 'Görevli' };
export const TIP_ADI: Record<string, string> = { ev_sahibi: 'Ev sahibi', kiraci: 'Kiracı' };
export const YONTEM_ADI: Record<string, string> = { nakit: 'Nakit', havale: 'Havale / EFT', kart: 'Kart' };
export const KASELER: Record<string, [string, string]> = {
  odendi: ['Ödendi', 'iyi'], bildirildi: ['Onay bekliyor', 'bekle'], odenmedi: ['Ödenmedi', 'notr'], gecikti: ['Gecikti', 'kotu'],
  acik: ['Açık', 'kotu'], atandi: ['İşlemde', 'bekle'], cozuldu: ['Çözüldü', 'iyi'],
};
export const borcDurumu = (b: { durum: string; gecikti?: boolean }) => (b.durum === 'odenmedi' && b.gecikti ? 'gecikti' : b.durum);
export const binaFotoAdresi = () => `/bina-foto?v=${ortam.site?.fotoSurum || 0}`;

// fotoğrafı göndermeden önce küçültüyoruz
export function resimOku(dosya: File, enBoy = 1100): Promise<string> {
  return new Promise((coz, red) => {
    const img = new Image();
    img.onload = () => {
      const o = Math.min(1, enBoy / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * o); c.height = Math.round(img.height * o);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      coz(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => red(new Error('Görsel okunamadı'));
    img.src = URL.createObjectURL(dosya);
  });
}

// ayarlardaki renk, açık renkse yazıyı koyu yapıyor
export function renkUygula(renk?: string) {
  if (!/^#[0-9a-f]{6}$/i.test(renk || '')) return;
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(renk!.slice(i, i + 2), 16));
  const kok = document.documentElement.style;
  kok.setProperty('--vurgu', renk!);
  kok.setProperty('--vurgu-ustu', (r * 299 + g * 587 + b * 114) / 1000 > 150 ? '#1b1a17' : '#fff');
}
export function temaOku(): 'acik' | 'koyu' { try { return (localStorage.getItem('tema') as 'koyu') || 'acik'; } catch { return 'acik'; } }
export function temaAyarla(t: 'acik' | 'koyu') {
  document.documentElement.dataset.tema = t;
  try { localStorage.setItem('tema', t); } catch { /* gizli sekmede hata verebiliyor */ }
}
