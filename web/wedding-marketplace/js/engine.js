/* Müsaitlik, eşleştirme ve bütçe motoru. DOM kullanmaz; tarayıcıda ve Node'da aynı kod çalışır. */
globalThis.AY = globalThis.AY || {};
{
  const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
  const DAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
  const { slug } = AY; // places.js
  const parse = iso => { const [y, m, d] = iso.split('-').map(Number); return new Date(y, m - 1, d); };
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const addDays = (s, n) => { const d = parse(s); d.setDate(d.getDate() + n); return iso(d); };
  const trDate = (s, day) => { const d = parse(s); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}${day ? ' ' + DAYS[d.getDay()] : ''}`; };
  const dateSlug = s => slug(trDate(s));
  const tl = n => Math.round(n).toLocaleString('tr-TR') + ' TL';
  const isDate = s => /^\d{4}-\d\d-\d\d$/.test(s || '') && iso(parse(s)) === s;

  /* Kimlik, il ve kategori dizinleri: binlerce işletmede arama yalnızca seçilen ilin listesini gezer. */
  const IDS = new Map(), CITY = {};
  const add = v => {
    v.id ||= slug(v.name); if (!v.img) { v.photo ||= v.id; v.img = `img/${v.photo}.webp`; } v.did = slug(v.district);
    IDS.set(v.id, v); ((CITY[v.city] ||= {})[v.cat] ||= []).push(v);
  };
  AY.VENDORS.forEach(add);
  /* Kayıt olan işletme listeye sonradan girer, bilgisi değişince yerine yenisi konur. */
  const dropVendor = id => { const v = IDS.get(id); if (!v) return; IDS.delete(id); for (const l of [CITY[v.city][v.cat], AY.VENDORS]) l.splice(l.indexOf(v), 1); };
  const setVendor = v => { dropVendor(v.id); AY.VENDORS.push(v); add(v); };
  const byId = id => IDS.get(id), inCity = (city, cat) => CITY[city]?.[cat] || [];
  const district = (city, id) => AY.CITIES[city]?.districts.find(d => d.id === id);
  /* "Bodrum, Muğla"; merkez ilçede "Adıyaman Merkez" */
  const placeName = (city, d) => !d ? AY.CITIES[city].name : d === 'Merkez' ? `${AY.CITIES[city].name} Merkez` : `${d}, ${AY.CITIES[city].name}`;

  /* Örnek takvim: aynı tedarikçi ve tarih her zaman aynı durumu verir. */
  const hash = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; };
  const baseStatus = (v, date) => {
    if (v.fresh) return 'free'; // yeni işletmenin takvimi boştur
    const d = parse(date), m = d.getMonth(), w = d.getDay(), season = m >= 4 && m <= 8;
    let booked = w === 6 ? 34 : w === 0 || w === 5 ? 24 : 9;
    if (!season) booked *= .5;
    if (v.cat !== 'salon') booked *= .75; // ekipler aynı gün birden çok işe gidebilir
    const h = hash(v.id + date) % 100;
    return h < booked ? 'booked' : h < booked + (w === 6 ? 18 : 9) ? 'hold' : 'free';
  };
  /* ov: tedarikçi panelinden gelen elle değişiklikler { id: { 'YYYY-AA-GG': durum } } */
  const status = (v, date, ov = {}) => ov[v.id]?.[date] || baseStatus(v, date);

  const km = (a, b) => {
    const r = Math.PI / 180, x = Math.sin((b.lat - a.lat) * r / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin((b.lng - a.lng) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  };

  const price = (v, pkg = 0) => { const f = AY.PACKS[v.cat][pkg].f, p = v.price * f, step = v.cat === 'yemek' ? 10 : p < 20000 ? 100 : 1000; return f === 1 ? v.price : Math.max(v.price, Math.round(p / step) * step); }; // ilk paket ilandaki fiyattır, yuvarlanmaz
  const lineTotal = (v, pkg, guests) => price(v, pkg) * (v.cat === 'yemek' ? guests : 1);

  /* Salon + (kişi başı yemek × misafir) + müzik */
  const total = (cart, guests) => {
    const out = { salon: 0, yemek: 0, muzik: 0, sum: 0, count: 0 };
    for (const c in AY.CATS) if (cart[c]) { out[c] = lineTotal(byId(cart[c].id), cart[c].pkg, guests); out.sum += out[c]; out.count++; }
    return out;
  };

  const matches = (v, f = {}) => AY.FILTERS[v.cat].every(g => {
    const on = f[g.k] || [];
    return !on.length || (g.all ? on.every(o => v[g.k].includes(o)) : on.some(o => v[g.k].includes(o)));
  });

  /* Puanı olmayan yeni işletme ortalama puanla sıralanır; yoksa hiç görünmezdi. */
  const rate = v => v.rating || 4.3, rank = v => rate(v) * 10 + Math.log(Math.max(1, v.n));
  const SORT = {
    onerilen: (a, b) => (a.st === 'hold') - (b.st === 'hold') || rank(b.v) - rank(a.v),
    ucuz: (a, b) => a.v.price - b.v.price,
    pahali: (a, b) => b.v.price - a.v.price,
    puan: (a, b) => b.v.rating - a.v.rating,
    yakin: (a, b) => a.dist - b.dist,
    yanit: (a, b) => a.v.resp - b.v.resp,
  };

  /* Listeleme. q: { cat, city, district, date, guests, radius, venue, filters, maxPrice, holds, verified, sort, ov }
     İlçe seçiliyse önce o ilçedekiler (own), sonra yarıçap içindeki komşu ilçeler gelir. Uzaklık, yemek ve müzikte seçilen
     salona, salon yoksa ilçe ya da il merkezine göre ölçülür. */
  const search = q => {
    const D = district(q.city, q.district), anchor = q.cat !== 'salon' && q.venue || D || AY.CITIES[q.city], list = [], out = { dolu: 0, kapasite: 0, uzak: 0, filtre: 0 };
    for (const v of inCity(q.city, q.cat)) {
      const dist = km(anchor, v), st = status(v, q.date, q.ov), own = !D || v.did === D.id;
      if (q.guests < v.min || q.guests > v.max) { out.kapasite++; continue; }
      if (v.cat === 'salon' ? !own && dist > q.radius : dist > q.radius || dist > v.maxKm) { out.uzak++; continue; }
      if (st === 'booked') { out.dolu++; continue; }
      if (st === 'hold' && q.holds === false || q.verified && !v.verified || q.maxPrice && v.price > q.maxPrice || !matches(v, q.filters)) { out.filtre++; continue; }
      list.push({ v, st, dist, own });
    }
    const by = SORT[q.sort] || SORT.onerilen; list.sort((a, b) => b.own - a.own || by(a, b));
    return { list, out };
  };

  /* Sepetteki kombinasyon bu tarih, kişi sayısı ve konumla uyumlu mu? */
  const conflicts = (cart, { city, date, guests, ov, mine = [] }) => { // mine: opsiyonu bu çifte ait olanlar
    const res = [], venue = cart.salon && byId(cart.salon.id);
    for (const c in AY.CATS) {
      if (!cart[c]) continue;
      const v = byId(cart[c].id);
      if (v.city !== city) res.push({ c, block: true, msg: `${v.name}, ${AY.CITIES[v.city].name} için kayıtlı.` });
      if (status(v, date, ov) === 'booked') res.push({ c, block: true, msg: `${v.name} bu tarihte dolu.` });
      else if (status(v, date, ov) === 'hold' && !mine.includes(v.id)) res.push({ c, block: false, msg: `${v.name} bu tarihte opsiyonlu. Yanına bir favori daha ekle.` });
      if (guests < v.min) res.push({ c, block: true, msg: `${v.name} en az ${v.min} kişi kabul ediyor.` });
      if (guests > v.max) res.push({ c, block: true, msg: `${v.name} en çok ${v.max} kişi kabul ediyor.` });
      if (venue && c !== 'salon' && v.city === venue.city && km(venue, v) > v.maxKm) res.push({ c, block: true, msg: `${v.name}, salona ${Math.round(km(venue, v))} km uzakta. Hizmet alanı ${v.maxKm} km.` });
    }
    return res;
  };

  /* Salona göre en iyi yemek + müzik ikilisi: bütçeye sığanlar içinde en yüksek puan, sığan yoksa en ucuz. */
  const autoMatch = (q, venuePkg = 0) => {
    const pick = cat => search({ ...q, cat, filters: {}, maxPrice: 0, sort: 'onerilen' }).list.filter(r => r.st === 'free');
    const base = q.venue ? lineTotal(q.venue, venuePkg, q.guests) : 0, pairs = [];
    for (const y of pick('yemek')) for (const m of pick('muzik'))
      pairs.push({ yemek: y.v, muzik: m.v, sum: base + lineTotal(y.v, 0, q.guests) + lineTotal(m.v, 0, q.guests), score: rate(y.v) + rate(m.v) });
    const fit = pairs.filter(p => !q.budget || p.sum <= q.budget);
    return (fit.length ? fit.sort((a, b) => b.score - a.score || a.sum - b.sum) : pairs.sort((a, b) => a.sum - b.sum))[0] || null;
  };


  /* Takvim durum makinesi: opsiyonlu tarih yeniden opsiyonlanamaz, dolu tarih yalnızca serbest bırakılabilir. */
  const NEXT = { free: { hold: 'hold', book: 'booked' }, hold: { book: 'booked', release: 'free', expire: 'free' }, booked: { release: 'free' } };
  const transition = (from, action) => NEXT[from]?.[action] || null;

  /* Şehir ve kategoriye göre fiyat aralığı */
  const range = (city, cat) => { const p = inCity(city, cat).map(v => v.price); return { min: Math.min(...p), max: Math.max(...p), n: p.length }; };

  Object.assign(AY, { MONTHS, DAYS, inCity, setVendor, dropVendor, district, placeName, parse, iso, addDays, trDate, dateSlug, tl, isDate, byId, status, km, price, lineTotal, total, search, conflicts, autoMatch, rank, transition, range });
}
