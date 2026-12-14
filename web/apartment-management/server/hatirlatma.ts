// whatsapp aidat hatırlatma
// mesaj şablonundaki {ad}, {daire}, {tutar}, {son_odeme} gibi yerler
// her sakine göre dolduruluyor, sonra wa.me linki oluşturuluyor
import fs from 'node:fs';
import path from 'node:path';
import { veri } from './depo.ts';
import { A, daireBul, daireEtiket, daireSirasi, gecikme, sonOdemeTarihi } from './is.ts';
import { Hata, bugun, donemAdi, tarihYaz, waLink, waNumara, yuvarla } from './yardimci.ts';

export const SABLON_VARSAYILAN = 'Merhaba {ad}, {apartman} yönetiminden hatırlatma: {daire} için {donem} aidat borcunuz {tutar}. Son ödeme tarihi {son_odeme}. {odeme_bilgisi}Ödediyseniz bu mesajı dikkate almayın. İyi günler dileriz.';
export const YER_TUTUCULAR = ['ad', 'daire', 'tutar', 'son_odeme', 'donem', 'apartman', 'odeme_bilgisi'];
export const sablonOku = () => veri.ek.hatirlatmaSablon || SABLON_VARSAYILAN;
const paraYaz = (n: number) => `${new Intl.NumberFormat('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n)} ${A().paraBirimi}`;

// --- claude api (yapay zeka) ---
// anahtarı önce ANTHROPIC_API_KEY de arıyoruz, yoksa claude-anahtar.txt dosyasında
// anahtar yoksa ai butonu çıkmıyor, hazır mesajlar kullanılıyor
function apiAnahtari(): string | null {
  if (process.env.ANTHROPIC_API_KEY) return process.env.ANTHROPIC_API_KEY;
  const dosya = path.join(process.cwd(), 'claude-anahtar.txt');
  try { return fs.readFileSync(dosya, 'utf8').trim() || null; } catch { return null; }
}
export const aiDurumu = () => !!apiAnahtari();

export const TONLAR: Record<string, string> = {
  nazik: 'nazik, samimi ve saygılı',
  resmi: 'resmi ve kısa',
  gecikme: 'kibar ama net; ödeme tarihinin geçtiğini ve gecikme zammı uygulanabileceğini hatırlatan',
  bayram: 'sıcak, bayram/özel gün tebrikini de içeren',
};

export async function aiSablonYaz(ton: string, ek: string) {
  const anahtar = apiAnahtari();
  if (!anahtar) throw new Hata('AI bağlı değil: proje klasörüne claude-anahtar.txt dosyası koyun. O zamana kadar hazır mesajları kullanabilirsiniz.', 503);
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic({ apiKey: anahtar });
  const a = A();
  const sistem = [
    'Bir Türk apartman yönetimi için WhatsApp aidat hatırlatma mesajı şablonu yazıyorsun.',
    'Yalnızca mesaj metnini yaz; başlık, açıklama, tırnak işareti ya da seçenek listesi ekleme.',
    'Metin Türkçe olsun, 2-4 cümle ve en fazla 500 karakter. Emoji kullanacaksan en fazla bir tane.',
    `Kişiye özel bilgiler için şu yer tutucuları süslü parantezle aynen kullan: ${YER_TUTUCULAR.map((x) => `{${x}}`).join(', ')}.`,
    '{ad}, {tutar} ve {son_odeme} mutlaka geçsin. {odeme_bilgisi} IBAN cümlesiyle değiştirilir; tek başına bir yere koy, etrafına IBAN yazma.',
    'Tehdit, utandırma ya da hukuki yaptırım imasından kaçın. Gerçek isim, tutar veya tarih uydurma; yalnızca yer tutucuları kullan.',
  ].join('\n');
  const istek = `Apartman: ${a.ad}. İstenen ton: ${TONLAR[ton] || TONLAR.nazik}.${ek ? `\nYöneticinin ek isteği: ${ek}` : ''}`;
  let r: any;
  try {
    // model reddederse yedek modele geçsin
    r = await (client.beta.messages.create as any)({
      model: 'claude-opus-5-5',
      max_tokens: 4000,
      output_config: { effort: 'low' },
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: sistem,
      messages: [{ role: 'user', content: istek }],
    });
  } catch (e) {
    if (e instanceof Anthropic.AuthenticationError) throw new Hata('API anahtarı geçersiz', 502);
    if (e instanceof Anthropic.RateLimitError) throw new Hata('AI şu an yoğun; biraz sonra tekrar deneyin', 503);
    if (e instanceof Anthropic.APIConnectionError) throw new Hata('AI servisine bağlanılamadı (internet bağlantısını kontrol edin)', 503);
    if (e instanceof Anthropic.APIError) throw new Hata(`AI hatası (${e.status})`, 502);
    throw e;
  }
  if (r.stop_reason === 'refusal') throw new Hata('AI bu isteği yazmayı reddetti; ek isteği değiştirip tekrar deneyin', 422);
  const metin = r.content.filter((b: any) => b.type === 'text').map((b: any) => b.text).join('').trim().replace(/^["“]|["”]$/g, '');
  if (!metin) throw new Hata('AI boş yanıt verdi; tekrar deneyin', 502);
  return metin.slice(0, 1000);
}

// hatırlatma listesi: sakinler + borç bilgisi + hazır mesaj
export function hatirlatmaAlicilari(hedef: 'borclu' | 'herkes') {
  const a = A();
  const donem = bugun().slice(0, 7);
  const acik = veri.borclar.filter((b) => b.durum === 'odenmedi');
  const sablon = sablonOku();
  const odemeBilgisi = a.iban ? `Ödeme için IBAN: ${a.iban}${a.hesapSahibi ? ' (' + a.hesapSahibi + ')' : ''}. ` : '';
  return veri.kullanicilar.filter((k) => k.rol === 'sakin' && k.daire_id != null)
    .map((k) => ({ k, d: daireBul(k.daire_id)! }))
    .filter((x) => x.d)
    .sort((x, y) => daireSirasi(x.d, y.d) || x.k.ad.localeCompare(y.k.ad, 'tr'))
    .map(({ k, d }) => {
      const bs = acik.filter((b) => b.daire_id === k.daire_id);
      const tutar = yuvarla(bs.reduce((s, b) => s + b.tutar + gecikme(b), 0));
      const son = bs.map((b) => b.son_odeme).sort()[0] || sonOdemeTarihi(donem, a);
      // borçlu aylar, örn. "Ekim 2026 ve Kasım 2026"
      const aylar = [...new Set(bs.map((b) => b.donem))].sort().map(donemAdi);
      const donemMetni = aylar.length ? aylar.slice(0, -1).join(', ') + (aylar.length > 1 ? ' ve ' : '') + aylar[aylar.length - 1] : donemAdi(donem);
      const son_gonderim = veri.hatirlatmalar.filter((h) => h.kullanici_id === k.id && h.donem === donem).map((h) => h.tarih).sort().pop() ?? null;
      return {
        id: k.id, ad: k.ad, telefon: k.telefon, daire_id: k.daire_id, blok: d.blok, no: d.no, son_gonderim,
        tutar, son_odeme: son, donemMetni, gecikti: bs.some((b) => b.son_odeme < bugun()), borclu: tutar > 0,
      };
    })
    .filter((k) => hedef === 'herkes' || k.borclu)
    .map((k) => {
      const degerler: Record<string, string> = {
        ad: k.ad.split(/\s+/)[0], daire: daireEtiket(k), tutar: paraYaz(k.borclu ? k.tutar : (daireBul(k.daire_id)?.ozel_aidat ?? a.aidat)),
        son_odeme: tarihYaz(k.son_odeme), donem: k.donemMetni, apartman: a.ad, odeme_bilgisi: odemeBilgisi,
      };
      const mesaj = sablon.replace(/\{(\w+)\}/g, (t, ad) => (ad in degerler ? degerler[ad] : t)).replace(/\s{2,}/g, ' ').trim();
      return { ...k, mesaj, whatsapp: waLink(k.telefon, mesaj), telefonGecerli: !!waNumara(k.telefon) };
    });
}
