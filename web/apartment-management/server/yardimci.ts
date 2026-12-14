// yardımcı fonksiyonlar: tarih, kontrol, şifre, whatsapp linki
import crypto from 'node:crypto';
import os from 'node:os';

export class Hata extends Error {
  kod: number;
  constructor(mesaj: string, kod = 400) { super(mesaj); this.kod = kod; }
}

// --- tarih ---
export const pad = (n: number) => String(n).padStart(2, '0');
export const tarihStr = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const bugun = () => tarihStr(new Date());
export const simdi = () => { const d = new Date(); return `${tarihStr(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`; };
export const gunEkle = (n: number) => { const d = new Date(); d.setDate(d.getDate() + n); return tarihStr(d); };
export const donemEkle = (n: number) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + n); return tarihStr(d).slice(0, 7); };
export const yuvarla = (n: number) => Math.round(n * 100) / 100;
export const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
export const donemAdi = (donem: string) => `${AYLAR[Number(donem.slice(5)) - 1]} ${donem.slice(0, 4)}`;
export const tarihYaz = (s: string) => `${Number(s.slice(8, 10))} ${AYLAR[Number(s.slice(5, 7)) - 1]} ${s.slice(0, 4)}`;

// --- form kontrolleri ---
export const metin = (v: unknown, ad: string, { bos = false, max = 200 } = {}) => {
  const s = String(v ?? '').trim();
  if (!s && !bos) throw new Hata(`${ad} boş bırakılamaz`);
  if (s.length > max) throw new Hata(`${ad} en fazla ${max} karakter olabilir`);
  return s;
};
export const sayi = (v: unknown, ad: string, { min = 0, max = 1e9, tam = false } = {}) => {
  const n = Number(v);
  if (v === '' || v == null || !Number.isFinite(n) || n < min || n > max || (tam && !Number.isInteger(n)))
    throw new Hata(`${ad} geçersiz (${min}–${max} arası olmalı)`);
  return n;
};
export const tarihDogrula = (v: unknown, ad: string) => {
  const s = String(v ?? '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s) || Number.isNaN(Date.parse(s))) throw new Hata(`${ad} geçersiz`);
  return s;
};
export const donemDogrula = (v: unknown) => {
  const s = String(v ?? '');
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(s)) throw new Hata('Dönem geçersiz');
  return s;
};
export const gorsel = (v: unknown) => {
  if (!v) return null;
  if (typeof v !== 'string' || v.length > 1.5e6 || !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v))
    throw new Hata('Görsel geçersiz ya da çok büyük');
  return v;
};
export const liste = (v: unknown, ad: string) => {
  if (!Array.isArray(v)) throw new Hata(`${ad} geçersiz`);
  const l = [...new Set(v.map((x) => String(x).trim()).filter(Boolean))];
  if (!l.length || l.length > 30 || l.some((x) => x.length > 40)) throw new Hata(`${ad}: 1–30 satır, her biri en fazla 40 karakter olmalı`);
  return l;
};

// --- şifreler scrypt ile hashleniyor, düz hali kaydedilmiyor ---
export function parolaOzetle(parola: string, tuz = crypto.randomBytes(16).toString('hex')) {
  return { tuz, ozet: crypto.scryptSync(String(parola), tuz, 32).toString('hex') };
}
export const parolaDogru = (k: { parola_tuz: string; parola_ozet: string }, parola: unknown) =>
  crypto.timingSafeEqual(crypto.scryptSync(String(parola ?? ''), k.parola_tuz, 32), Buffer.from(k.parola_ozet, 'hex'));
export const parolaDogrula = (p: unknown) => {
  if (typeof p !== 'string' || p.length < 6 || p.length > 72) throw new Hata('Parola en az 6 karakter olmalı');
  return p;
};
export const kullaniciAdiDogrula = (v: unknown) => {
  const s = String(v ?? '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{2,24}$/.test(s)) throw new Hata('Kullanıcı adı 2–24 karakter olmalı; yalnızca harf (a-z), rakam, nokta, tire');
  return s;
};
export function geciciParola() {
  const harfler = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from({ length: 8 }, () => harfler[crypto.randomInt(harfler.length)]).join('');
}
export const ozetle = (s: string) => crypto.createHash('sha256').update(s).digest('hex');
export const rastgeleToken = () => crypto.randomBytes(32).toString('hex');

// --- whatsapp linki ---
// site mesajı kendisi atmıyor (onun için ücretli business api lazım), sadece
// mesajı hazır şekilde whatsapp ta açıyor, gönder e kullanıcı basıyor
export const waNumara = (tel: unknown) => {
  let n = String(tel || '').replace(/\D/g, '');
  if (n.startsWith('00')) n = n.slice(2);
  if (n.length === 11 && n[0] === '0') n = '90' + n.slice(1);      // 0532... -> 90532...
  else if (n.length === 10 && n[0] === '5') n = '90' + n;           // 532... -> 90532...
  return n.length >= 11 && n.length <= 15 ? n : null;
};
export const waLink = (tel: unknown, mesaj: string) => {
  const n = waNumara(tel);
  return n ? `https://wa.me/${n}?text=${encodeURIComponent(mesaj)}` : null;
};

// mesajdaki link localhost olursa telefonda açılmıyor, o yüzden wifi ip sini koyuyoruz
export function siteAdresi(host: string) {
  if (!/^(localhost|127\.|\[::1\])/i.test(host)) return `http://${host}`;
  const port = host.split(':').pop();
  const ag = Object.entries(os.networkInterfaces())
    .filter(([ad]) => !/virtual|vmware|vethernet|wsl|hyper-v|docker|loopback/i.test(ad))
    .flatMap(([, l]) => (l || []).filter((x) => x.family === 'IPv4' && !x.internal && !/^(0a:00:27|08:00:27|00:50:56|00:0c:29|00:15:5d)/i.test(x.mac)))
    .map((x) => x.address);
  return ag.length ? `http://${ag[0]}:${port}` : `http://${host}`;
}
