/* Arayüz: durum (S) değişir, görünüm yeniden çizilir. Çerçeve yok; hesaplar engine.js içindedir.
   Görünüm Tailwind sınıflarıyla yazılır, renk ve yazı tipi değerleri src/app.css dosyasındadır. */
{
  const A = globalThis.AY, $ = id => document.getElementById(id), CATS = Object.keys(A.CATS), VIEWS = ['planla', 'karsilastir', 'teklifler', 'tedarikci', 'seo-aeo', 'giris', 'kayit', 'hesap'];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), low = s => s.toLocaleLowerCase('tr');
  const n1 = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1 }), num = (n, c = '') => `<span class="num ${c}">${A.tl(n)}</span>`;
  const ico = (n, c = '') => `<svg class="ico ${c}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const today = A.iso(new Date()), KEY = A.db ? 'ayrica-sunucu' : 'ayrica-v2', calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const ST = { free: 'Müsait', hold: 'Opsiyonlu', booked: 'Dolu' };
  const RQ = { bekliyor: ['Yanıt bekliyor', 'hold'], teyit: ['Teyit edildi', 'free'], red: ['Dolu', 'booked'], kabul: ['Rezerve', 'free'], serbest: ['Serbest bırakıldı', 'booked'] };

  const SORT = { onerilen: 'Önerilen', ucuz: 'Fiyat, artan', pahali: 'Fiyat, azalan', puan: 'En yüksek puan', yakin: 'En yakın', yanit: 'En hızlı yanıt' };
  const HOLD = 2592e5, IDLE = 72e5; // opsiyon süresi 72 saat, işlem yapılmayan oturum 2 saat

  const noCand = () => ({ salon: [], yemek: [], muzik: [] });
  const defDate = () => { // varsayılan: haziranın ikinci cumartesisi
    let y = A.parse(today).getFullYear(), d;
    do { d = new Date(y++, 5, 8); while (d.getDay() !== 6) d.setDate(d.getDate() + 1); } while (A.iso(d) <= A.addDays(today, 60));
    return A.iso(d);
  };
  /* cand: favoriler. Kalp ile eklenir, karşılaştırmada yan yana durur, istenirse teklif onlara da gider. */
  /* Kayıttan okunan her alan burada denetlenir: eski sürümden kalan, bozulan veya elle değiştirilen kayıt sayfayı durduramaz, içine kod taşıyamaz.
     Silinen veya başka ile taşınan işletme de planlardan ve isteklerden bu yolla düşer. */
  const obj = x => x && typeof x === 'object' && !Array.isArray(x) ? x : {}, arr = x => Array.isArray(x) ? x : [], txt = (x, n) => typeof x === 'string' ? x.slice(0, n) : '', int = (x, lo, hi, d) => typeof x === 'number' && x >= lo && x <= hi ? Math.round(x) : d, known = (o, k) => typeof k === 'string' && Object.hasOwn(o, k), per = fn => Object.fromEntries(CATS.map(c => [c, fn(c)]));
  const pkgOf = (c, x) => int(x, 0, A.PACKS[c].length - 1, 0), vend = id => typeof id === 'string' ? A.byId(id) : undefined;
  const tidyPlan = p => { // kişinin planı: hesap değişince saklanan ve geri gelen bölüm
    p = obj(p); const city = known(A.CITIES, p.city) ? p.city : 'istanbul', cart = obj(p.cart), here = (id, c) => vend(id)?.cat === c && vend(id).city === city;
    return { city, district: A.district(city, txt(p.district, 60)) ? p.district : '', date: A.isDate(p.date) && p.date >= today ? p.date : defDate(), guests: int(p.guests, 20, 1500, 200), budget: int(p.budget, 0, 1e9, 0),
      cart: Object.fromEntries(CATS.filter(c => here(obj(cart[c]).id, c)).map(c => [c, { id: cart[c].id, pkg: pkgOf(c, cart[c].pkg) }])), cand: per(c => [...new Set(arr(obj(p.cand)[c]))].filter(id => here(id, c))), maxPrice: per(c => int(obj(p.maxPrice)[c], 0, 1e9, 0)),
      filters: per(c => Object.fromEntries(A.FILTERS[c].map(g => [g.k, g.opts.filter(o => arr(obj(obj(p.filters)[c])[g.k]).includes(o))]).filter(x => x[1].length))) };
  };
  const tidyReq = q => {
    q = obj(q); if (!known(A.CITIES, q.city) || !A.isDate(q.date) || !/^[\w-]{1,40}$/.test(txt(q.id, 41))) return [];
    const items = arr(q.items).map(obj).filter(i => vend(i.id) && known(RQ, i.st)).map(i => ({ id: i.id, pkg: pkgOf(vend(i.id).cat, i.pkg), role: i.role === 'aday' ? 'aday' : 'secim', sum: int(i.sum, 0, 1e12, 0), st: i.st, ...(i.st === 'teyit' ? { t: int(i.t, 0, Date.now(), Date.now()) } : {}) }));
    return items.length ? [{ id: q.id, at: txt(q.at, 60), date: q.date, city: q.city, district: A.CITIES[q.city].districts.some(d => d.name === q.district) ? q.district : '', guests: int(q.guests, 20, 1500, 20), by: txt(q.by, 90), name: txt(q.name, 80), email: txt(q.email, 120), note: txt(q.note, 500), items }] : [];
  };
  const tidy = o => {
    o = obj(o); return { ...tidyPlan(o), cat: known(A.CATS, o.cat) ? o.cat : 'salon', radius: int(o.radius, 5, 120, 40), holds: o.holds !== false, verified: o.verified === true, sort: known(SORT, o.sort) ? o.sort : 'onerilen',
      ov: Object.fromEntries(Object.entries(obj(o.ov)).filter(x => vend(x[0])).map(([id, d]) => [id, Object.fromEntries(Object.entries(obj(d)).filter(([k, st]) => A.isDate(k) && known(ST, st)))])), reqs: arr(o.reqs).flatMap(tidyReq), form: { t: txt(obj(o.form).t, 500), x: obj(o.form).x !== false },
      me: txt(o.me, 90), back: txt(o.back, 90), till: int(o.till, 0, 9e15, 0), plans: Object.fromEntries(Object.entries(obj(o.plans)).filter(([id]) => id === 'ornek' || A.acc.get(id)).map(([id, p]) => [id, tidyPlan(p)])), month: /^\d{4}-(0[1-9]|1[0-2])$/.test(txt(o.month, 8)) ? o.month : '', seo: txt(o.seo, 40) || 'tarih-salon' };
  };
  const parse = s => { try { return JSON.parse(s); } catch { return null; } };
  let saved = null, shut = false; try { saved = localStorage.getItem(KEY); } catch { shut = true; /* depolama kapalı: her şey sayfa açıkken yaşar */ }
  let S = tidy(parse(saved)), dlg = null, pop = null, touched = false, just = null, ok = false, shown = 0, sheet = false, more = 12, asked = '', last = '', lost = null;
  const purge = () => { S = tidy(S); }, snap = () => JSON.stringify({ city: S.city, district: S.district, cart: S.cart, cand: S.cand, maxPrice: S.maxPrice });
  { // Statik sayfalardan gelen bağlantı: ?sehir=izmir&ilce=urla&tarih=2027-06-12&kisi=150&kategori=yemek&sec=ege-otlari
    const q = new URLSearchParams(location.search), g = +q.get('kisi');
    if (known(A.CITIES, q.get('sehir'))) { if (q.get('sehir') !== S.city) { if (Object.keys(S.cart).length) lost = [snap(), `${A.CITIES[q.get('sehir')].name} açıldı, ${A.CITIES[S.city].name} planın temizlendi`]; S.cart = {}; S.cand = noCand(); } S.city = q.get('sehir'); S.district = q.get('ilce') || ''; }
    if (A.isDate(q.get('tarih')) && q.get('tarih') >= today) S.date = q.get('tarih');
    if (g >= 20 && g <= 1500) S.guests = g;
    if (known(A.CATS, q.get('kategori'))) S.cat = q.get('kategori');
    const v = A.byId(q.get('sec')); if (v && v.city === S.city) { S.cart[v.cat] = { id: v.id, pkg: 0 }; S.cat = v.cat; }
    if (!A.district(S.city, S.district)) S.district = '';
    if (location.search) try { history.replaceState(null, '', location.pathname + location.hash); } catch { /* adres değişmezse sorun değil */ } // yenilemede aynı bağlantı planı yeniden temizlemesin
  }
  const dName = () => A.district(S.city, S.district)?.name || '', where = () => A.placeName(S.city, dName()), hub = () => dName() && dName() !== 'Merkez' ? dName() : A.CITIES[S.city].name;

  /* ---- Oturum ---- S.me: '' misafir, 'ornek' örnek müşteri, 'ornek:<işletme>' örnek işletme, 'u…' kayıtlı hesap */
  const acc = id => {
    if (!id) return null; if (id === 'ornek') return { id, role: 'musteri', name: 'Elif ve Can', email: 'elifcan@ornek.example', demo: 1 };
    if (id.startsWith('ornek:')) { const v = A.byId(id.slice(6)); return v && !A.acc.ownerOf(v.id) ? { id, role: 'isletme', name: v.name, email: '', sup: v.id, demo: 1 } : null; } // sahibi olan işletmeye parolasız girilemez
    return A.acc.get(id) || null;
  };
  const me = () => acc(S.me), role = () => me()?.role || 'misafir', firm = () => me()?.sup, owned = () => S.reqs.filter(r => S.me && r.by === S.me);
  /* İşletmenin gördüğü istekler. Örnek işletme hesabı herkese açıktır: yalnızca örnek müşterinin ve oraya geçen kişinin istekleri görünür. */
  const inbox = u => S.reqs.filter(r => !u.demo || r.by === 'ornek' || S.back && r.by === S.back);
  /* Hesap değişince müşterinin planı kendi hesabında kalır, yeni gelen kendi planını görür. Misafirken kurulan plan girişte kaybolmaz. */
  const sign = id => {
    const was = role(), blank = !Object.keys(S.cart).length && CATS.every(c => !S.cand[c].length);
    if (was === 'musteri') S.plans[S.me] = tidyPlan(S);
    if (S.me && was !== 'isletme') S = { ...tidy({}), ov: S.ov, reqs: S.reqs, plans: S.plans, seo: S.seo }; // tarih, ilçe, süzgeç ve not sonraki kişiye kalmaz
    S.me = id; S.back = ''; S.till = id ? Date.now() + IDLE : 0; S.month = ''; S.form = { t: '', x: true }; ok = false; last = ''; const now = me();
    if (now?.role === 'musteri') { const p = S.plans[id]; if (p && (was === 'musteri' || blank)) Object.assign(S, tidyPlan(p)); for (const q of S.reqs) if (!q.by && q.email === now.email) q.by = id; } // sahibi yazılmamış eski istek yalnızca aynı e-postalı hesaba bağlanır
  };
  const free = (id, d) => { if (A.status(A.byId(id), d, S.ov) === 'hold') setOv(id, d, 'free'); };
  const lapse = () => { for (const r of S.reqs) for (const i of r.items) if (i.st === 'teyit' && Date.now() - i.t > HOLD) { i.st = 'serbest'; free(i.id, r.date); } }; // 72 saatte kabul edilmeyen teyit düşer
  /* Başka sekmede yapılan giriş, çıkış, silme ve yanıtlar her işlemden önce alınır; yoksa bu sekme eski oturumu geri yazardı.
     Arama ve plan sekmeye özgü kalır. Hesap değiştiyse true döner ve bekleyen tıklama uygulanmaz. */
  const pull = () => {
    if (A.db) return pullDb(); const was = S.me, fresh = A.acc.sync(); let x = saved, late = false; if (!shut) try { x = localStorage.getItem(KEY); } catch { /* okunamadı */ }
    if (x !== saved) { saved = x; const n = tidy(parse(x)); if (n.me !== S.me) S = n; else for (const k of ['reqs', 'ov', 'plans', 'back']) S[k] = n[k]; S.till = Math.max(S.till, n.till); }
    if (fresh) { cards.clear(); purge(); }
    lapse(); if (S.me && (!me() || (late = Date.now() > S.till))) sign('');
    if (S.me === was) return false; return moved(late);
  };
  const moved = late => { wipeForms(); dlg = pop = null; sheet = false; toast(S.me ? `${me().name} hesabı başka sekmede açıldı` : A.db ? 'Oturumun kapandı' : late ? 'Uzun süre işlem yapılmadığı için oturumun kapandı' : 'Oturumun başka sekmede kapandı'); return true; };
  /* Sunucu kipi: istek, takvim, hesap ve kayıtlı plan sunucudan geldiği gibi alınır; arama ve plan sekmeye özgü kalır. */
  let lively = false, sent = '', planT = 0;
  const pullDb = () => {
    const x = A.db.take(), was = S.me, id = x?.me?.id || ''; if (!x) return false;
    cards.clear(); S.ov = x.ov; S.reqs = x.reqs.flatMap(r => tidyReq({ ...r, at: when(r.at) })); S.plans = x.plan ? { [id]: x.plan } : {};
    if (id !== was) { clearTimeout(planT); sent = x.plan ? JSON.stringify(tidyPlan(x.plan)) : ''; sign(id); } S.back = x.back?.id || ''; purge(); return id !== was && !!was && !busy ? moved() : false;
  };
  const pushPlan = async () => { clearTimeout(planT); const p = role() === 'musteri' ? JSON.stringify(tidyPlan(S)) : sent; if (p === sent) return; sent = p; try { await A.db.call('PUT', 'me/plan', JSON.parse(p), S.me, { keepalive: true }); } catch { sent = ''; /* sonraki değişiklikte yeniden denenir */ } };
  /* Sunucuya sorulan işlem: önce kayıtlı plan yetiştirilir, yanıt gelince ekran son durumla çizilir. */
  const waiting = [], remote = async (method, path, body, then) => { // body işlev ise sırası gelince hesaplanır: art arda dokunulan günler kaybolmaz, çift tıklanan düğme ikinci kez gönderilmez
    if (busy) { if (typeof body === 'function') waiting.push([method, path, body, then]); return; } busy = true; let x, e; try { await pushPlan(); x = await A.db.call(method, path, typeof body === 'function' ? body() : body, S.me); } catch (err) { e = err; }
    const same = S.me; pullDb(); busy = false; if (e) { if (S.me !== same) moved(); else toast(e.message); } else { if (x.msg) toast(x.msg); then?.(x); } render(); if (waiting.length) if (e) waiting.length = 0; else remote(...waiting.shift());
  };
  const stamp = () => { lively = true; if (S.me && S.till < Date.now() + IDLE - 6e4) S.till = Date.now() + IDLE; };

  const query = (cat = S.cat) => ({ cat, city: S.city, district: S.district, date: S.date, guests: S.guests, radius: S.radius, venue: S.cart.salon && A.byId(S.cart.salon.id).city === S.city ? A.byId(S.cart.salon.id) : null, filters: S.filters[cat], maxPrice: S.maxPrice[cat], holds: S.holds, verified: S.verified, sort: S.sort, ov: S.ov, budget: S.budget });
  const plainQ = (cat, x) => ({ ...query(cat), filters: {}, maxPrice: 0, verified: false, holds: true, ...x });
  const freeCount = (cat, x) => A.search(plainQ(cat, x)).list.filter(r => r.st === 'free').length;
  const when = t => new Date(t).toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' });
  const save = () => { if (A.db) { clearTimeout(planT); planT = setTimeout(pushPlan, 600); } const x = JSON.stringify(A.db ? { ...S, reqs: [], ov: {}, plans: {} } : S); if (shut || x === saved) return; try { localStorage.setItem(KEY, saved = x); } catch { shut = true; /* yer kalmadı */ } };
  const hush = () => $('toast').classList.add('opacity-0', 'pointer-events-none');
  let tt; const toast = (m, act) => {
    const t = $('toast'); t.innerHTML = `<span class="py-2">${esc(m)}</span>${act ? `<button class="min-h-11 flex-none font-semibold text-gold-soft underline underline-offset-4" data-act="${act[1]}" data-v="${act[2]}">${esc(act[0])}</button>` : ''}`;
    t.classList.remove('opacity-0', 'pointer-events-none'); clearTimeout(tt); tt = setTimeout(hush, act ? 5000 : 2800);
  };
  const badge = (st, c = '') => `<span class="badge ${st} ${c}">${ST[st]}</span>`;
  const unit = v => ({ yemek: 'kişi başı', salon: 'salon kirası', muzik: 'etkinlik' })[v.cat];
  const cap = v => v.cat === 'muzik' ? '' : `${v.min}-${v.max} kişi`;
  const tags = v => v.cat === 'salon' ? [...v.style, ...v.space, ...v.perks] : v.cat === 'yemek' ? [...v.menu, ...v.diet] : [...v.kind, ...v.genre, ...v.sound];
  const stars = v => !v.n ? '<span class="badge free">Yeni</span>' : `<span class="inline-flex items-center gap-1 whitespace-nowrap text-[15px]">${ico('star', 'text-gold')}<b class="num">${n1(v.rating)}</b><span class="num">(${v.n})</span></span>`;
  const alt = v => v.photo ? `${v.name}: ${A.CREDITS[v.photo][0]} (temsili görsel)` : `${v.name}: işletmenin eklediği fotoğraf`;
  const img = (v, c) => `<img src="${v.img}" width="960" height="720" loading="lazy" decoding="async" alt="${esc(alt(v))}" class="${c}">`;
  const thumb = (v, c = 'size-14') => `<img src="${v.img}" width="112" height="112" alt="" class="${c} flex-none rounded-xl object-cover">`;
  const stepper = (k, c = '') => `<span class="inline-flex items-center gap-2 ${c}"><button type="button" class="round" data-act="g" data-v="-10" data-k="${k}-" aria-label="10 misafir azalt" ${S.guests <= 20 ? 'disabled' : ''}>${ico('minus')}</button><b class="num w-12 text-center text-lg">${S.guests}</b><button type="button" class="round" data-act="g" data-v="10" data-k="${k}+" aria-label="10 misafir artır" ${S.guests >= 1500 ? 'disabled' : ''}>${ico('plus')}</button></span>`;

  /* ---- Ay görünümü: arama, işletme penceresi ve tedarikçi paneli aynı parçayı kullanır ---- */
  const month = (m, cls, cell) => {
    const [y, mo] = m.split('-').map(Number), lead = (new Date(y, mo - 1, 1).getDay() + 6) % 7, len = new Date(y, mo, 0).getDate();
    return `<div class="cal ${cls}">${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(d => `<span>${d}</span>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({ length: len }, (_, i) => cell(`${m}-${String(i + 1).padStart(2, '0')}`, i + 1)).join('')}</div>`;
  };
  const mName = m => `${A.MONTHS[+m.slice(5) - 1]} ${m.slice(0, 4)}`, mAdd = (m, n) => A.iso(new Date(+m.slice(0, 4), +m.slice(5) - 1 + n, 1)).slice(0, 7);
  const mNav = (m, k, two) => `<div class="mb-4 grid grid-cols-[44px_1fr_44px] items-center text-center ${two ? 'md:grid-cols-[44px_1fr_1fr_44px]' : ''}"><button type="button" class="round" data-act="month" data-v="-1" data-k="${k}p" aria-label="Önceki ay" ${m <= today.slice(0, 7) ? 'disabled' : ''}>${ico('left')}</button><p class="font-serif text-xl text-ink" aria-live="polite">${mName(m)}</p>${two ? `<p class="hidden font-serif text-xl text-ink md:block">${mName(mAdd(m, 1))}</p>` : ''}<button type="button" class="round" data-act="month" data-v="1" data-k="${k}n" aria-label="Sonraki ay">${ico('right')}</button></div>`;
  const vendorCal = (v, m, act, own) => month(m, '', (d, i) => { const st = A.status(v, d, S.ov); return `<button type="button" class="${st}${d === S.date ? ' sel' : ''}" data-act="${act}" data-v="${d}" data-k="k${d}" ${d < today || (!own && st === 'booked') ? 'disabled' : ''}><span aria-hidden="true">${i}${own ? `<small class="hidden sm:block">${ST[st]}</small>` : ''}</span><span class="sr-only">${A.trDate(d, true)}: ${ST[st]}</span></button>`; });

  /* ---- Arama çubuğu ve açılır pencereleri ---- */
  const segs = () => {
    const seg = (k, t, v, c = '') => `<button type="button" class="seg ${c}" data-act="pop" data-v="${k}" data-k="seg-${k}" aria-haspopup="dialog" aria-expanded="${pop?.kind === k}" aria-controls="pop"><small>${t}</small><span>${v}</span></button>`, bar = '<i class="mx-4 h-px bg-line md:mx-0 md:h-8 md:w-px" aria-hidden="true"></i>';
    $('segs').innerHTML = seg('date', 'Tarih', `${A.trDate(S.date)}<span class="md:max-lg:hidden"> ${A.DAYS[A.parse(S.date).getDay()]}</span>`, 'md:flex-[1.35]') + bar + `<div class="grid grid-cols-2 md:contents">${seg('city', 'İl', A.CITIES[S.city].name)}${bar.replace('mx-4', 'max-md:hidden')}${seg('district', 'İlçe', dName() || 'Tüm ilçeler')}</div>` + bar + seg('guests', 'Kişi sayısı', `${S.guests} misafir`) +
      `<button class="btn mt-1 min-h-14 md:max-lg:w-full lg:mt-0 lg:ml-2 lg:min-h-16 lg:rounded-full lg:px-7">${ico('search')}Müsaitleri Bul</button>`;
    $('mini').innerHTML = `<span>${A.trDate(S.date).slice(0, -5)}</span><i class="h-5 w-px bg-line"></i><span class="max-w-40 truncate">${hub()}</span><i class="h-5 w-px bg-line"></i><span class="num">${S.guests} kişi</span><span class="grid size-9 place-items-center rounded-full bg-gold text-ink">${ico('search')}</span><span class="sr-only">Aramayı düzenle</span>`;
  };
  /* İl ve ilçe listesi. Arama kutusu yerinde kalır, yazdıkça yalnızca #plist yenilenir. */
  const has = (name, q) => { const s = A.slug(name); return s.startsWith(q) || s.includes('-' + q); };
  const opt = (act, v, name, sub, on, k) => `<button type="button" class="opt" data-act="${act}" data-v="${v}" data-k="${k}" aria-pressed="${on}"><b>${name}</b><span>${sub}</span></button>`;
  const places = () => {
    const q = A.slug(pop.q || ''), n = (city, d, own) => { const r = A.search(plainQ('salon', { city, district: d })).list.filter(x => x.st === 'free'); return own ? r.filter(x => x.own).length : r.length; };
    const free = x => x ? `${x} müsait salon` : 'Yakınındaki salonlar', C = Object.entries(A.CITIES), grid = (l, one) => `<div class="grid gap-x-2 ${one ? 'sm:grid-cols-2' : 'grid-cols-2'}">${l.join('')}</div>`, h = t => `<p class="px-3 pt-4 pb-1 text-sm font-semibold text-ink">${t}</p>`;
    const none = `<p class="px-3 py-6">“${esc(pop.q || '')}” adında bir ${pop.kind === 'city' ? 'il veya ilçe' : 'ilçe'} bulunamadı.</p>`;
    const city = ([k, c]) => opt('city', k, c.name, free(n(k)), k === S.city, 'ct' + k), dist = (k, d, name) => opt('district', `${k}/${d.id}`, name, free(n(k, d.id, 1)), k === S.city && d.id === S.district, `ds${k}-${d.id}`);
    if (pop.kind === 'city') {
      if (!q) return h('Büyük şehirler') + grid(A.BIG.map(k => city([k, A.CITIES[k]]))) + h('81 il, alfabetik') + grid(C.map(city).map(x => x.replace('data-k="ct', 'data-k="ca')));
      const il = C.filter(([, c]) => has(c.name, q)), ilce = C.flatMap(([k, c]) => c.districts.filter(d => d.name !== 'Merkez' && has(d.name, q)).map(d => [k, d])).sort((a, b) => a[1].name.localeCompare(b[1].name, 'tr'));
      return il.length + ilce.length ? (il.length ? h('İller') + grid(il.map(city)) : '') + (ilce.length ? h('İlçeler') + grid(ilce.slice(0, 40).map(([k, d]) => dist(k, d, A.placeName(k, d.name))), 1) + (ilce.length > 40 ? '<p class="px-3 py-3 text-sm">İlk 40 ilçe görünüyor. Daraltmak için yazmaya devam et.</p>' : '') : '') : none;
    }
    const D = A.CITIES[S.city].districts.filter(d => !q || has(d.name, q));
    return (q ? '' : opt('district', S.city + '/', `Tüm ilçeler`, `${A.CITIES[S.city].name} geneli, ${free(n(S.city))}`, !S.district, 'ds')) + (D.length ? grid(D.map(d => dist(S.city, d, d.name))) : none);
  };
  const popup = () => {
    const p = $('pop'); $('hero').classList.toggle('max-md:z-50', !!pop); p.hidden = $('veil').hidden = !pop; if (!pop) return;
    p.setAttribute('aria-label', { date: 'Düğün tarihini seç', city: 'İl seç', district: 'İlçe seç', guests: 'Kişi sayısını seç' }[pop.kind]);
    p.className = 'pop text-left ' + { date: 'md:left-0 md:top-full md:mt-3 md:w-full md:max-w-[780px]', city: 'md:left-[12%] md:top-full md:mt-3 md:w-[480px]', district: 'md:left-1/2 md:top-full md:mt-3 md:w-[480px] md:-translate-x-1/3', guests: 'md:right-0 md:top-full md:mt-3 md:w-[400px]' }[pop.kind];
    if (pop.kind === 'date') {
      const cal = m => month(m, 'pick', (d, i) => { const n = d < today ? 0 : freeCount('salon', { date: d }); return `<button type="button" data-act="date" data-v="${d}" data-k="k${d}" aria-pressed="${d === S.date}" ${d < today || !n ? 'disabled' : ''}><span aria-hidden="true">${i}<small>${n || '-'}</small></span><span class="sr-only">${A.trDate(d, true)}, ${n} müsait salon</span></button>`; });
      p.innerHTML = `${mNav(pop.month, 'p', 2)}<div class="grid gap-8 md:grid-cols-2"><div>${cal(pop.month)}</div><div class="hidden md:block">${cal(mAdd(pop.month, 1))}</div></div><p class="mt-4 text-sm">Günün altındaki sayı, ${where()} için ${S.guests} kişiye uygun müsait salon sayısıdır.</p>`;
    } else if (pop.kind !== 'guests') p.innerHTML = `<label class="relative block"><span class="sr-only">${pop.kind === 'city' ? 'İl veya ilçe ara' : A.CITIES[S.city].name + ' ilçesi ara'}</span><span class="pointer-events-none absolute inset-y-0 left-4 grid place-items-center text-sage">${ico('search')}</span><input id="pq" type="text" class="field mt-0 pl-12" placeholder="${pop.kind === 'city' ? 'İl veya ilçe yaz' : 'İlçe yaz'}" autocomplete="off" spellcheck="false" enterkeyhint="search" value="${esc(pop.q || '')}"></label><div id="plist" class="-mx-2 relative mt-3 h-[58dvh] overflow-y-auto overscroll-contain md:h-auto md:max-h-[340px]">${places()}</div><p class="sr-only" role="status" id="pn"></p>`;
    else p.innerHTML = `<div class="flex items-center justify-between gap-4"><b>Kaç misafir?</b>${stepper('gp')}</div><label class="sr-only" for="gr">Misafir sayısı</label><input id="gr" type="range" min="20" max="800" step="10" value="${Math.min(800, S.guests)}" class="mt-4 h-11 w-full accent-sage"><div class="mt-3 flex flex-wrap gap-2">${[50, 100, 150, 200, 300, 500].map(n => `<button type="button" class="chip" data-act="gset" data-v="${n}" data-k="gs${n}" aria-pressed="${n === S.guests}">${n}</button>`).join('')}</div><button type="button" class="btn mt-5 w-full" data-act="popx">Tamam</button>`;
  };

  /* ---- Adımlar, süzgeçler, liste ---- */
  const steps = () => {
    $('tabs').innerHTML = CATS.map((c, i) => `${i ? `<span class="hidden self-center text-edge lg:block">${ico('right')}</span>` : ''}<button class="step ${S.cart[c] ? 'done' : ''}" data-act="cat" data-v="${c}" data-k="t${c}" ${c === S.cat ? 'aria-current="step"' : ''}><i>${S.cart[c] ? ico('check') : i + 1}</i><span class="min-w-0"><b><span class="sm:hidden">${A.CATS[c].one}</span><span class="hidden sm:inline">${A.CATS[c].tab}</span></b><small class="hidden truncate text-sm sm:block">${S.cart[c] ? esc(A.byId(S.cart[c].id).name) : freeCount(c) + ' müsait'}</small></span></button>`).join('');
  };
  const nFil = () => Object.values(S.filters[S.cat]).flat().length + (S.maxPrice[S.cat] ? 1 : 0) + (S.verified ? 1 : 0) + (S.holds ? 0 : 1);
  const chips = () => {
    const g = A.FILTERS[S.cat][0], on = S.filters[S.cat][g.k] || [], n = nFil();
    $('chips').innerHTML = `<button class="chip border-ink font-semibold" data-act="filters" data-k="fl">${ico('sliders')}Filtreler${n ? ` (${n})` : ''}</button>` + g.opts.map(o => `<button class="chip" data-act="chip" data-v="${o}" data-k="q${o}" aria-pressed="${on.includes(o)}">${o}</button>`).join('') +
      `<label class="relative sm:ml-auto"><span class="sr-only">Sırala</span><select id="sort" class="chip appearance-none pr-4 text-base">${Object.entries(SORT).map(([k, t]) => `<option value="${k}" ${k === S.sort ? 'selected' : ''}>${k === S.sort ? 'Sırala: ' + low(t) : t}</option>`).join('')}</select></label>`;
  };
  const cards = new Map(), put = (el, html) => { if (el._h !== html) { el._h = html; el.innerHTML = html; } };
  const card = ({ v, st, dist, own }) => { // kart bir kez kurulur; sonra yalnızca değişen parçaları yenilenir
    let el = cards.get(v.id);
    if (!el) {
      el = document.createElement('article');
      el.innerHTML = `<button class="pic" data-act="open" data-v="${v.id}" tabindex="-1" aria-hidden="true">${img(v, '')}</button><span class="b absolute top-3 left-3"></span><span class="h"></span><div class="flex flex-1 flex-col p-5">
        <div class="flex items-start justify-between gap-3"><h3 class="text-xl"><button class="text-left hover:underline hover:decoration-gold hover:underline-offset-4" data-act="open" data-v="${v.id}" data-k="o${v.id}">${v.name}</button></h3>${stars(v)}</div>
        <p class="w mt-1 text-[15px]"></p><p class="mt-2.5 truncate text-[15px] text-ink">${tags(v).slice(0, 4).join(', ')}</p>
        <p class="mt-2.5 flex items-center gap-1.5 text-sm">${v.verified ? `${ico('shield', 'text-sage')}<span><b class="text-sage">Doğrulanmış</b>, ort. ${v.resp} saatte yanıt</span>` : v.n ? `Doğrulama bekliyor, ort. ${v.resp} saatte yanıt` : 'Yeni işletme, doğrulama bekliyor'}</p><div class="f mt-auto flex flex-wrap items-end justify-between gap-x-3 gap-y-3 pt-5"></div></div>`;
      cards.set(v.id, el);
    }
    const on = S.cart[v.cat]?.id === v.id, fav = S.cand[v.cat].includes(v.id), q = s => el.querySelector(s);
    el.className = 'card' + (on ? ' on' : '');
    put(q('.b'), st === 'free' ? `<span class="badge free shadow-sm">Seçtiğin Tarihte Müsait ${ico('check')}</span>` : '<span class="badge hold shadow-sm">Opsiyonlu (Son Şans)</span>');
    put(q('.h'), `<button class="heart" data-act="fav" data-v="${v.id}" data-k="h${v.id}" aria-pressed="${fav}" aria-label="${v.name}: favorilere ekle">${ico('heart')}</button>`);
    put(q('.w'), v.cat === 'salon' ? `${v.district}${own ? '' : ` (${Math.round(dist)} km)`}, ${cap(v)}` : `${v.district}, ${query().venue ? 'salona' : S.district ? 'ilçe merkezine' : 'merkeze'} ${Math.round(dist)} km${v.cat === 'yemek' ? ', ' + cap(v) : ''}`);
    put(q('.f'), `<p class="leading-snug"><span class="block text-sm">${v.cat === 'salon' ? 'Salon kirası' : v.cat === 'yemek' ? 'Kişi başı' : 'Etkinlik ücreti'}</span><span class="num text-lg font-semibold text-ink">${A.tl(v.price)}<span class="text-sm font-normal text-mute">'den</span></span>${v.cat === 'yemek' ? `<span class="num block text-sm">${S.guests} kişi: ${A.tl(v.price * S.guests)}</span>` : ''}</p>
      <button class="btn grow px-4 ${on ? 'btn-added' : ''} ${just === v.id ? 'just' : ''}" data-act="pick" data-v="${v.id}" data-k="p${v.id}" aria-pressed="${on}">${on ? `${ico('check')}Eklendi` : 'Pakete Ekle'}<span class="sr-only">: ${v.name}</span></button>`);
    return el;
  };
  const heads = new Map(), headEl = (t, p) => { const k = t + p; let el = heads.get(k); if (!el) { el = document.createElement('div'); el.className = 'col-span-full mt-4 first:mt-0'; el.innerHTML = `<h3 class="text-2xl">${t}</h3><p class="mt-1">${p}</p>`; heads.set(k, el); } return el; };
  const list = () => {
    const key = [S.cat, S.city, S.district, S.date, S.guests, S.sort].join(); if (key !== asked) { asked = key; more = 12; } // yeni aramada liste baştan başlar
    const { list: r, out } = A.search(query()), own = r.filter(x => x.own).length, inD = dName() === 'Merkez' ? where() : dName(), c = A.CATS[S.cat], hid = [[out.dolu, 'dolu'], [out.kapasite, 'kapasiteye uymuyor'], [out.uzak, S.cat === 'salon' ? 'daha uzakta' : 'hizmet alanı dışında'], [out.filtre, 'filtreye takıldı']].filter(x => x[0]).map(x => x.join(' ')).join(', ');
    $('listH').textContent = `${inD ? inD + ' ilçesinde' : A.CITIES[S.city].loc} ${A.trDate(S.date).slice(0, -5)} günü müsait ${low(c.many)}`;
    $('listInfo').textContent = `${S.guests} misafir için ${inD ? [own && `ilçede ${own}`, r.length - own && `yakın ilçelerde ${r.length - own}`].filter(Boolean).join(', ') || 0 : r.length} seçenek.${hid ? ` Gizlenen: ${hid}.` : ''}`;
    const left = r.length - more; put($('moreBox'), left > 0 ? `<button class="btn-line" data-act="more" data-k="more">Daha fazla göster (${left})</button>` : inD && r.length && r.length < 6 && out.uzak && S.radius < 120 ? `<button class="btn-line" data-act="wide" data-k="wide">120 km içindekileri de göster</button>` : '');
    if (r.length) {
      const els = r.slice(0, more).map(card), box = $('list'); box._h = '';
      if (inD && own < more && own < r.length) els.splice(own, 0, headEl(own ? 'Yakın ilçelerde' : `Bu tarihte ilçede uygun ${low(c.one)} yok`, own ? `${inD} çevresindeki seçenekler.` : 'Yakın ilçelerdeki seçenekler aşağıda.'));
      if (els.length !== box.children.length || els.some((e, i) => box.children[i] !== e)) box.replaceChildren(...els); return;
    }
    const near = [1, -1, 2, -2, 3, -3, 7, -7].map(n => A.addDays(S.date, n)).filter(d => d >= today).map(d => [d, A.search({ ...query(), date: d }).list.length]).filter(x => x[1]).slice(0, 3);
    const V = A.inCity(S.city, S.cat).filter(v => A.status(v, S.date, S.ov) !== 'booked'), hi = Math.max(...V.map(v => v.max)), lo = Math.min(...V.map(v => v.min)), fit = !V.length ? 0 : S.guests > hi ? hi : S.guests < lo ? lo : 0;
    $('list').innerHTML = `<div class="panel col-span-full grid justify-items-start gap-4 p-8"><h3 class="text-2xl">Bu koşullarda uygun ${low(c.one)} yok</h3><p>${hid ? `Gizlenen: ${hid}. ` : ''}${fit ? `Bu tarihte ${A.CITIES[S.city].name} listesi en ${fit === hi ? `çok ${hi}` : `az ${lo}`} kişi için uygun.` : near.length ? 'Yakın bir güne kaydırabilir veya koşulları genişletebilirsin.' : 'Koşulları genişletmeyi dene.'}</p><div class="flex flex-wrap gap-2">${fit ? `<button class="chip" data-act="gset" data-v="${fit}">${fit} misafirle göster</button>` : ''}${near.map(([d, n]) => `<button class="chip" data-act="date" data-v="${d}">${A.trDate(d, true)}: ${n} seçenek</button>`).join('')}</div><div class="flex flex-wrap gap-3">${nFil() ? '<button class="btn" data-act="clear">Filtreleri temizle</button>' : ''}${(S.cat !== 'salon' || inD) && S.radius < 120 ? '<button class="btn-line" data-act="wide">Yarıçapı 120 km yap</button>' : ''}${inD ? `<button class="btn-line" data-act="district" data-v="${S.city}/">Tüm ilçelerde ara</button>` : ''}</div></div>`;
  };

  /* ---- Düğün Planım ---- */
  const mine = () => owned().filter(r => r.date === S.date).flatMap(r => r.items.filter(i => i.st === 'teyit').map(i => i.id));
  const warns = () => A.conflicts(S.cart, { ...S, mine: mine() });
  const note = k => `<p class="mt-2 rounded-xl px-3 py-2 text-sm font-medium ${k.block ? 'bg-danger-bg text-danger' : 'bg-hold-bg text-hold'}">${esc(k.msg)}</p>`;
  const share = t => t.sum ? `<div class="mt-4 flex h-2 gap-0.5 overflow-hidden rounded-full bg-sand" aria-hidden="true">${CATS.map((c, i) => `<i class="block transition-[width] duration-500 ${['bg-sage', 'bg-gold', 'bg-plum'][i]}" data-w="${t[c] / t.sum * 100}"></i>`).join('')}</div><p class="mt-2 flex flex-wrap gap-x-4 text-sm">${CATS.map((c, i) => t[c] ? `<span class="num inline-flex items-center gap-1.5"><i class="size-2.5 rounded-full ${['bg-sage', 'bg-gold', 'bg-plum'][i]}"></i>${A.CATS[c].one} %${Math.round(t[c] / t.sum * 100)}</span>` : '').join('')}</p>` : '';
  const pkgSel = (c, x, id) => `<select id="${id}-${c}" data-pkg="${c}" aria-label="${A.byId(x.id).name} paketi" class="pack min-h-11 min-w-0 rounded-lg border-0 py-0 pr-6 pl-0 text-base text-sage underline decoration-sage/30 underline-offset-4">${A.PACKS[c].map((p, i) => `<option value="${i}" ${i === x.pkg ? 'selected' : ''}>${p.name}, ${A.tl(A.price(A.byId(x.id), i))}</option>`).join('')}</select>`;
  const plan = () => {
    const t = A.total(S.cart, S.guests), cf = warns(), left = CATS.filter(c => !S.cart[c]), bad = cf.some(k => k.block);
    $('plan').className = sheet ? 'fixed inset-x-0 bottom-0 z-50 max-h-[90dvh] overflow-auto rounded-t-3xl bg-white px-6 pt-6 shadow-lg animate-rise lg:static' : 'hidden lg:block lg:sticky lg:top-[162px] lg:max-h-[calc(100vh-182px)] lg:self-start lg:overflow-auto lg:rounded-3xl lg:bg-white lg:px-7 lg:pt-7 lg:shadow-md';
    $('plan').innerHTML = `<div class="flex items-center justify-between gap-3"><h2 class="text-[26px]">Düğün Planım</h2>${sheet ? `<button class="round" data-act="sheet" data-k="shx" aria-label="Planı kapat">${ico('x')}</button>` : ''}</div>
      <p class="mt-1 text-[15px]">${A.trDate(S.date, true)}, ${where()}</p>
      <div class="mt-4 flex items-center justify-between border-y border-line py-3"><b>Misafir</b>${stepper(sheet ? 'gs' : 'gc')}</div>` +
      CATS.map(c => {
        const x = S.cart[c];
        if (!x) return `<div class="flex items-center gap-4 border-b border-line py-4"><span class="grid size-14 flex-none place-items-center rounded-xl border border-dashed border-edge text-mute">${ico(c)}</span><button class="btn-text" data-act="cat" data-v="${c}" data-k="s${c}">${A.CATS[c].one} seç</button></div>`;
        const v = A.byId(x.id);
        return `<div class="border-b border-line py-4 ${just === v.id ? 'just' : ''}"><div class="flex gap-4">${thumb(v)}<div class="min-w-0 flex-1"><div class="flex justify-between gap-2"><b class="leading-snug">${v.name}</b><b class="num">${A.tl(t[c])}</b></div>${c === 'yemek' ? `<p class="num text-sm">${A.tl(A.price(v, x.pkg))} × ${S.guests} kişi</p>` : ''}<div class="flex items-center justify-between gap-2">${pkgSel(c, x, 'pk')}<button class="-mr-3 grid size-11 flex-none place-items-center rounded-full text-mute hover:bg-sand hover:text-ink" data-act="pick" data-v="${v.id}" data-k="r${v.id}" aria-label="${v.name} planından çıkar">${ico('x')}</button></div></div></div>${cf.filter(k => k.c === c).map(note).join('')}</div>`;
      }).join('') +
      `${share(t)}${S.cart.salon && left.length ? '<button class="btn-line mt-4 w-full" data-act="auto" data-k="auto">Salona en uygun ikiliyi bul</button>' : ''}
      <div class="mt-3 flex flex-wrap items-center justify-between gap-x-4"><label class="flex min-h-11 items-center gap-2 text-sm">Bütçe hedefi <input id="budget" type="number" inputmode="numeric" min="0" step="10000" placeholder="TL" value="${S.budget || ''}" class="num min-h-11 w-28 rounded-lg border border-edge px-3 text-base text-ink placeholder:text-mute"></label>${t.count ? '<button class="btn-text" data-act="empty">Planı temizle</button>' : ''}</div>
      <p class="mt-2 pb-4 text-sm">Ulaşım, süsleme ve ek hizmetler dahil değildir.</p>
      <div class="sticky bottom-0 -mx-6 border-t border-line bg-white px-6 pt-4 pb-6 lg:-mx-7 lg:rounded-b-3xl lg:px-7"><div class="flex items-baseline justify-between gap-3"><b>Tahmini toplam</b><span class="num text-[28px] leading-tight font-semibold text-ink" data-sum="${t.sum}">${A.tl(t.sum)}</span></div>${t.count === 3 ? `<p class="num text-right text-sm">kişi başı ${A.tl(t.sum / S.guests)}</p>` : ''}
      ${S.budget && t.sum ? `<p class="mt-1 text-[15px] font-semibold ${t.sum <= S.budget ? 'text-free' : 'text-danger'}">${t.sum <= S.budget ? `Bütçenin ${A.tl(S.budget - t.sum)} altındasın` : `Bütçeni ${A.tl(t.sum - S.budget)} aşıyor`}</p>` : ''}
      <a class="btn mt-3 w-full px-3 ${!t.count || bad ? 'pointer-events-none bg-sand text-mute' : ''}" ${!t.count || bad ? 'aria-disabled="true" role="link"' : 'href="#karsilastir"'}>Teklifleri Karşılaştır &amp; Onayla</a></div>`;
    $('bar').innerHTML = `<div class="flex items-center gap-3 px-4 py-3"><button class="flex min-w-0 flex-1 items-center gap-3 text-left" data-act="sheet" data-k="sh1" aria-expanded="${sheet}"><span class="flex -space-x-3">${CATS.map(c => S.cart[c] ? `<img src="${A.byId(S.cart[c].id).img}" alt="" width="40" height="40" class="size-10 rounded-full border-2 border-white object-cover ${just === S.cart[c].id ? 'just' : ''}">` : `<span class="grid size-10 place-items-center rounded-full border-2 border-white bg-sand text-sm text-mute">${ico(c)}</span>`).join('')}</span><span class="min-w-0"><b class="num block text-lg leading-tight" data-sum="${t.sum}">${A.tl(t.sum)}</b><span class="text-sm">${t.count}/3 seçildi</span></span></button><button class="btn px-4" data-act="sheet" data-k="sh2">Planım</button></div>`;
    $('plan').querySelectorAll('[data-w]').forEach(x => { x.style.width = x.dataset.w + '%'; }); count(t.sum); // satır içi stil yazılmaz, güvenlik politikası buna izin vermez
  };
  let raf; const count = to => { // toplam yumuşakça sayar
    const els = document.querySelectorAll('[data-sum]'), from = shown; shown = to; cancelAnimationFrame(raf); if (calm || from === to || !from) return;
    const t0 = performance.now(), f = t => { const p = Math.min(1, (t - t0) / 450), e = 1 - (1 - p) ** 3; els.forEach(x => x.textContent = A.tl(from + (to - from) * e)); if (p < 1) raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f);
  };

  /* ---- Karşılaştır ve onayla ---- */
  const group = c => [...new Set([S.cart[c]?.id, ...S.cand[c]].filter(Boolean))].map(A.byId).filter(v => v.city === S.city);
  const extras = () => CATS.flatMap(c => group(c).filter(v => v.id !== S.cart[c]?.id && A.status(v, S.date, S.ov) !== 'booked'));
  const sender = (t, cf, ex) => {
    const u = me(), f = S.form;
    if (u?.role === 'isletme') return `<div class="mt-5 rounded-2xl bg-mist p-5"><b>İşletme hesabındasın</b><p class="mt-1 text-[15px]">Teklif istemek için müşteri hesabıyla giriş yap.</p><button type="button" class="btn-line mt-4 w-full" data-act="out" data-v="giris/musteri">Hesap değiştir</button></div>`;
    if (!u) return `<div class="mt-5 rounded-2xl bg-mist p-5"><b>Teklif istemek için hesabın olmalı</b><p class="mt-1 text-[15px]">Planın kaybolmaz, yanıtlar Tekliflerim bölümüne gelir.</p><div class="mt-4 grid gap-2.5"><a class="btn" href="#kayit/musteri">Kayıt Ol</a><a class="btn-line" href="#giris/musteri">Giriş Yap</a></div></div>`;
    return `${ex.length ? `<label class="check mt-3"><input type="checkbox" id="qx" ${f.x === false ? '' : 'checked'}><span>Favorilerime de sor: ${ex.map(v => v.name).join(', ')}</span></label>` : ''}
        <div class="mt-4 flex items-center justify-between gap-3 border-b border-line pb-3"><p class="min-w-0"><span class="text-sm">Gönderen</span><b class="block truncate">${esc(u.name)}</b><span class="block truncate text-[15px]">${esc(u.email)}</span></p>${u.demo ? '' : '<a class="btn-text flex-none" href="#hesap">Değiştir</a>'}</div>
        <label class="label mt-4">Notun (isteğe bağlı) <textarea id="qt" class="field min-h-24 py-3" maxlength="500">${esc(f.t || '')}</textarea></label>
        <label class="check mt-3"><input type="checkbox" id="qk" required ${ok ? 'checked' : ''}><span class="text-sm">Adımın ve e-postamın yalnızca seçtiğim işletmelerle paylaşılmasını kabul ediyorum</span></label>
        <button class="btn mt-4 w-full" ${!t.count || cf.some(k => k.block) ? 'disabled' : ''}>Onayla &amp; Teklif İste</button><p class="mt-3 text-sm">Şimdi ödeme yok. Prototipte e-posta gönderilmez, istek işletmenin ${A.db ? '' : 'bu tarayıcıdaki '}paneline düşer.</p>`;
  };
  const compare = () => {
    const ven = query().venue, t = A.total(S.cart, S.guests), cf = warns(), ex = extras();
    const table = c => {
      const g = group(c); if (!g.length) return `<div class="panel flex flex-wrap items-center justify-between gap-4 p-6"><p>Henüz seçim veya favori yok.</p><div class="flex flex-wrap gap-3"><button class="btn-line" data-act="top3" data-v="${c}">İlk üç öneriyi getir</button><button class="btn-text" data-act="cat" data-v="${c}">Listeye git</button></div></div>`;
      const best = (k, lo, txt) => v => { const all = g.map(k), b = lo ? Math.min(...all) : Math.max(...all); return g.length > 1 && k(v) === b ? `<b class="text-free">${txt(v)}</b>` : txt(v); };
      const line = v => A.lineTotal(v, S.cart[c]?.id === v.id ? S.cart[c].pkg : 0, S.guests), dist = v => A.km(ven || A.district(S.city, S.district) || A.CITIES[S.city], v), on = v => S.cart[c]?.id === v.id;
      const rows = [
        [`${S.guests} kişi için`, best(line, 1, v => num(line(v)))], ['Başlangıç fiyatı', v => `${num(v.price)}, ${unit(v)}`],
        ...(c === 'muzik' ? [] : [['Kapasite', v => cap(v) + (S.guests < v.min || S.guests > v.max ? ' (uymuyor)' : '')]]),
        ...(c === 'salon' ? [['Tarz', v => v.style.join(', ')], ['Alan', v => v.space.join(', ')], ['Olanaklar', v => v.perks.join(', ')]] : c === 'yemek' ? [['Mutfak', v => v.cuisine.join(', ')], ['Menü tipi', v => v.menu.join(', ')], ['Diyet', v => v.diet.join(', ')]] : [['Ekip türü', v => v.kind[0]], ['Müzik türü', v => v.genre.join(', ')], ['Ses ve ışık', v => v.sound.join(', ') || 'Dahil değil']]),
        ...(c === 'salon' ? [] : [[ven ? 'Salona uzaklık' : `${hub()} merkezine uzaklık`, v => best(dist, 1, x => Math.round(dist(x)) + ' km')(v) + (dist(v) > v.maxKm ? ' (alan dışı)' : '')]]),
        ['Puan', v => v.n ? best(x => x.rating, 0, x => n1(x.rating))(v) + ` (${v.n})` : 'Henüz yok'], ['Yanıt süresi', best(v => v.resp, 1, v => v.n ? v.resp + ' saat' : 'Henüz yok')], ['Doğrulama', v => v.verified ? 'Doğrulandı' : 'Bekliyor'], ['İptal koşulu', v => `${A.CANCEL[v.cancel].name}. ${A.CANCEL[v.cancel].text}`],
      ];
      return `<div class="tbox"><table><thead><tr><th scope="col" class="sticky left-0 z-10 w-36 min-w-28 bg-white"><span class="sr-only">Özellik</span></th>${g.map(v => `<th scope="col" class="w-64 min-w-56 ${on(v) ? 'bg-mist' : ''}">${img(v, 'aspect-3/2 w-full max-w-72 rounded-xl object-cover')}<span class="mt-3 block font-serif text-xl font-medium">${v.name}</span><span class="mt-2 flex flex-wrap items-center gap-2">${badge(A.status(v, S.date, S.ov))}</span><span class="mt-3 block">${on(v) ? `<span class="inline-flex min-h-12 items-center gap-2 text-base text-sage">${ico('check')}Planında</span>` : `<button class="btn-line w-full" data-act="pick" data-v="${v.id}" data-k="p${v.id}">Bunu seç<span class="sr-only">: ${v.name}</span></button>`}</span></th>`).join('')}${g.length < 3 ? `<td rowspan="${rows.length + 1}" class="min-w-60 text-center align-top"><p class="mx-auto mt-10 max-w-[26ch]">Yanına başka ${low(A.CATS[c].many)} koyarak karşılaştır.</p><button class="btn-line mt-4" data-act="top3" data-v="${c}">İlk üç öneriyi getir</button></td>` : ''}</tr></thead><tbody>${rows.map(([h, fn]) => `<tr><th scope="row" class="sticky left-0 bg-white text-sm font-medium text-mute">${h}</th>${g.map(v => `<td class="${on(v) ? 'bg-mist' : ''} text-ink">${fn(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    };
    $('cmp').innerHTML = `<p class="mt-4 max-w-[62ch] text-lg">Planındaki seçimler ve kalp verdiğin favoriler yan yana. En iyi değerler yeşil. Kararın netse formu doldur, hepsinden aynı anda teyit iste.</p>
      <div class="mt-9 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_370px]"><div class="grid min-w-0 gap-12">${CATS.map(c => `<section class="min-w-0"><h2 class="mb-4 text-[28px]">${A.CATS[c].many}</h2>${table(c)}</section>`).join('')}</div>
      <form id="qform" class="rounded-3xl bg-white p-6 shadow-md sm:p-7 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-auto"><h2 class="text-[26px]">Teklif isteğin</h2><p class="mt-1 text-[15px]">${A.trDate(S.date, true)}, ${where()}, ${S.guests} misafir</p>
        <ul class="mt-4 grid gap-3 border-y border-line py-4">${CATS.map(c => { const x = S.cart[c], v = x && A.byId(x.id); return v ? `<li><div class="flex items-center gap-3">${thumb(v, 'size-11')}<span class="flex-1 leading-snug"><b class="block">${v.name}</b><span class="text-sm">${A.PACKS[c][x.pkg].name} paket</span></span><b class="num">${A.tl(t[c])}</b></div>${cf.filter(k => k.c === c).map(note).join('')}</li>` : `<li class="flex items-center gap-3"><span class="grid size-11 place-items-center rounded-xl border border-dashed border-edge">${ico(c)}</span><button type="button" class="btn-text" data-act="cat" data-v="${c}">${A.CATS[c].one} seç</button></li>`; }).join('')}</ul>
        <p class="flex items-baseline justify-between pt-4"><b>Tahmini toplam</b>${num(t.sum, 'text-2xl font-semibold text-ink')}</p>
        ${sender(t, cf, ex)}</form></div>`;
  };

  /* Hesap isteyen sayfada misafire gösterilen kutu */
  const gate = (h, p) => `<div class="panel mt-8 grid max-w-2xl justify-items-start gap-4 p-8"><h2 class="text-2xl">${h}</h2><p>${p}</p><div class="flex flex-wrap gap-3">${role() === 'isletme' ? '<a class="btn" href="#tedarikci">Panele git</a>' : '<a class="btn" href="#giris/musteri">Giriş Yap</a><a class="btn-line" href="#kayit/musteri">Kayıt Ol</a>'}</div></div>`;

  /* ---- Teklifler ---- */
  const reqs = () => {
    if (role() !== 'musteri') { $('reqs').innerHTML = gate(role() === 'isletme' ? 'Gelen istekler panelinde' : 'Tekliflerini görmek için giriş yap', role() === 'isletme' ? 'Bu sayfa müşteriler içindir. Sana gelen istekleri işletme panelinde yanıtlarsın.' : 'İstediğin teklifler ve işletmelerin yanıtları hesabında durur.'); return; }
    $('reqs').innerHTML = owned().length ? owned().map(r => {
      const main = r.items.filter(i => i.role === 'secim'), yes = main.filter(i => i.st === 'teyit' || i.st === 'kabul').length, sum = main.reduce((a, i) => a + i.sum, 0), done = main.length > 0 && main.every(i => i.st === 'kabul');
      return `<article class="panel mt-8 p-6 sm:p-8"><div class="flex flex-wrap items-baseline justify-between gap-3"><h2 class="text-[28px]">${A.trDate(r.date, true)}</h2>${num(sum, 'text-2xl font-semibold text-ink')}</div><p class="mt-1">${A.placeName(r.city, r.district)}, ${r.guests} misafir, ${esc(r.name)}. Gönderim: ${esc(r.at)}</p>
      <ol class="mt-6 grid grid-cols-3 gap-2 text-sm font-semibold">${[['İstek gönderildi', 1], [`Teyit ${yes}/${main.length}`, yes === main.length], ['Tarih ayrıldı', done]].map(([x, d]) => `<li class="border-t-4 pt-2 ${d ? 'border-sage text-sage' : 'border-line text-mute'}">${x}</li>`).join('')}</ol>
      <ul class="mt-6 grid gap-x-8 md:grid-cols-2">${r.items.map(i => { const v = A.byId(i.id); return `<li class="flex items-center gap-4 border-b border-line py-4">${thumb(v)}<div class="flex-1"><b>${v.name}</b><p class="text-sm">${A.PACKS[v.cat][i.pkg].name} paket, ${num(i.sum)}${i.role === 'aday' ? ', favori' : ''}</p>${i.st === 'bekliyor' ? `<button class="btn-text text-sm" data-act="gosup" data-v="${v.id}">İşletme olarak yanıtla</button>` : ''}</div><span class="badge ${RQ[i.st][1]}">${RQ[i.st][0]}</span></li>`; }).join('')}</ul>
      <div class="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">${done ? '<b class="text-free">Tarihin ayrıldı. Takvimlerde dolu görünüyor.</b>' : !main.length ? '<span>Seçtiğin işletme artık listede değil. Yeni bir istek gönderebilirsin.</span>' : yes === main.length ? `<button class="btn" data-act="accept" data-v="${r.id}">Hepsini kabul et, tarihi ayır</button>` : '<span>Seçtiklerinin hepsi teyit verince tarihi ayırabilirsin.</span>'}<button class="btn-text" data-act="delreq" data-v="${r.id}">İsteği sil</button></div></article>`;
    }).join('') : '<div class="panel mt-8 grid justify-items-start gap-4 p-8"><h2 class="text-2xl">Henüz teklif istemedin</h2><p>Planına salon, yemek veya müzik ekle ve teklif iste. Yanıtlar burada toplanır.</p><a class="btn" href="#planla">Planlamaya Başla</a></div>';
  };

  /* ---- İşletme paneli: yalnızca giriş yapan işletmenin takvimi ve istekleri ---- */
  const supplier = () => {
    const u = me(), own = u?.role === 'isletme'; $('supH').textContent = own ? 'İşletme paneli' : 'İşletmeni Ayrıca’ya ekle';
    if (!own) {
      $('sup').innerHTML = `<p class="mt-4 max-w-[58ch] text-lg">Salonun, yemek firman veya müzik ekibin, tarihi sana uyan çiftlerin karşısına çıksın.</p>
      <ol class="mt-9 grid gap-6 md:grid-cols-3">${[['Kayıt ol', 'İşletmenin adı, ilçesi, kapasitesi ve başlangıç fiyatı yeter.'], ['Takvimini işaretle', 'Dolu günlerini kapat. O tarihte aramada görünmezsin.'], ['İstekleri yanıtla', 'Teklif isteği paneline düşer. Teyit edince tarih 72 saat ayrılır.']].map(([h, p], i) => `<li class="panel p-6"><span class="grid size-10 place-items-center rounded-full bg-sage font-serif text-lg text-white">${i + 1}</span><h2 class="mt-4 text-2xl">${h}</h2><p class="mt-2">${p}</p></li>`).join('')}</ol>
      <div class="mt-9 flex flex-wrap gap-3">${u ? '<button class="btn" data-act="out" data-v="kayit/isletme">Çıkış yap ve işletme hesabı aç</button>' : '<a class="btn" href="#kayit/isletme">İşletme Kaydı Aç</a><a class="btn-line" href="#giris/isletme">Giriş Yap</a>'}</div>
      ${u ? '' : '<p class="mt-6">Önce paneli görmek ister misin? <button class="btn-text" data-act="demo" data-v="ornek:cinaralti-bahce">Örnek işletmeyle dene</button></p>'}`; return;
    }
    const v = A.byId(u.sup), m = S.month || S.date.slice(0, 7), n = { free: 0, hold: 0, booked: 0 }; month(m, '', d => n[A.status(v, d, S.ov)]++);
    const can = r => A.transition(A.status(v, r.date, S.ov), 'hold'), box = inbox(u).flatMap(r => r.items.filter(i => i.id === v.id).map(i => ({ r, i }))), back = acc(S.back);
    const others = u.demo ? [...new Set(inbox(u).flatMap(r => r.items.filter(i => i.st === 'bekliyor' && i.id !== v.id && !A.acc.ownerOf(i.id)).map(i => i.id)))] : [];
    $('sup').innerHTML = `${u.demo ? `<div class="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 rounded-2xl bg-hold-bg px-5 py-3 text-hold"><p>Örnek işletme hesabındasın. Yanıtların ${A.db ? '' : 'bu tarayıcıda '}gerçek gibi işler.</p>${back ? `<button class="btn-line" data-act="back">${esc(back.name)} hesabına dön</button>` : ''}</div>` : ''}
      <div class="mt-8 flex flex-wrap items-center gap-x-5 gap-y-4">${thumb(v, 'size-20')}<div class="min-w-0 flex-1"><h2 class="text-[28px]">${v.name}</h2><p>${A.placeName(v.city, v.district)}. ${v.verified ? 'Doğrulanmış işletme' : 'Doğrulama bekliyor'}</p></div><div class="flex flex-wrap gap-3"><button class="btn-line" data-act="seen">Aramada gör</button>${u.demo ? '' : '<a class="btn-line" href="#hesap">Bilgileri düzenle</a>'}</div></div>
      <div class="mt-8 grid items-start gap-8 lg:grid-cols-[1.5fr_1fr]"><div class="panel p-5 sm:p-8"><h2 class="text-2xl">Takvimin</h2><p class="mt-1 mb-6">Bir güne dokun: müsait, opsiyonlu, dolu sırasıyla değişir. Aramaya hemen yansır.</p>
      ${mNav(m, 's')}${vendorCal(v, m, 'cycle', true)}</div><div>
      <div class="grid grid-cols-3 gap-2">${Object.keys(ST).map(k => `<div class="${k} rounded-2xl p-4 text-sm"><span class="num block text-3xl font-semibold">${n[k]}</span>gün ${low(ST[k])}</div>`).join('')}</div>
      ${S.ov[v.id] ? '<button class="btn-text mt-2" data-act="resetcal">Takvimi başa döndür</button>' : ''}
      <h2 class="mt-8 text-2xl">Gelen istekler</h2>${box.length ? box.map(({ r, i }) => `<div class="panel mt-4 p-5"><b>${A.trDate(r.date, true)}</b><p>${esc(r.name)}, ${r.guests} misafir, ${A.PACKS[v.cat][i.pkg].name} paket, ${num(i.sum)}</p><p class="text-[15px] break-words">${esc(r.email)}</p>${r.note ? `<p class="mt-1">Not: ${esc(r.note)}</p>` : ''}<div class="mt-4 flex flex-wrap gap-3">${i.st === 'bekliyor' ? `<button class="btn" data-act="yes" data-v="${r.id}" data-k="y${r.id}" ${can(r) ? '' : 'disabled'}>Teyit et, 72 saat ayır</button><button class="btn-line" data-act="no" data-v="${r.id}">Dolu bildir</button>${can(r) ? '' : `<p class="text-sm">Tarih şu an ${low(ST[A.status(v, r.date, S.ov)])}. Teyit etmek için önce takvimden müsait yap.</p>`}` : `<span class="badge ${RQ[i.st][1]}">${RQ[i.st][0]}</span>`}</div></div>`).join('') : '<p class="mt-2">Henüz istek gelmedi. Bir müşteri teklif isteyince burada görünür.</p>'}
      ${others.length ? `<p class="mt-6 font-semibold text-ink">Yanıt bekleyen diğer örnek işletmeler</p><div class="mt-2 flex flex-wrap gap-2">${others.map(id => `<button class="chip" data-act="gosup" data-v="${id}">${A.byId(id).name}</button>`).join('')}</div>` : ''}</div></div>`;
  };

  /* ---- Giriş, kayıt ve hesabım ---- D: ekrandaki formların taslağı; parola yalnızca burada, bellekte durur */
  const route = () => { const [v, r] = location.hash.slice(1).split('/'); return [VIEWS.includes(v) ? v : 'planla', r === 'isletme' ? 'isletme' : 'musteri']; };
  let D = {}, err = null, busy = false, next = '', sure = false;
  const wipeForms = () => { D = {}; err = null; sure = false; for (const v of ['giris', 'kayit', 'hesap']) $('v-' + v).innerHTML = ''; };
  const sync = f => { // formdaki değerler yeniden çizimde kaybolmasın
    const d = D[f.dataset.draft] ||= {}; if (f.querySelector('[data-f2]')) d.f = {};
    for (const e of f.elements) if (e.dataset.f2) { d.f[e.dataset.f2] ||= []; if (e.checked) d.f[e.dataset.f2].push(e.value); } else if (e.name && e.type !== 'file' && (e.type !== 'radio' || e.checked)) d[e.name] = e.type === 'checkbox' ? e.checked : e.value;
  };
  const errAt = k => err?.field === k ? `<span id="e-${k}" class="text-sm font-medium text-danger">${esc(err.message)}</span>` : '';
  const bad = k => err?.field === k ? `aria-invalid="true" aria-describedby="e-${k}"` : '';
  const inp = (d, k, t, attr = '') => `<label class="label">${t}<input class="field" id="d-${k}" name="${k}" value="${esc(d[k] ?? '')}" ${attr} ${bad(k)}>${errAt(k)}</label>`;
  /* Yazılan parola sayfanın HTML'ine girmez, çizimden sonra yalnızca kutunun değerine konur (fill). */
  const passIn = (k, t, auto, attr = 'required') => `<div class="label"><label for="d-${k}">${t}</label><span class="relative block"><input class="field pr-22" id="d-${k}" name="${k}" type="password" ${attr} maxlength="128" autocomplete="${auto}" ${bad(k)}><button type="button" class="absolute inset-y-0 right-1 min-w-11 rounded-lg px-3 text-sm font-semibold text-sage" data-act="peek" aria-pressed="false" aria-label="Parolayı göster">Göster</button></span>${errAt(k)}</div>`, soft = t => ` <span class="font-normal text-mute">(${t})</span>`;
  const fill = () => document.querySelectorAll('[data-draft] input[type=password]').forEach(x => { x.value = D[x.form.dataset.draft]?.[x.name] ?? ''; });
  const pick = (d, k, t, opts, none) => `<label class="label">${t}<select class="field" id="d-${k}" name="${k}" required ${bad(k)}>${none ? `<option value="">${none}</option>` : ''}${opts.map(([v, n]) => `<option value="${v}" ${v === d[k] ? 'selected' : ''}>${n}</option>`).join('')}</select>${errAt(k)}</label>`;
  const fee = { salon: 'Salon kirası, başlangıç (TL)', yemek: 'Kişi başı fiyat, başlangıç (TL)', muzik: 'Etkinlik ücreti, başlangıç (TL)' };
  const bizForm = (d, edit) => { // kategori kayıttan sonra değişmez: gelen istekler ve paketler ona bağlıdır
    if (!A.district(d.city, d.district)) d.district = '';
    return `${edit ? '' : `<fieldset><legend class="mb-1.5 text-sm font-semibold text-ink">Ne sunuyorsun?</legend><div class="flex flex-wrap gap-2">${CATS.map(c => `<label class="tick"><input type="radio" class="sr-only" name="cat" id="d-cat-${c}" value="${c}" ${c === d.cat ? 'checked' : ''}>${ico(c)}${{ salon: 'Salon, mekân', yemek: 'Yemek', muzik: 'Müzik' }[c]}</label>`).join('')}</div></fieldset>`}
      ${inp(d, 'title', 'İşletme adı', 'required maxlength="60" autocomplete="organization"')}
      <div class="grid gap-4 sm:grid-cols-2">${pick(d, 'city', 'İl', Object.entries(A.CITIES).map(([k, c]) => [k, c.name]), 'İl seç')}${pick(d, 'district', 'İlçe', (A.CITIES[d.city]?.districts || []).map(x => [x.id, x.name]), 'İlçe seç')}</div>
      <div class="grid gap-4 sm:grid-cols-2">${d.cat === 'muzik' ? '' : inp(d, 'min', 'En az kişi', 'type="number" inputmode="numeric" min="1" max="5000" required') + inp(d, 'max', 'En çok kişi', 'type="number" inputmode="numeric" min="1" max="5000" required')}${inp(d, 'price', fee[d.cat], 'type="number" inputmode="numeric" min="1" max="10000000" required')}${d.cat === 'salon' ? '' : inp(d, 'maxKm', 'Hizmet alanı (km)', 'type="number" inputmode="numeric" min="5" max="300" required')}</div>
      ${A.FILTERS[d.cat].map((g, i) => `<fieldset id="d-${g.k}" tabindex="-1"><legend class="mb-1.5 text-sm font-semibold text-ink">${g.label}${i > 1 ? ' <span class="font-normal text-mute">(isteğe bağlı)</span>' : ''}</legend><div class="flex flex-wrap gap-2">${g.opts.map((o, j) => `<label class="tick"><input type="checkbox" class="sr-only" id="d-${g.k}-${j}" data-f2="${g.k}" value="${o}" ${d.f?.[g.k]?.includes(o) ? 'checked' : ''}>${o}</label>`).join('')}</div>${errAt(g.k)}</fieldset>`).join('')}
      <label class="label"><span>Kısa tanıtım <span class="font-normal text-mute">(isteğe bağlı)</span></span><textarea class="field min-h-22 py-3" id="d-desc" name="desc" maxlength="200">${esc(d.desc ?? '')}</textarea></label>
      <div class="flex items-center gap-4">${d.img ? `<img src="${esc(d.img)}" alt="Eklediğin fotoğraf" class="h-20 w-27 rounded-xl object-cover">` : ''}<label class="label flex-1"><span>Fotoğraf <span class="font-normal text-mute">(isteğe bağlı)</span></span><input type="file" id="d-photo" accept="image/jpeg,image/png,image/webp" class="field cursor-pointer py-2.5 text-[15px] file:mr-3 file:rounded-lg file:border-0 file:bg-sand file:px-3 file:py-1 file:font-semibold file:text-ink">${errAt('img')}</label></div>
      ${d.cat === 'salon' ? `<div><label class="check"><input type="checkbox" id="d-open" name="open" required ${d.open ? 'checked' : ''}>Dışarıdan yemek firması ve müzik ekibi kabul ediyorum</label>${errAt('open')}</div>` : ''}`;
  };
  const alertBox = (form = 'hesap') => err && (view() !== 'hesap' || err.form === form) && !['name', 'email', 'pass', 'fresh', 'gone', 'title', 'city', 'district', 'max', 'price', 'open', 'img'].includes(err.field) && !CATS.some(c => A.FILTERS[c].some(g => g.k === err.field)) ? `<p role="alert" class="rounded-xl bg-danger-bg px-4 py-3 font-medium text-danger">${esc(err.message)}${err.field === 'role' ? ` <button type="button" class="font-semibold underline underline-offset-4" data-act="other">Diğer girişe geç</button>` : ''}</p>` : '';
  const auth = () => {
    const [v, r] = route(), up = v === 'kayit', firm = r === 'isletme', d = D[v] ||= {}; if (firm && up) { d.cat ||= 'salon'; d.city ??= S.city; d.maxKm ??= 60; }
    $('v-' + v).innerHTML = `<div class="mx-auto grid max-w-[1120px] overflow-clip rounded-3xl bg-white shadow-md lg:grid-cols-[5fr_6fr]">
      <div class="hidden bg-sage-deep lg:block"><div class="sticky isolate top-[72px] h-[min(100%,calc(100svh-72px))]"><img src="img/${firm ? 'salon-31' : 'salon-35'}.webp" width="960" height="720" alt="" class="absolute inset-0 -z-10 size-full object-cover"><div class="absolute inset-x-0 bottom-0 bg-linear-to-t from-ink/85 to-ink/0 px-9 pt-32 pb-9"><p class="max-w-[20ch] font-serif text-[28px] leading-tight text-white">${firm ? 'Tarihi sana uyan çiftler seni bulsun.' : 'Salon, yemek ve müzik tek planda.'}</p></div></div></div>
      <div class="min-w-0 p-6 sm:p-10"><h1 class="text-4xl">${up ? 'Kayıt ol' : 'Giriş yap'}</h1>
      <nav aria-label="Hesap türü" class="mt-6 grid grid-cols-2 gap-1 rounded-2xl bg-sand p-1">${[['musteri', 'Müşteri'], ['isletme', 'İşletme sahibi']].map(([k, t]) => `<a class="tab" href="#${v}/${k}" data-k="tab-${k}" ${k === r ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <form id="authf" data-draft="${v}" class="mt-6 grid gap-4">${alertBox()}
        ${up ? inp(d, 'name', firm ? 'Yetkili adı soyadı' : 'Adın soyadın', 'required maxlength="80" autocomplete="name"') : ''}${up && firm ? bizForm(d) : ''}
        ${inp(d, 'email', 'E-posta', 'type="email" required maxlength="120" autocomplete="username" autocapitalize="none" spellcheck="false"')}${up ? passIn('pass', 'Parola' + soft(`en az ${A.acc.MIN} karakter`), 'new-password', `required minlength="${A.acc.MIN}"`) : passIn('pass', 'Parola', 'current-password')}
        <button class="btn mt-1 w-full">${up ? firm ? 'İşletmemi Kaydet' : 'Kayıt Ol' : 'Giriş Yap'}</button></form>
      <p class="mt-4">${up ? 'Hesabın var mı?' : 'Hesabın yok mu?'} <a class="btn-text" href="#${up ? 'giris' : 'kayit'}/${r}">${up ? 'Giriş yap' : 'Kayıt ol'}</a></p>
      <div class="mt-4 border-t border-line pt-4"><button class="btn-line w-full" data-act="demo" data-v="${firm ? 'ornek:cinaralti-bahce' : 'ornek'}">Örnek ${firm ? 'işletmeyle' : 'müşteriyle'} dene</button><p class="mt-4 text-sm">Bu bir okul projesi. Hesabın yalnızca ${A.db ? 'sitenin çalıştığı bilgisayardaki veritabanında' : 'bu tarayıcıda'} saklanır, hiçbir yere gönderilmez. Başka sitelerde kullandığın parolayı yazma.</p></div></div></div>`; fill();
  };
  const account = () => {
    const u = me(); if (!u) { $('v-hesap').innerHTML = `<h1 class="text-4xl lg:text-5xl">Hesabım</h1>${gate('Hesabını görmek için giriş yap', 'Hesabın yoksa bir dakikada açabilirsin.')}`; return; }
    const firm = u.role === 'isletme', d = D.hesap ||= { name: u.name, ...(u.biz ? structuredClone(u.biz) : {}) }, g = D.giz ||= { email: u.email };
    $('v-hesap').innerHTML = `<div class="mx-auto max-w-2xl"><h1 class="text-4xl lg:text-5xl">Hesabım</h1><p class="mt-3 text-lg">${esc(u.name)}, ${firm ? 'işletme sahibi' : 'müşteri'}</p>
      <div class="mt-6 flex flex-wrap gap-3">${firm ? '<a class="btn-line" href="#tedarikci">İşletme paneli</a>' : `<a class="btn-line" href="#planla">Planım</a><a class="btn-line" href="#teklifler">Tekliflerim${owned().length ? ` (${owned().length})` : ''}</a>`}<button class="btn-line" data-act="out">Çıkış Yap</button></div>
      ${u.demo ? '<p class="panel mt-8 p-6">Bu bir örnek hesaptır, bilgileri değişmez. Kendi hesabını açmak için önce çıkış yap.</p>' : `<form id="accf" data-draft="hesap" class="panel mt-8 grid gap-4 p-6 sm:p-8"><h2 class="text-2xl">Bilgilerin</h2>${alertBox()}${inp(d, 'name', firm ? 'Yetkili adı soyadı' : 'Adın soyadın', 'required maxlength="80" autocomplete="name"')}${firm ? bizForm(d, true) : ''}<button class="btn justify-self-start">Kaydet</button></form>
      <form id="gizf" data-draft="giz" class="panel mt-6 grid gap-4 p-6 sm:p-8"><h2 class="text-2xl">E-posta ve parola</h2>${alertBox('giz')}${inp(g, 'email', 'E-posta', 'type="email" required maxlength="120" autocomplete="username" autocapitalize="none" spellcheck="false"')}${passIn('fresh', 'Yeni parola' + soft('değiştirmeyeceksen boş bırak'), 'new-password', `minlength="${A.acc.MIN}"`)}${passIn('pass', 'Şimdiki parolan', 'current-password')}<button class="btn justify-self-start">Güncelle</button></form>
      <div class="mt-8">${sure ? `<form id="silf" data-draft="sil" class="rounded-2xl bg-danger-bg p-5 text-danger">${alertBox('sil')}<p class="font-semibold">${firm ? 'Hesabın, ilanın ve sana gelen istekler' : 'Hesabın, planın ve tekliflerin'} silinecek. Bu geri alınamaz.</p><div class="mt-4 max-w-sm">${passIn('gone', 'Onaylamak için parolanı yaz', 'current-password')}</div><div class="mt-4 flex flex-wrap gap-3"><button class="btn-line border-danger text-danger" data-k="er1">Hesabımı sil</button><button type="button" class="btn-line" data-act="erase" data-v="0" data-k="er0">Vazgeç</button></div></form>` : '<button class="btn-text text-danger" data-act="erase" data-v="1" data-k="er0">Hesabımı sil</button>'}</div>`}</div>`; fill();
  };
  const shrink = async file => { // yüklenen fotoğraf kart ölçüsüne kırpılır, küçültülür
    if (file.size > 3e7) throw new Error('büyük dosya'); const b = await createImageBitmap(file), k = Math.max(800 / b.width, 600 / b.height), c = Object.assign(document.createElement('canvas'), { width: 800, height: 600 });
    c.getContext('2d').drawImage(b, (800 - b.width * k) / 2, (600 - b.height * k) / 2, b.width * k, b.height * k); b.close(); // yeniden çizilen resimde konum gibi gizli bilgiler kalmaz
    const w = c.toDataURL('image/webp', .78); return w.startsWith('data:image/webp') ? w : c.toDataURL('image/jpeg', .78);
  };
  const landing = id => { const u = acc(id); wipeForms(); const to = u.role === 'isletme' ? 'tedarikci' : ['karsilastir', 'teklifler'].includes(next) ? next : 'planla'; next = ''; toast(`Hoş geldin, ${u.name}`); if (location.hash.slice(1) === to) render(); else location.hash = to; };
  const sendAuth = async f => {
    if (busy) return; sync(f); const k = f.dataset.draft, d = D[k], id = S.me, btn = f.querySelector('button:not([data-act])'); busy = true; btn.disabled = true; err = null;
    try {
      if (k === 'giris' || k === 'kayit') { const { name, email, pass, ...biz } = d, u = await A.acc[k === 'kayit' ? 'register' : 'login']({ role: route()[1], name, email, pass, biz }); if (A.db) pull(); busy = false; if (!A.db) { pull(); sign(u); } landing(u); return; }
      if (k === 'hesap') { const { name, ...biz } = d, sup = firm(); await A.acc.update(id, { name, biz }); if (A.db) pull(); else if (sup) { cards.delete(sup); purge(); } wipeForms(); toast('Bilgilerin kaydedildi'); }
      if (k === 'giz') { await A.acc.secure(id, d); if (A.db) pull(); toast(d.fresh ? 'Parolan değişti' : 'E-postan güncellendi'); delete D.giz; f.remove(); }
      if (k === 'sil') {
        const sup = firm(), gone = q => q.by === id; await A.acc.remove(id, d.gone); if (A.db) pull(); if (S.me === id) sign(''); delete S.plans[id]; if (sup) { delete S.ov[sup]; cards.delete(sup); }
        for (const q of S.reqs.filter(gone)) for (const i of q.items) if (i.st === 'teyit' && A.byId(i.id)) free(i.id, q.date); S.reqs = S.reqs.filter(q => !gone(q)); // ayırdığı günler açılır
        purge(); wipeForms(); busy = false; toast('Hesabın silindi'); if (view() === 'planla') render(); else location.hash = 'planla'; return;
      }
    } catch (e) {
      if ('field' in e) err = e; else { console.error(e); err = Object.assign(new Error('Beklenmeyen bir sorun oldu. Tekrar dene.'), { field: '' }); }
      err.form = k; if (k === 'sil' && err.field === 'pass') err.field = 'gone'; const live = document.querySelector(`[data-draft=${k}]`); if (!live) err = null; // beklerken sayfadan çıkılmış
      else if (k !== 'kayit' && live.elements[err.field]?.type === 'password') live.elements[err.field].value = ''; // hatalı parola kutuda kalmaz
    }
    busy = false; render(); if (err) ($('d-' + err.field) || document.querySelector('[role=alert] button') || document.querySelector(`[data-draft=${k}] input`))?.focus();
  };
  const header = () => {
    const u = me(), r = role(), n = !firm() ? 0 : inbox(u).flatMap(q => q.items.filter(i => i.id === u.sup && i.st === 'bekliyor')).length;
    document.querySelectorAll('[data-for]').forEach(x => { x.hidden = !x.dataset.for.includes(r); }); $('nSup').textContent = r === 'isletme' && n || '';
    $('acct').innerHTML = u ? `<a href="#hesap" data-k="acct" class="flex min-h-11 items-center gap-2.5 rounded-full pr-1 font-semibold text-ink no-underline hover:bg-sand xl:pr-4" ${view() === 'hesap' ? 'aria-current="page"' : ''}><span class="grid size-10 place-items-center rounded-full bg-sage font-serif text-lg text-white" aria-hidden="true">${esc([...u.name][0].toLocaleUpperCase('tr'))}</span><span class="sr-only">Hesabım: </span><span class="max-w-32 truncate text-[15px] max-xl:sr-only">${esc(u.name)}</span></a>` : `<a href="#giris/musteri" data-k="acct" class="btn-line min-h-11 px-4 text-[15px] whitespace-nowrap" ${['giris', 'kayit'].includes(view()) ? 'aria-current="page"' : ''}>Giriş Yap</a>`;
  };

  /* ---- SEO görünümü ---- */
  const seoPages = () => [['ana', 'Ana sayfa ve SSS'], ...CATS.map(c => ['tarih-' + c, `${A.CATS[c].many}, ${A.CITIES[S.city].name}, ${A.trDate(S.date)}`]), ...CATS.map(c => ['sehir-' + c, `${A.CATS[c].many}, ${A.CITIES[S.city].name}`]), ...CATS.filter(c => S.cart[c]).map(c => ['isletme-' + c, A.byId(S.cart[c].id).name])];
  const seoFor = key => {
    const [k, c] = key.split('-');
    if (k === 'isletme' && S.cart[c]) { const v = A.byId(S.cart[c].id); return [A.vendorMeta(v), A.vendorLd(v, S.date, A.status(v, S.date, S.ov))]; }
    if (k === 'tarih') { const r = A.search(plainQ(c, { district: '' })).list; return [A.listMeta(c, S.city, S.date, r), A.listLd(c, S.city, S.date, r)]; }
    if (k === 'sehir') { const r = A.inCity(S.city, c).map(v => ({ v })); return [A.listMeta(c, S.city, null, r), A.listLd(c, S.city, null, r)]; }
    return [A.homeMeta(), A.homeLd()];
  };
  let ldCopy = '', metaCopy = '';
  const seo = () => {
    const P = seoPages(); if (!P.some(p => p[0] === S.seo)) S.seo = 'ana';
    const [m, ld] = seoFor(S.seo), u = A.ORIGIN + m.path;
    ldCopy = `<script type="application/ld+json">\n${A.ldText(ld)}\n<\/script>`;
    metaCopy = `<title>${esc(m.title)}</title>\n<meta name="description" content="${esc(m.desc)}">\n<link rel="canonical" href="${u}">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="tr_TR">\n<meta property="og:title" content="${esc(m.title)}">\n<meta property="og:description" content="${esc(m.desc)}">\n<meta property="og:url" content="${u}">\n<meta property="og:image" content="${A.ORIGIN + m.image}">`;
    const code = (t, act, x) => `<section class="min-w-0"><div class="flex items-center justify-between gap-3"><h2 class="text-[26px]">${t}</h2><button class="btn-line" data-act="${act}">Kopyala</button></div><pre tabindex="0"><code>${esc(x)}</code></pre></section>`;
    $('seo').innerHTML = `<p class="mt-4 max-w-[62ch] text-lg">Aramanı veya planını değiştirdikçe sayfanın adresi, başlığı ve yapılandırılmış verisi de değişir. Yayında bu çıktı sunucuda üretilir.</p>
      <label class="label mt-8 max-w-xl">Sayfa <select id="seoSel" class="field">${P.map(([k, t]) => `<option value="${k}" ${k === S.seo ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="panel mt-5 p-6"><p class="text-sm break-all">${u}</p><p class="mt-1 text-xl text-sage">${esc(m.title)}</p><p class="mt-1">${esc(m.desc)}</p></div>
      <p class="mt-3 text-sm">Başlık ${m.title.length}, açıklama ${m.desc.length} karakter. H1: ${esc(m.h1)}</p><div class="mt-10 grid gap-10 lg:grid-cols-[1.4fr_1fr]">${code('JSON-LD', 'copyld', ldCopy)}${code('Meta etiketleri', 'copymeta', metaCopy)}</div>`;
  };
  const head = () => { // sayfanın kendi meta etiketleri de aramayı izler
    if (!touched) return;
    const [m, ld] = seoFor('tarih-' + S.cat), set = (q, v) => document.querySelector(q)?.setAttribute(q.startsWith('link') ? 'href' : 'content', v);
    document.title = m.title; set('meta[name=description]', m.desc); set('link[rel=canonical]', A.ORIGIN + m.path);
    set('meta[property="og:title"]', m.title); set('meta[property="og:description"]', m.desc); set('meta[property="og:url"]', A.ORIGIN + m.path);
    $('ld').textContent = A.ldText(ld);
  };

  /* ---- Pencereler: işletme ve süzgeç ---- */
  const closeX = c => `<button class="round ${c}" data-act="close" aria-label="Kapat">${ico('x')}</button>`;
  const vendorDlg = () => {
    const v = A.byId(dlg.id), st = A.status(v, S.date, S.ov), on = S.cart[v.cat]?.id === v.id, c = A.CANCEL[v.cancel], fav = S.cand[v.cat].includes(v.id);
    const row = (t, d) => `<div class="grid gap-x-6 border-b border-line py-3 sm:grid-cols-[9rem_1fr]"><dt class="text-sm">${t}</dt><dd class="text-ink">${d}</dd></div>`;
    return `<div class="relative">${img(v, 'h-64 w-full object-cover sm:h-96')}${closeX('absolute top-4 right-4 border-transparent shadow-sm')}</div><p class="px-5 pt-3 text-sm sm:px-8">${A.creditHtml(v)}</p><div class="grid gap-x-10 gap-y-8 p-5 sm:p-8 lg:grid-cols-[1fr_340px]"><div class="min-w-0">
      <h2 class="text-[34px]">${v.name}</h2><p class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">${stars(v)}<span>${A.placeName(v.city, v.district)}</span>${v.verified ? `<span class="inline-flex items-center gap-1.5 font-semibold text-sage">${ico('shield')}Doğrulanmış işletme</span>` : '<span>Doğrulama bekliyor</span>'}</p><p class="mt-5 text-lg text-ink">${v.desc}</p>
      <dl class="mt-5">${v.cat === 'muzik' ? '' : row('Kapasite', cap(v))}${row('Özellikler', [...(v.cuisine || []).map(x => x + ' mutfağı'), ...tags(v)].join(', '))}${v.maxKm ? row('Hizmet alanı', `${v.district} çevresinde ${v.maxKm} km`) : row('Dış tedarikçi', 'Kendi yemek firmanı ve müzik ekibini getirebilirsin')}${row('Deneyim', v.n ? `${v.done} düğün, ortalama ${v.resp} saatte yanıt` : 'Platforma yeni katıldı')}${row('İptal koşulu', `${c.name}. ${c.text}`)}</dl>
      <h3 class="mt-8 text-2xl">Paketler</h3><ul class="mt-3 grid gap-3">${A.PACKS[v.cat].map((p, i) => `<li class="flex items-center justify-between gap-4 rounded-2xl border border-line p-4"><span><b class="block">${p.name}</b><span class="text-sm">${p.inc}</span></span><span class="text-right">${num(A.price(v, i), 'font-semibold text-ink')}<span class="block text-sm">${unit(v)}</span></span></li>`).join('')}</ul>
      <h3 class="mt-8 text-2xl">Çiftler ne diyor?</h3>${!v.n ? '<p class="mt-3">Henüz yorum yok.</p>' : A.REVIEWS[v.cat].map(([w, s, t]) => `<blockquote class="mt-4 border-b border-line pb-4"><p class="font-serif text-lg text-ink">${t}</p><p class="mt-1 text-sm">${w}, ${s}/5</p></blockquote>`).join('') + '<p class="mt-3 text-sm">Örnek yorumlardır.</p>'}</div>
      <div class="lg:sticky lg:top-8 lg:self-start"><p class="text-sm">${v.cat === 'salon' ? 'Salon kirası' : unit(v) === 'kişi başı' ? 'Kişi başı' : 'Etkinlik ücreti'}</p><p class="num text-2xl font-semibold text-ink">${A.tl(v.price)}<span class="text-base font-normal text-mute">'den</span></p><p class="mt-3">${badge(st)} <span class="text-sm">${A.trDate(S.date).slice(0, -5)}</span></p>
      <button class="btn mt-4 w-full ${on ? 'btn-added' : ''} ${just === v.id ? 'just' : ''}" data-act="pick" data-v="${v.id}" data-k="dp" aria-pressed="${on}" ${st === 'booked' && !on ? 'disabled' : ''}>${on ? `${ico('check')}Eklendi` : 'Pakete Ekle'}</button><button class="btn-line mt-3 w-full" data-act="fav" data-v="${v.id}" data-k="dc" aria-pressed="${fav}">${ico('heart', fav ? 'fill-plum text-plum' : '')}${fav ? 'Favorilerinde' : 'Favorilere Ekle'}</button>
      <div class="mt-7">${mNav(dlg.month, 'v')}${vendorCal(v, dlg.month, 'date')}<p class="mt-3 flex flex-wrap gap-2">${Object.keys(ST).map(k => badge(k)).join('')}</p></div></div></div>`;
  };
  const filterDlg = () => {
    const f = S.filters[S.cat], P = A.inCity(S.city, S.cat).map(v => v.price), hi = Math.max(...P), lo = Math.min(...P), max = S.maxPrice[S.cat] || hi, ven = S.cat !== 'salon' && query().venue, h = 'mb-2 font-serif text-xl text-ink';
    return `<div class="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-white px-6 py-4 sm:px-8"><h2 class="text-2xl">${A.CATS[S.cat].tab} için filtreler</h2>${closeX('')}</div><div class="gap-x-10 p-6 sm:columns-2 sm:p-8 *:mb-8 *:break-inside-avoid">
      ${S.cat === 'salon' && !S.district ? '' : `<fieldset><legend class="${h}">Uzaklık</legend><label for="radius" class="num">${ven ? esc(ven.name) + ' çevresinde' : hub() + ' merkezine'} ${S.radius} km</label><input type="range" id="radius" min="5" max="120" step="5" value="${S.radius}" class="h-11 w-full accent-sage"></fieldset>`}
      <fieldset><legend class="${h}">En yüksek fiyat</legend><label for="maxp" class="num">${A.tl(max)}, ${unit({ cat: S.cat })}</label><input type="range" id="maxp" min="${lo}" max="${hi}" step="${S.cat === 'yemek' ? 10 : 1000}" value="${max}" class="h-11 w-full accent-sage"></fieldset>
      ${A.FILTERS[S.cat].map(g => `<fieldset><legend class="${h}">${g.label}</legend>${g.opts.map((o, i) => `<label class="check"><input type="checkbox" id="f-${g.k}-${i}" data-f="${g.k}" value="${o}" ${f[g.k]?.includes(o) ? 'checked' : ''}>${o}</label>`).join('')}</fieldset>`).join('')}
      <fieldset><legend class="${h}">Güven</legend><label class="check"><input type="checkbox" id="f-ver" ${S.verified ? 'checked' : ''}>Yalnızca doğrulanmış</label><label class="check"><input type="checkbox" id="f-hold" ${S.holds ? 'checked' : ''}>Opsiyonluları da göster</label></fieldset></div>
      <div class="sticky bottom-0 flex items-center justify-between gap-4 border-t border-line bg-white px-6 py-4 sm:px-8"><button class="btn-text" data-act="clear" data-k="clr">Temizle</button><button class="btn" data-act="close" data-k="fok">${A.search(query()).list.length} seçeneği göster</button></div>`;
  };
  const dialog = () => { const d = $('dlg'); if (!dlg) { if (d.open) d.close(); return; } const y = d.scrollTop; d.innerHTML = dlg.id ? vendorDlg() : filterDlg(); if (!d.open) { d.showModal(); d.scrollTop = 0; } else d.scrollTop = y; };
  $('dlg').addEventListener('close', () => { dlg = null; });
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });

  /* ---- Çizim ---- */
  const view = () => route()[0];
  const DRAW = { planla: () => { segs(); popup(); steps(); chips(); list(); }, karsilastir: compare, teklifler: reqs, tedarikci: supplier, 'seo-aeo': seo, giris: auth, kayit: auth, hesap: account };
  let heroOut = false;
  const render = quiet => {
    const a = document.activeElement, k = a?.dataset?.k, id = a?.id, v = view(), sc = $('chips').scrollLeft, sp = $('plan').scrollTop;
    for (const x of VIEWS) $('v-' + x).hidden = x !== v;
    document.querySelectorAll('#nav a').forEach(x => x.hash === '#' + v ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current'));
    $('v-' + v).querySelectorAll('[data-draft]').forEach(sync);
    DRAW[v](); plan(); dialog(); head(); header();
    $('bar').hidden = v !== 'planla'; $('mini').classList.toggle('xl:flex', heroOut && v === 'planla'); $('chips').scrollLeft = sc; $('plan').scrollTop = sp;
    $('veil').hidden = !pop && !sheet; $('veil').classList.toggle('md:hidden', !sheet);
    $('nCmp').textContent = CATS.reduce((n, c) => n + S.cand[c].length, 0) || ''; $('nReq').textContent = owned().reduce((n, r) => n + r.items.filter(i => i.st === 'bekliyor').length, 0) || '';
    if (!document.activeElement || document.activeElement === document.body || !document.activeElement.isConnected) ((k && document.querySelector(`${dlg ? 'dialog ' : ''}[data-k="${CSS.escape(k)}"]`)) || (id ? $(id) : null))?.focus({ preventScroll: true });
    just = null; if (quiet !== true) save();
  };
  const focusPop = sel => { const el = $('pop').querySelector(sel) || $('pop').querySelector('button:not(:disabled)'); el?.focus({ preventScroll: true }); };
  const openPop = (kind, flow) => {
    pop = { kind, flow, month: S.date.slice(0, 7), q: '' }; render();
    const l = $('plist'), on = l?.querySelector('[aria-pressed=true]'); if (on) l.scrollTop = on.offsetTop - l.clientHeight / 2;
    // dokunmatik ekranda klavye kendiliğinden açılmasın
    if (l && matchMedia('(pointer:fine)').matches) $('pq').focus({ preventScroll: true }); else focusPop('[aria-pressed=true]:not(:disabled)'); $('pop').scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  };
  const closePop = back => { if (!pop) return; const k = pop.kind; pop = null; render(); if (back) document.querySelector(`[data-k=seg-${k}]`)?.focus({ preventScroll: true }); };

  const go = (c, d) => { // il değişince plan temizlenir, ilçe değişince plan kalır
    if (c !== S.city) { if (Object.keys(S.cart).length) wipe(`${A.CITIES[c].name} seçildi, ${A.CITIES[S.city].name} planın temizlendi`); S.city = c; S.cart = {}; S.cand = noCand(); S.maxPrice = {}; }
    S.district = d; touched = true;
  };
  const setOv = (id, d, st) => { (S.ov[id] ||= {})[d] = st; };
  const setG = n => { S.guests = Math.max(20, Math.min(1500, n)); touched = true; };
  const wipe = m => { last = snap(); toast(m, ['Geri al', 'undo', '']); };
  const goList = () => { sheet = false; if (view() !== 'planla') location.hash = 'planla'; setTimeout(() => $('sonuclar').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }), 30); };
  const ACT = {
    pop: k => { if (pop?.kind === k) closePop(); else openPop(k); return 1; }, popx: () => { closePop(1); return 1; },
    top: () => { scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); setTimeout(() => openPop('date'), calm ? 0 : 420); return 1; },
    date: d => { const flow = pop && !touched; S.date = d; if (pop) { if (flow) { openPop('city', 1); return 1; } touched = true; closePop(1); return 1; } touched = true; },
    city: c => { const flow = pop?.flow || !touched; go(c, ''); openPop('district', flow); return 1; },
    district: x => { const [c, d] = x.split('/'), flow = pop && (pop.flow || !touched); go(c, d); if (flow) openPop('guests'); else if (pop) closePop(1); else return; return 1; },
    more: () => { const i = more; more += 12; render(); $('list').querySelectorAll('.card')[i]?.querySelector('h3 button').focus({ preventScroll: true }); return 1; },
    g: n => setG(S.guests + +n), gset: n => setG(+n),
    cat: c => { S.cat = c; goList(); },
    chip: o => { const f = S.filters[S.cat], k = A.FILTERS[S.cat][0].k, l = f[k] || []; f[k] = l.includes(o) ? l.filter(x => x !== o) : [...l, o]; },
    filters: () => { hush(); dlg = { filters: 1 }; }, clear: () => { S.filters[S.cat] = {}; S.maxPrice[S.cat] = 0; S.verified = false; S.holds = true; }, wide: () => { S.radius = 120; },
    open: id => { hush(); dlg = { id, month: S.date.slice(0, 7) }; }, close: () => { dlg = null; },
    pick: id => {
      const v = A.byId(id), c = v.cat;
      if (S.cart[c]?.id === id) { delete S.cart[c]; toast(`${v.name} planından çıktı`); return; }
      const old = S.cart[c]?.id; S.cart[c] = { id, pkg: 0 }; just = id; if (view() === 'karsilastir' && old && !S.cand[c].includes(old)) S.cand[c].push(old);
      const nx = CATS.find(x => !S.cart[x]); toast(`${v.name} planına eklendi`, view() !== 'planla' ? null : nx ? [`Sırada ${low(A.CATS[nx].one)}`, 'cat', nx] : ['Karşılaştır', 'go', 'karsilastir']);
    },
    go: h => { dlg = null; location.hash = h; },
    fav: id => { const l = S.cand[A.byId(id).cat], i = l.indexOf(id); if (i < 0) { l.push(id); just = id; toast('Favorilere eklendi', ['Karşılaştır', 'go', 'karsilastir']); } else l.splice(i, 1); },
    top3: c => { S.cand[c] = A.search({ ...query(c), sort: 'onerilen' }).list.slice(0, 3).map(r => r.v.id); if (!S.cand[c].length) toast('Bu tarihte uygun seçenek yok'); },
    empty: () => { wipe('Plan temizlendi'); S.cart = {}; }, undo: () => { if (last) Object.assign(S, JSON.parse(last)); last = ''; hush(); },
    auto: () => {
      const q = query(), m = q.venue && A.autoMatch({ ...q, verified: false }, S.cart.salon.pkg);
      if (!m) return toast('Bu uzaklıkta müsait ikili yok. Filtrelerden uzaklığı artır.');
      S.cart.yemek = { id: m.yemek.id, pkg: 0 }; S.cart.muzik = { id: m.muzik.id, pkg: 0 };
      toast(S.budget && m.sum > S.budget ? 'Bütçene sığan ikili yok, en uygun fiyatlısı eklendi' : 'En yüksek puanlı müsait ikili eklendi');
    },
    sheet: () => { sheet = !sheet; hush(); },
    month: n => { const o = pop || (dlg?.id ? dlg : null), x = mAdd(o ? o.month : S.month || S.date.slice(0, 7), +n); if (x < today.slice(0, 7)) return; if (o) o.month = x; else S.month = x; },
    cycle: d => { const id = firm(); if (!id || d < today) return; const st = A.status(A.byId(id), d, S.ov); setOv(id, d, { free: 'hold', hold: 'booked', booked: 'free' }[st]); },
    demo: id => { if (!acc(id)) return; sign(id); landing(id); }, back: () => { const id = S.back; if (!acc(id)) return; sign(id); location.hash = 'teklifler'; toast(`${me().name} hesabına döndün`); },
    out: to => { const u = me(); sign(''); wipeForms(); toast(u?.role === 'musteri' ? 'Çıkış yaptın. Planın hesabında kayıtlı.' : 'Çıkış yaptın'); if (location.hash.slice(1) !== (to || 'planla')) { location.hash = to || 'planla'; return 1; } },
    peek: (x, b) => { const p = b.previousElementSibling, on = p.type === 'password'; p.type = on ? 'text' : 'password'; b.textContent = on ? 'Gizle' : 'Göster'; b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Parolayı gizle' : 'Parolayı göster'); return 1; },
    other: () => { err = null; location.hash = `giris/${route()[1] === 'isletme' ? 'musteri' : 'isletme'}`; return 1; },
    erase: x => { sure = x === '1'; err = null; delete D.sil; $('silf')?.remove(); render(); if (sure) $('d-gone').focus(); return 1; },
    seen: () => { const v = A.byId(firm()); if (!v) return; go(v.city, v.did); S.cat = v.cat; S.filters[v.cat] = {}; S.maxPrice = {}; S.verified = false; S.guests = Math.max(v.min, Math.min(v.max, S.guests)); goList(); },
    resetcal: () => { const id = firm(), days = S.reqs.filter(r => r.items.some(i => i.id === id && (i.st === 'teyit' || i.st === 'kabul'))).map(r => r.date), old = Object.entries(S.ov[id] || {}).filter(([d]) => days.includes(d)); delete S.ov[id]; if (old.length) S.ov[id] = Object.fromEntries(old); toast('Takvim başa döndü'); }, // isteklere ayrılmış günler kalır
    gosup: id => { // sunumda karşı tarafı göstermek için: örnek işletmenin hesabına geçer, müşteriye tek düğmeyle dönülür
      if (A.acc.ownerOf(id)) { toast('Bu işletmenin kendi hesabı var. Yanıtlamak için o hesapla giriş yap.', ['Giriş yap', 'out', 'giris/isletme']); return; }
      const back = role() === 'musteri' ? S.me : S.back; sign('ornek:' + id); S.back = back; const r = S.reqs.find(x => x.items.some(i => i.id === id && i.st === 'bekliyor')); if (r) S.month = r.date.slice(0, 7); if (view() !== 'tedarikci') location.hash = 'tedarikci';
    },
    yes: rid => answer(rid, (r, i, st) => { if (!A.transition(st, 'hold')) return toast(`Tarih şu an ${low(ST[st])}. Önce takvimden müsait yap.`); i.st = 'teyit'; i.t = Date.now(); setOv(i.id, r.date, 'hold'); toast('Teyit gönderildi, tarih 72 saat ayrıldı'); }),
    no: rid => answer(rid, (r, i, st) => { i.st = 'red'; if (st === 'free') setOv(i.id, r.date, 'booked'); toast('Dolu bildirildi'); }), // gün başka bir çifte opsiyonluysa onun hakkı bozulmaz
    accept: rid => {
      const r = owned().find(x => x.id === rid), main = r?.items.filter(i => i.role === 'secim') || []; if (!main.length || main.some(i => i.st !== 'teyit')) return;
      const shutOut = main.filter(i => A.status(A.byId(i.id), r.date, S.ov) === 'booked'); if (shutOut.length) { for (const i of shutOut) i.st = 'red'; return toast(`${shutOut.map(i => A.byId(i.id).name).join(', ')} bu tarihi sonradan kapattı. Yerine başka bir seçenek sor.`); }
      for (const i of r.items) if (main.includes(i)) { i.st = 'kabul'; setOv(i.id, r.date, 'booked'); } else { if (i.st === 'teyit') free(i.id, r.date); if (i.st !== 'red') i.st = 'serbest'; }
      for (const q of S.reqs) if (q !== r && q.date === r.date) for (const i of q.items) if (i.st === 'teyit' && main.some(x => x.id === i.id)) i.st = 'red'; // bir günü iki çift alamaz
      if (r.date === S.date) S.cart = {}; toast('Tarih seçtiğin takvimlerde ayrıldı');
    },
    delreq: rid => { const r = owned().find(x => x.id === rid); if (!r) return; for (const i of r.items) if (i.st === 'teyit') free(i.id, r.date); S.reqs = S.reqs.filter(x => x !== r); toast('İstek silindi'); },
    copyld: () => copy(ldCopy), copymeta: () => copy(metaCopy),
  };
  /* Sunucu kipinde paylaşılan kayıtları değiştiren düğmeler API'ye gider, gerisi aynıdır. */
  if (A.db) {
    const ask = fn => (...a) => { fn(...a); return 1; }, hop = to => () => { wipeForms(); location.hash = to; };
    Object.assign(ACT, {
      cycle: ask(day => { const id = firm(); if (id && day >= today) remote('PUT', 'vendor/calendar', () => ({ day, status: { free: 'hold', hold: 'booked', booked: 'free' }[A.status(A.byId(id), day, S.ov)] })); }), resetcal: ask(() => remote('DELETE', 'vendor/calendar')),
      yes: ask(rid => remote('POST', `vendor/requests/${rid}/answer`, { yes: true })), no: ask(rid => remote('POST', `vendor/requests/${rid}/answer`, { yes: false })),
      accept: ask(rid => { const r = owned().find(q => q.id === rid); remote('POST', `requests/${rid}/accept`, {}, x => { if (x.done && r?.date === S.date) S.cart = {}; }); }), delreq: ask(rid => remote('DELETE', `requests/${rid}`)),
      demo: ask(id => remote('POST', 'auth/demo', id === 'ornek' ? {} : { vendor: id.slice(6) }, () => landing(S.me))), back: ask(() => remote('POST', 'auth/back', {}, () => { hop('teklifler')(); toast(`${me().name} hesabına döndün`); })),
      out: ask(to => { const r = role(); remote('POST', 'auth/logout', {}, () => { hop(to || 'planla')(); toast(r === 'musteri' ? 'Çıkış yaptın. Planın hesabında kayıtlı.' : 'Çıkış yaptın'); }); }),
      gosup: ask(id => A.acc.ownerOf(id) ? toast('Bu işletmenin kendi hesabı var. Yanıtlamak için o hesapla giriş yap.', ['Giriş yap', 'out', 'giris/isletme'])
        : remote('POST', 'auth/demo', { vendor: id }, () => { const r = S.reqs.find(q => q.items.some(i => i.id === id && i.st === 'bekliyor')); if (r) S.month = r.date.slice(0, 7); location.hash = 'tedarikci'; })),
    });
  }
  const answer = (rid, fn) => { const r = firm() && inbox(me()).find(x => x.id === rid), i = r?.items.find(x => x.id === firm() && x.st === 'bekliyor'); if (!i) return; S.month = r.date.slice(0, 7); fn(r, i, A.status(A.byId(i.id), r.date, S.ov)); };
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Kopyalandı'); } catch { toast('Kopyalanamadı, metni elle seç'); } };

  document.addEventListener('click', e => {
    if (pull()) { if (!e.target.closest('a[href]')) e.preventDefault(); return render(); } stamp();
    if (e.target.id === 'veil') { sheet = false; pop = null; return render(); }
    if (e.target.closest('#burger')) { const o = $('nav').classList.toggle('open'); $('burger').setAttribute('aria-expanded', o); return; }
    const b = e.target.closest('[data-act]');
    if (b) { if (!b.disabled && ACT[b.dataset.act](b.dataset.v, b) !== 1) render(); }
    else if (pop && !e.target.closest('#ask')) closePop();
  });
  document.addEventListener('keydown', e => {
    stamp();
    if (e.key === 'Escape') { if (pop) closePop(1); else if (sheet) { sheet = false; render(); } return; }
    if (e.target.closest?.('#pop') && $('plist')) { // il ve ilçe listesinde ok tuşları, kutuda Enter ilk sonucu seçer
      const o = [...$('plist').querySelectorAll('.opt')], i = o.indexOf(e.target), box = e.target.id === 'pq';
      if (box && e.key === 'Enter') { e.preventDefault(); if (e.target.value.trim()) o[0]?.click(); }
      else if (['ArrowDown', 'ArrowUp'].includes(e.key) && (box || i >= 0)) { e.preventDefault(); (o[i + (e.key === 'ArrowDown' ? 1 : -1)] || (e.key === 'ArrowUp' ? $('pq') : null))?.focus(); }
      return;
    }
    const n = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], b = e.target.closest?.('.cal button'); if (!n || !b) return;
    let d = b.dataset.v, el; for (let i = 0; i < 6 && !el; i++) { d = A.addDays(d, n); el = b.closest('#pop,#dlg,#sup')?.querySelector(`[data-k="k${d}"]:not(:disabled)`); } if (el) { e.preventDefault(); el.focus(); }
  });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset, fm = t.closest('[data-draft]'); if (pull()) return render();
    if (fm) {
      if (t.id === 'd-photo' && t.files[0]) { const k = fm.dataset.draft; shrink(t.files[0]).then(x => { sync(fm); D[k].img = x; err = null; render(); }, () => { err = Object.assign(new Error('Bu dosya açılamadı. JPG, PNG veya WebP dene.'), { field: 'img' }); render(); }); }
      else if (t.name === 'city' || t.name === 'cat') render();
      return;
    }
    if (d.f) { const f = S.filters[S.cat], l = f[d.f] || []; f[d.f] = t.checked ? [...l, t.value] : l.filter(x => x !== t.value); }
    else if (d.pkg) S.cart[d.pkg].pkg = +t.value;
    else if (t.id === 'f-ver') S.verified = t.checked; else if (t.id === 'f-hold') S.holds = t.checked; else if (t.id === 'sort') S.sort = t.value;
    else if (t.id === 'seoSel') S.seo = t.value; else if (t.id === 'budget') S.budget = Math.min(1e9, Math.max(0, Math.round(+t.value) || 0));
    else if (t.id === 'radius' || t.id === 'maxp') { /* input olayında işlendi */ } else return;
    render();
  });
  document.addEventListener('input', e => {
    const t = e.target, n = +t.value, k = { qt: 't', qx: 'x' }[t.id];
    if (t.id === 'pq') { pop.q = t.value; const l = $('plist'); l.innerHTML = places(); l.scrollTop = 0; $('pn').textContent = `${l.querySelectorAll('.opt').length} sonuç`; return; }
    if (k) { S.form[k] = k === 'x' ? t.checked : t.value; save(); return; }
    if (t.id === 'qk') { ok = t.checked; return; }
    // kaydırıcı sürüklenirken öğe yerinde kalmalı: yalnızca etiketi ve listeyi yenile
    if (t.id === 'radius') S.radius = n; else if (t.id === 'maxp') S.maxPrice[S.cat] = n >= +t.max ? 0 : n; else if (t.id === 'gr') { setG(n); segs(); list(); steps(); plan(); t.parentElement.querySelector('b.num').textContent = S.guests; save(); return; } else return;
    t.labels[0].textContent = t.id === 'radius' ? t.labels[0].textContent.replace(/\d+ km$/, n + ' km') : `${A.tl(n)}, ${unit({ cat: S.cat })}`; list(); document.querySelector('[data-k=fok]').textContent = `${A.search(query()).list.length} seçeneği göster`;
  });
  document.addEventListener('submit', e => {
    e.preventDefault(); if (pull()) return render(); if (e.target.dataset.draft) { sendAuth(e.target); return; }
    if (e.target.id === 'ask') { touched = true; pop = null; render(); goList(); return; }
    const u = me(); if (u?.role !== 'musteri' || !Object.keys(S.cart).length || warns().some(k => k.block) || !$('qk').checked) return;
    const mk = (v, pkg, role) => ({ id: v.id, pkg, role, sum: A.lineTotal(v, pkg, S.guests), st: 'bekliyor' });
    const items = [...CATS.filter(c => S.cart[c]).map(c => mk(A.byId(S.cart[c].id), S.cart[c].pkg, 'secim')), ...($('qx')?.checked ? extras().map(v => mk(v, 0, 'aday')) : [])];
    if (A.db) { remote('POST', 'requests', { date: S.date, city: S.city, district: S.district, guests: S.guests, note: $('qt').value, items: items.map(i => ({ id: i.id, pkg: i.pkg, role: i.role })) }, () => { S.form.t = ''; ok = false; location.hash = 'teklifler'; }); return; }
    S.reqs.unshift({ id: Date.now().toString(36), at: when(Date.now()), date: S.date, city: S.city, district: dName(), guests: S.guests, by: u.id, name: u.name, email: u.email, note: $('qt').value.trim().slice(0, 500), items });
    S.form.t = ''; ok = false; toast(`${items.length} işletmeye istek iletildi`); location.hash = 'teklifler';
  });
  const credits = () => { if (location.hash === '#fotograflar') { $('fotograflar').open = true; $('fotograflar').scrollIntoView(); } }; addEventListener('hashchange', credits); credits();
  let prev = view();
  addEventListener('hashchange', () => {
    const h = location.hash.slice(1).split('/')[0]; if (h && !VIEWS.includes(h)) return;
    const v = view(), door = x => x === 'giris' || x === 'kayit'; if (door(v) && !door(prev)) next = prev; // girişten sonra gelinen yere dönülür
    if (v !== prev && door(v) && door(prev)) { const f = $('v-' + prev).querySelector('form'); if (f) { sync(f); (D[v] ||= {}).email = D[prev].email; } }
    if (v !== prev && door(prev)) { $('v-' + prev).innerHTML = ''; for (const x of Object.values(D)) delete x.pass; } // iki formda aynı alan kimlikleri var, gizli kalan silinir; yazılıp bırakılan parola bellekte kalmaz
    pull(); if (door(v) && me()) { location.replace('#hesap'); return; } if (v !== 'hesap') { for (const k of ['hesap', 'giz', 'sil']) delete D[k]; $('v-hesap').innerHTML = ''; sure = false; } err = null; prev = v;
    dlg = pop = null; sheet = false; if ($('toast').querySelector('button')) hush(); $('nav').classList.remove('open'); $('burger').setAttribute('aria-expanded', false); render(); scrollTo({ top: 0, behavior: 'instant' });
  });
  /* Başka sekmedeki değişiklik ve süresi dolan oturum, dokunulmadan da yansır. Bu çizim kayda yazmaz: iki sekme birbirini durmadan uyandırmasın. */
  const wake = () => { if (A.db) { const l = lively; lively = false; if (!busy) A.db.load(l).then(() => { if (busy) return; const h = S.me, n = S.reqs, a = pull(); if (a && ['giris', 'kayit'].includes(view()) && me()) location.hash = 'hesap'; else if (a || h !== S.me || n !== S.reqs) render(!a); }, () => { /* sunucu kapalı: bir sonraki işlemde söylenir */ }); return; } const x = saved, a = pull(); if (a && ['giris', 'kayit'].includes(view()) && me()) location.hash = 'hesap'; else if (a || x !== saved) render(!a || !!S.me); };
  addEventListener('storage', e => { if (!e.key || e.key.startsWith('ayrica')) wake(); }); addEventListener('pageshow', e => { if (e.persisted) wake(); }); setInterval(wake, 6e4);
  document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (A.iso(new Date()) !== today && !document.querySelector('[data-draft]')) location.reload(); else wake(); }); // sekme ertesi güne kalmış olabilir
  const io = new IntersectionObserver(([x]) => { heroOut = !x.isIntersecting; $('mini').classList.toggle('xl:flex', heroOut && view() === 'planla'); }, { rootMargin: '-80px 0px 0px' }); io.observe($('ask'));

  const start = () => { if (['giris', 'kayit'].includes(view()) && me()) location.hash = 'hesap'; render(); if (lost) { [last] = lost; toast(lost[1], ['Geri al', 'undo', '']); } };
  if (A.db) { busy = true; A.db.load(true).then(() => { pull(); busy = false; start(); }, e => { busy = false; start(); toast(e.message); }); addEventListener('pagehide', pushPlan); } else { if (S.me) pull(); start(); }
}
