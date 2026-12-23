/* Güvenlik testleri: hesap modülüne saldırgan gözüyle bakar. Tarayıcı deposu sahte bir nesneyle taklit edilir. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { webcrypto as W } from 'node:crypto';
const box = new Map(); Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: { getItem: k => box.has(k) ? box.get(k) : null, setItem: (k, v) => { box.set(k, String(v)); }, removeItem: k => { box.delete(k); } } });
for (const f of ['places', 'data', 'credits', 'samples', 'engine', 'seo', 'rules', 'account']) await import(`../js/${f}.js`);
const A = globalThis.AY, acc = A.acc, KEY = 'ayrica-hesap', isField = f => e => e.field === f, rows = () => JSON.parse(box.get(KEY)), P = 'uzun-parola';
const add = (email, x) => acc.register({ role: 'musteri', name: 'Biri', email, pass: P, ...x });
const BIZ = { title: 'Nar Bahçesi', cat: 'salon', city: 'bursa', district: 'nilufer', min: '50', max: '300', price: '150000', open: true, f: { style: ['Bohem'], space: ['Dış mekan'] } };

test('kolay tahmin edilen parola kabul edilmez', async () => {
  for (const pass of ['kisa-9kr', '1234567890', '0532 123 45 67', 'aaaaaaaaaaaa', 'parola12345', 'Şifre.2027!', 'qwertyqwerty', 'galatasaray1905', 'x'.repeat(129), 'kaya-ailesi-27', 'alikaya.99-xyz', '', undefined]) await assert.rejects(add('ali.kaya@ornek.test', { name: 'Ali Kaya', pass }), isField('pass'), String(pass));
});
test('depoda parola, düz veya okunur biçimde bulunmaz; tuz kişiye özeldir', async () => {
  await add('a@ornek.test'); await add('b@ornek.test'); const [a, b] = rows(); assert.ok(![...box.values()].some(v => v.includes(P))); assert.notEqual(a.salt, b.salt); assert.notEqual(a.hash, b.hash); assert.ok(a.rounds >= 600000);
  assert.deepEqual(Object.keys(acc.get(a.id)).filter(k => ['hash', 'salt', 'rounds'].includes(k)), []);
});
test('beş hatadan sonra doğru parola bile bekler, kayıtsız e-posta aynı iletiyi alır, süre dolunca açılır', async () => {
  const say = async (email, pass) => { try { return await acc.login({ role: 'musteri', email, pass }); } catch (e) { return e.message; } }, now = Date.now;
  for (const email of ['a@ornek.test', 'yok@ornek.test']) { const all = await Promise.all(Array.from({ length: 7 }, () => say(email, 'yanlis-deneme'))); assert.equal(all.filter(x => /hatalı\.$/.test(x)).length, 5, 'aynı anda gönderilen denemeler de sayılır'); assert.match(all[6], /sonra tekrar dene/); }
  const plain = x => x.replace(/\d+/, 'N'); assert.equal(plain(await say('a@ornek.test', P)), plain(await say('yok@ornek.test', P))); // kalan süre dışında aynı assert.ok(!box.get('ayrica-deneme').includes('ornek.test'));
  try { Date.now = () => now() + 31000; assert.match(await say('a@ornek.test', P), /^u[0-9a-f]{16}$/); assert.equal(box.get('ayrica-deneme').match(/\[/g).length, 1); } finally { Date.now = now; }
});
test('e-posta, parola ve hesap silme şimdiki parolayı ister', async () => {
  const id = await add('c@ornek.test'), old = rows().find(u => u.id === id).hash;
  await assert.rejects(acc.secure(id, { email: 'hirsiz@ornek.test', pass: '' }), isField('pass')); await assert.rejects(acc.secure(id, { email: 'c@ornek.test', fresh: 'yepyeni-anahtar', pass: 'yanlis' }), isField('pass')); await assert.rejects(acc.remove(id), isField('pass'));
  await assert.rejects(acc.secure(id, { email: 'c@ornek.test', fresh: '1234567890', pass: P }), isField('fresh')); await assert.rejects(acc.secure(id, { email: 'b@ornek.test', pass: P }), isField('email'));
  acc.update(id, { name: 'Biri', email: 'hirsiz@ornek.test' }); assert.equal(acc.get(id).email, 'c@ornek.test'); assert.equal(rows().find(u => u.id === id).hash, old);
  await acc.secure(id, { email: 'd@ornek.test', fresh: 'yepyeni-anahtar', pass: P }); await assert.rejects(acc.login({ role: 'musteri', email: 'd@ornek.test', pass: P }), isField('pass')); assert.equal(await acc.login({ role: 'musteri', email: 'd@ornek.test', pass: 'yepyeni-anahtar' }), id);
});
test('eski, zayıf özetli kayıt girişte güçlendirilir', async () => {
  const id = await add('eski@ornek.test'), salt = '0f'.repeat(16), key = await W.subtle.importKey('raw', new TextEncoder().encode(P), 'PBKDF2', false, ['deriveBits']);
  const hash = Buffer.from(await W.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 310000, salt: Buffer.from(salt, 'hex') }, key, 256)).toString('hex');
  box.set(KEY, JSON.stringify(rows().map(u => { if (u.id !== id) return u; const { rounds, ...x } = u; return { ...x, salt, hash }; }))); assert.equal(await acc.login({ role: 'musteri', email: 'eski@ornek.test', pass: P }), id);
  const u = rows().find(x => x.id === id); assert.ok(u.rounds >= 600000); assert.notEqual(u.hash, hash); assert.equal(await acc.login({ role: 'musteri', email: 'eski@ornek.test', pass: P }), id);
});
test('başka sekmede açılan hesap kaybolmaz, aynı e-posta iki kez alınamaz', async () => {
  const mine = add('yaris@ornek.test'), other = { ...rows()[0], id: 'u' + '1'.repeat(16), email: 'yaris@ornek.test' }; await Promise.resolve(); box.set(KEY, JSON.stringify([...rows(), other])); // özet hesaplanırken öteki sekme yazar
  await assert.rejects(mine, isField('email')); assert.equal(rows().filter(u => u.email === 'yaris@ornek.test').length, 1);
});
test('bozuk veya elle değiştirilmiş kayıt sayfayı durdurmaz, örnek işletme ele geçirilemez', async () => {
  const good = rows()[0], ex = A.byId('cinaralti-bahce'), n = A.VENDORS.length;
  for (const x of ['{}', '5', '"x"', 'null', '{bozuk', '[null,1,"a",[]]']) { box.set(KEY, x); acc.sync(); assert.equal(acc.get(good.id), undefined, x); }
  box.set(KEY, JSON.stringify([good, { ...good, id: '<img>' }, { ...good, id: 'u' + '2'.repeat(16), rounds: 1 }, { ...good, id: 'u' + '3'.repeat(16), role: 'isletme', sup: ex.id, biz: BIZ }, { ...good, id: 'u' + '4'.repeat(16), role: 'isletme', sup: 'yeni', biz: { ...BIZ, f: 5 } }])); acc.sync();
  assert.ok(acc.get(good.id)); assert.equal(A.byId(ex.id), ex); assert.equal(A.VENDORS.length, n); for (const d of '234') assert.equal(acc.get('u' + d.repeat(16)), undefined);
});
test('formda gönderilen fazladan alan kayda girmez, ilanın kimliği seçilemez', async () => {
  const id = await acc.register({ role: 'isletme', name: 'Yetkili', email: 'firma@ornek.test', pass: P, biz: { ...BIZ, id: 'cinaralti-bahce', verified: true, rating: 5, pass: P } }), u = rows().find(x => x.id === id), v = A.byId(u.sup);
  assert.ok(!('verified' in u.biz) && !('pass' in u.biz)); assert.equal(v.verified, false); assert.equal(v.rating, 0); assert.notEqual(v.id, 'cinaralti-bahce'); await acc.remove(id, P); assert.equal(A.byId(u.sup), undefined);
});
test('ilandaki fiyat ile ilk paketin fiyatı aynıdır', () => { for (const price of [1, 400, 9999, 123456]) for (const cat of ['salon', 'yemek', 'muzik']) { assert.equal(A.price({ cat, price }, 0), price); assert.ok(A.price({ cat, price }, 2) >= A.price({ cat, price }, 1) && A.price({ cat, price }, 1) >= price); } });
test('sayfada satır içi betik ve olay yoktur, güvenlik politikası dardır', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'), csp = html.match(/Content-Security-Policy" content="([^"]+)"/)[1];
  for (const x of ["default-src 'none'", "script-src 'self'", "base-uri 'none'", "form-action 'none'"]) assert.ok(csp.includes(x), x); assert.doesNotMatch(csp, /unsafe|\*|connect-src|script-src[^;]*http/);
  assert.doesNotMatch(html, /\son[a-z]+=|javascript:|\sstyle=/); assert.deepEqual([...html.matchAll(/<script([^>]*)>/g)].map(m => m[1]).filter(a => !/ src="js\/\w+\.js"| type="application\/ld\+json"/.test(a)), []);
  for (const f of readdirSync(new URL('../js', import.meta.url))) assert.doesNotMatch(readFileSync(new URL(`../js/${f}`, import.meta.url), 'utf8'), /\beval\(|new Function|document\.write|insertAdjacentHTML|\sstyle="|\son(click|error|load)="/, f);
});
