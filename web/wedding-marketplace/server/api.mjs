/* API: /api/v1/... Kim olduğu yalnızca oturum çerezinden okunur, istek gövdesindeki kimliğe bakılmaz.
   Her sorgu kişinin kendi kayıtlarıyla sınırlıdır; başkasının kaydı "bulunamadı" sayılır. */
import { randomBytes, createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { isIP } from 'node:net';
import { A, DEMO, readVendors, saveVendor, search, statusOf } from './database.mjs';
import { seal, verify, turn, limiter, sessions } from './auth.mjs';
const { fail, checkName, checkMail, checkPass, inUse, vendorOf, mail } = A.rules, CATS = Object.keys(A.CATS), HOLD = 2592e5, id = () => randomBytes(8).toString('hex');
const stop = (code, msg) => { throw Object.assign(new Error(msg), { code }); };
const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, text = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', whole = (x, lo, hi) => Number.isInteger(x) && x >= lo && x <= hi, known = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const list = (x, n) => Array.isArray(x) ? x.slice(0, n).map(obj) : [];

export const createApi = db => {
  const S = sessions(db), limit = limiter(db);

  /* ---- Okuma ---- */
  const expire = () => { // teyidin üstünden 72 saat geçtiyse opsiyon düşer
    const old = Date.now() - HOLD; if (!db.get("SELECT 1 FROM request_items WHERE status = 'teyit' AND answered_at < ? LIMIT 1", old)) return;
    db.tx(() => {
      db.run("UPDATE availability SET status = 'free', item_id = NULL, hold_until = NULL WHERE status = 'hold' AND item_id IN (SELECT id FROM request_items WHERE status = 'teyit' AND answered_at < ?)", old);
      db.run("UPDATE request_items SET status = 'serbest' WHERE status = 'teyit' AND answered_at < ?", old);
    });
  };
  const form = v => ({ cat: v.cat, title: v.name, city: v.city, district: A.slug(v.district), min: v.min, max: v.max, price: v.price, maxKm: v.maxKm, f: Object.fromEntries(A.FILTERS[v.cat].map(g => [g.k, v[g.k]])), desc: db.get('SELECT description AS d FROM vendors WHERE id = ?', v.id).d || '', open: true, img: v.img });
  const requests = me => {
    const own = me.role === 'musteri', rows = own ? db.all('SELECT r.*, u.name, u.email FROM requests r JOIN users u ON u.id = r.user_id WHERE r.user_id = ? ORDER BY r.created_at DESC, r.rowid DESC', me.id)
      : db.all(`SELECT r.*, u.name, u.email FROM requests r JOIN users u ON u.id = r.user_id WHERE r.id IN (SELECT request_id FROM request_items WHERE vendor_id = ?) ${me.demo ? 'AND r.user_id IN (?, ?)' : ''} ORDER BY r.created_at DESC, r.rowid DESC`, me.vendor, ...(me.demo ? [DEMO, me.back?.id ?? DEMO] : []));
    return rows.map(r => ({ // işletme, isteğin gittiği öbür işletmeleri görmez; örnek işletmeler arasında geçiş yapılabilsin diye onlar birbirini görür
      id: r.id, at: r.created_at, date: r.day, city: r.province_id, district: r.district_id ? A.district(r.province_id, r.district_id).name : '', guests: r.guests, by: r.user_id, name: r.name, email: r.email, note: r.note,
      items: db.all(`SELECT i.vendor_id AS id, i.tier AS pkg, i.role, i.price AS sum, i.status AS st, i.answered_at AS t FROM request_items i JOIN vendors v ON v.id = i.vendor_id WHERE i.request_id = ? ${own ? '' : me.demo ? 'AND v.owner_id IS NULL' : 'AND i.vendor_id = ?'} ORDER BY i.id`, r.id, ...(own || me.demo ? [] : [me.vendor])),
    }));
  };
  const plan = user => {
    const p = db.get('SELECT * FROM plans WHERE user_id = ?', user); if (!p) return null; const x = JSON.parse(p.filters), cart = {}, cand = Object.fromEntries(CATS.map(c => [c, []]));
    for (const i of db.all('SELECT i.*, v.category FROM plan_items i JOIN vendors v ON v.id = i.vendor_id WHERE i.user_id = ? ORDER BY i.pos', user)) if (i.role === 'secim') cart[i.category] = { id: i.vendor_id, pkg: i.tier }; else cand[i.category].push(i.vendor_id);
    return { city: p.province_id, district: p.district_id || '', date: p.day, guests: p.guests, budget: p.budget, cart, cand, filters: x.filters, maxPrice: x.maxPrice };
  };
  /* Sayfanın bilmesi gereken her şey: hesap, istekler, değişen takvim günleri, kayıtlı işletmeler */
  const state = me => {
    const own = readVendors(db, { owned: true }), ov = {}; for (const a of db.all('SELECT vendor_id, day, status FROM availability WHERE day >= ?', A.addDays(A.iso(new Date()), -31))) (ov[a.vendor_id] ||= {})[a.day] = a.status;
    const mine = me?.role === 'isletme' && !me.demo ? own.find(v => v.id === me.vendor) : null;
    return { at: Date.now(), me: me && { id: me.id, role: me.role, name: me.name, email: me.email, sup: me.vendor, demo: me.demo || undefined, biz: mine ? form(mine) : undefined }, back: me?.back || null, plan: me?.role === 'musteri' ? plan(me.id) : null, vendors: own, reqs: me ? requests(me) : [], ov };
  };
  let page, stampOf = -1; // liste, veritabanı başka bir programla değiştirilince yeniden hazırlanır
  const catalog = () => {
    const v = db.get('PRAGMA data_version').data_version; if (page && v === stampOf) return page; stampOf = v;
    const js = `/* Örnek işletmeler, veritabanından */\nAY.API = 'api/v1/';\nAY.VENDORS = ${JSON.stringify(readVendors(db))};\n`; return (page = { js, zip: gzipSync(js, { level: 1 }), tag: `"${createHash('sha256').update(js).digest('base64url').slice(0, 20)}"` });
  };

  /* ---- Hesap ---- */
  const local = c => /^(::1|(::ffff:)?127\.)/.test(c.ip) || fail('', 'Bu bağlantı şifreli değil, parola güvenle gönderilemez. Siteyi sunucunun çalıştığı bilgisayarda aç veya örnek hesapla dene.');
  const free = (c, role, email, self = '') => { // kayıtlı e-postalar tek tek denenerek listelenemesin diye bu yanıt da sayılır
    const key = [`i:${c.ip}`, 30]; limit.check(key); if (db.get('SELECT 1 FROM users WHERE role = ? AND email = ? AND id <> ?', role, email, self)) { limit.count(key); inUse(); } return email;
  };
  const taken = v => !!db.get('SELECT 1 FROM vendors WHERE id = ?', v);
  const vendorFrom = (biz, self) => { const v = vendorOf(obj(biz), self, taken); if (v.img) { v.shot = photoOf(v.img); v.photo = v.cat === 'salon' ? 'salon-02' : v.cat === 'yemek' ? 'yemek-19' : 'muzik-21'; } return v; };
  const MAGIC = { webp: b => b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP', jpeg: b => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff, png: b => b.readUInt32BE(0) === 0x89504e47 };
  const photoOf = url => { const [, kind, b64] = url.match(/^data:image\/(webp|jpeg|png);base64,(.+)$/), data = Buffer.from(b64, 'base64'); if (data.length < 16 || !MAGIC[kind](data)) fail('img', 'Bu dosya açılamadı. JPG, PNG veya WebP dene.'); if (data.length > 8e5) fail('img', 'Fotoğraf çok büyük. Daha küçük bir dosya dene.'); return { mime: `image/${kind}`, data }; };
  const putVendor = (v, owner, biz) => {
    saveVendor(db, v, owner, Date.now(), A.rules.clean(biz.desc, 200));
    if (v.shot) db.run('INSERT INTO vendor_photos VALUES (?, ?, ?, ?) ON CONFLICT (vendor_id) DO UPDATE SET mime = excluded.mime, data = excluded.data, version = excluded.version', v.id, v.shot.mime, v.shot.data, id());
    else if (!text(biz.img, 9).startsWith('api/v1/')) db.run('DELETE FROM vendor_photos WHERE vendor_id = ?', v.id); // formda fotoğraf yoksa eskisi de kalkar
  };
  const need = (c, ...roles) => { if (!c.me) stop(401, 'Oturumun kapandı. Yeniden giriş yap.'); if (!roles.includes(c.me.role)) stop(403, 'Bu işlem senin hesap türünde yok.'); return c.me; };
  const real = c => { const m = need(c, 'musteri', 'isletme'); if (m.demo) stop(403, 'Örnek hesabın bilgileri değişmez.'); return m; };
  const prove = async (c, pass) => { // açık kalmış oturumla e-posta, parola ve hesap değiştirilemez
    const u = db.get('SELECT * FROM users WHERE id = ?', c.me.id), keys = [[`e:${u.email}`, 5], [`i:${c.ip}`, 30]]; limit.check(...keys);
    if (!await verify(pass, u.password_hash)) { limit.count(...keys); fail('pass', 'Şimdiki parolan hatalı.'); } limit.clear(keys[0][0]);
  };
  const enter = (c, x) => { c.me = S.start(c.req, c.res, x); return {}; };

  const register = c => {
    local(c); const { role, name, email, pass } = c.body, biz = obj(c.body.biz); if (!['musteri', 'isletme'].includes(role)) fail('', 'Hesap türünü seç.');
    const who = { name: checkName(name), email: checkMail(email) }; free(c, role, who.email); if (role === 'isletme') vendorFrom(biz); checkPass(pass, who);
    return turn(async () => {
      const key = [`k:${c.ip}`, 20]; limit.check(key); const hash = await seal(pass), user = `u${id()}`;
      db.tx(() => { if (db.get('SELECT 1 FROM users WHERE role = ? AND email = ?', role, who.email)) inUse(); db.run('INSERT INTO users VALUES (?, ?, ?, ?, ?, ?)', user, role, who.name, who.email, hash, Date.now()); if (role === 'isletme') putVendor(vendorFrom(biz), user, biz); }); limit.count(key);
      return enter(c, { user });
    });
  };
  const login = c => {
    local(c); const email = mail(text(c.body.email, 200)), role = c.body.role === 'isletme' ? 'isletme' : 'musteri', keys = [[`e:${email}`, 5], [`i:${c.ip}`, 30]];
    return turn(async () => { // iki hesap türü için de hep bir özet hesaplanır
      limit.check(...keys); const own = ['musteri', 'isletme'].map(r => db.get('SELECT * FROM users WHERE role = ? AND email = ?', r, email)), ok = []; for (const u of own) ok.push(await verify(c.body.pass, u?.password_hash));
      const hit = own.find((u, i) => ok[i] && u.role === role) || own.find((u, i) => ok[i]); if (!hit) { limit.count(...keys); fail('pass', 'E-posta veya parola hatalı.'); } limit.clear(keys[0][0]);
      if (hit.role !== role) fail('role', hit.role === 'isletme' ? 'Bu bilgiler bir işletme hesabına ait.' : 'Bu bilgiler bir müşteri hesabına ait.');
      return enter(c, { user: hit.id });
    });
  };
  const demo = c => { // örnek hesaplar parolasızdır ve yalnızca örnek kayıtlara ulaşır
    const v = c.body.vendor; if (v === undefined) return enter(c, { user: DEMO });
    if (!db.get('SELECT 1 FROM vendors WHERE id = ? AND owner_id IS NULL', text(v, 90))) fail('', 'Bu işletmenin kendi hesabı var. Yanıtlamak için o hesapla giriş yap.');
    return enter(c, { vendor: v, back: c.me?.role === 'musteri' ? c.me.id : c.me?.back?.id });
  };
  const back = c => { if (!c.me?.back) stop(401, 'Dönülecek hesap yok.'); return enter(c, { user: c.me.back.id }); };
  const profile = c => {
    const me = real(c), name = checkName(c.body.name), biz = obj(c.body.biz), v = me.role === 'isletme' && vendorFrom({ ...biz, cat: db.get('SELECT category FROM vendors WHERE owner_id = ?', me.id).category }, me.vendor);
    db.tx(() => { db.run('UPDATE users SET name = ? WHERE id = ?', name, me.id); if (v) putVendor(v, me.id, biz); }); return again(c);
  };
  const again = c => { c.me = S.read(c.req); return {}; };
  const secureIt = c => {
    local(c); const me = real(c), { fresh, pass } = c.body, email = free(c, me.role, checkMail(c.body.email), me.id); if (fresh) checkPass(fresh, { name: me.name, email }, 'fresh');
    return turn(async () => {
      await prove(c, pass); const hash = fresh ? await seal(fresh) : null; free(c, me.role, email, me.id);
      db.run('UPDATE users SET email = ?, password_hash = coalesce(?, password_hash) WHERE id = ?', email, hash, me.id); if (!hash) return again(c); S.endAll(me.id); return enter(c, { user: me.id });
    });
  };
  const remove = c => { local(c); const me = real(c); return turn(async () => { await prove(c, c.body.pass); db.run('DELETE FROM users WHERE id = ?', me.id); S.end(c.req, c.res); c.me = null; return {}; }); }; // plan, istekler, ilan ve oturumlar yabancı anahtarlarla birlikte silinir

  /* ---- Plan ---- */
  const savePlan = c => {
    const me = need(c, 'musteri'), b = c.body, cart = obj(b.cart), cand = obj(b.cand), f = obj(b.filters), mp = obj(b.maxPrice); if (!known(A.CITIES, b.city) || !A.isDate(b.date) || !whole(b.guests, 20, 1500)) stop(400, 'Plan eksik.');
    const filters = JSON.stringify({ filters: Object.fromEntries(CATS.map(k => [k, Object.fromEntries(A.FILTERS[k].map(g => [g.k, g.opts.filter(o => Array.isArray(obj(f[k])[g.k]) && f[k][g.k].includes(o))]).filter(x => x[1].length))])), maxPrice: Object.fromEntries(CATS.map(k => [k, whole(mp[k], 0, 1e9) ? mp[k] : 0])) });
    db.tx(() => {
      db.run('INSERT INTO plans VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (user_id) DO UPDATE SET province_id = excluded.province_id, district_id = excluded.district_id, day = excluded.day, guests = excluded.guests, budget = excluded.budget, filters = excluded.filters, updated_at = excluded.updated_at',
        me.id, b.city, A.district(b.city, b.district) ? b.district : null, b.date, b.guests, whole(b.budget, 0, 1e9) ? b.budget : 0, filters, Date.now());
      db.run('DELETE FROM plan_items WHERE user_id = ?', me.id); let n = 0; const add = (v, role, tier, k) => db.run('INSERT OR IGNORE INTO plan_items SELECT ?, id, ?, ?, ? FROM vendors WHERE id = ? AND category = ? AND province_id = ?', me.id, role, whole(tier, 0, 2) ? tier : 0, n++, text(v, 90), k, b.city);
      for (const k of CATS) { if (cart[k]) add(obj(cart[k]).id, 'secim', cart[k].pkg, k); for (const v of Array.isArray(cand[k]) ? cand[k].slice(0, 60) : []) add(v, 'aday', 0, k); }
    }); return { quiet: true };
  };

  /* ---- Teklif istekleri ---- */
  const setDay = (vendor, day, status, item = null, until = null) => db.run('INSERT INTO availability VALUES (?, ?, ?, ?, ?) ON CONFLICT (vendor_id, day) DO UPDATE SET status = excluded.status, item_id = excluded.item_id, hold_until = excluded.hold_until', vendor, day, status, item, until);
  const ask = c => {
    const me = need(c, 'musteri'), b = c.body, seen = new Set(), items = list(b.items, 60).map(i => ({ id: text(i.id, 90), tier: whole(i.pkg, 0, 2) ? i.pkg : 0, role: i.role === 'aday' ? 'aday' : 'secim' })).filter(i => !seen.has(i.id) && seen.add(i.id));
    if (!known(A.CITIES, b.city) || !A.isDate(b.date) || b.date < A.iso(new Date()) || !whole(b.guests, 20, 1500)) stop(400, 'Tarih, il veya kişi sayısı geçersiz.');
    return db.tx(() => { // aramadan sonra bir şey değişmiş olabilir: her koşul yeniden denetlenir
      if (db.get('SELECT count(*) AS n FROM requests WHERE user_id = ? AND created_at > ?', me.id, Date.now() - 36e5).n >= 30) stop(429, 'Bir saatte çok fazla istek gönderdin. Biraz sonra tekrar dene.');
      for (const i of items) {
        i.v = db.get('SELECT * FROM vendors WHERE id = ? AND province_id = ?', i.id, b.city) || stop(409, 'Seçtiğin işletmelerden biri artık listede değil.');
        if (statusOf(db, i.id, b.date) === 'booked') stop(409, `${i.v.name} bu tarihte dolu.`);
        if (b.guests < i.v.min_guests && i.role === 'secim') stop(409, `${i.v.name} en az ${i.v.min_guests} kişi kabul ediyor.`); if (b.guests > i.v.max_guests && i.role === 'secim') stop(409, `${i.v.name} en çok ${i.v.max_guests} kişi kabul ediyor.`);
      }
      const main = items.filter(i => i.role === 'secim'), hall = main.find(i => i.v.category === 'salon')?.v; if (!main.length || new Set(main.map(i => i.v.category)).size < main.length) stop(400, 'Her kalem için bir seçim yap.');
      for (const { v } of main) if (hall && v !== hall && A.km(hall, v) > v.service_km) stop(409, `${v.name}, salona ${Math.round(A.km(hall, v))} km uzakta. Hizmet alanı ${v.service_km} km.`);
      const r = id(); db.run('INSERT INTO requests VALUES (?, ?, ?, ?, ?, ?, ?, ?)', r, me.id, b.date, b.city, A.district(b.city, b.district) ? b.district : null, b.guests, text(b.note, 500).trim(), Date.now());
      for (const i of items) db.run("INSERT INTO request_items (request_id, vendor_id, tier, role, price) SELECT ?, vendor_id, tier, ?, price * CASE category WHEN 'yemek' THEN ? ELSE 1 END FROM vendor_prices WHERE vendor_id = ? AND tier = ?", r, i.role, b.guests, i.id, i.tier); // tutarı tarayıcı değil veritabanı hesaplar
      return { msg: `${items.length} işletmeye istek iletildi` };
    });
  };
  const mine = (c, r) => db.get('SELECT * FROM requests WHERE id = ? AND user_id = ?', r, need(c, 'musteri').id) || stop(404, 'İstek bulunamadı.');
  const drop = (c, r) => { mine(c, r); db.run('DELETE FROM requests WHERE id = ? AND user_id = ?', r, c.me.id); return { msg: 'İstek silindi' }; };
  /* Kabul: seçilen bütün tarihler tek işlemde dolu yapılır, biri kapanmışsa hiçbiri yazılmaz. */
  const accept = (c, rid) => db.tx(() => {
    const r = mine(c, rid), all = db.all('SELECT i.*, v.name FROM request_items i JOIN vendors v ON v.id = i.vendor_id WHERE i.request_id = ?', rid), main = all.filter(i => i.role === 'secim'); if (!main.length || main.some(i => i.status !== 'teyit')) stop(409, 'Seçtiklerinin hepsi henüz teyit vermedi.');
    const shut = main.filter(i => statusOf(db, i.vendor_id, r.day) === 'booked'); if (shut.length) { for (const i of shut) db.run("UPDATE request_items SET status = 'red' WHERE id = ?", i.id); return { msg: `${shut.map(i => i.name).join(', ')} bu tarihi sonradan kapattı. Yerine başka bir seçenek sor.` }; }
    for (const i of all) if (i.role === 'secim') {
      db.run("UPDATE request_items SET status = 'kabul' WHERE id = ?", i.id); setDay(i.vendor_id, r.day, 'booked', i.id);
      db.run("UPDATE request_items SET status = 'red' WHERE vendor_id = ? AND status = 'teyit' AND request_id IN (SELECT id FROM requests WHERE day = ? AND id <> ?)", i.vendor_id, r.day, rid); // bir günü iki çift alamaz
    } else if (i.status !== 'red') { db.run("UPDATE availability SET status = 'free', item_id = NULL, hold_until = NULL WHERE item_id = ? AND status = 'hold'", i.id); db.run("UPDATE request_items SET status = 'serbest' WHERE id = ?", i.id); }
    return { msg: 'Tarih seçtiğin takvimlerde ayrıldı', done: true };
  });

  /* ---- İşletme ---- */
  const firm = c => need(c, 'isletme').vendor;
  const answer = (c, rid) => db.tx(() => {
    const v = firm(c), i = db.get(`SELECT i.id, r.day FROM request_items i JOIN requests r ON r.id = i.request_id WHERE r.id = ? AND i.vendor_id = ? AND i.status = 'bekliyor' ${c.me.demo ? 'AND r.user_id IN (?, ?)' : ''}`, rid, v, ...(c.me.demo ? [DEMO, c.me.back?.id ?? DEMO] : [])) || stop(404, 'Bekleyen istek bulunamadı.'), st = statusOf(db, v, i.day), now = Date.now();
    if (c.body.yes === true) {
      if (!A.transition(st, 'hold')) stop(409, `Tarih şu an ${st === 'hold' ? 'opsiyonlu' : 'dolu'}. Önce takvimden müsait yap.`);
      setDay(v, i.day, 'hold', i.id, now + HOLD); db.run("UPDATE request_items SET status = 'teyit', answered_at = ? WHERE id = ?", now, i.id); return { msg: 'Teyit gönderildi, tarih 72 saat ayrıldı' };
    }
    db.run("UPDATE request_items SET status = 'red', answered_at = ? WHERE id = ?", now, i.id); if (st === 'free') setDay(v, i.day, 'booked'); return { msg: 'Dolu bildirildi' }; // gün başka bir çifte opsiyonluysa onun hakkı bozulmaz
  });
  const calendar = c => { const v = firm(c), { day, status } = c.body; if (!A.isDate(day) || day < A.iso(new Date()) || day > '2099' || !['free', 'hold', 'booked'].includes(status)) stop(400, 'Gün veya durum geçersiz.'); setDay(v, day, status); return {}; };
  const clearDays = c => { db.run('DELETE FROM availability WHERE vendor_id = ? AND item_id IS NULL', firm(c)); return { msg: 'Takvim başa döndü' }; }; // isteklere ayrılmış günler kalır

  /* ---- Herkese açık arama ---- */
  const find = c => {
    const q = c.url.searchParams, n = (k, d) => q.has(k) ? Number(q.get(k)) : d, cat = q.get('cat') || 'salon', city = q.get('city') || 'istanbul', date = q.get('date'), guests = n('guests', 200), radius = n('radius', 40);
    if (!known(A.CATS, cat) || !known(A.CITIES, city) || !A.isDate(date) || !whole(guests, 1, 5000) || !(radius > 0 && radius <= 500)) stop(400, 'cat, city, date (YYYY-AA-GG), guests veya radius geçersiz.');
    const rows = search(db, { cat, city, date, guests, radius, district: q.get('district') || '', venue: q.get('venue') || '', sort: q.get('sort') || '', holds: q.get('holds') !== '0', verified: q.get('verified') === '1', maxPrice: n('max', 0) || 0, filters: Object.fromEntries(A.FILTERS[cat].map(g => [g.k, q.getAll(g.k)])) }), limitN = Math.min(100, Math.max(1, n('limit', 24) || 24));
    return { json: { total: rows.length, items: rows.slice(0, limitN) } };
  };
  const vendor = (c, v) => { const [x] = readVendors(db, { id: v }); return x ? { json: { ...x, packages: db.all('SELECT tier, name, includes, price, unit FROM vendor_prices WHERE vendor_id = ? ORDER BY tier', v) } } : stop(404, 'İşletme bulunamadı.'); };
  const photo = (c, v) => { const p = db.get('SELECT mime, data FROM vendor_photos WHERE vendor_id = ?', v) || stop(404, 'Fotoğraf yok.'); return { raw: Buffer.from(p.data), type: p.mime, cache: 'private, max-age=31536000, immutable' }; };

  const V = '([a-z0-9-]{1,90})', Q = '([0-9a-f]{16})', ROUTES = [
    ['GET', 'me', c => ({})], ['PATCH', 'me', profile, 12e5], ['DELETE', 'me', remove], ['PUT', 'me/login', secureIt], ['PUT', 'me/plan', savePlan],
    ['POST', 'auth/register', register, 12e5], ['POST', 'auth/login', login], ['POST', 'auth/logout', c => { S.end(c.req, c.res); c.me = null; return {}; }], ['POST', 'auth/demo', demo], ['POST', 'auth/back', back],
    ['POST', 'requests', ask], ['DELETE', `requests/${Q}`, drop], ['POST', `requests/${Q}/accept`, accept], ['POST', `vendor/requests/${Q}/answer`, answer], ['PUT', 'vendor/calendar', calendar], ['DELETE', 'vendor/calendar', clearDays],
    ['GET', 'search', find], ['GET', `vendors/${V}`, vendor], ['GET', `vendors/${V}/photo`, photo],
  ].map(([m, p, fn, max = 3e4]) => ({ m, re: new RegExp(`^/api/v1/${p}$`), fn, max }));

  const read = async (req, max) => {
    if (!/^application\/json\b/.test(req.headers['content-type'] || '')) stop(415, 'JSON bekleniyor.'); let n = 0; const parts = [];
    for await (const b of req) { n += b.length; if (n > max) stop(413, 'Gönderilen bilgi çok büyük.'); parts.push(b); } try { return obj(JSON.parse(Buffer.concat(parts).toString('utf8') || '{}')); } catch { return stop(400, 'Geçersiz JSON.'); }
  };
  const send = (res, code, body, more) => { const b = JSON.stringify(body); res.writeHead(code, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...more }); res.end(b); };

  /* Başka sitenin sayfası bu API'ye istek attıramaz: çerez SameSite=Strict, değiştiren her istek JSON ve aynı kaynaktan olmalıdır. */
  return async (req, res, url) => {
    const c = { req, res, url, ip: req.socket.remoteAddress || '', me: null, body: {} };
    try {
      if (url.pathname === '/api/v1/catalog.js' && req.method === 'GET') {
        const x = catalog(), zip = /\bgzip\b/.test(req.headers['accept-encoding'] || ''), h = { 'content-type': 'text/javascript; charset=utf-8', 'cache-control': 'no-cache', etag: x.tag, vary: 'accept-encoding' };
        if (req.headers['if-none-match'] === x.tag) { res.writeHead(304, h); return res.end(); } res.writeHead(200, zip ? { ...h, 'content-encoding': 'gzip' } : h); return res.end(zip ? x.zip : x.js);
      }
      const hits = ROUTES.map(r => [r, url.pathname.match(r.re)]).filter(x => x[1]), [r, m] = hits.find(([x]) => x.m === req.method) || stop(hits.length ? 405 : 404, 'Böyle bir uç nokta yok.');
      if (r.m !== 'GET') { const o = req.headers.origin; if (o && o !== `http://${req.headers.host}` || ['cross-site', 'same-site'].includes(req.headers['sec-fetch-site'])) stop(403, 'Bu istek siteden gelmiyor.'); c.body = await read(req, r.max); }
      expire(); c.me = S.read(req, r.m !== 'GET' || req.headers['x-active'] === '1');
      const as = req.headers['x-account']; if (r.m !== 'GET' && as !== undefined && as !== (c.me?.id || '')) stop(409, c.me ? 'Hesap başka sekmede değişti.' : 'Oturumun kapandı. Yeniden giriş yap.'); // bu sekme eski hesabı gösteriyor
      const x = await r.fn(c, ...m.slice(1));
      if (x.raw) { res.writeHead(200, { 'content-type': x.type, 'cache-control': x.cache, 'content-length': x.raw.length }); return res.end(x.raw); }
      send(res, 200, x.json || x.quiet ? x.json || { ok: true } : { ...x, state: state(c.me) });
    } catch (e) {
      if (res.headersSent) return res.destroy(); const busy = e.errcode === 5, code = busy ? 503 : 'field' in e ? 400 : e.code; if (busy) e.message = 'Veritabanı şu an başka bir programda açık. Oradaki değişikliği kaydedip tekrar dene.';
      if (!Number.isInteger(code)) { console.error(e); return send(res, 500, { error: 'Beklenmeyen bir sorun oldu. Tekrar dene.' }); }
      send(res, code, { error: e.message, field: e.field, ...([401, 409].includes(code) ? { state: state(c.me) } : {}) }, code === 413 ? { connection: 'close' } : {});
    }
  };
};

/* Alan adı aldatmacasına (DNS rebinding) karşı: sunucu yalnızca kendi adıyla gelen istekleri yanıtlar. */
export const hostOk = host => { const h = (host || '').replace(/:\d+$/, '').replace(/^\[|\]$/g, ''); return h === 'localhost' || !!isIP(h); };
