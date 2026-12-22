/* Hesaplar: müşteri ve işletme sahibi. Prototipte kayıtlar yalnızca bu tarayıcıda durur, hiçbir yere gönderilmez.
   Parola düz metin saklanmaz: rastgele tuz + PBKDF2-SHA256 özeti tutulur. Gerçek sistemde bu dosyanın yerini
   /api/v1/auth uç noktaları alır (docs/SARTNAME.md, 11. bölüm). */
{
  const A = globalThis.AY, KEY = 'ayrica-hesap', TRIES = 'ayrica-deneme', ROUNDS = 600000, FIRST = 310000, MIN = 10; // FIRST: tur sayısı yazılmamış ilk kayıtlar
  let users = [], seen, memo = '{}'; const listed = new Set();
  const LS = (() => { try { const l = globalThis.localStorage; l.setItem('_', 1); l.removeItem('_'); return l; } catch { return null; } })(); // depolama kapalıysa hesaplar sayfa açıkken yaşar
  const fail = (field, msg) => { throw Object.assign(new Error(msg), { field }); };
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''), rand = n => hex(crypto.getRandomValues(new Uint8Array(n))), bytes = s => new TextEncoder().encode(s);
  const subtle = () => globalThis.crypto?.subtle || fail('', 'Bu bağlantıda parola güvenle kaydedilemiyor. Siteyi https ile aç veya örnek hesapla dene.');
  const digest = async (pass, salt, rounds = ROUNDS) => {
    const c = subtle(), key = await c.importKey('raw', bytes(String(pass ?? '').normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return hex(await c.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: rounds, salt: Uint8Array.from(salt.match(/../g), h => parseInt(h, 16)) }, key, 256));
  };

  /* İşletme adı ve açıklaması kart şablonlarına girer: etiket ve tırnak açamayacak hale getirilir. */
  const clean = (s, max) => String(s || '').replace(/[<>]/g, '').replace(/'/g, '’').replace(/["`]/g, '”').replace(/\s+/g, ' ').trim().slice(0, max);
  const mail = s => String(s || '').trim().toLowerCase();

  const checkName = s => { const n = clean(s, 80); return n.length < 2 ? fail('name', 'Adını yaz.') : n; };
  const checkMail = (s, role, self) => {
    const e = mail(s); if (e.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) fail('email', 'Geçerli bir e-posta adresi yaz.');
    if (users.some(u => u.role === role && u.email === e && u.id !== self)) fail('email', 'Bu e-posta ile bir hesap var. Giriş yapmayı dene.'); return e;
  };
  /* Uzunluk ve tahmin edilebilirlik aranır; büyük harf veya simge zorunluluğu yoktur, kullanıcıyı kolay kalıplara iter. */
  const COMMON = 'parola sifre password passw qwerty qwertyui qwertyuiop asdf asdfgh asdfghjkl zxcvbn admin iloveyou letmein welcome merhaba seniseviyorum askim canim galatasaray fenerbahce besiktas trabzonspor istanbul ankara izmir turkiye dugun ayrica abc abcd abcdef abcdefgh'.split(' ');
  const checkPass = (pass, who, field = 'pass') => {
    const p = String(pass ?? ''), s = A.slug(p).replace(/-/g, ''), word = s.replace(/\d/g, '');
    if (p.length < MIN) fail(field, `Parola en az ${MIN} karakter olmalı.`); if (p.length > 128) fail(field, 'Parola en çok 128 karakter olabilir.');
    if (/^[\d\s]+$/.test(p) || new Set(p).size < 5 || word && COMMON.some(c => !word.split(c).join(''))) fail(field, 'Bu parola kolay tahmin edilir. Birkaç kelimeyi yan yana yazmayı dene.');
    if ([...A.slug(who.name).split('-'), A.slug(who.email.split('@')[0]).replace(/-/g, '')].some(x => x.length > 3 && s.includes(x))) fail(field, 'Parolan adını veya e-postanı içermesin.');
  };

  /* İşletme formu → arama motorunun kullandığı tedarikçi kaydı. Yeni işletme puansız, doğrulanmamış ve takvimi boş başlar. */
  const SHOT = { salon: v => v.space.includes('Dış mekan') ? 'salon-17' : 'salon-02', yemek: v => ({ Oturmalı: 'yemek-28', Kokteyl: 'yemek-02' })[v.menu[0]] || 'yemek-19', muzik: v => ({ DJ: 'muzik-04', 'Canlı orkestra': 'muzik-18', Bando: 'muzik-34' })[v.kind[0]] || 'muzik-21' };
  const vendorOf = (f, id) => {
    const name = clean(f.title, 60), cat = f.cat, num = x => Math.round(+x) || 0;
    if (name.length < 2) fail('title', 'İşletme adını yaz.');
    if (!Object.hasOwn(A.CATS, cat)) fail('cat', 'Ne sunduğunu seç.');
    if (!Object.hasOwn(A.CITIES, f.city)) fail('city', 'İl seç.');
    const d = A.district(f.city, f.district) || fail('district', 'İlçe seç.');
    const price = num(f.price), min = cat === 'muzik' ? 0 : num(f.min), max = cat === 'muzik' ? 9999 : num(f.max);
    if (cat !== 'muzik' && (min < 1 || max > 5000 || min >= max)) fail('max', 'En çok kişi sayısı, en az kişi sayısından büyük olmalı.');
    if (price < 1 || price > 1e7) fail('price', 'Başlangıç fiyatını TL olarak yaz.');
    const v = { cat, city: f.city, name, district: d.name, lat: d.lat, lng: d.lng, price, min, max, cancel: 'orta', resp: 24, done: 0, rating: 0, n: 0, verified: false, fresh: true, desc: clean(f.desc, 200) || `${d.name} ilçesinde yeni katılan işletme.` };
    A.FILTERS[cat].forEach((g, i) => { const on = f.f?.[g.k]; v[g.k] = g.opts.filter(o => Array.isArray(on) && on.includes(o)); if (i < 2 && !v[g.k].length) fail(g.k, `${g.label} için en az bir seçenek işaretle.`); });
    if (cat === 'salon' && !f.open) fail('open', 'Dışarıdan yemek firması ve müzik ekibi kabul etmeyen salonlar listelenmiyor.');
    if (cat !== 'salon') v.maxKm = Math.min(300, Math.max(5, num(f.maxKm) || 60));
    if (typeof f.img === 'string' && /^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(f.img)) v.img = f.img; else v.photo = SHOT[cat](v);
    const base = `${A.slug(name) || 'isletme'}-${A.slug(d.name === 'Merkez' ? A.CITIES[f.city].name : d.name)}`; let n = 1;
    v.id = id || base; while (!id && A.byId(v.id)) v.id = `${base}-${++n}`;
    return v;
  };
  const BIZ = ['cat', 'title', 'city', 'district', 'min', 'max', 'price', 'maxKm', 'f', 'desc', 'open', 'img'], bizOf = f => Object.fromEntries(BIZ.filter(k => f[k] !== undefined).map(k => [k, f[k]])); // formda başka ne varsa kayda girmez

  /* Kayıt başka sekmede değişmiş veya elle bozulmuş olabilir: her okumada denetlenir, geçersiz satır atlanır. Değişiklik varsa true döner. */
  const valid = u => {
    if (!u || typeof u !== 'object' || !/^u[0-9a-f]{16}$/.test(u.id) || !['musteri', 'isletme'].includes(u.role) || typeof u.name !== 'string' || clean(u.name).length < 2 || typeof u.email !== 'string' || !/^[0-9a-f]{32}$/.test(u.salt) || !/^[0-9a-f]{64}$/.test(u.hash) || u.rounds !== undefined && !(u.rounds >= FIRST && u.rounds <= 5e6)) return false;
    if (u.role === 'musteri') return true;
    if (typeof u.sup !== 'string' || A.byId(u.sup) && !listed.has(u.sup)) return false; // örnek işletmenin yerine geçilemez
    try { A.setVendor(vendorOf(u.biz, u.sup)); listed.add(u.sup); return true; } catch { return false; }
  };
  const load = () => {
    let raw = seen; try { if (LS) raw = LS.getItem(KEY); } catch { /* okunamıyorsa bellektekiyle sürer */ }
    if (raw === seen) return false; seen = raw; let l; try { l = JSON.parse(raw); } catch { /* bozuk kayıt */ }
    users = (Array.isArray(l) ? l : []).filter(valid); const now = new Set(users.map(u => u.sup));
    for (const id of listed) if (!now.has(id)) { A.dropVendor(id); listed.delete(id); } return true;
  };
  const store = () => { const s = JSON.stringify(users); try { LS?.setItem(KEY, s); seen = LS ? s : seen; return true; } catch { return false; } };
  const keep = undo => { if (!store()) { undo(); fail('', 'Kayıt sığmadı. Daha küçük bir fotoğrafla dene.'); } };
  const list = v => { A.setVendor(v); listed.add(v.id); };

  /* Parola denemeleri sırayla işlenir ve sayılır: aynı e-postada 5 hatadan sonra bekleme 30 saniyeden başlar, her hatada ikiye katlanır (en çok 15 dakika).
     Kayıtsız e-posta da aynı biçimde sayılır; bekleme iletisi hesabın varlığını ele vermez. Yazılan e-posta değil özeti tutulur. */
  let line = Promise.resolve(); const turn = f => (line = line.catch(() => {}).then(f));
  const wait = n => n < 5 ? 0 : Math.min(900, 30 * 2 ** (n - 5)) * 1000;
  const tries = () => { let t; try { t = JSON.parse(LS ? LS.getItem(TRIES) : memo); } catch { /* bozuksa sıfırdan */ } return Object.fromEntries(Object.entries(t && typeof t === 'object' ? t : {}).filter(([, x]) => Array.isArray(x) && x[0] > 0 && Date.now() - x[1] < 864e5)); };
  const guarded = async (email, check) => {
    const k = hex(await subtle().digest('SHA-256', bytes(email))).slice(0, 24), [n, at] = tries()[k] || [0, 0], left = Math.ceil((Math.min(at, Date.now()) + wait(n) - Date.now()) / 1000);
    if (left > 0) fail('wait', `Çok fazla hatalı deneme oldu. ${left < 90 ? `${left} saniye` : `${Math.ceil(left / 60)} dakika`} sonra tekrar dene.`);
    const hit = await check(), t = tries(); if (hit) delete t[k]; else t[k] = [(t[k]?.[0] || 0) + 1, Date.now()];
    memo = JSON.stringify(t); try { LS?.setItem(TRIES, memo); } catch { /* yer yoksa sayaç yazılamaz */ } return hit;
  };
  const matches = async (u, pass) => !!u && await digest(pass, u.salt, u.rounds || FIRST) === u.hash;
  const seal = async pass => { const salt = rand(16); return { salt, rounds: ROUNDS, hash: await digest(pass, salt) }; };

  const see = u => u && { id: u.id, role: u.role, name: u.name, email: u.email, sup: u.sup, biz: u.biz }; // özet ve tuz dışarı verilmez
  const find = id => users.find(u => u.id === id), get = id => see(find(id)), need = id => { load(); return find(id) || fail('', 'Hesap bulunamadı.'); };
  const swap = (old, u) => { const i = users.indexOf(old); users[i] = u; keep(() => { users[i] = old; }); };

  const register = ({ role, name, email, pass, biz }) => turn(async () => {
    load(); if (!['musteri', 'isletme'].includes(role)) fail('', 'Hesap türünü seç.');
    const who = { role, name: checkName(name), email: checkMail(email, role) }; if (role === 'isletme') vendorOf(biz || {}); checkPass(pass, who);
    const lock = await seal(pass);
    load(); checkMail(email, role); // özet hesaplanırken başka sekmede kayıt açılmış olabilir
    const v = role === 'isletme' && vendorOf(biz), u = { id: 'u' + rand(8), ...who, ...lock, ...(v ? { biz: bizOf(biz), sup: v.id } : {}) };
    users.push(u); keep(() => users.pop()); if (v) list(v); return u.id;
  });

  const login = ({ role, email, pass }) => turn(async () => {
    load(); const e = mail(email);
    const hit = await guarded(e, async () => { // iki tür için de hep bir özet hesaplanır: yanıt süresi hesabın varlığını ele vermez
      const own = ['musteri', 'isletme'].map(r => users.find(u => u.role === r && u.email === e)), ok = await Promise.all(own.map(async u => u ? matches(u, pass) : (await digest(pass, '00'.repeat(16)), false)));
      return own.find((u, i) => ok[i] && u.role === role) || own.find((u, i) => ok[i]);
    });
    if (!hit) fail('pass', 'E-posta veya parola hatalı.');
    const u = need(hit.id); if (u.role !== role) fail('role', u.role === 'isletme' ? 'Bu bilgiler bir işletme hesabına ait.' : 'Bu bilgiler bir müşteri hesabına ait.');
    if ((u.rounds || FIRST) < ROUNDS) { const lock = await seal(pass), now = need(u.id); if (now.hash === u.hash) try { swap(now, { ...now, ...lock }); } catch { /* yer yoksa eski özetle sürer */ } } // eski kayıt girişte güçlendirilir
    return u.id;
  });

  const update = (id, { name, biz }) => {
    const old = need(id), u = { ...old, name: checkName(name) }, v = old.role === 'isletme' && vendorOf({ ...biz, cat: old.biz.cat }, old.sup);
    if (v) u.biz = bizOf({ ...biz, cat: old.biz.cat }); swap(old, u); if (v) list(v);
  };
  /* E-posta, parola ve silme, açık kalmış oturumla değiştirilemez: şimdiki parola yeniden istenir. */
  const prove = async (id, pass) => { const u = need(id); if (!await guarded(u.email, () => matches(u, pass))) fail('pass', 'Şimdiki parolan hatalı.'); const now = need(id); return now.hash === u.hash ? now : fail('', 'Hesap bu sırada değişti. Tekrar dene.'); };
  const secure = (id, { email, fresh, pass }) => turn(async () => {
    const u = need(id), e = checkMail(email, u.role, id); if (fresh) checkPass(fresh, { name: u.name, email: e }, 'fresh');
    await prove(id, pass); const lock = fresh ? await seal(fresh) : {}, now = need(id); swap(now, { ...now, email: checkMail(email, now.role, id), ...lock });
  });
  const remove = (id, pass) => turn(async () => { const u = await prove(id, pass); users = users.filter(x => x !== u); store(); if (u.sup) { A.dropVendor(u.sup); listed.delete(u.sup); } });
  const ownerOf = sup => users.find(u => u.sup === sup)?.id;

  load();
  A.acc = { MIN, get, register, login, update, secure, remove, ownerOf, vendorOf, sync: load };
}
