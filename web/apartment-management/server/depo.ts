// veritabanı kullanmadık, her şey veri.json dosyasında duruyor
// açılışta dosyayı okuyup bellekte tutuyoruz, değişiklik olunca önce .tmp dosyasına yazıp
// sonra adını değiştiriyoruz, yazarken bir şey olursa dosya bozulmasın diye
import fs from 'node:fs';
import path from 'node:path';

// --- veri.json içindeki listelerin tipleri ---
export interface Daire { id: number; blok: string; kat: number; no: number; tip: 'konut' | 'isyeri'; ozel_aidat: number | null; notu: string | null }
export interface Kullanici {
  id: number; kullanici_adi: string; ad: string; rol: 'yonetici' | 'sakin' | 'gorevli'; daire_id: number | null;
  sakin_tipi: 'ev_sahibi' | 'kiraci' | null; telefon: string | null; plaka: string | null; parola_ozet: string; parola_tuz: string; olusturma: string;
}
export interface Oturum { token_ozet: string; kullanici_id: number; asil_id: number | null; bitis: string }
export interface Borc {
  id: number; daire_id: number; donem: string; tur: 'aidat' | 'ek'; aciklama: string; tutar: number; son_odeme: string;
  durum: 'odenmedi' | 'bildirildi' | 'odendi'; bildirim_notu: string | null; bildirim_tarih: string | null;
  odeme_tarih: string | null; odeme_yontemi: string | null; gecikme_tutar: number | null; odenen: number | null;
}
export interface Hareket { id: number; tur: 'gelir' | 'gider'; kategori: string; aciklama: string; tutar: number; tarih: string; belge: string | null; borc_id: number | null }
export interface Duyuru { id: number; baslik: string; metin: string; onemli: number; sabit: number; tarih: string; yazan_id: number | null }
export interface Talep {
  id: number; daire_id: number | null; acan_id: number | null; kategori: string; baslik: string; aciklama: string; foto: string | null;
  durum: 'acik' | 'atandi' | 'cozuldu'; atanan_id: number | null; tarih: string; kapanis: string | null;
}
export interface TalepNotu { id: number; talep_id: number; yazan_id: number | null; metin: string; tarih: string }
export interface Oylama { id: number; soru: string; aciklama: string | null; bitis: string; tarih: string; kapali: number }
export interface Secenek { id: number; oylama_id: number; metin: string }
export interface Oy { oylama_id: number; daire_id: number; secenek_id: number }
export interface Alan { id: number; ad: string; acilis: number; kapanis: number }
export interface Rezervasyon { id: number; alan_id: number; daire_id: number | null; kullanici_id: number | null; tarih: string; baslangic: number; bitis: number; notu: string | null }
export interface KargoKaydi { id: number; tur: 'kargo' | 'ziyaretci'; daire_id: number; aciklama: string; tarih: string; teslim: string | null }
export interface KayitIstegi { id: number; kullanici_adi: string; ad: string; daire_id: number; sakin_tipi: 'ev_sahibi' | 'kiraci'; telefon: string; plaka: string | null; parola_ozet: string; parola_tuz: string; tarih: string }
export interface Hatirlatma { id: number; kullanici_id: number; donem: string; tarih: string }

export interface Veri {
  surum: 1;
  site: Record<string, any> | null;     // ayarlar, null ise henüz kurulum yapılmamış
  ek: { sonTahakkuk?: string; hatirlatmaSablon?: string; binaFoto?: string; tasarim?: number };
  sayac: Record<string, number>;        // her liste için en son verilen id
  daireler: Daire[]; kullanicilar: Kullanici[]; oturumlar: Oturum[]; borclar: Borc[]; hareketler: Hareket[];
  duyurular: Duyuru[]; duyuruOkuma: { duyuru_id: number; kullanici_id: number }[];
  talepler: Talep[]; talepNotlari: TalepNotu[]; oylamalar: Oylama[]; secenekler: Secenek[]; oylar: Oy[];
  alanlar: Alan[]; rezervasyonlar: Rezervasyon[]; kayitlar: KargoKaydi[]; kayitIstekleri: KayitIstegi[]; hatirlatmalar: Hatirlatma[];
}

export const bosVeri = (): Veri => ({
  surum: 1, site: null, ek: {}, sayac: {},
  daireler: [], kullanicilar: [], oturumlar: [], borclar: [], hareketler: [], duyurular: [], duyuruOkuma: [],
  talepler: [], talepNotlari: [], oylamalar: [], secenekler: [], oylar: [], alanlar: [], rezervasyonlar: [],
  kayitlar: [], kayitIstekleri: [], hatirlatmalar: [],
});

// test ederken başka dosya kullanmak için APARTMAN_VERI verilebilir
export const VERI_YOLU = path.resolve(process.env.APARTMAN_VERI || path.join(process.cwd(), 'veri.json'));

function oku(): Veri {
  if (!fs.existsSync(VERI_YOLU)) return bosVeri();
  const ham = JSON.parse(fs.readFileSync(VERI_YOLU, 'utf8'));
  return { ...bosVeri(), ...ham };   // eski dosyada olmayan listeler boş gelsin
}

export let veri: Veri = oku();

export function kaydet() {
  const gecici = VERI_YOLU + '.tmp';
  fs.writeFileSync(gecici, JSON.stringify(veri, null, 2), 'utf8');
  fs.renameSync(gecici, VERI_YOLU);
}

// tasarım değişti, renk eski varsayılan turkuazsa bronza çeviriyoruz (bir kere çalışıyor)
if ((veri.ek.tasarim || 0) < 5 && veri.site) {
  if (veri.site.renk === '#0f766e') veri.site.renk = '#8b5e3c';
  veri.ek.tasarim = 5;
  kaydet();
}

// yeni id = en büyük id + 1 (silinen id tekrar verilmiyor)
export function yeniId(liste: keyof Veri): number {
  const son = Math.max(veri.sayac[liste] || 0, ...((veri[liste] as { id?: number }[]) || []).map((x) => x.id || 0));
  veri.sayac[liste] = son + 1;
  return son + 1;
}

// hata olursa değişiklikleri geri al, sorun yoksa dosyaya kaydet
export function islem<T>(fn: () => T, yaz = true): T {
  const yedek = structuredClone(veri);
  try {
    const sonuc = fn();
    if (yaz) kaydet();
    return sonuc;
  } catch (e) {
    veri = yedek;
    throw e;
  }
}

export function tumunuSil() {
  veri = bosVeri();
  kaydet();
}
