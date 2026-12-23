import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import '../js/places.js';
import '../js/data.js';
import '../js/credits.js';
import '../js/samples.js';
import '../js/engine.js';
import '../js/seo.js';
import '../js/rules.js';
import '../js/account.js';
const A = globalThis.AY, D = '2027-06-12', Q = { city: 'istanbul', date: D, guests: 200, radius: 40 };

test('tarih adresi ödevdeki biçimdedir', () => {
  assert.equal(A.datePath('salon', 'istanbul', '2027-06-15'), '/mekanlar/istanbul/15-haziran-2027-musait-dugun-salonlari/');
});
test('işletme kimlikleri benzersizdir', () => assert.equal(new Set(A.VENDORS.map(v => v.id)).size, A.VENDORS.length));
test('81 il ve 973 ilçe vardır, konumlar Türkiye sınırları içindedir', () => {
  const C = Object.entries(A.CITIES), D = C.flatMap(([k, c]) => c.districts.map(d => ({ k, c, ...d })));
  assert.equal(C.length, 81); assert.equal(D.length, 973); assert.equal(D.filter(d => d.name === 'Merkez').length, 51);
  for (const [k, c] of C) { assert.equal(k, A.slug(c.name)); assert.equal(new Set(c.districts.map(d => d.id)).size, c.districts.length, k); }
  for (const p of [...D, ...C.map(x => x[1])]) assert.ok(p.lat > 35.8 && p.lat < 42.2 && p.lng > 25.6 && p.lng < 44.9, p.name);
  for (const d of D) assert.ok(A.km(d.c, d) < 215, `${d.name}, ${d.c.name}`);
  assert.deepEqual([D.length && A.CITIES.istanbul.districts.length, A.CITIES.ankara.districts.length, A.CITIES.izmir.districts.length, A.CITIES.konya.districts.length], [39, 25, 30, 31]);
});
test('il adının bulunma eki ünlü ve ünsüz uyumuna göredir', () => {
  for (const [k, x] of Object.entries({ istanbul: "İstanbul'da", izmir: "İzmir'de", sinop: "Sinop'ta", tokat: "Tokat'ta", mus: "Muş'ta", gaziantep: "Gaziantep'te", hakkari: "Hakkâri'de", kirklareli: "Kırklareli'nde", mugla: "Muğla'da" })) assert.equal(A.CITIES[k].loc, x);
});
test('her ilçede her kategoriden en az iki örnek işletme vardır', () => {
  for (const [c, C] of Object.entries(A.CITIES)) for (const cat in A.CATS) for (const d of C.districts) assert.ok(A.inCity(c, cat).filter(v => v.did === d.id).length >= 2, `${c}/${d.id}/${cat}`);
  for (const v of A.VENDORS) { assert.ok(A.district(v.city, v.did), v.id); assert.ok(A.km(v, A.district(v.city, v.did)) < 25, v.id); assert.ok(v.min < v.max && v.price > 0 && v.rating <= 5 && v.n <= v.done, v.id); }
});
test('ilçe seçilince önce o ilçe, sonra yarıçap içindeki komşular gelir', () => {
  for (const cat in A.CATS) for (const [city, district] of [['mugla', 'bodrum'], ['istanbul', 'kadikoy'], ['konya', 'aksehir'], ['adiyaman', 'merkez']]) {
    const D = A.district(city, district), r = A.search({ ...Q, city, district, cat }).list, k = r.findIndex(x => !x.own);
    for (const [i, x] of r.entries()) { assert.equal(x.own, x.v.did === district); assert.ok(k < 0 || i < k === x.own); assert.ok(x.own && cat === 'salon' || A.km(D, x.v) <= 40); assert.equal(x.v.city, city); }
  }
});
test('ilçe ve salon birlikte seçilince yemek uzaklığı salona göre ölçülür', () => {
  const venue = A.byId('tas-ambar'), r = A.search({ ...Q, cat: 'yemek', district: 'kadikoy', venue, radius: 60 }).list;
  assert.ok(r.length); for (const x of r) assert.equal(x.dist, A.km(venue, x.v));
});
test('dolu tedarikçi hiçbir aramada çıkmaz', () => {
  for (let i = 0; i < 30; i++) for (const cat in A.CATS) for (const city in A.CITIES)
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
    assert.equal(e.makesOffer[0].price, v.price); assert.equal(e.aggregateRating.reviewCount, v.n); assert.ok(e.address.addressLocality && e.address.addressLocality !== 'Merkez');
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
test('her işletmenin görseli vardır', () => { for (const v of new Map(A.VENDORS.map(v => [v.img, v])).values()) assert.ok(readFileSync(new URL('../' + v.img, import.meta.url)).length > 5000, v.img); });
test('her fotoğrafın künyesi eksiksizdir ve JSON-LD içinde yer alır', () => {
  assert.deepEqual(Object.keys(A.CREDITS).filter(k => k !== 'hero').sort(), [...new Set(A.VENDORS.map(v => v.photo))].sort());
  for (const [id, c] of Object.entries(A.CREDITS)) { assert.ok(c.length === 4 && c.every(Boolean), id); assert.match(c[3], /^https:\/\/www\.flickr\.com\/photos\//); assert.ok(readFileSync(new URL(`../img/${id}.webp`, import.meta.url)).length > 5000); }
  const v = A.byId('erguvan-yali'), i = A.entity(v, '2027-06-12', 'free').image; assert.equal(i.creditText, A.CREDITS[v.photo][1]); assert.ok(i.license && i.acquireLicensePage && i.contentUrl.endsWith(v.img));
});

/* ---- hesaplar ---- */
const BIZ = { title: 'Nar Bahçesi', cat: 'salon', city: 'bursa', district: 'nilufer', min: '50', max: '300', price: '150000', open: true, f: { style: ['Bohem'], space: ['Dış mekan'], perks: ['Otopark'] } };
const isField = f => e => e.field === f;
test('müşteri kayıt olur ve giriş yapar, parola veya özeti dışarı verilmez', async () => {
  const id = await A.acc.register({ role: 'musteri', name: ' Deneme  Kişi ', email: ' Kisi@Ornek.test ', pass: 'uzun-parola' });
  assert.deepEqual(A.acc.get(id), { id, role: 'musteri', name: 'Deneme Kişi', email: 'kisi@ornek.test', sup: undefined, biz: undefined });
  assert.equal(await A.acc.login({ role: 'musteri', email: 'KISI@ornek.test', pass: 'uzun-parola' }), id);
  await assert.rejects(A.acc.login({ role: 'musteri', email: 'kisi@ornek.test', pass: 'yanlis-parola' }), isField('pass'));
  await assert.rejects(A.acc.login({ role: 'isletme', email: 'kisi@ornek.test', pass: 'uzun-parola' }), isField('role'));
  await A.acc.remove(id, 'uzun-parola'); await assert.rejects(A.acc.login({ role: 'musteri', email: 'kisi@ornek.test', pass: 'uzun-parola' }), isField('pass'));
});
test('kayıtsız e-posta ile yanlış parola aynı hatayı verir', async () => {
  const id = await A.acc.register({ role: 'musteri', name: 'Biri', email: 'var@ornek.test', pass: 'uzun-parola' }), msg = email => A.acc.login({ role: 'musteri', email, pass: 'yanlis-parola' }).catch(e => e.message);
  assert.equal(await msg('var@ornek.test'), await msg('yok@ornek.test')); await A.acc.remove(id, 'uzun-parola');
});
test('eksik veya geçersiz kayıt alanı reddedilir', async () => {
  const ok = { role: 'musteri', name: 'Biri', email: 'biri@ornek.test', pass: 'uzun-parola' }, id = await A.acc.register(ok);
  for (const [f, x] of [['name', { name: ' ' }], ['email', { email: 'biri@' }], ['email', {}], ['pass', { email: 'b@ornek.test', pass: '1234567' }]]) await assert.rejects(A.acc.register({ ...ok, ...x }), isField(f), f);
  for (const [f, x] of [['title', { title: '' }], ['district', { district: 'kadikoy' }], ['max', { max: '40' }], ['price', { price: '' }], ['style', { f: { space: ['Dış mekan'] } }], ['open', { open: false }]]) await assert.rejects(A.acc.register({ ...ok, role: 'isletme', biz: { ...BIZ, ...x } }), isField(f), f);
  await A.acc.remove(id, 'uzun-parola');
});
test('kayıt olan işletme aramada çıkar, bilgisi değişince yenilenir, silinince kalkar', async () => {
  const n = A.VENDORS.length, id = await A.acc.register({ role: 'isletme', name: 'Yetkili', email: 'isletme@ornek.test', pass: 'uzun-parola', biz: BIZ }), sup = A.acc.get(id).sup;
  const found = city => A.search({ cat: 'salon', city, district: city === 'bursa' ? 'nilufer' : 'cankaya', date: '2027-06-12', guests: 200, radius: 40, filters: {}, sort: 'onerilen' }).list.find(r => r.v.id === sup);
  const v = found('bursa').v; assert.equal(found('bursa').st, 'free'); assert.equal(v.verified, false); assert.equal(A.entity(v).aggregateRating, undefined); assert.match(A.vendorMeta(v).desc, /Yeni işletme/);
  A.acc.update(id, { name: 'Yetkili', biz: { ...BIZ, city: 'ankara', district: 'cankaya' } }); assert.equal(found('bursa'), undefined); assert.ok(found('ankara')); assert.equal(A.acc.ownerOf(sup), id);
  await A.acc.remove(id, 'uzun-parola'); assert.equal(A.byId(sup), undefined); assert.equal(found('ankara'), undefined); assert.equal(A.VENDORS.length, n);
});
test('işletme metni HTML etiketi veya nitelik açamaz, örnek işletmenin kimliğini alamaz', () => {
  const v = A.acc.vendorOf({ ...BIZ, title: '<img src=x onerror="a()">', desc: "'><script>" }); assert.doesNotMatch(v.name + v.desc, /[<>"'`]/);
  const first = A.VENDORS.find(x => x.cat === 'salon' && x.city === 'bursa'); assert.equal(A.byId(A.acc.vendorOf({ ...BIZ, title: first.name, district: first.did }).id), undefined);
  assert.equal(A.acc.vendorOf({ ...BIZ, img: 'https://ornek.test/a.webp' }).img, undefined);
});
