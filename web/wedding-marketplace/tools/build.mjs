/* 1) index.html içindeki işaretli bölümleri veriden doldurur.
   2) dist/ altına taranabilir statik sayfaları, sitemap.xml, robots.txt ve llms.txt dosyalarını üretir.
   --live: noindex kaldırılır. Yalnızca gerçek tedarikçi verisiyle kullanın. */
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../js/data.js';
import '../js/engine.js';
import '../js/seo.js';
const A = globalThis.AY, ROOT = join(dirname(fileURLToPath(import.meta.url)), '..'), DIST = join(ROOT, 'dist'), LIVE = process.argv.includes('--live');
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`), CATS = Object.keys(A.CATS), CITIES = Object.keys(A.CITIES), GUESTS = 200;
const today = A.iso(new Date()), n1 = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1 });

/* ---- index.html ---- */
const fill = (html, name, body) => html.replace(new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`), (_, a, b) => a + body + b);
const table = t => `<thead><tr>${t.head.map(h => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r => `<tr>${r.map((c, i) => i ? `<td>${c}</td>` : `<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody>`;
const faqHtml = A.FAQ.map(([q, a]) => `<article id="${A.slug(q)}"><h3>${q}</h3><p>${a}</p></article>`).join('\n');
const rng = r => `${A.tl(r.min)} - ${A.tl(r.max)}`;
const prices = CITIES.map(c => { const [s, y, m] = CATS.map(k => A.range(c, k)); return `<tr><th scope="row">${A.CITIES[c].name}</th><td>${rng(s)}</td><td>${rng(y)}</td><td>${rng(m)}</td><td>${A.tl(s.min + y.min * GUESTS + m.min)}</td></tr>`; }).join('\n');
let index = readFileSync(join(ROOT, 'index.html'), 'utf8');
index = fill(index, 'faq', '\n' + faqHtml + '\n'); index = fill(index, 'prices', '\n' + prices + '\n'); index = fill(index, 'versus', table(A.VERSUS));
// JSON-LD içinde HTML yorumu geçersizdir; script gövdesi bütünüyle değiştirilir.
index = index.replace(/(<script type="application\/ld\+json" id="ld">)[\s\S]*?(<\/script>)/, (_, a, b) => `${a}\n${A.ldText(A.homeLd())}\n${b}`);
writeFileSync(join(ROOT, 'index.html'), index);

/* docs/SEO-AEO.md içindeki JSON-LD örnekleri koddan üretilir, elle yazılmaz. */
const DOC = join(ROOT, 'docs/SEO-AEO.md'), code = o => '\n```html\n<script type="application/ld+json">\n' + A.ldText({ '@context': 'https://schema.org', ...o }) + '\n</script>\n```\n';
let doc = readFileSync(DOC, 'utf8');
for (const [k, id] of [['ld-salon', 'erguvan-yali'], ['ld-yemek', 'sini-sofra'], ['ld-muzik', 'plak-gecesi']]) doc = fill(doc, k, code(A.entity(A.byId(id), '2027-06-12', 'free')));
doc = fill(doc, 'ld-sss', code(A.faqLd(A.FAQ.slice(0, 2))));
writeFileSync(DOC, doc);

/* ---- dist ---- */
rmSync(DIST, { recursive: true, force: true }); mkdirSync(DIST);
for (const f of ['js', 'img', 'styles.css']) cpSync(join(ROOT, f), join(DIST, f), { recursive: true });
const pages = [];
const robots = ok => `<meta name="robots" content="${LIVE && ok ? 'index,follow,max-image-preview:large' : 'noindex,follow'}">`;
const cityLinks = up => CITIES.flatMap(c => CATS.map(k => `<a href="${up}${A.cityPath(k, c).slice(1)}">${A.CITIES[c].name} ${A.CATS[k].seo}</a>`)).join('\n');
writeFileSync(join(DIST, 'index.html'), fill(index, 'links', '\n' + cityLinks('') + '\n').replace(/<meta name="robots"[^>]*>/, robots(true)));
pages.push(['/', true]);

const page = (m, ld, crumbs, body, ok = true) => {
  const up = '../'.repeat(m.path.split('/').length - 2), dir = join(DIST, m.path), rel = p => up + p.replace(/^\//, '');
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), `<!DOCTYPE html>
<html lang="tr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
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
<meta property="og:image" content="${A.ORIGIN}/img/og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Figtree:wght@400;600;700&family=Gloock&display=swap">
<link rel="stylesheet" href="${up}styles.css">
<script type="application/ld+json">
${A.ldText(ld)}
</script>
</head>
<body>
<header class="top"><a class="brand" href="${up || './'}">Ayrıca</a><nav aria-label="Ana menü"><a href="${up}#planla">Planla</a><a href="${up}#sss">Sorular</a></nav></header>
<main class="band">
<nav aria-label="İçerik yolu" class="mut">${crumbs.map(([t, p]) => p ? `<a href="${rel(p) || './'}">${t}</a> / ` : `<span aria-current="page">${t}</span>`).join('')}</nav>
<h1 style="margin:12px 0">${m.h1}</h1>
${body(rel)}
</main>
<footer class="foot"><p class="brand">Ayrıca</p><p>Üniversite projesi prototipi. İşletmeler, fiyatlar ve yorumlar örnek veridir. Son güncelleme: <time datetime="${today}">${A.trDate(today)}</time></p><nav aria-label="Şehir sayfaları">${cityLinks(up)}</nav></footer>
</body>
</html>
`);
  pages.push([m.path, ok]);
};
const unit = c => A.CATS[c].unit, feat = v => v.cat === 'salon' ? [...v.style, ...v.space] : v.cat === 'yemek' ? [...v.menu, ...v.diet] : [...v.kind, ...v.genre];
const ST = { free: 'Müsait', hold: 'Opsiyonlu' };
const rowsTable = (cat, rows, rel, dated) => `<div class="scroll" style="margin:24px 0"><table><thead><tr><th scope="col">İşletme</th>${dated ? '<th scope="col">Durum</th>' : ''}<th scope="col">İlçe</th><th scope="col">Başlangıç fiyatı (${unit(cat)})</th>${cat === 'muzik' ? '' : '<th scope="col">Kapasite</th>'}<th scope="col">Özellikler</th><th scope="col">Puan</th></tr></thead><tbody>
${rows.map(({ v, st }) => `<tr><th scope="row"><a href="${rel(A.vendorPath(v))}">${v.name}</a></th>${dated ? `<td><span class="st ${st}">${ST[st]}</span></td>` : ''}<td>${v.district}</td><td>${A.tl(v.price)}</td>${cat === 'muzik' ? '' : `<td>${v.min}-${v.max} kişi</td>`}<td>${feat(v).join(', ')}</td><td>${n1(v.rating)} (${v.n})</td></tr>`).join('\n')}
</tbody></table></div>`;
const app = (rel, p) => `${rel('/') || './'}?${new URLSearchParams(p).toString().replace(/&/g, '&amp;')}#planla`;

/* Tarih sayfaları: en yakın sezonun cumartesileri ve ödevdeki örnek tarih. Her gün için sayfa açmak ince içerik üretir. */
const dates = []; { let y = +today.slice(0, 4); if (today > `${y}-08-01`) y++; for (let d = `${y}-05-01`; d <= `${y}-09-30`; d = A.addDays(d, 1)) if (A.parse(d).getDay() === 6 || d === '2027-06-15') dates.push(d); }

for (const city of CITIES) for (const cat of CATS) {
  const C = A.CITIES[city], c = A.CATS[cat], all = A.VENDORS.filter(v => v.city === city && v.cat === cat).map(v => ({ v })), r = A.range(city, cat);
  const m = A.listMeta(cat, city, null, all);
  page(m, A.listLd(cat, city, null, all), [['Ana sayfa', '/'], [m.h1]], rel => `<p class="lead">${C.name} listesinde ${all.length} seçenek var. Başlangıç fiyatları ${unit(cat)} ${rng(r)} arasında değişir. Kesin fiyat, tarih ve kişi sayısı girilince tedarikçinin teklifiyle belirlenir.</p>
<p><a class="btn" href="${app(rel, { sehir: city, kategori: cat })}">Tarihimde müsait olanları göster</a></p>
${rowsTable(cat, all, rel)}
<h2>Sezon cumartesileri</h2><ul>${dates.map(d => `<li><a href="${rel(A.datePath(cat, city, d))}">${A.trDate(d)} müsait ${c.seo}</a></li>`).join('')}</ul>`);
  for (const d of dates) {
    const rows = A.search({ cat, city, date: d, guests: GUESTS, radius: 120, sort: 'onerilen' }).list, free = rows.filter(x => x.st === 'free').length, dm = A.listMeta(cat, city, d, rows);
    // En az üç müsait seçenek yoksa sayfa dizine açılmaz, site haritasına girmez.
    page(dm, A.listLd(cat, city, d, rows), [['Ana sayfa', '/'], [m.h1, m.path], [A.trDate(d)]], rel => `<p class="lead">${A.trDate(d, true)} günü ${C.loc} ${GUESTS} kişilik düğün için ${free} müsait, ${rows.length - free} opsiyonlu seçenek var.${rows.length ? ` Fiyatlar ${unit(cat)} ${A.tl(Math.min(...rows.map(x => x.v.price)))}'den başlar.` : ''} Opsiyonlu tarih başka bir çift için en çok 72 saat tutulur.</p>
<p><a class="btn" href="${app(rel, { sehir: city, tarih: d, kisi: GUESTS, kategori: cat })}">Bu tarihle planlamaya başla</a></p>
${rows.length ? rowsTable(cat, rows, rel, true) : ''}
<h2>Aynı tarihte diğer kalemler</h2><ul>${CATS.filter(x => x !== cat).map(x => `<li><a href="${rel(A.datePath(x, city, d))}">${A.trDate(d)} müsait ${A.CATS[x].seo}</a></li>`).join('')}</ul>`, free >= 3);
  }
  for (const { v } of all) {
    const vm = A.vendorMeta(v), k = A.CANCEL[v.cancel];
    page(vm, A.vendorLd(v), [['Ana sayfa', '/'], [m.h1, m.path], [v.name]], rel => `<p class="lead">${v.desc}</p>
<img src="${rel('/' + v.img)}" width="480" height="300" alt="${esc(`${v.name}, ${v.district} ${C.name} (çizim)`)}" style="border-radius:14px" fetchpriority="high">
<div class="scroll" style="margin:24px 0"><table><tbody>
<tr><th scope="row">Konum</th><td>${v.district}, ${C.name}</td></tr>
${cat === 'muzik' ? '' : `<tr><th scope="row">Kapasite</th><td>${v.min}-${v.max} kişi</td></tr>`}
<tr><th scope="row">Özellikler</th><td>${feat(v).join(', ')}</td></tr>
${v.maxKm ? `<tr><th scope="row">Hizmet alanı</th><td>${v.maxKm} km</td></tr>` : '<tr><th scope="row">Dış tedarikçi</th><td>Kabul eder</td></tr>'}
<tr><th scope="row">Puan</th><td>${n1(v.rating)}/5, ${v.n} yorum</td></tr>
<tr><th scope="row">Deneyim</th><td>${v.done} düğün, ortalama ${v.resp} saatte yanıt</td></tr>
<tr><th scope="row">İptal koşulu</th><td>${k.name}. ${k.text}</td></tr></tbody></table></div>
<h2>Paketler ve fiyatlar</h2><div class="scroll" style="margin:16px 0"><table>${table({ head: ['Paket', 'İçerik', `Fiyat (${unit(cat)})`], rows: A.PACKS[cat].map((p, i) => [p.name, p.inc, A.tl(A.price(v, i))]) })}</table></div>
<h2>Çift yorumları</h2>${A.REVIEWS[cat].map(([w, s, t]) => `<p style="margin:10px 0"><b>${w}, ${s}/5.</b> ${t}</p>`).join('')}
<p style="margin-top:20px"><a class="btn" href="${app(rel, { sehir: city, sec: v.id })}">Sepete ekle ve tarih seç</a></p>`);
  }
}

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
${CITIES.flatMap(c => CATS.map(k => `- [${A.CITIES[c].name} ${A.CATS[k].seo}](${A.ORIGIN + A.cityPath(k, c)}): başlangıç fiyatı ${A.CATS[k].unit} ${rng(A.range(c, k))}`)).join('\n')}

## Sık sorulan sorular
${A.FAQ.map(([q, a]) => `### ${q}\n${a}`).join('\n\n')}
`);
console.log(`${pages.length} sayfa üretildi, ${idx.length} tanesi dizine uygun${LIVE ? '' : ' (demo: hepsi noindex)'}.`);
