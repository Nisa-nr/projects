/* 1) index.html içindeki işaretli bölümleri veriden doldurur.
   2) dist/ altına taranabilir statik sayfaları, sitemap.xml, robots.txt ve llms.txt dosyalarını üretir.
   --live: noindex kaldırılır. Yalnızca gerçek tedarikçi verisiyle kullan.
   Buradaki sınıflar da Tailwind taramasına dahildir; yeni sınıf eklersen npm run css çalıştır. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../js/places.js';
import '../js/data.js';
import '../js/credits.js';
import '../js/samples.js';
import '../js/engine.js';
import '../js/seo.js';
const A = globalThis.AY, ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIST = join(ROOT, 'dist'), LIVE = process.argv.includes('--live');
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), CATS = Object.keys(A.CATS), CITIES = Object.keys(A.CITIES), GUESTS = 200, TOP = 24;
const DATED = A.BIG.slice(0, 3); // tarih sayfası yalnızca talebin yoğun olduğu illerde açılır
const today = A.iso(new Date()), n1 = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1 });

/* ---- index.html ---- */
const fill = (html, name, body) => html.replace(new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`), (_, a, b) => a + body + b);
const table = t => `<thead><tr>${t.head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td data-l="${esc(t.head[i])}"><span>${c}</span></td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody>`;
const faqHtml = A.FAQ.map(([q, a]) => `<article id="${A.slug(q)}"><h3 class="text-xl lg:text-[22px]">${q}</h3><p class="mt-3 leading-relaxed">${a}</p></article>`).join('\n');
const rng = r => `${A.tl(r.min)} - ${A.tl(r.max)}`;
const prices = A.BIG.map(c => { const [s, y, m] = CATS.map(k => A.range(c, k)), td = (l, x) => `<td data-l="${l}"><span>${x}</span></td>`; return `<tr><th scope="row">${A.CITIES[c].name}</th>${td('Salon kirası', rng(s))}${td('Yemek, kişi başı', rng(y))}${td('Müzik ekibi', rng(m))}${td('200 kişi, en düşük', `<b class="num">${A.tl(s.min + y.min * GUESTS + m.min)}</b>`)}</tr>`; }).join('\n');
let index = readFileSync(join(ROOT, 'index.html'), 'utf8');
index = fill(index, 'faq', '\n' + faqHtml + '\n'); index = fill(index, 'prices', '\n' + prices + '\n'); index = fill(index, 'versus', table(A.VERSUS)); index = fill(index, 'credits', '\n' + A.creditList() + '\n');
// JSON-LD içinde HTML yorumu geçersizdir; script gövdesi bütünüyle değiştirilir.
index = index.replace(/(<script type="application\/ld\+json" id="ld">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${A.ldText(A.homeLd())}\n${b}`);
writeFileSync(join(ROOT, 'index.html'), index);
const CSP = index.match(/<meta http-equiv="Content-Security-Policy"[^>]*>/)[0].replace("script-src 'self'", "script-src 'none'"); // statik sayfalarda betik yoktur

/* docs/SEO-AEO.md içindeki JSON-LD örnekleri koddan üretilir, elle yazılmaz. */
const DOC = join(ROOT, 'docs/SEO-AEO.md'), code = o => '\n```html\n<script type="application/ld+json">\n' + A.ldText({ '@context': 'https://schema.org', ...o }) + '\n</script>\n```\n';
let doc = readFileSync(DOC, 'utf8');
for (const [k, id] of [['ld-salon', 'erguvan-yali'], ['ld-yemek', 'sini-sofra'], ['ld-muzik', 'plak-gecesi']]) doc = fill(doc, k, code(A.entity(A.byId(id), '2027-06-12', 'free')));
doc = fill(doc, 'ld-sss', code(A.faqLd(A.FAQ.slice(0, 2))));
writeFileSync(DOC, doc);

/* ---- dist ---- */
rmSync(DIST, { recursive: true, force: true }); mkdirSync(DIST);
for (const f of ['js', 'img', 'styles.css']) cpSync(join(ROOT, f), join(DIST, f), { recursive: true });
const pages = [], jobs = [];
const robots = ok => `<meta name="robots" content="${LIVE && ok ? 'index,follow,max-image-preview:large' : 'noindex,follow'}">`;
const footLink = (href, t) => `<a class="inline-flex min-h-11 items-center text-ivory underline decoration-ivory/40 underline-offset-4 hover:decoration-ivory" href="${href}">${t}</a>`;
const cityLinks = up => [...DATED.flatMap(c => CATS.map(k => footLink(up + A.cityPath(k, c).slice(1), `${A.CITIES[c].name} ${A.CATS[k].seo}`))), footLink(up + 'iller/', '81 ilin tamamı')].join('\n');
writeFileSync(join(DIST, 'index.html'), fill(index, 'links', '\n' + cityLinks('') + '\n').replace(/<meta name="robots"[^>]*>/, robots(true)));
pages.push(['/', true]);

const page = (m, ld, crumbs, body, ok = true) => {
  const up = '../'.repeat(m.path.split('/').length - 2), dir = join(DIST, m.path), rel = p => up + p.replace(/^\//, '');
  mkdirSync(dir, { recursive: true });
  jobs.push([join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${CSP}
<title>${esc(m.title)}</title>
<meta name="description" content="${esc(m.desc)}">
${robots(ok)}
<link rel="canonical" href="${A.ORIGIN + m.path}">
<meta property="og:type" content="website">
<meta property="og:locale" content="tr_TR">
<meta property="og:site_name" content="Ayrıca">
<meta property="og:title" content="${esc(m.title)}">
<meta property="og:description" content="${esc(m.desc)}">
<meta property="og:url" content="${A.ORIGIN + m.path}">
<meta property="og:image" content="${A.ORIGIN}/img/og.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500&family=Plus+Jakarta+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="${up}styles.css">
<script type="application/ld+json">
${A.ldText(ld, 0)}
</script>
</head>
<body>
<header class="border-b border-line"><div class="wrap flex h-16 items-center justify-between gap-4 lg:h-[72px]"><a class="inline-flex min-h-11 items-center font-serif text-[27px] leading-none font-medium text-ink no-underline" href="${up || './'}">Ayrıca</a><nav aria-label="Ana menü" class="flex sm:gap-1"><a class="btn-text min-w-11 justify-center px-1 no-underline sm:px-2" href="${up}#planla">Planla</a><a class="btn-text min-w-11 justify-center px-1 no-underline sm:px-2" href="${up}#sss">Sorular</a><a class="btn-text min-w-11 justify-center px-1 no-underline sm:px-2" href="${up}#giris/musteri">Giriş</a></nav></div></header>
<main class="wrap py-8 lg:py-12">
<nav aria-label="İçerik yolu" class="text-sm">${crumbs.map(([t, p]) => p ? `<a class="text-sage underline underline-offset-4" href="${rel(p) || './'}">${t}</a> <span aria-hidden="true">/</span> ` : `<span aria-current="page">${t}</span>`).join('')}</nav>
<h1 class="mt-5 max-w-[24ch] text-4xl lg:text-[52px]">${m.h1}</h1>
${body(rel)}
</main>
<footer class="bg-sage-deep text-ivory"><div class="wrap grid gap-4 py-12"><p class="font-serif text-2xl text-white">Ayrıca</p><p>Üniversite projesi prototipi. İşletmeler, fiyatlar ve yorumlar örnek veridir. Fotoğraflar temsilidir, <a class="underline underline-offset-4" href="${up || './'}#fotograflar">künyeleri</a> ana sayfadadır. Son güncelleme: <time datetime="${today}">${A.trDate(today)}</time></p><nav aria-label="Şehir sayfaları" class="flex flex-wrap gap-x-6">${cityLinks(up)}</nav></div></footer>
</body>
</html>
`]);
  pages.push([m.path, ok]);
};
const unit = c => A.CATS[c].unit, feat = v => v.cat === 'salon' ? [...v.style, ...v.space] : v.cat === 'yemek' ? [...v.menu, ...v.diet] : [...v.kind, ...v.genre];
const ST = { free: 'Müsait', hold: 'Opsiyonlu' };
const h2 = t => `<h2 class="mt-14 text-[28px] lg:text-[34px]">${t}</h2>`, lead = 'class="mt-5 max-w-[68ch] text-lg leading-relaxed"';
const linkList = l => `<ul class="mt-5 flex flex-wrap gap-2">${l.map(([h, t]) => `<li><a class="chip no-underline" href="${h}">${t}</a></li>`).join('')}</ul>`;
const badge = st => `<span class="badge ${st}">${ST[st]}</span>`;
const grid = (cat, rows, rel) => `<ul class="mt-8 grid grid-cols-[repeat(auto-fill,minmax(min(100%,290px),1fr))] gap-6">
${rows.map(({ v, st }, i) => `<li class="card"><span class="pic"><img src="${rel('/' + v.img)}" width="960" height="720" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} alt="${esc(`${v.name}, ${v.district}: ${A.CREDITS[v.photo][0]} (temsili görsel)`)}"></span>${st ? `<span class="absolute top-3 left-3">${badge(st)}</span>` : ''}<div class="p-5"><h2 class="text-xl"><a class="text-ink no-underline after:absolute after:inset-0" href="${rel(A.vendorPath(v))}">${v.name}</a></h2><p class="mt-1">${v.district}${cat === 'muzik' ? '' : `, ${v.min}-${v.max} kişi`}</p><p class="mt-3"><b class="num text-lg">${A.tl(v.price)}</b> <span class="text-sm">${unit(cat)}</span></p></div></li>`).join('\n')}
</ul>`;
const rowsTable = (cat, rows, rel, dated) => `${h2('Fiyat tablosu')}<div class="tbox mt-5"><table><thead><tr><th scope="col">İşletme</th>${dated ? '<th scope="col">Durum</th>' : ''}<th scope="col">İlçe</th><th scope="col">Başlangıç fiyatı (${unit(cat)})</th>${cat === 'muzik' ? '' : '<th scope="col">Kapasite</th>'}<th scope="col">Özellikler</th><th scope="col">Puan</th></tr></thead><tbody>
${rows.map(({ v, st }) => `<tr><th scope="row"><a class="text-sage underline underline-offset-4" href="${rel(A.vendorPath(v))}">${v.name}</a></th>${dated ? `<td>${badge(st)}</td>` : ''}<td>${v.district}</td><td class="num">${A.tl(v.price)}</td>${cat === 'muzik' ? '' : `<td class="num">${v.min}-${v.max} kişi</td>`}<td>${feat(v).join(', ')}</td><td class="num">${n1(v.rating)} (${v.n})</td></tr>`).join('\n')}
</tbody></table></div>`;
const app = (rel, p) => `${rel('/') || './'}?${new URLSearchParams(p).toString().replace(/&/g, '&amp;')}#planla`;

/* Tarih sayfaları: en yakın sezonun cumartesileri ve ödevdeki örnek tarih. Her gün için sayfa açmak ince içerik üretir. */
const dates = []; { let y = +today.slice(0, 4); if (today > `${y}-08-01`) y++; for (let d = `${y}-05-01`; d <= `${y}-09-30`; d = A.addDays(d, 1)) if (A.parse(d).getDay() === 6 || d === '2027-06-15') dates.push(d); }

for (const city of CITIES) for (const cat of CATS) {
  const C = A.CITIES[city], c = A.CATS[cat], all = A.inCity(city, cat).map(v => ({ v })), r = A.range(city, cat);
  const m = A.listMeta(cat, city, null, all);
  page(m, A.listLd(cat, city, null, all), [['Ana sayfa', '/'], [m.h1]], rel => `<p ${lead}>${C.name} listesinde ${all.length} seçenek var. Başlangıç fiyatları ${unit(cat)} ${rng(r)} arasında değişir. Kesin fiyat, tarih ve kişi sayısı girilince tedarikçinin teklifiyle belirlenir.</p>
<p class="mt-6"><a class="btn" href="${app(rel, { sehir: city, kategori: cat })}">Tarihimde müsait olanları göster</a></p>
${grid(cat, all, rel)}
${rowsTable(cat, all, rel)}
${h2(`${C.name} ilçeleri`)}${linkList(C.districts.map(d => [app(rel, { sehir: city, ilce: d.id, kategori: cat }), d.name]))}
${DATED.includes(city) ? h2('Sezon cumartesileri') + linkList(dates.map(d => [rel(A.datePath(cat, city, d)), `${A.trDate(d)} müsait ${c.seo}`])) : ''}`);
  if (DATED.includes(city)) for (const d of dates) {
    const every = A.search({ cat, city, date: d, guests: GUESTS, radius: 120, sort: 'onerilen' }).list, rows = every.slice(0, TOP), free = every.filter(x => x.st === 'free').length, dm = A.listMeta(cat, city, d, rows);
    // En az üç müsait seçenek yoksa sayfa dizine açılmaz, site haritasına girmez.
    page(dm, A.listLd(cat, city, d, rows), [['Ana sayfa', '/'], [m.h1, m.path], [A.trDate(d)]], rel => `<p ${lead}>${A.trDate(d, true)} günü ${C.loc} ${GUESTS} kişilik düğün için ${free} müsait, ${every.length - free} opsiyonlu seçenek var.${every.length ? ` Fiyatlar ${unit(cat)} ${A.tl(Math.min(...every.map(x => x.v.price)))}'den başlar.` : ''}${every.length > TOP ? ` Aşağıda en çok önerilen ${TOP} seçenek yer alır.` : ''} Opsiyonlu tarih başka bir çift için en çok 72 saat tutulur.</p>
<p class="mt-6"><a class="btn" href="${app(rel, { sehir: city, tarih: d, kisi: GUESTS, kategori: cat })}">Bu tarihle planlamaya başla</a></p>
${rows.length ? grid(cat, rows, rel) + rowsTable(cat, rows, rel, true) : ''}
${h2('Aynı tarihte diğer kalemler')}${linkList(CATS.filter(x => x !== cat).map(x => [rel(A.datePath(x, city, d)), `${A.trDate(d)} müsait ${A.CATS[x].seo}`]))}`, free >= 3);
  }
  for (const { v } of all) {
    const vm = A.vendorMeta(v), k = A.CANCEL[v.cancel];
    page(vm, A.vendorLd(v), [['Ana sayfa', '/'], [m.h1, m.path], [v.name]], rel => `<p ${lead}>${v.desc}</p>
<div class="mt-8 grid items-start gap-8 lg:grid-cols-[1.25fr_1fr]"><figure><img class="aspect-4/3 w-full rounded-3xl object-cover shadow-md" src="${rel('/' + v.img)}" width="960" height="720" alt="${esc(`${v.name}, ${A.placeName(city, v.district)}: ${A.CREDITS[v.photo][0]} (temsili görsel)`)}" fetchpriority="high"><figcaption class="mt-3 text-sm">${A.creditHtml(v)}</figcaption></figure>
<div><p class="text-sm">Başlangıç fiyatı, ${unit(cat)}</p><p class="num text-3xl font-semibold text-ink">${A.tl(v.price)}</p><p class="mt-5"><a class="btn" href="${app(rel, { sehir: city, sec: v.id })}">Pakete Ekle ve tarih seç</a></p><div class="tbox mt-7"><table><tbody>
<tr><th scope="row">Konum</th><td>${A.placeName(city, v.district)}</td></tr>
${cat === 'muzik' ? '' : `<tr><th scope="row">Kapasite</th><td>${v.min}-${v.max} kişi</td></tr>`}
<tr><th scope="row">Özellikler</th><td>${feat(v).join(', ')}</td></tr>
${v.maxKm ? `<tr><th scope="row">Hizmet alanı</th><td>${v.maxKm} km</td></tr>` : '<tr><th scope="row">Dış tedarikçi</th><td>Kabul eder</td></tr>'}
<tr><th scope="row">Puan</th><td>${n1(v.rating)}/5, ${v.n} yorum</td></tr>
<tr><th scope="row">Deneyim</th><td>${v.done} düğün, ortalama ${v.resp} saatte yanıt</td></tr>
<tr><th scope="row">İptal koşulu</th><td>${k.name}. ${k.text}</td></tr></tbody></table></div></div></div>
${h2('Paketler ve fiyatlar')}<div class="tbox mt-5"><table class="stack">${table({ head: ['Paket', 'İçerik', `Fiyat (${unit(cat)})`], rows: A.PACKS[cat].map((p, i) => [p.name, p.inc, A.tl(A.price(v, i))]) })}</table></div>
${h2('Çift yorumları')}<div class="mt-5 grid gap-6 md:grid-cols-2">${A.REVIEWS[cat].map(([w, s, t]) => `<blockquote class="panel p-6"><p class="font-serif text-lg text-ink">${t}</p><footer class="mt-3 text-sm">${w}, ${s}/5. Örnek yorumdur.</footer></blockquote>`).join('')}</div>`);
  }
}

/* Bütün iller: şehir sayfalarına tek duraktan bağlantı verir, footer'ı yüzlerce bağlantıyla doldurmaz. */
{
  const n = CITIES.reduce((a, c) => a + A.CITIES[c].districts.length, 0), h1 = 'Bütün illerde düğün planla', path = '/iller/';
  page({ path, h1, title: '81 İlde Düğün Salonu, Yemek ve Müzik | Ayrıca', desc: `81 il ve ${n} ilçede düğün salonu, yemek firması ve müzik ekibi listeleri. İlini seç, fiyatları gör, tarihinde müsait olanları karşılaştır.` },
    { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', '@id': A.ORIGIN + path, url: A.ORIGIN + path, name: h1, inLanguage: 'tr-TR', isPartOf: { '@id': A.ORIGIN + '/#site' } }, { '@type': 'BreadcrumbList', itemListElement: [['Ana sayfa', '/'], [h1, path]].map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: A.ORIGIN + p })) }] },
    [['Ana sayfa', '/'], [h1]], rel => `<p ${lead}>81 il ve ${n} ilçe için salon, yemek ve müzik listeleri aşağıda. İlçeye göre aramak için ilin sayfasındaki ilçe bağlantılarını kullan.</p>
<ul class="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">${CITIES.map(c => `<li class="panel p-6"><h2 class="text-2xl">${A.CITIES[c].name}</h2><p class="mt-1 text-sm">${A.CITIES[c].districts.length} ilçe</p><p class="mt-2 flex flex-wrap gap-x-5">${CATS.map(k => `<a class="inline-flex min-h-11 items-center text-sage underline underline-offset-4" href="${rel(A.cityPath(k, c))}">${A.CATS[k].one}<span class="sr-only">, ${A.CITIES[c].name}</span></a>`).join('')}</p></li>`).join('\n')}</ul>`);
}

while (jobs.length) await Promise.all(jobs.splice(0, 400).map(([f, t]) => writeFile(f, t)));
const idx = pages.filter(p => p[1]).map(p => p[0]);
writeFileSync(join(DIST, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${idx.map(p => `<url><loc>${A.ORIGIN + p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
writeFileSync(join(DIST, 'robots.txt'), `# Arama ve yanıt motorları (ChatGPT araması, Perplexity, Claude araması) serbest
User-agent: OAI-SearchBot
User-agent: PerplexityBot
User-agent: Claude-SearchBot
Allow: /
Disallow: /api/
Disallow: /panel/

# Model eğitimi tarayıcıları: karar işletmeye aittir, aramada görünmeyi etkilemez.
# Kapatmak için "Allow: /" yerine "Disallow: /" yazın.
User-agent: GPTBot
User-agent: ClaudeBot
User-agent: Google-Extended
Allow: /
Disallow: /api/
Disallow: /panel/

User-agent: *
Allow: /
Disallow: /api/
Disallow: /panel/

Sitemap: ${A.ORIGIN}/sitemap.xml
`);
writeFileSync(join(DIST, 'llms.txt'), `# Ayrıca

> Düğün salonu, yemek ve müziği ayrı ayrı planlama platformu. Tarih, şehir ve kişi sayısına göre müsait tedarikçileri listeler. ${LIVE ? '' : 'Bu sürüm örnek veriyle çalışan bir prototiptir.'}

## Listeler
- [81 ilin tamamı](${A.ORIGIN}/iller/)
${A.BIG.flatMap(c => CATS.map(k => `- [${A.CITIES[c].name} ${A.CATS[k].seo}](${A.ORIGIN + A.cityPath(k, c)}): başlangıç fiyatı ${A.CATS[k].unit} ${rng(A.range(c, k))}`)).join('\n')}

## Sık sorulan sorular
${A.FAQ.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}
`);
console.log(`${pages.length} sayfa üretildi, ${idx.length} tanesi dizine uygun${LIVE ? '' : ' (demo: hepsi noindex)'}.`);
