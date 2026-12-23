/* Kayıt kuralları: ad, e-posta, parola ve işletme formu. Tarayıcı ve sunucu aynı dosyayı kullanır; sunucu tarayıcıya güvenmez, hepsini yeniden denetler. */
{
  const A = globalThis.AY, MIN = 10, fail = (field, msg) => { throw Object.assign(new Error(msg), { field }); };

  /* İşletme adı ve açıklaması kart şablonlarına girer: etiket ve tırnak açamayacak hale getirilir. */
  const clean = (s, max) => String(s || '').replace(/[<>]/g, '').replace(/'/g, '’').replace(/["`]/g, '”').replace(/\s+/g, ' ').trim().slice(0, max);
  const mail = s => String(s || '').trim().toLowerCase();

  const checkName = s => { const n = clean(s, 80); return n.length < 2 ? fail('name', 'Adını yaz.') : n; };
  const checkMail = s => { const e = mail(s); return e.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) ? fail('email', 'Geçerli bir e-posta adresi yaz.') : e; };
  const inUse = () => fail('email', 'Bu e-posta ile bir hesap var. Giriş yapmayı dene.');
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
  const vendorOf = (f, id, taken = A.byId) => { // taken: kimlik kullanılıyor mu? Sunucuda veritabanına sorar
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
    v.id = id || base; while (!id && taken(v.id)) v.id = `${base}-${++n}`;
    return v;
  };
  const BIZ = ['cat', 'title', 'city', 'district', 'min', 'max', 'price', 'maxKm', 'f', 'desc', 'open', 'img'], bizOf = f => Object.fromEntries(BIZ.filter(k => f[k] !== undefined).map(k => [k, f[k]])); // formda başka ne varsa kayda girmez

  A.rules = { MIN, fail, clean, mail, checkName, checkMail, inUse, checkPass, vendorOf, bizOf };
}
