/* API testleri: gerçek sunucu açılır, iki kişi ve bir işletme arasındaki akış ile yetki sınırları denenir. */
import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { request } from 'node:http';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { start } from '../tools/serve.mjs';
const dir = mkdtempSync(join(tmpdir(), 'ayrica-')), file = join(dir, 'test.db'), s = await start({ file, port: 0, host: '127.0.0.1', dist: fileURLToPath(new URL('..', import.meta.url)) }), { db } = s, HOST = `127.0.0.1:${s.port}`, DAY = '2028-06-10', P = 'uzun-parola';
after(async () => { await s.stop(); rmSync(dir, { recursive: true, force: true }); });

const raw = (method, path, { body, headers } = {}) => new Promise((ok, no) => {
  const text = body === undefined ? '' : typeof body === 'string' ? body : JSON.stringify(body), r = request({ host: '127.0.0.1', port: s.port, method, path, headers: { ...(text ? { 'content-type': 'application/json', 'content-length': Buffer.byteLength(text) } : {}), ...headers } }, x => { const l = []; x.on('data', b => l.push(b)).on('end', () => ok({ code: x.statusCode, headers: x.headers, buf: Buffer.concat(l), text: Buffer.concat(l).toString() })); });
  r.on('error', no); r.end(text);
});
/* Çerezini saklayan bir tarayıcı gibi davranır. */
const visitor = () => {
  const me = { jar: '', last: null, id: '' };
  me.call = async (method, path, body, headers) => { const r = await raw(method, '/api/v1/' + path, { body: method === 'GET' ? undefined : body || {}, headers: { cookie: me.jar, ...headers } }), c = r.headers['set-cookie']?.at(-1); if (c) { me.jar = c.split(';')[0]; me.flags = c; } let j = {}; try { j = JSON.parse(r.text); } catch { /* fotoğraf */ } if (j.state) { me.last = j.state; me.id = j.state.me?.id || ''; } return { ...r, ...j }; };
  me.join = (role, email, biz) => me.call('POST', 'auth/register', { role, name: 'Biri', email, pass: P, biz }); me.login = (role, email, pass = P) => me.call('POST', 'auth/login', { role, email, pass }); return me;
};
const PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const BIZ = { title: 'Nar Bahçesi', cat: 'salon', city: 'bursa', district: 'nilufer', min: '50', max: '300', price: '150000', open: true, f: { style: ['Bohem'], space: ['Dış mekan'] }, img: PNG };
const ali = visitor(), ece = visitor(), nar = visitor(), sup = () => nar.last.me.sup, order = (items, x) => ({ date: DAY, city: 'bursa', district: 'nilufer', guests: 200, note: 'Kına da var', items, ...x }), pick = (id, pkg = 0, role = 'secim') => ({ id, pkg, role });

test('kayıt: kurallar sunucuda da işler, parola veritabanında okunmaz', async () => {
  assert.equal((await ali.join('musteri', 'ali@ornek.test')).code, 200); assert.equal(ali.last.me.email, 'ali@ornek.test'); assert.match(ali.flags, /HttpOnly; SameSite=Strict/); assert.equal((await ece.join('musteri', 'ece@ornek.test')).code, 200); assert.equal((await nar.join('isletme', 'nar@ornek.test', BIZ)).code, 200);
  for (const [f, x] of [['email', { email: 'ALI@ornek.test' }], ['email', { email: 'x@' }], ['pass', { pass: '1234567890' }], ['name', { name: '' }], ['', { role: 'yonetici' }], ['title', { role: 'isletme' }], ['img', { role: 'isletme', biz: { ...BIZ, img: 'data:image/png;base64,PHNjcmlwdD5hbGVydCgxKTwvc2NyaXB0Pg==' } }]]) { const r = await visitor().call('POST', 'auth/register', { role: 'musteri', name: 'Biri', email: 'yeni@ornek.test', pass: P, ...x }); assert.equal(r.code, 400, f); assert.equal(r.field, f); }
  assert.equal(db.get('SELECT count(*) AS n FROM users').n, 4); const all = JSON.stringify([db.all('SELECT * FROM users'), db.all('SELECT * FROM sessions')]); for (const x of [P, ali.jar.split('=')[1]]) assert.ok(!all.includes(x)); assert.match(db.get("SELECT password_hash AS h FROM users WHERE email = 'ali@ornek.test'").h, /^scrypt\$17\$8\$1\$/);
});
test('yanıtlarda parola özeti yoktur, misafir hiçbir isteği göremez', async () => {
  const g = visitor(), r = await g.call('GET', 'me'); assert.equal(r.state.me, null); assert.deepEqual(r.state.reqs, []); assert.ok(!r.text.includes('@ornek.test')); assert.ok(!(await ali.call('GET', 'me')).text.includes('scrypt')); assert.equal(r.state.vendors.find(v => v.id === sup()).name, 'Nar Bahçesi');
});
test('giriş: hatalı parola ile kayıtsız e-posta aynı yanıtı alır, beşten sonra bekletir', async () => {
  const say = (email, pass = 'yanlis-deneme') => visitor().login('musteri', email, pass), plain = r => [r.code, r.field, r.error.replace(/\d+/, 'N')]; const [a, b] = [await say('ece@ornek.test'), await say('yok@ornek.test')]; assert.deepEqual(plain(a), plain(b)); assert.deepEqual(plain(a), [400, 'pass', 'E-posta veya parola hatalı.']);
  await Promise.all([1, 2, 3, 4].map(() => say('ece@ornek.test'))); const w = await say('ece@ornek.test', P); assert.equal(w.field, 'wait'); assert.ok(!JSON.stringify(db.all('SELECT * FROM login_attempts')).includes('ornek'));
  db.run('UPDATE login_attempts SET last_at = last_at - 31000'); assert.equal((await say('ece@ornek.test', P)).code, 200); assert.equal((await visitor().login('isletme', 'ece@ornek.test')).field, 'role');
});
test('örnek müşterinin hesabına parolayla girilemez', async () => { for (const p of ['', 'null', undefined, null]) assert.equal((await visitor().login('musteri', 'elifcan@ornek.example', p)).field, 'pass'); });
test('istek: tutarı veritabanı hesaplar, uymayan istek geri çevrilir', async () => {
  const bad = async (x, re) => { const r = await ali.call('POST', 'requests', x); assert.equal(r.code >= 400 && r.code < 500, true); assert.match(r.error, re); };
  await bad(order([pick(sup())], { guests: 500 }), /en çok 300/); await bad(order([pick(sup())], { date: '2020-01-01' }), /geçersiz/); await bad(order([pick('erguvan-yali')]), /listede değil/); await bad(order([pick(sup(), 0, 'aday')]), /Her kalem/); await bad(order([]), /Her kalem/);
  const r = await ali.call('POST', 'requests', { ...order([{ ...pick(sup(), 2), sum: 1, st: 'kabul' }]), user_id: ece.id }), q = r.state.reqs[0]; assert.equal(r.code, 200); assert.deepEqual([q.by, q.items[0].st, q.items[0].sum], [ali.id, 'bekliyor', 240000]); assert.equal(db.get('SELECT count(*) AS n FROM requests').n, 1);
});
test('kimse başkasının isteğini göremez, silemez, kabul edemez, yanıtlayamaz', async () => {
  const id = ali.last.reqs[0].id; await ece.call('GET', 'me'); assert.deepEqual(ece.last.reqs, []); const other = visitor(); await other.join('isletme', 'baska@ornek.test', { ...BIZ, title: 'Başka Bahçe' }); assert.deepEqual(other.last.reqs, []);
  for (const [who, m, p, b, code] of [[ece, 'DELETE', `requests/${id}`, {}, 404], [ece, 'POST', `requests/${id}/accept`, {}, 404], [other, 'POST', `vendor/requests/${id}/answer`, { yes: true }, 404], [ali, 'POST', `vendor/requests/${id}/answer`, { yes: true }, 403], [ali, 'PUT', 'vendor/calendar', { day: DAY, status: 'booked' }, 403], [other, 'PUT', 'me/plan', {}, 403], [visitor(), 'DELETE', `requests/${id}`, {}, 401], [visitor(), 'PUT', 'me/plan', {}, 401]]) assert.equal((await who.call(m, p, b)).code, code, `${m} ${p}`);
  await nar.call('GET', 'me'); assert.deepEqual([nar.last.reqs.length, nar.last.reqs[0].email, nar.last.reqs[0].note], [1, 'ali@ornek.test', 'Kına da var']); await other.call('DELETE', 'me', { pass: P });
});
test('işletme, isteğin gittiği öbür işletmeleri görmez', async () => {
  const y = db.get("SELECT id FROM vendors WHERE category = 'yemek' AND province_id = 'bursa' AND min_guests <= 200 AND max_guests >= 200 AND sample_status(id, category, ?) = 'free' AND service_km > 60", DAY).id; const r = await ece.call('POST', 'requests', order([pick(sup()), pick(y)])); assert.equal(r.code, 200, r.error); assert.equal(ece.last.reqs[0].items.length, 2);
  await nar.call('GET', 'me'); assert.deepEqual(nar.last.reqs.map(q => q.items.length), [1, 1]); assert.equal((await ece.call('DELETE', `requests/${ece.last.reqs[0].id}`)).state.reqs.length, 0);
});
test('teyit, çakışma, kabul: bir günü iki çift alamaz', async () => {
  await ece.call('POST', 'requests', order([pick(sup())])); const [a, e] = [ali.last.reqs[0].id, ece.last.reqs[0].id], ans = (id, yes) => nar.call('POST', `vendor/requests/${id}/answer`, { yes }), day = () => db.get('SELECT status, hold_until FROM availability WHERE vendor_id = ? AND day = ?', sup(), DAY);
  assert.equal((await ali.call('POST', `requests/${a}/accept`)).code, 409); assert.equal((await ans(a, true)).code, 200); assert.equal(day().status, 'hold'); assert.ok(Math.abs(day().hold_until - Date.now() - 2592e5) < 5000); assert.match((await ans(e, true)).error, /opsiyonlu/); assert.equal((await ans(a, true)).code, 404);
  await nar.call('PUT', 'vendor/calendar', { day: DAY, status: 'free' }); assert.equal((await ans(e, true)).code, 200); assert.equal((await ali.call('POST', `requests/${a}/accept`)).code, 200); assert.equal(day().status, 'booked'); assert.equal(ali.last.reqs[0].items[0].st, 'kabul');
  await ece.call('GET', 'me'); assert.equal(ece.last.reqs[0].items[0].st, 'red'); assert.equal((await ece.call('POST', `requests/${e}/accept`)).code, 409); assert.match((await ece.call('POST', 'requests', order([pick(sup())]))).error, /dolu/);
  await nar.call('DELETE', 'vendor/calendar'); assert.equal(day().status, 'booked', 'takvim başa dönünce ayrılmış gün kalır');
});
test('72 saatte kabul edilmeyen teyit düşer, gün açılır', async () => {
  const d = '2028-06-17'; await ece.call('POST', 'requests', order([pick(sup())], { date: d })); const id = ece.last.reqs[0].id; await nar.call('POST', `vendor/requests/${id}/answer`, { yes: true }); db.run('UPDATE request_items SET answered_at = answered_at - 2592e5 - 1 WHERE request_id = ?', id);
  await ece.call('GET', 'me'); assert.equal(ece.last.reqs[0].items[0].st, 'serbest'); assert.equal(ece.last.ov[sup()][d], 'free');
});
test('plan hesapta saklanır, başka ildeki veya olmayan işletme plana girmez', async () => {
  const p = { city: 'bursa', district: 'nilufer', date: DAY, guests: 210, budget: 500000, cart: { salon: { id: sup(), pkg: 1 }, yemek: { id: 'sini-sofra', pkg: 0 } }, cand: { salon: ['yok', sup()] }, filters: { salon: { style: ['Bohem', '<b>'], x: ['y'] } }, maxPrice: { salon: 900000 } };
  assert.equal((await ali.call('PUT', 'me/plan', p)).code, 200); const q = visitor(); await q.login('musteri', 'ali@ornek.test'); assert.deepEqual(q.last.plan, { city: 'bursa', district: 'nilufer', date: DAY, guests: 210, budget: 500000, cart: { salon: { id: sup(), pkg: 1 } }, cand: { salon: [sup()], yemek: [], muzik: [] }, filters: { salon: { style: ['Bohem'] }, yemek: {}, muzik: {} }, maxPrice: { salon: 900000, yemek: 0, muzik: 0 } });
});
test('ilan: fazladan alan yazılmaz, fotoğraf kendi adresinden gelir', async () => {
  const v = nar.last.vendors.find(x => x.id === sup()), f = await raw('GET', '/' + v.img); assert.equal(f.headers['content-type'], 'image/png'); assert.equal(f.buf.toString('base64'), PNG.split(',')[1]);
  const r = await nar.call('PATCH', 'me', { name: 'Yetkili', role: 'musteri', email: 'x@ornek.test', biz: { ...nar.last.me.biz, title: 'Nar <b>Avlu', cat: 'yemek', verified: true, id: 'erguvan-yali' } }), n = r.state.vendors.find(x => x.id === sup()); assert.equal(r.code, 200, r.error); assert.deepEqual([n.name, n.cat, n.verified, n.img, r.state.me.email, r.state.me.role], ['Nar bAvlu', 'salon', false, v.img, 'nar@ornek.test', 'isletme']);
});
test('örnek işletme oturumu gerçek kişilerin isteklerini görmez, sahipli işletmeye geçemez', async () => {
  const id = db.get("SELECT id FROM vendors WHERE owner_id IS NULL AND category = 'salon' AND province_id = 'bursa' AND min_guests <= 200 AND max_guests >= 200 AND sample_status(id, category, ?) = 'free'", DAY).id; await ali.call('POST', 'requests', order([pick(id)]));
  const d = visitor(); assert.equal((await d.call('POST', 'auth/demo', { vendor: id })).code, 200); assert.deepEqual(d.last.reqs, []); assert.equal((await d.call('POST', `vendor/requests/${ali.last.reqs[0].id}/answer`, { yes: true })).code, 404); assert.equal((await d.call('POST', 'auth/back')).code, 401); assert.equal((await d.call('POST', 'auth/demo', { vendor: sup() })).code, 400); assert.equal((await d.call('PATCH', 'me', { name: 'Sahte' })).code, 403); assert.equal((await d.call('DELETE', 'me', { pass: '' })).code, 403);
  await ali.call('POST', 'auth/demo', { vendor: id }); assert.equal(ali.last.reqs.length, 1); assert.equal((await ali.call('POST', `vendor/requests/${ali.last.reqs[0].id}/answer`, { yes: true })).code, 200); assert.equal((await ali.call('POST', 'auth/back')).state.me.email, 'ali@ornek.test'); assert.equal(ali.last.reqs[0].items[0].st, 'teyit');
});
test('başka siteden, başka adla veya eski sekmeden gelen istek işlenmez', async () => {
  const x = { day: DAY, status: 'free' }, go = h => nar.call('PUT', 'vendor/calendar', x, h); assert.equal((await go({ origin: 'http://kotu.test' })).code, 403); assert.equal((await go({ 'sec-fetch-site': 'cross-site' })).code, 403); assert.equal((await go({ 'content-type': 'text/plain' })).code, 415); assert.equal((await go({ 'x-account': ali.id })).code, 409); assert.equal((await go({ origin: `http://${HOST}`, 'x-account': nar.id })).code, 200);
  assert.equal((await raw('GET', '/api/v1/me', { headers: { host: 'kotu.test' } })).code, 421); assert.equal((await raw('POST', '/api/v1/auth/login', { body: '{bozuk' })).code, 400); assert.equal((await raw('POST', '/api/v1/auth/login', { body: { email: 'x'.repeat(4e4) } })).code, 413); assert.equal((await raw('GET', '/api/v1/auth/login')).code, 405); assert.equal((await raw('GET', '/api/v1/yok')).code, 404);
});
test('parametreler SQL ve yol olarak çalıştırılamaz', async () => {
  const n = db.get('SELECT count(*) AS n FROM vendors').n; for (const q of ["city=istanbul'--", 'city=__proto__', 'cat=constructor', 'date=2028-02-31', 'guests=1e9', 'radius=NaN']) assert.equal((await raw('GET', `/api/v1/search?${encodeURI(q)}&date=${DAY}`)).code, 400, q);
  const r = await raw('GET', `/api/v1/search?date=${DAY}&city=istanbul&sort=${encodeURIComponent('km; DROP TABLE vendors')}&style=${encodeURIComponent("') OR 1=1 --")}&venue=${encodeURIComponent("' OR 1=1 --")}&limit=99999`), j = JSON.parse(r.text); assert.equal(r.code, 200); assert.ok(j.total > 0 && j.items.length <= 100); assert.equal(db.get('SELECT count(*) AS n FROM vendors').n, n); assert.equal((await raw('GET', '/..%2f..%2f..%2fetc/passwd')).code, 404);
});
test('oturum: iki saat işlemsiz kalınca kapanır, yoklama süreyi uzatmaz, çıkışta anahtar geçersizdir', async () => {
  const v = visitor(); await v.login('musteri', 'ece@ornek.test'); const jar = v.jar, seen = () => db.get("SELECT max(last_seen_at) AS t FROM sessions WHERE user_id = (SELECT id FROM users WHERE email = 'ece@ornek.test')").t; db.run('UPDATE sessions SET last_seen_at = last_seen_at - 36e5'); const old = seen(); await v.call('GET', 'me'); assert.equal(seen(), old); await v.call('GET', 'me', null, { 'x-active': '1' }); assert.ok(seen() > old);
  await v.call('POST', 'auth/logout'); assert.equal(v.id, ''); v.jar = jar; await v.call('GET', 'me'); assert.equal(v.id, ''); await v.login('musteri', 'ece@ornek.test'); db.run('UPDATE sessions SET last_seen_at = last_seen_at - 72e5 - 1'); await v.call('GET', 'me'); assert.equal(v.id, '');
});
test('parola değişince öbür oturumlar kapanır; silme parola ister ve her şeyi siler', async () => {
  const a = visitor(), b = visitor(); await a.login('musteri', 'ali@ornek.test'); await b.login('musteri', 'ali@ornek.test'); assert.equal((await a.call('PUT', 'me/login', { email: 'ali@ornek.test', fresh: 'yepyeni-anahtar', pass: 'yanlis' })).field, 'pass'); assert.equal((await a.call('PUT', 'me/login', { email: 'ece@ornek.test', pass: P })).field, 'email');
  assert.equal((await a.call('PUT', 'me/login', { email: 'ali2@ornek.test', fresh: 'yepyeni-anahtar', pass: P })).state.me.email, 'ali2@ornek.test'); await b.call('GET', 'me'); assert.equal(b.id, ''); assert.equal((await a.call('DELETE', 'me', { pass: P })).field, 'pass'); const id = a.id; assert.equal((await a.call('DELETE', 'me', { pass: 'yepyeni-anahtar' })).state.me, null);
  for (const t of ['requests', 'plans', 'sessions']) assert.equal(db.get(`SELECT count(*) AS n FROM ${t} WHERE user_id = ?`, id).n, 0, t); assert.equal(db.all('PRAGMA foreign_key_check').length, 0);
});
test('kayıtlar dosyada kalır: sunucu yeniden açılınca hesap durur', async () => {
  const { open } = await import('../server/database.mjs'), again = open(file); assert.equal(again.get("SELECT name FROM users WHERE email = 'nar@ornek.test'").name, 'Yetkili'); again.run("UPDATE vendors SET base_price = 777000 WHERE id = 'erguvan-yali'"); again.close();
  assert.ok((await raw('GET', '/api/v1/catalog.js')).text.includes('"price":777000'), 'başka programdaki değişiklik siteye yansır');
});
test('sunucudan açılan sayfa veritabanına bağlanır, dosyadaki sayfa değişmez', async () => {
  const r = await raw('GET', '/'), html = readFileSync(new URL('../index.html', import.meta.url), 'utf8'); for (const x of ['src="api/v1/catalog.js"', 'src="js/db.js"', "connect-src 'self'"]) { assert.ok(r.text.includes(x), x); assert.ok(!html.includes(x), x); } assert.ok(!r.text.includes('js/account.js')); assert.equal(r.headers['x-frame-options'], 'DENY'); assert.equal(r.headers['cross-origin-resource-policy'], 'same-origin');
});
