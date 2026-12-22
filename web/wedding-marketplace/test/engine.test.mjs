import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../js/data.js';
import '../js/credits.js';
import '../js/engine.js';
import '../js/seo.js';
const A = globalThis.AY, D = '2027-06-12', Q = { city: 'istanbul', date: D, guests: 200, radius: 40 };

test('tarih adresi ödevdeki biçimdedir', () => {
  assert.equal(A.datePath('salon', 'istanbul', '2027-06-15'), '/mekanlar/istanbul/15-haziran-2027-musait-dugun-salonlari/');
});
test('işletme kimlikleri benzersizdir', () => assert.equal(new Set(A.VENDORS.map(v => v.id)).size, A.VENDORS.length));
test('dolu tedarikçi hiçbir aramada çıkmaz', () => {
  for (let i = 0; i < 60; i++) for (const cat in A.CATS) for (const city in A.CITIES)
    for (const r of A.search({ ...Q, city, cat, date: A.addDays(D, i) }).list) assert.notEqual(A.status(r.v, A.addDays(D, i)), 'booked');
});
test('tedarikçinin takvim değişikliği aramaya yansır', () => {
  const id = A.search({ ...Q, cat: 'salon' }).list[0].v.id, has = ov => A.search({ ...Q, cat: 'salon', ov }).list.some(r => r.v.id === id);
  assert.ok(has({})); assert.ok(!has({ [id]: { [D]: 'booked' } }));
});
test('kapasite ve hizmet yarıçapı uygulanır', () => {
  const venue = A.byId('tas-ambar');
  for (const cat of ['yemek', 'muzik']) for (const r of A.search({ ...Q, cat, venue, radius: 60 }).list) {
    assert.ok(A.km(venue, r.v) <= Math.min(60, r.v.maxKm)); assert.ok(r.v.min <= 200 && r.v.max >= 200);
  }
});
test('mesafe hesabı: Taksim - Kadıköy yaklaşık 6 km', () => { const k = A.km({ lat: 41.037, lng: 28.985 }, { lat: 40.99, lng: 29.025 }); assert.ok(k > 5.5 && k < 7, k); });
test('diyet filtresi seçilenlerin hepsini arar', () => {
  for (const r of A.search({ ...Q, cat: 'yemek', filters: { diet: ['Vegan', 'Helal'] } }).list) assert.ok(r.v.diet.includes('Vegan') && r.v.diet.includes('Helal'));
});
test('toplam = salon + kişi başı × misafir + müzik', () => {
  const t = A.total({ salon: { id: 'cinaralti-bahce', pkg: 0 }, yemek: { id: 'sini-sofra', pkg: 0 }, muzik: { id: 'plak-gecesi', pkg: 0 } }, 200);
  assert.equal(t.sum, 285000 + 1250 * 200 + 58000);
});
test('uyumsuz kombinasyon engellenir', () => {
  const c = A.conflicts({ salon: { id: 'baglar-ciftligi', pkg: 0 }, yemek: { id: 'atolye-tabak', pkg: 0 } }, { city: 'istanbul', date: D, guests: 300, ov: { 'baglar-ciftligi': { [D]: 'free' }, 'atolye-tabak': { [D]: 'free' } } });
  assert.deepEqual(c.map(x => x.block), [true, true]); // kapasite aşımı ve hizmet alanı
});
test('otomatik eşleştirme müsait ve bütçeye uygun ikili seçer', () => {
  const venue = A.byId('cinaralti-bahce'), q = { ...Q, venue, radius: 60 }, rich = A.autoMatch(q), lean = A.autoMatch({ ...q, budget: rich.sum - 1 });
  assert.equal(A.status(rich.yemek, D), 'free'); assert.equal(A.status(rich.muzik, D), 'free'); assert.ok(lean.sum < rich.sum);
});
test('takvim durum makinesi çifte rezervasyonu reddeder', () => {
  assert.equal(A.transition('free', 'hold'), 'hold'); assert.equal(A.transition('hold', 'hold'), null); assert.equal(A.transition('booked', 'book'), null); assert.equal(A.transition('hold', 'expire'), 'free');
});
test('doğrudan cevaplar 40-60 kelimedir', () => { for (const [q, a] of A.FAQ) { const n = a.split(/\s+/).filter(w => /[\p{L}\d]/u.test(w)).length; assert.ok(n >= 40 && n <= 60, `${q}: ${n}`); } });
test('SSS örneğindeki hesap doğrudur', () => assert.equal(320000 + 1450 * 200 + 95000, 705000));
test('liste sayfasının fiyat aralığı yalnızca listelenenlerden gelir', () => {
  const m = A.listMeta('salon', 'istanbul', D, [{ v: A.byId('tas-ambar') }, { v: A.byId('teras-34') }]);
  assert.ok(m.desc.includes('190.000 TL ile 260.000 TL')); assert.ok(m.desc.length <= 160, m.desc.length);
});
test('JSON-LD şemaları istenen türleri ve alanları içerir', () => {
  const want = { salon: 'EventVenue', yemek: 'FoodEstablishment', muzik: 'MusicGroup' };
  for (const v of A.VENDORS) {
    const e = A.entity(v, D, 'free'); assert.ok([e['@type']].flat().includes(want[v.cat])); assert.equal(e.makesOffer.length, 3);
    assert.equal(e.makesOffer[0].price, v.price); assert.equal(e.aggregateRating.reviewCount, v.n); assert.ok(e.address.addressLocality);
  }
});
test('index.html içindeki SSS ve JSON-LD veriyle eşleşir', () => {
  const h = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), ld = JSON.parse(h.match(/id="ld">([\s\S]*?)<\/script>/)[1]);
  assert.deepEqual(ld, A.homeLd()); for (const [q, a] of A.FAQ) assert.ok(h.includes(q) && h.includes(a));
});

/* ---- Tasarım: renk çiftleri WCAG AA sınırını geçmeli ---- */
const css = readFileSync(new URL('../src/app.css', import.meta.url), 'utf8'), tok = Object.fromEntries([...css.matchAll(/--color-([\w-]+): (#[0-9a-f]{6})/g)].map(m => [m[1], m[2]]));
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
const ratio = (a, b) => { const [x, y] = [lum(tok[a]), lum(tok[b])].sort((p, q) => q - p); return (x + .05) / (y + .05); };
test('metin ve zemin çiftleri en az 4,5:1', () => {
  for (const [a, b] of [['ink', 'ivory'], ['ink', 'white'], ['ink', 'gold'], ['ink', 'gold-soft'], ['mute', 'ivory'], ['mute', 'white'], ['mute', 'sand'], ['mute', 'mist'], ['sage', 'white'], ['sage', 'ivory'], ['sage', 'mist'], ['white', 'sage'], ['ivory', 'sage'], ['ivory', 'sage-deep'], ['gold-soft', 'ink'], ['plum', 'white'], ['free', 'free-bg'], ['hold', 'hold-bg'], ['full', 'full-bg'], ['danger', 'danger-bg']])
    assert.ok(ratio(a, b) >= 4.5, `${a}/${b}: ${ratio(a, b).toFixed(2)}`);
});
test('form kenarları en az 3:1', () => assert.ok(ratio('edge', 'white') >= 3 && ratio('edge', 'ivory') >= 3));
test('her işletmenin görseli vardır', () => { for (const v of A.VENDORS) assert.ok(readFileSync(new URL('../' + v.img, import.meta.url)).length > 5000, v.img); });
test('her fotoğrafın künyesi eksiksizdir ve JSON-LD içinde yer alır', () => {
  assert.deepEqual(Object.keys(A.CREDITS).filter(k => k !== 'hero').sort(), A.VENDORS.map(v => v.id).sort());
  for (const [id, c] of Object.entries(A.CREDITS)) { assert.ok(c.length === 4 && c.every(Boolean), id); assert.match(c[3], /^https:\/\/www\.flickr\.com\/photos\//); assert.ok(readFileSync(new URL(`../img/${id}.webp`, import.meta.url)).length > 5000); }
  const v = A.byId('erguvan-yali'), i = A.entity(v, '2027-06-12', 'free').image; assert.equal(i.creditText, A.CREDITS[v.id][1]); assert.ok(i.license && i.acquireLicensePage && i.contentUrl.endsWith(v.img));
});
