/* Hesaplar: müşteri ve işletme sahibi. Prototipte kayıtlar yalnızca bu tarayıcıda durur, hiçbir yere gönderilmez.
   Parola düz metin saklanmaz: rastgele tuz + PBKDF2-SHA256 özeti tutulur. Gerçek sistemde bu dosyanın yerini
   /api/v1/auth uç noktaları alır (docs/SARTNAME.md, 11. bölüm). */
{
  const A = globalThis.AY, KEY = 'ayrica-hesap', ROUNDS = 310000;
  let users = [];
  const LS = (() => { try { const l = globalThis.localStorage; l.setItem('_', 1); l.removeItem('_'); return l; } catch { return null; } })(); // depolama kapalıysa hesaplar sayfa açıkken yaşar
  const load = () => { try { users = JSON.parse(LS?.getItem(KEY)) || users; } catch { /* bozuk kayıt yok sayılır */ } };
  const store = () => { try { LS?.setItem(KEY, JSON.stringify(users)); return true; } catch { return false; } };
  const fail = (field, msg) => { throw Object.assign(new Error(msg), { field }); };

  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join('');
  const digest = async (pass, salt) => {
    const c = globalThis.crypto?.subtle; if (!c) fail('', 'Bu tarayıcı güvenli parola kaydını desteklemiyor. Örnek hesapla deneyebilirsin.');
    const key = await c.importKey('raw', new TextEncoder().encode(pass.normalize('NFKC')), 'PBKDF2', false, ['deriveBits']);
    return hex(await c.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: ROUNDS, salt: Uint8Array.from(salt.match(/../g), h => parseInt(h, 16)) }, key, 256));
  };

  /* İşletme adı ve açıklaması kart şablonlarına girer: etiket ve tırnak açamayacak hale getirilir. */
  const clean = (s, max) => String(s || '').replace(/[<>]/g, '').replace(/'/g, '’').replace(/["`]/g, '”').replace(/\s+/g, ' ').trim().slice(0, max);
  const mail = s => String(s || '').trim().toLowerCase();

  const checkName = s => { const n = clean(s, 80); return n.length < 2 ? fail('name', 'Adını yaz.') : n; };
  const checkMail = (s, role, self) => {
    const e = mail(s); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) || e.length > 120) fail('email', 'Geçerli bir e-posta adresi yaz.');
    if (users.some(u => u.role === role && u.email === e && u.id !== self)) fail('email', 'Bu e-posta ile bir hesap var. Giriş yapmayı dene.'); return e;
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
    A.FILTERS[cat].forEach((g, i) => { v[g.k] = g.opts.filter(o => f.f?.[g.k]?.includes(o)); if (i < 2 && !v[g.k].length) fail(g.k, `${g.label} için en az bir seçenek işaretle.`); });
    if (cat === 'salon' && !f.open) fail('open', 'Dışarıdan yemek firması ve müzik ekibi kabul etmeyen salonlar listelenmiyor.');
    if (cat !== 'salon') v.maxKm = Math.min(300, Math.max(5, num(f.maxKm) || 60));
    if (/^data:image\/(webp|jpeg|png);base64,[\w+/=]+$/.test(f.img || '')) v.img = f.img; else v.photo = SHOT[cat](v);
    const base = `${A.slug(name) || 'isletme'}-${A.slug(d.name === 'Merkez' ? A.CITIES[f.city].name : d.name)}`; let n = 1;
    v.id = id || base; while (!id && A.byId(v.id)) v.id = `${base}-${++n}`;
    return v;
  };

  const see = u => u && { id: u.id, role: u.role, name: u.name, email: u.email, sup: u.sup, biz: u.biz }; // özet ve tuz dışarı verilmez
  const get = id => see(users.find(u => u.id === id));
  const keep = undo => { if (!store()) { undo(); store(); fail('', 'Kayıt sığmadı. Daha küçük bir fotoğrafla dene.'); } };

  const register = async ({ role, name, email, pass, biz }) => {
    load(); if (!['musteri', 'isletme'].includes(role)) fail('', 'Hesap türünü seç.');
    const u = { id: 'u' + hex(crypto.getRandomValues(new Uint8Array(8))), role, name: checkName(name), email: checkMail(email, role) }, v = role === 'isletme' && vendorOf(biz || {});
    if (String(pass || '').length < 8) fail('pass', 'Parola en az 8 karakter olmalı.');
    u.salt = hex(crypto.getRandomValues(new Uint8Array(16))); u.hash = await digest(pass, u.salt);
    if (v) { u.biz = biz; u.sup = v.id; }
    users.push(u); keep(() => users.pop()); if (v) A.setVendor(v);
    return u.id;
  };

  const login = async ({ role, email, pass }) => {
    load(); const e = mail(email), own = users.filter(u => u.email === e).sort((a, b) => (b.role === role) - (a.role === role));
    if (!own.length) await digest(String(pass || ''), '00'.repeat(16)); // kayıtsız adres daha hızlı yanıt vermesin
    for (const u of own) if (await digest(String(pass || ''), u.salt) === u.hash) return u.role === role ? u.id : fail('role', u.role === 'isletme' ? 'Bu bilgiler bir işletme hesabına ait.' : 'Bu bilgiler bir müşteri hesabına ait.');
    fail('pass', 'E-posta veya parola hatalı.');
  };

  const update = (id, { name, email, biz }) => {
    load(); const i = users.findIndex(u => u.id === id), old = users[i]; if (!old) fail('', 'Hesap bulunamadı.');
    const u = { ...old, name: checkName(name), email: checkMail(email, old.role, id) }, v = old.role === 'isletme' && vendorOf(biz || {}, old.sup);
    if (v) u.biz = biz; users[i] = u; keep(() => { users[i] = old; }); if (v) A.setVendor(v);
  };
  const remove = id => { load(); const u = users.find(x => x.id === id); users = users.filter(x => x.id !== id); store(); if (u?.sup) A.dropVendor(u.sup); };
  const ownerOf = sup => users.find(u => u.sup === sup)?.id;

  load(); for (const u of users) if (u.sup) try { A.setVendor(vendorOf(u.biz, u.sup)); } catch { /* eski kayıt artık geçersizse listeye girmez */ }
  A.acc = { get, register, login, update, remove, ownerOf, vendorOf };
}
