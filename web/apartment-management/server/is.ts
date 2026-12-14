// asıl hesaplamalar burada: ayarlar, daireler, aidat, borç vs.
import { veri, yeniId, type Borc, type Daire, type Kullanici } from './depo.ts';
import { Hata, bugun, donemAdi, donemEkle, metin, pad, sayi, yuvarla } from './yardimci.ts';

// --- ayarlar ---
export const VARSAYILAN = {
  ad: '', adres: '', yoneticiTelefon: '',
  bloklar: ['A'] as string[], katSayisi: 5, kattaDaire: 2,
  aidat: 750, sonOdemeGunu: 10, gecikmeOrani: 5, otomatikTahakkuk: true, paraBirimi: '₺',
  bankaAdi: '', hesapSahibi: '', iban: '',
  renk: '#8b5e3c',       // varsayılan renk (bronz)
  fotoSurum: 0,          // yeni foto yüklenince artıyor, tarayıcı eski fotoyu göstermesin diye
  aramadaGorunsun: true, // giriş sayfası google da çıksın mı
  seoAciklama: '',       // google açıklaması, boşsa otomatik
  moduller: { seffaflik: true, oylama: true, rezervasyon: true, kargo: true, kayit: true } as Record<string, boolean>,
  giderKategorileri: ['Personel', 'Elektrik', 'Su', 'Asansör', 'Temizlik', 'Bakım-Onarım', 'Bahçe', 'Sigorta', 'Diğer'],
  gelirKategorileri: ['Kira geliri', 'Bağış', 'Diğer'],
  talepKategorileri: ['Su tesisatı', 'Elektrik', 'Asansör', 'Temizlik', 'Gürültü', 'Otopark', 'Diğer'],
};
export type Ayarlar = typeof VARSAYILAN;

// null dönerse kurulum yapılmamış demek
export function ayarlar(): Ayarlar | null {
  const a = veri.site;
  return a ? { ...VARSAYILAN, ...a, moduller: { ...VARSAYILAN.moduller, ...(a.moduller || {}) } } as Ayarlar : null;
}
export const A = () => ayarlar()!;          // kurulum yapıldıysa kısaca bunu kullanıyoruz
export const ayarKaydet = (a: Ayarlar) => { veri.site = a; };
export const modul = (ad: string, k: Kullanici) => {
  if (k.rol !== 'yonetici' && !A().moduller[ad]) throw new Hata('Bu bölüm yönetici tarafından kapatılmış', 403);
};

// --- kayıt bulma ---
type Liste = 'daireler' | 'kullanicilar' | 'borclar' | 'hareketler' | 'duyurular' | 'talepler' | 'oylamalar' | 'alanlar' | 'rezervasyonlar' | 'kayitlar' | 'kayitIstekleri';
export function bul<T = any>(liste: Liste, id: number): T {
  const r = (veri[liste] as { id: number }[]).find((x) => x.id === id);
  if (!r) throw new Hata('Kayıt bulunamadı', 404);
  return r as T;
}
export const daireBul = (id: number | null | undefined) => (id == null ? undefined : veri.daireler.find((d) => d.id === id));
export const kullaniciBul = (id: number | null | undefined) => (id == null ? undefined : veri.kullanicilar.find((k) => k.id === id));
export const daireSirasi = (a: { blok?: string; no?: number }, b: { blok?: string; no?: number }) =>
  String(a.blok ?? '').localeCompare(String(b.blok ?? ''), 'tr') || (a.no ?? 0) - (b.no ?? 0);
export const daireEtiket = (d: { blok: string; no: number }) => (A().bloklar.length > 1 ? `${d.blok}-${d.no}` : `Daire ${d.no}`);
// kayda blok ve daire no ekliyor
export const daireli = <T extends { daire_id: number | null }>(x: T) => { const d = daireBul(x.daire_id); return { ...x, blok: d?.blok ?? null, no: d?.no ?? null }; };
export const sakinAdlari = (daireId: number) => veri.kullanicilar.filter((k) => k.daire_id === daireId).map((k) => k.ad).join(', ') || null;

// kullanıcı bilgisi (şifre olmadan) + dairesi
export function kisi(k: Kullanici) {
  const d = daireBul(k.daire_id);
  return { id: k.id, kullanici_adi: k.kullanici_adi, ad: k.ad, rol: k.rol, daire_id: k.daire_id, sakin_tipi: k.sakin_tipi, telefon: k.telefon, plaka: k.plaka, blok: d?.blok ?? null, no: d?.no ?? null, kat: d?.kat ?? null };
}

// --- bina yapısı ---
export function yapiDogrula(b: any) {
  const bloklar = [...new Set((Array.isArray(b.bloklar) ? b.bloklar : String(b.bloklar ?? '').split(','))
    .map((x: unknown) => String(x).trim().toLocaleUpperCase('tr')).filter(Boolean))] as string[];
  if (!bloklar.length || bloklar.length > 8 || bloklar.some((x) => x.length > 6))
    throw new Hata('Blok adları: 1–8 blok, her biri en fazla 6 karakter (örnek: A, B, C)');
  const katSayisi = sayi(b.katSayisi, 'Kat sayısı', { min: 1, max: 40, tam: true });
  const kattaDaire = sayi(b.kattaDaire, 'Kattaki daire sayısı', { min: 1, max: 12, tam: true });
  if (bloklar.length * katSayisi * kattaDaire > 600) throw new Hata('Toplam daire sayısı 600’ü geçemez');
  return { bloklar, katSayisi, kattaDaire };
}
// blok/kat sayısı değişince daireleri ekleyip siliyor
export function yapiUygula(a: { bloklar: string[]; katSayisi: number; kattaDaire: number }) {
  const anahtar = (d: { blok: string; no: number }) => `${d.blok}|${d.no}`;
  const hedef: { blok: string; no: number; kat: number }[] = [];
  for (const blok of a.bloklar)
    for (let no = 1; no <= a.katSayisi * a.kattaDaire; no++) hedef.push({ blok, no, kat: Math.ceil(no / a.kattaDaire) });
  const hedefKume = new Set(hedef.map(anahtar));
  const mevcutHarita = new Map(veri.daireler.map((d) => [anahtar(d), d]));
  const fazla = veri.daireler.filter((d) => !hedefKume.has(anahtar(d)));
  const dolu = fazla.filter((d) => veri.kullanicilar.some((k) => k.daire_id === d.id));
  if (dolu.length)
    throw new Hata(`Silinecek dairelerde kayıtlı sakin var. Önce onları taşıyın ya da silin: ${dolu.slice(0, 12).map((d) => `${d.blok}-${d.no}`).join(', ')}`);
  for (const d of fazla) daireSil(d.id);
  let eklenen = 0;
  for (const h of hedef) {
    const m = mevcutHarita.get(anahtar(h));
    if (!m) { veri.daireler.push({ id: yeniId('daireler'), blok: h.blok, kat: h.kat, no: h.no, tip: 'konut', ozel_aidat: null, notu: null }); eklenen++; }
    else if (m.kat !== h.kat) m.kat = h.kat;
  }
  return { eklenen, silinen: fazla.length };
}
// daire silinince ona bağlı borç, oy vs. de gitsin
function daireSil(id: number) {
  veri.daireler = veri.daireler.filter((d) => d.id !== id);
  const silinenBorclar = new Set(veri.borclar.filter((b) => b.daire_id === id).map((b) => b.id));
  veri.borclar = veri.borclar.filter((b) => b.daire_id !== id);
  veri.hareketler.forEach((h) => { if (h.borc_id && silinenBorclar.has(h.borc_id)) h.borc_id = null; });
  veri.oylar = veri.oylar.filter((o) => o.daire_id !== id);
  veri.rezervasyonlar = veri.rezervasyonlar.filter((r) => r.daire_id !== id);
  veri.kayitlar = veri.kayitlar.filter((k) => k.daire_id !== id);
  veri.kayitIstekleri = veri.kayitIstekleri.filter((k) => k.daire_id !== id);
  veri.talepler.forEach((t) => { if (t.daire_id === id) t.daire_id = null; });
}
// kullanıcı silinince oturumları da siliniyor, yazdığı kayıtlarda adı boş kalıyor
export function kullaniciSil(id: number) {
  veri.kullanicilar = veri.kullanicilar.filter((k) => k.id !== id);
  veri.oturumlar = veri.oturumlar.filter((o) => o.kullanici_id !== id && o.asil_id !== id);
  veri.duyuruOkuma = veri.duyuruOkuma.filter((o) => o.kullanici_id !== id);
  veri.hatirlatmalar = veri.hatirlatmalar.filter((h) => h.kullanici_id !== id);
  veri.duyurular.forEach((d) => { if (d.yazan_id === id) d.yazan_id = null; });
  veri.talepler.forEach((t) => { if (t.acan_id === id) t.acan_id = null; if (t.atanan_id === id) t.atanan_id = null; });
  veri.talepNotlari.forEach((n) => { if (n.yazan_id === id) n.yazan_id = null; });
  veri.rezervasyonlar.forEach((r) => { if (r.kullanici_id === id) r.kullanici_id = null; });
}

// --- aidat ---
export function sonOdemeTarihi(donem: string, a: Ayarlar) {
  const [y, m] = donem.split('-').map(Number);
  return `${donem}-${pad(Math.min(a.sonOdemeGunu, new Date(y, m, 0).getDate()))}`;
}
// o ay için her daireye aidat yazıyor, aynı aya iki kere yazmıyor
export function tahakkuk(donem: string) {
  const a = A();
  let n = 0;
  for (const d of veri.daireler) {
    const tutar = d.ozel_aidat ?? a.aidat;
    if (!(tutar > 0)) continue;
    if (veri.borclar.some((b) => b.daire_id === d.id && b.donem === donem && b.tur === 'aidat')) continue;
    veri.borclar.push({
      id: yeniId('borclar'), daire_id: d.id, donem, tur: 'aidat', aciklama: `${donemAdi(donem)} aidatı`, tutar, son_odeme: sonOdemeTarihi(donem, a),
      durum: 'odenmedi', bildirim_notu: null, bildirim_tarih: null, odeme_tarih: null, odeme_yontemi: null, gecikme_tutar: null, odenen: null,
    });
    n++;
  }
  return n;
}
// ayın ilk girişinde aidatlar otomatik açılıyor (ayarlardan kapatılabilir)
export function otomatikTahakkuk(): boolean {
  const a = ayarlar();
  if (!a?.otomatikTahakkuk) return false;
  const donem = bugun().slice(0, 7);
  if (veri.ek.sonTahakkuk === donem) return false;
  tahakkuk(donem);
  veri.ek.sonTahakkuk = donem;
  return true;
}
// gecikme zammı: son ödeme gününden sonraki her 30 gün için oran kadar ekleniyor
export function gecikme(b: Borc) {
  const oran = A().gecikmeOrani;
  if (b.durum === 'odendi' || !oran) return 0;
  const gun = Math.floor((Date.parse(bugun()) - Date.parse(b.son_odeme)) / 864e5);
  return gun <= 0 ? 0 : yuvarla(b.tutar * oran / 100 * Math.ceil(gun / 30));
}
export const borcGoster = (b: Borc) => ({
  ...daireli(b),
  gecikme: b.durum === 'odendi' ? (b.gecikme_tutar || 0) : gecikme(b),
  gecikti: b.durum !== 'odendi' && b.son_odeme < bugun(),
});
export function ode(b: Borc, yontem: string, gecikmeAl: boolean, tarih = bugun()) {
  const g = gecikmeAl ? gecikme(b) : 0;
  const toplam = yuvarla(b.tutar + g);
  Object.assign(b, { durum: 'odendi', odeme_tarih: tarih, odeme_yontemi: yontem, gecikme_tutar: g, odenen: toplam });
  const d = daireBul(b.daire_id)!;
  veri.hareketler.push({
    id: yeniId('hareketler'), tur: 'gelir', kategori: b.tur === 'aidat' ? 'Aidat' : 'Ek tahsilat',
    aciklama: `${d.blok}-${d.no} · ${b.aciklama}`, tutar: toplam, tarih, belge: null, borc_id: b.id,
  });
}
export function tahsilat(donem: string) {
  const bs = veri.borclar.filter((b) => b.donem === donem);
  const toplam = yuvarla(bs.reduce((s, b) => s + b.tutar, 0));
  const odenenler = bs.filter((b) => b.durum === 'odendi');
  const odenen = yuvarla(odenenler.reduce((s, b) => s + b.tutar, 0));
  return { toplam, odenen, adet: bs.length, odeyen: odenenler.length, donem, oran: toplam ? Math.round(odenen / toplam * 100) : 0 };
}
// grafik için son n ayın gelir gider toplamı
export function aylikOzet(n: number) {
  const aylar = Array.from({ length: n }, (_, i) => donemEkle(i - n + 1));
  return aylar.map((ay) => {
    const hs = veri.hareketler.filter((h) => h.tarih.slice(0, 7) === ay);
    return {
      ay,
      gelir: yuvarla(hs.filter((h) => h.tur === 'gelir').reduce((s, h) => s + h.tutar, 0)),
      gider: yuvarla(hs.filter((h) => h.tur === 'gider').reduce((s, h) => s + h.tutar, 0)),
    };
  });
}
export const kasaBakiye = () => yuvarla(veri.hareketler.reduce((s, h) => s + (h.tur === 'gelir' ? h.tutar : -h.tutar), 0));

// her dairenin sakinleri ve borç durumu
export function daireOzetleri() {
  const a = A(), t = bugun();
  const sakinler = veri.kullanicilar.filter((k) => k.daire_id != null)
    .sort((x, y) => Number(x.sakin_tipi === 'kiraci') - Number(y.sakin_tipi === 'kiraci') || x.ad.localeCompare(y.ad, 'tr'))
    .map((k) => ({ id: k.id, ad: k.ad, kullanici_adi: k.kullanici_adi, rol: k.rol, daire_id: k.daire_id, sakin_tipi: k.sakin_tipi, telefon: k.telefon, plaka: k.plaka }));
  const acik = veri.borclar.filter((b) => b.durum !== 'odendi');
  return [...veri.daireler].sort(daireSirasi).map((d: Daire) => {
    const bs = acik.filter((b) => b.daire_id === d.id);
    const durum = bs.some((b) => b.durum === 'odenmedi' && b.son_odeme < t) ? 'gecikti'
      : bs.some((b) => b.durum === 'odenmedi') ? 'odenmedi' : bs.length ? 'bildirildi' : 'odendi';
    return {
      ...d, aidat: d.ozel_aidat ?? a.aidat, durum,
      sakinler: sakinler.filter((s) => s.daire_id === d.id),
      borc: yuvarla(bs.reduce((s, b) => s + b.tutar + gecikme(b), 0)),
    };
  });
}

// menüdeki küçük sayılar
export function sayaclar(k: Kullanici) {
  const s: Record<string, number> = {};
  s.duyurular = veri.duyurular.filter((d) => !veri.duyuruOkuma.some((o) => o.duyuru_id === d.id && o.kullanici_id === k.id)).length;
  if (k.rol === 'yonetici') {
    s.aidat = veri.borclar.filter((b) => b.durum === 'bildirildi').length;
    s.talepler = veri.talepler.filter((t) => t.durum === 'acik').length;
    s.daireler = veri.kayitIstekleri.length; // bekleyen kayıt istekleri
  } else if (k.rol === 'gorevli') {
    s.talepler = veri.talepler.filter((t) => t.durum === 'atandi' && t.atanan_id === k.id).length;
  } else if (k.daire_id) {
    s.aidat = veri.borclar.filter((b) => b.durum === 'odenmedi' && b.daire_id === k.daire_id).length;
  }
  if (k.daire_id) {
    s.oylamalar = veri.oylamalar.filter((o) => !o.kapali && o.bitis >= bugun() && !veri.oylar.some((x) => x.oylama_id === o.id && x.daire_id === k.daire_id)).length;
    s.kargo = veri.kayitlar.filter((x) => x.teslim == null && x.tur === 'kargo' && x.daire_id === k.daire_id).length;
  }
  return s;
}

export const duyuruAlanlari = (b: any) => ({
  baslik: metin(b.baslik, 'Başlık', { max: 100 }), metin: metin(b.metin, 'Metin', { max: 3000 }), onemli: b.onemli ? 1 : 0, sabit: b.sabit ? 1 : 0,
});
