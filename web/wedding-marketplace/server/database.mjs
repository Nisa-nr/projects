/* Veritabanı: SQLite, tek dosya (db/ayrica.db), Node.js içinde gelen node:sqlite ile. Ek paket gerekmez.
   Dosya yoksa db/schema.sql ile kurulur ve örnek verilerle doldurulur. */
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, writeFileSync, rmSync, chmodSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import '../js/places.js';
import '../js/data.js';
import '../js/samples.js';
import '../js/engine.js';
import '../js/rules.js';
const A = globalThis.AY, VERSION = 1, at = p => fileURLToPath(new URL(p, import.meta.url));
export const FILE = process.env.AYRICA_DB || at('../db/ayrica.db'), DEMO = 'ornek';
const LISTS = Object.fromEntries(Object.keys(A.CATS).map(c => [c, A.FILTERS[c].map(g => g.k)]));

/* Kısa yazım: db.all(sql, ...değerler). Değerler her zaman ? yerine bağlanır, SQL metnine eklenmez. */
export const open = (file = FILE) => {
  const raw = new DatabaseSync(file), memo = new Map();
  const prep = sql => memo.get(sql) || (memo.set(sql, raw.prepare(sql)), memo.get(sql));
  raw.exec('PRAGMA busy_timeout = 5000; PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL; PRAGMA synchronous = NORMAL; PRAGMA secure_delete = ON; PRAGMA trusted_schema = OFF;');
  const db = {
    raw, all: (sql, ...p) => prep(sql).all(...p), get: (sql, ...p) => prep(sql).get(...p), run: (sql, ...p) => prep(sql).run(...p), close: () => raw.close(),
    /* Hepsi ya da hiçbiri: fn hata verirse yapılanlar geri alınır. */
    tx: fn => { raw.exec('BEGIN IMMEDIATE'); try { const x = fn(); raw.exec('COMMIT'); return x; } catch (e) { try { raw.exec('ROLLBACK'); } catch { /* işlem zaten geri alınmış */ } throw e; } },
  };
  /* SQL içinden çağrılan üç işlev, tarayıcıdaki motorla aynı sonucu verir. */
  raw.function('km', { deterministic: true }, (a, b, c, d) => A.km({ lat: a, lng: b }, { lat: c, lng: d }));
  raw.function('sample_status', { deterministic: true }, (id, cat, day) => A.status({ id, cat }, day));
  raw.function('score', { deterministic: true }, (rating, n) => A.rank({ rating, n }));
  const v = db.get('PRAGMA user_version').user_version;
  if (v === 0) build(db); else if (v !== VERSION) { raw.close(); throw new Error(`Veritabanının sürümü (${v}) bu programla uyuşmuyor (${VERSION}). Yeniden kurmak için: npm run db:reset`); }
  if (file !== ':memory:') {
    try { chmodSync(file, 0o600); } catch { /* Windows'ta izinler farklı işler */ }
    const skip = join(dirname(file), '.gitignore'); if (!existsSync(skip)) writeFileSync(skip, '# Veritabanı dosyası kişisel veri içerir, GitHub\'a gitmesin\n*.db*\n.gitignore\n');
  }
  return db;
};

const build = db => db.tx(() => {
  db.raw.exec(readFileSync(at('../db/schema.sql'), 'utf8')); const now = Date.now();
  for (const [id, c] of Object.entries(A.CITIES)) {
    db.run('INSERT INTO provinces VALUES (?, ?, ?, ?)', id, c.name, c.lat, c.lng);
    for (const d of c.districts) db.run('INSERT INTO districts VALUES (?, ?, ?, ?, ?)', id, d.id, d.name, d.lat, d.lng);
  }
  for (const c in A.CATS) {
    A.PACKS[c].forEach((p, i) => db.run('INSERT INTO packages VALUES (?, ?, ?, ?, ?)', c, i, p.name, p.inc, p.f));
    for (const g of A.FILTERS[c]) for (const o of g.opts) db.run('INSERT INTO features (category, kind, label, value) VALUES (?, ?, ?, ?)', c, g.k, g.label, o);
  }
  db.run("INSERT INTO users VALUES (?, 'musteri', 'Elif ve Can', 'elifcan@ornek.example', NULL, ?)", DEMO, now);
  for (const v of A.VENDORS) saveVendor(db, v, null, now);
  db.raw.exec(`PRAGMA user_version = ${VERSION}`);
});

/* İşletmeyi yazar; varsa günceller. v: tarayıcıdaki tedarikçi nesnesi */
export const saveVendor = (db, v, owner, now = Date.now(), text = v.desc) => {
  db.run(`INSERT INTO vendors (id, owner_id, category, name, description, province_id, district_id, lat, lng, base_price, min_guests, max_guests, service_km, cancel_policy, photo, response_hours, weddings_done, rating, review_count, verified, created_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT (id) DO UPDATE SET name = excluded.name, description = excluded.description, province_id = excluded.province_id, district_id = excluded.district_id, lat = excluded.lat, lng = excluded.lng,
      base_price = excluded.base_price, min_guests = excluded.min_guests, max_guests = excluded.max_guests, service_km = excluded.service_km, photo = excluded.photo`,
  v.id, owner, v.cat, v.name, text || null, v.city, A.slug(v.district), v.lat, v.lng, v.price, v.min, v.max, v.maxKm ?? null, v.cancel, v.photo, v.resp, v.done, v.rating, v.n, +v.verified, now);
  db.run('DELETE FROM vendor_features WHERE vendor_id = ?', v.id);
  for (const k of LISTS[v.cat]) v[k].forEach((o, i) => db.run('INSERT INTO vendor_features SELECT ?, id, ? FROM features WHERE category = ? AND kind = ? AND value = ?', v.id, i, v.cat, k, o));
};

/* Tedarikçileri tarayıcının beklediği biçimde okur. owned: yalnızca sahibi olanlar / olmayanlar, id: tek işletme */
export const readVendors = (db, { owned, id } = {}) => {
  const [where, p] = id ? ['v.id = ?', [id]] : [`v.owner_id IS ${owned ? 'NOT ' : ''}NULL`, []], list = new Map();
  for (const r of db.all(`SELECT v.*, d.name AS district, ph.version AS shot FROM vendors v JOIN districts d ON d.province_id = v.province_id AND d.id = v.district_id LEFT JOIN vendor_photos ph ON ph.vendor_id = v.id WHERE ${where} ORDER BY v.rowid`, ...p)) {
    const v = { cat: r.category, city: r.province_id, id: r.id, name: r.name, district: r.district, lat: r.lat, lng: r.lng, price: r.base_price, min: r.min_guests, max: r.max_guests, cancel: r.cancel_policy, resp: r.response_hours, done: r.weddings_done, rating: r.rating, n: r.review_count, verified: !!r.verified, desc: r.description || `${r.district} ilçesinde yeni katılan işletme.` };
    if (r.service_km !== null) v.maxKm = r.service_km; if (r.owner_id) v.fresh = true; if (r.shot) v.img = `api/v1/vendors/${r.id}/photo?v=${r.shot}`; else v.photo = r.photo;
    for (const k of LISTS[v.cat]) v[k] = []; list.set(v.id, v);
  }
  for (const f of db.all(`SELECT vf.vendor_id AS id, f.kind, f.value FROM vendor_features vf JOIN features f ON f.id = vf.feature_id JOIN vendors v ON v.id = vf.vendor_id WHERE ${where} ORDER BY vf.vendor_id, vf.pos`, ...p)) list.get(f.id)[f.kind].push(f.value);
  return [...list.values()];
};

/* Gün durumu: önce takvim satırı (süresi dolmuş opsiyon müsait sayılır), yoksa örnek işletmede kurgu takvim. v: vendors, a: availability */
export const STATUS = "CASE WHEN a.status = 'hold' AND a.hold_until <= :now THEN 'free' ELSE coalesce(a.status, CASE WHEN v.owner_id IS NULL THEN sample_status(v.id, v.category, :day) ELSE 'free' END) END";
export const statusOf = (db, vendor, day, now = Date.now()) => db.get(`SELECT ${STATUS} AS st FROM vendors v LEFT JOIN availability a ON a.vendor_id = v.id AND a.day = :day WHERE v.id = :id`, { day, now, id: vendor })?.st;

/* Arama, engine.js içindeki search() ile aynı kurallarla ama SQL'de. Sıralama metni istekten gelmez, bu listeden seçilir. */
const ORDER = {
  onerilen: "status = 'hold', score(rating, review_count) DESC", ucuz: 'base_price', pahali: 'base_price DESC', puan: 'rating DESC', yakin: 'km', yanit: 'response_hours',
};
export const search = (db, q) => {
  const D = A.district(q.city, q.district), c = A.CITIES[q.city], x = q.cat !== 'salon' && q.venue ? db.get('SELECT lat, lng FROM vendors WHERE id = ?', q.venue) : null, from = x || D || c, p = { now: Date.now(), day: q.date, city: q.city, cat: q.cat, lat: from.lat, lng: from.lng, guests: q.guests, radius: q.radius, district: D?.id || '' }, more = [];
  for (const g of A.FILTERS[q.cat]) {
    const on = g.opts.filter(o => q.filters?.[g.k]?.includes(o)); if (!on.length) continue; on.forEach((o, i) => { p[`${g.k}${i}`] = o; });
    more.push(`(SELECT count(*) FROM vendor_features vf JOIN features f ON f.id = vf.feature_id WHERE vf.vendor_id = v.id AND f.kind = '${g.k}' AND f.value IN (${on.map((_, i) => `:${g.k}${i}`)})) >= ${g.all ? on.length : 1}`);
  }
  if (q.maxPrice) { more.push('v.base_price <= :price'); p.price = q.maxPrice; } if (q.verified) more.push('v.verified = 1');
  return db.all(`WITH near AS (
      SELECT v.rowid AS n, v.id, v.name, v.district_id, v.base_price, v.rating, v.review_count, v.response_hours, v.service_km, :district = '' OR v.district_id = :district AS own, km(:lat, :lng, v.lat, v.lng) AS km, ${STATUS} AS status
      FROM vendors v LEFT JOIN availability a ON a.vendor_id = v.id AND a.day = :day
      WHERE v.province_id = :city AND v.category = :cat AND :guests BETWEEN v.min_guests AND v.max_guests${more.map(m => `\n        AND ${m}`).join('')})
    SELECT id, name, district_id, base_price, rating, review_count, status, km, own FROM near
    WHERE status <> 'booked' ${q.holds === false ? "AND status = 'free'" : ''} AND ${q.cat === 'salon' ? '(own OR km <= :radius)' : 'km <= min(:radius, service_km)'}
    ORDER BY own DESC, ${ORDER[q.sort] || ORDER.onerilen}, n`, p);
};

export const reset = (file = FILE) => { for (const x of ['', '-wal', '-shm', '-journal']) rmSync(file + x, { force: true }); };
export const exists = (file = FILE) => existsSync(file);
export { A };
