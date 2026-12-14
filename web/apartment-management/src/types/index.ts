// tipler

export interface Site {
  ad: string; adres: string; renk: string; fotoSurum: number; kayitAcik?: boolean;
  yoneticiTelefon?: string; bloklar: string[]; katSayisi: number; kattaDaire: number;
  aidat: number; sonOdemeGunu: number; gecikmeOrani: number; otomatikTahakkuk: boolean; paraBirimi: string;
  bankaAdi: string; hesapSahibi: string; iban: string; aramadaGorunsun: boolean; seoAciklama: string;
  moduller: Record<string, boolean>;
  giderKategorileri: string[]; gelirKategorileri: string[]; talepKategorileri: string[];
}

export type Rol = 'yonetici' | 'sakin' | 'gorevli';
export interface Kisi {
  id: number; kullanici_adi: string; ad: string; rol: Rol; daire_id: number | null;
  sakin_tipi: 'ev_sahibi' | 'kiraci' | null; telefon: string | null; plaka: string | null;
  blok: string | null; no: number | null; kat: number | null;
}

export interface Durum {
  kurulu: boolean;
  site?: Site;
  ben?: Kisi;
  taklit?: boolean;
  sayaclar?: Record<string, number>;
  bugun?: string;
  daireSayisi?: number;
  sss?: { soru: string; cevap: string }[];
}

export interface DaireOzeti {
  id: number; blok: string; kat: number; no: number; tip: 'konut' | 'isyeri'; ozel_aidat: number | null; notu: string | null;
  aidat: number; durum: string; borc: number;
  sakinler: { id: number; ad: string; kullanici_adi: string; rol: Rol; daire_id: number; sakin_tipi: string | null; telefon: string | null; plaka: string | null }[];
}

export interface Borc {
  id: number; daire_id: number; donem: string; tur: 'aidat' | 'ek'; aciklama: string; tutar: number; son_odeme: string;
  durum: 'odenmedi' | 'bildirildi' | 'odendi'; bildirim_notu: string | null; bildirim_tarih: string | null;
  odeme_tarih: string | null; odeme_yontemi: string | null; gecikme_tutar: number | null; odenen: number | null;
  blok: string | null; no: number | null; gecikme: number; gecikti: boolean; sakin?: string | null;
}

export interface Tahsilat { toplam: number; odenen: number; adet: number; odeyen: number; donem: string; oran: number }
export interface AylikSatir { ay: string; gelir: number; gider: number }
