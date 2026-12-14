// seo kısmı. herkese açık olan tek sayfa giriş sayfası, ona başlık, açıklama,
// sosyal medya etiketleri, schema.org verisi ve sık sorulan soruları ekliyoruz.
// giriş yaptıktan sonraki sayfalar google a kapalı
import type { IncomingMessage } from 'node:http';
import { veri } from './depo.ts';
import { ayarlar, type Ayarlar } from './is.ts';
import { bugun } from './yardimci.ts';

export const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
const kisalt = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1).replace(/\s+\S*$/, '') + '…' : s);

export function siteKoku(req: IncomingMessage) {
  const host = String(req.headers.host || '');
  const guvenli = /^[a-z0-9.\-]+(:\d+)?$|^\[[0-9a-f:]+\](:\d+)?$/i.test(host) ? host : 'localhost:5173';
  const proto = req.headers['x-forwarded-proto'] === 'https' ? 'https' : 'http';
  return `${proto}://${guvenli}`;
}
const seoAciklamasi = (a: Ayarlar) =>
  kisalt(a.seoAciklama || `${a.ad}${a.adres ? ` (${a.adres})` : ''} sakinleri için aidat takibi, duyurular, arıza kaydı ve ortak alan rezervasyonu. Giriş yapın ya da kayıt olun.`, 160);

// sık sorulan sorular (google ve chatgpt gibi yerler buradan cevap alabilsin)
export function sssListesi(a: Ayarlar) {
  const l = [
    { soru: `${a.ad} yönetim sistemine nasıl giriş yapılır?`, cevap: 'Yönetimin verdiği kullanıcı adı ve parolayla bu sayfadan giriş yapılır. Giriş yaptıktan sonra aidat borcunuzu, duyuruları ve taleplerinizi tek ekrandan görebilirsiniz.' },
    a.moduller.kayit
      ? { soru: `${a.ad} sakinleri nasıl hesap açar?`, cevap: 'Giriş sayfasındaki “Kayıt isteği gönderin” bağlantısından ad, telefon ve daire bilgisiyle istek gönderilir. Apartman yöneticisi isteği onayladığında hesap açılır ve size WhatsApp’tan haber verilir.' }
      : { soru: `${a.ad} sakinleri nasıl hesap açar?`, cevap: 'Hesaplar apartman yöneticisi tarafından açılır. Kullanıcı adı ve geçici parola için yönetime başvurun.' },
    { soru: `${a.ad} aidatı nasıl ödenir?`, cevap: `Aidat her ay borçlandırılır ve son ödeme günü ayın ${a.sonOdemeGunu}. günüdür. Giriş yaptıktan sonra Aidat sayfasında borcunuzu ve ödeme bilgilerini görür, ödeme yaptıktan sonra “Ödeme bildir” ile yönetime iletirsiniz. Yönetici onaylayınca makbuz oluşur.` },
    { soru: 'Arıza veya şikâyet nasıl bildirilir?', cevap: 'Arıza ve Talepler sayfasından kategori seçip açıklama ve isteğe bağlı fotoğrafla talep açılır. Talep yöneticiye ve görevliye iletilir; durumu “Açık, İşlemde, Çözüldü” olarak takip edilir.' },
    { soru: 'Parolamı unuttum, ne yapmalıyım?', cevap: 'Apartman yöneticisi parolanızı sıfırlayıp size yeni bir geçici parola verir. Giriş yaptıktan sonra Hesabım sayfasından kendi parolanızı belirleyebilirsiniz.' },
  ];
  if (a.adres) l.push({ soru: `${a.ad} nerede?`, cevap: `${a.ad} adresi: ${a.adres}.` });
  return l;
}

export function seoBasligi(req: IncomingMessage) {
  const a = ayarlar();
  if (!a) return '<title>Apartman Yönetim — Kurulum</title>\n    <meta name="robots" content="noindex, nofollow">\n    <meta name="theme-color" content="#0f766e">';
  const kok = siteKoku(req), baslik = `${a.ad} | Apartman Yönetim Sistemi`, aciklama = seoAciklamasi(a);
  const gorsel = `${kok}/bina-foto?v=${a.fotoSurum || 0}`;
  const yapilandirilmis = {
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', '@id': `${kok}/#site`, url: `${kok}/`, name: `${a.ad} Yönetim`, inLanguage: 'tr-TR' },
      { '@type': 'WebPage', '@id': `${kok}/#sayfa`, name: baslik, url: `${kok}/`, description: aciklama, inLanguage: 'tr-TR', isPartOf: { '@id': `${kok}/#site` }, about: { '@id': `${kok}/#apartman` }, primaryImageOfPage: gorsel },
      {
        '@type': 'ApartmentComplex', '@id': `${kok}/#apartman`, name: a.ad, image: gorsel, numberOfAccommodationUnits: veri.daireler.length,
        ...(a.adres ? { address: { '@type': 'PostalAddress', streetAddress: a.adres, addressCountry: 'TR' } } : {}),
      },
      { '@type': 'FAQPage', '@id': `${kok}/#sss`, inLanguage: 'tr-TR', mainEntity: sssListesi(a).map((x) => ({ '@type': 'Question', name: x.soru, acceptedAnswer: { '@type': 'Answer', text: x.cevap } })) },
    ],
  };
  const jsonld = JSON.stringify(yapilandirilmis).replace(/</g, '\\u003c'); // json içinde </script> olursa sayfa bozulmasın
  return [
    `<title>${esc(baslik)}</title>`,
    `<meta name="description" content="${esc(aciklama)}">`,
    `<meta name="robots" content="${a.aramadaGorunsun ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex, nofollow'}">`,
    `<link rel="canonical" href="${esc(kok)}/">`,
    `<meta name="theme-color" content="${esc(a.renk)}">`,
    '<meta property="og:type" content="website">',
    '<meta property="og:locale" content="tr_TR">',
    `<meta property="og:site_name" content="${esc(a.ad)}">`,
    `<meta property="og:title" content="${esc(baslik)}">`,
    `<meta property="og:description" content="${esc(aciklama)}">`,
    `<meta property="og:url" content="${esc(kok)}/">`,
    `<meta property="og:image" content="${esc(gorsel)}">`,
    `<meta property="og:image:alt" content="${esc(a.ad)} dış cephe görünümü">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${esc(baslik)}">`,
    `<meta name="twitter:description" content="${esc(aciklama)}">`,
    `<meta name="twitter:image" content="${esc(gorsel)}">`,
    `<script type="application/ld+json">${jsonld}</script>`,
  ].join('\n    ');
}

// javascript olmadan da okunabilen içerik (react açılınca gidiyor)
export function seoIcerik() {
  const a = ayarlar();
  if (!a) return '<main class="ssr"><h1>Apartman Yönetim</h1><p>Kurulum bekleniyor.</p></main>';
  return `<main class="ssr">
      <h1>${esc(a.ad)}</h1>
      ${a.adres ? `<p class="ssr-adres">${esc(a.adres)}</p>` : ''}
      <p>${esc(seoAciklamasi(a))}</p>
      <section aria-labelledby="sss-baslik"><h2 id="sss-baslik">Sık sorulan sorular</h2>
      ${sssListesi(a).map((x) => `<h3>${esc(x.soru)}</h3><p>${esc(x.cevap)}</p>`).join('\n      ')}
      </section>
      <noscript><p><strong>Bu siteyi kullanmak için tarayıcınızda JavaScript açık olmalıdır.</strong></p></noscript>
    </main>`;
}

export function robotsTxt(req: IncomingMessage) {
  return ayarlar()?.aramadaGorunsun
    ? `User-agent: *\nAllow: /$\nAllow: /bina-foto\nDisallow: /api/\n\nSitemap: ${siteKoku(req)}/sitemap.xml\n`
    : 'User-agent: *\nDisallow: /\n';
}
export function siteHaritasi(req: IncomingMessage) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${esc(siteKoku(req))}/</loc><lastmod>${bugun()}</lastmod><changefreq>weekly</changefreq><priority>1.0</priority></url>\n</urlset>\n`;
}
