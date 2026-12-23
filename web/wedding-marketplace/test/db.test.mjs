/* Veritabanı testleri: şema, örnek veriler ve SQL sorguları tarayıcıdaki motorla aynı sonucu verir. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { open, readVendors, saveVendor, search, statusOf, A } from '../server/database.mjs';
const db = open(':memory:'), count = t => db.get(`SELECT count(*) AS n FROM ${t}`).n, no = (re, sql, ...p) => assert.throws(() => db.run(sql, ...p), re), now = Date.now();
const user = (id, role = 'musteri') => db.run('INSERT INTO users VALUES (?, ?, ?, ?, NULL, ?)', id, role, 'Biri', `${id}@ornek.test`, now);
const ask = (id, u, vendor, day, status = 'bekliyor') => { db.run("INSERT INTO requests VALUES (?, ?, ?, 'istanbul', NULL, 200, '', ?)", id, u, day, now); return db.run("INSERT INTO request_items (request_id, vendor_id, tier, role, status, price) VALUES (?, ?, 0, 'secim', ?, 1)", id, vendor, status).lastInsertRowid; };

test('81 il, 973 ilçe ve bütün örnek işletmeler yazılır, bağlantılar sağlamdır', () => {
  assert.equal(count('provinces'), 81); assert.equal(count('districts'), 973); assert.equal(count('vendors'), A.VENDORS.length); assert.equal(count('packages'), 9);
  assert.equal(db.all('PRAGMA foreign_key_check').length, 0); assert.equal(db.get('PRAGMA integrity_check').integrity_check, 'ok');
});
test('veritabanından okunan işletme, yazılanla aynıdır', () => {
  const list = readVendors(db), pick = ({ img, did, art, ...v }) => v; assert.deepEqual(list, A.VENDORS.map(pick));
});
test('paket fiyatı görünümü motorla aynı tutarı verir', () => {
  for (const r of db.all('SELECT vendor_id, tier, price FROM vendor_prices')) assert.equal(r.price, A.price(A.byId(r.vendor_id), r.tier), r.vendor_id);
});
test('SQL araması motorun aramasıyla aynı işletmeleri aynı sırada bulur', () => {
  const ids = ['cinaralti-bahce', 'erguvan-yali'], ov = { [ids[0]]: { '2027-06-12': 'booked' }, [ids[1]]: { '2027-06-12': 'free', '2027-06-19': 'hold' } }; for (const id in ov) for (const day in ov[id]) db.run('INSERT INTO availability VALUES (?, ?, ?, NULL, NULL)', id, day, ov[id][day]);
  let n = 0; for (const city of ['istanbul', 'ankara', 'bursa', 'mugla', 'ardahan']) for (const cat of ['salon', 'yemek', 'muzik']) for (const date of ['2027-06-12', '2027-06-19', '2027-11-03']) for (const x of [
    {}, { district: A.CITIES[city].districts[2].id, radius: 15 }, { guests: 400, sort: 'ucuz', holds: false }, { sort: 'yakin', verified: true }, { filters: { [A.FILTERS[cat][0].k]: A.FILTERS[cat][0].opts.slice(0, 2), [A.FILTERS[cat][2].k]: A.FILTERS[cat][2].opts.slice(0, 2) } }, { maxPrice: A.range(city, cat).min * 2, sort: 'puan', guests: 80 }, { sort: 'pahali', venue: A.inCity(city, 'salon')[0] }]) {
    const q = { cat, city, date, guests: 200, radius: 40, district: '', sort: 'onerilen', holds: true, ...x }, js = A.search({ ...q, ov }).list, sql = search(db, { ...q, venue: q.venue?.id });
    assert.deepEqual(sql.map(r => [r.id, r.status]), js.map(r => [r.v.id, r.st]), JSON.stringify({ city, cat, date, ...x, venue: x.venue?.id })); n += js.length;
  }
  assert.ok(n > 5000); db.run('DELETE FROM availability');
});
test('aynı işletme ve gün için ikinci satır açılamaz', () => {
  db.run("INSERT INTO availability VALUES ('cinaralti-bahce', '2027-06-12', 'booked', NULL, NULL)"); no(/UNIQUE/, "INSERT INTO availability VALUES ('cinaralti-bahce', '2027-06-12', 'hold', NULL, NULL)"); db.run('DELETE FROM availability');
});
test('geçersiz kayıt veritabanına giremez', () => {
  user('u1');
  no(/CHECK/, "INSERT INTO users VALUES ('x', 'yonetici', 'Biri', 'x@ornek.test', NULL, 1)"); no(/UNIQUE/, "INSERT INTO users VALUES ('x', 'musteri', 'Biri', 'u1@ornek.test', NULL, 1)"); no(/CHECK/, "INSERT INTO users VALUES ('x', 'musteri', 'Biri', 'BUYUK@ornek.test', NULL, 1)");
  no(/CHECK/, "INSERT INTO requests VALUES ('r', 'u1', '2027-02-31', 'istanbul', NULL, 200, '', 1)"); no(/CHECK/, "INSERT INTO requests VALUES ('r', 'u1', '2027-06-12', 'istanbul', NULL, 5, '', 1)"); no(/FOREIGN KEY/, "INSERT INTO requests VALUES ('r', 'yok', '2027-06-12', 'istanbul', NULL, 200, '', 1)"); no(/FOREIGN KEY/, "INSERT INTO requests VALUES ('r', 'u1', '2027-06-12', 'istanbul', 'nilufer', 200, '', 1)");
  no(/CHECK/, "UPDATE vendors SET base_price = -5 WHERE id = 'cinaralti-bahce'"); no(/cannot store TEXT/, "UPDATE vendors SET base_price = 'bedava' WHERE id = 'cinaralti-bahce'"); no(/CHECK/, "INSERT INTO sessions VALUES ('t', NULL, NULL, NULL, 1, 1)");
});
test('istek silinince yalnızca o isteğin ayırdığı gün açılır', () => {
  const a = ask('r1', 'u1', 'cinaralti-bahce', '2027-07-10', 'teyit'), b = ask('r2', 'u1', 'cinaralti-bahce', '2027-07-11', 'kabul');
  db.run("INSERT INTO availability VALUES ('cinaralti-bahce', '2027-07-10', 'hold', ?, ?)", a, now + 1e6); db.run("INSERT INTO availability VALUES ('cinaralti-bahce', '2027-07-11', 'booked', ?, NULL)", b); db.run("INSERT INTO availability VALUES ('cinaralti-bahce', '2027-07-12', 'hold', NULL, NULL)");
  db.run('DELETE FROM requests'); assert.deepEqual(db.all('SELECT day, status, item_id FROM availability ORDER BY day').map(r => Object.values(r)), [['2027-07-10', 'free', null], ['2027-07-11', 'booked', null], ['2027-07-12', 'hold', null]]); db.run('DELETE FROM availability');
});
test('hesap silinince ona bağlı hiçbir satır kalmaz', () => {
  user('f1', 'isletme'); const v = A.rules.vendorOf({ title: 'Nar Bahçesi', cat: 'salon', city: 'bursa', district: 'nilufer', min: 50, max: 300, price: 150000, open: true, f: { style: ['Bohem'], space: ['Dış mekan'] } }); saveVendor(db, v, 'f1');
  db.run("INSERT INTO vendor_photos VALUES (?, 'image/webp', x'00', '1')", v.id); ask('r3', 'u1', v.id, '2027-08-01'); db.run("INSERT INTO availability VALUES (?, '2027-08-01', 'booked', NULL, NULL)", v.id);
  db.run("INSERT INTO plans VALUES ('u1', 'bursa', NULL, '2027-08-01', 200, 0, '{}', 1)"); db.run("INSERT INTO plan_items VALUES ('u1', ?, 'secim', 0, 0)", v.id);
  db.run("DELETE FROM users WHERE id = 'f1'"); for (const t of ['vendor_photos', 'request_items', 'availability', 'plan_items']) assert.equal(count(t), 0, t); assert.equal(count('vendors'), A.VENDORS.length); assert.equal(count('requests'), 1);
  db.run("DELETE FROM users WHERE id = 'u1'"); for (const t of ['requests', 'plans']) assert.equal(count(t), 0, t);
});
test('süresi dolan opsiyon müsait sayılır, sahipli işletmenin boş takvimi müsaittir', () => {
  db.run("INSERT INTO availability VALUES ('cinaralti-bahce', '2027-06-12', 'hold', NULL, ?)", now - 1); assert.equal(statusOf(db, 'cinaralti-bahce', '2027-06-12'), 'free'); db.run('UPDATE availability SET hold_until = ?', now + 1e6); assert.equal(statusOf(db, 'cinaralti-bahce', '2027-06-12'), 'hold'); db.run('DELETE FROM availability');
  assert.equal(statusOf(db, 'cinaralti-bahce', '2027-06-12'), A.status(A.byId('cinaralti-bahce'), '2027-06-12'));
});
test('yarım kalan işlem geri alınır', () => { assert.throws(() => db.tx(() => { user('yarim'); throw new Error('dur'); }), /dur/); assert.equal(db.get("SELECT count(*) AS n FROM users WHERE id = 'yarim'").n, 0); });
test('örnek sorguların hepsi çalışır', () => {
  const list = readFileSync(new URL('../db/ornek-sorgular.sql', import.meta.url), 'utf8').split(/^-- \d+\).*$/m).slice(1), rows = list.map(q => db.raw.prepare(q).all().length); assert.equal(rows.length, 10); for (const i of [0, 1, 2, 3, 4, 5, 9]) assert.ok(rows[i] > 0, `sorgu ${i + 1}`); assert.equal(rows[5], 81);
});
