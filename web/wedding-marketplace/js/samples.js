/* Örnek işletme üretici. data.js içindeki 40 elle yazılmış işletmenin yanına, 973 ilçenin her birine kurgu salon,
   yemek firması ve müzik ekibi ekler. Adlar, fiyatlar ve puanlar uydurmadır; aynı girdi her zaman aynı sonucu verir.
   Gerçek tedarikçi verisi geldiğinde bu dosya silinir, başka yerde değişiklik gerekmez. */
{
  const A = globalThis.AY;

  /* Fotoğraf havuzu: tür → img/<kategori>-NN.webp numaraları. Künyeleri credits.js içindedir. */
  const POOL = {
    salon: { balo: [1, 3, 5, 31], salon: [2, 4, 6, 9, 18, 30, 34, 35], ambar: [7, 8, 11, 12], loft: [10, 13, 14, 15], bahce: [16, 17, 19, 20, 21, 28, 29, 33], bag: [22, 23], villa: [24, 25], avlu: [26, 32], teras: [27] },
    yemek: { tabak: [1, 5, 10, 14, 15, 17, 18, 21, 22, 28, 29, 30, 31], kokteyl: [2, 3, 4, 6, 7, 8, 9, 12], bufe: [11, 13, 16, 19, 20, 23, 24, 25, 26, 27] },
    muzik: { dj: [1, 2, 3, 4, 5, 6, 7], orkestra: [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18], solo: [19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30], bando: [31, 32, 33, 34] },
  };
  /* Bağ, palmiye ve deniz ürünü fotoğrafları yalnızca yakışan illerde çıkar. */
  const BAG = 'ankara balikesir bilecik burdur bursa canakkale denizli diyarbakir edirne elazig gaziantep isparta izmir kilis kirklareli manisa nevsehir tekirdag tokat usak'.split(' ');
  const SICAK = 'adana antalya aydin hatay izmir mersin mugla'.split(' ');
  const KIYI = 'adana antalya artvin aydin balikesir bartin bursa canakkale duzce edirne giresun hatay istanbul izmir kastamonu kirklareli kocaeli mersin mugla ordu rize sakarya samsun sinop tekirdag trabzon yalova zonguldak'.split(' ');
  const uyar = (cat, n, city) => cat === 'salon' ? !([22, 23].includes(n) && !BAG.includes(city)) && !([24, 25].includes(n) && !SICAK.includes(city)) : cat !== 'yemek' || ![3, 5, 30].includes(n) || KIYI.includes(city);

  const FIRST = 'Akşamsefası,Ay Işığı,Badem,Beyaz Bulut,Cemre,Ceviz,Çiğdem,Dağ Lalesi,Dantel,Divit,Ebru,Erik Dalı,Fener,Fesleğen,Fısıltı,Gelincik,Gökçe,Gül Kurusu,Gümüş Dal,Gün Batımı,Hanımeli,Harman,Hasbahar,Ihlamur,İğde,İncir,İpek Yolu,Kandil,Kardelen,Kehribar,Keten,Kadife,Kırlangıç,Lavanta,Leylak,Mahya,Manolya,Menekşe,Mercan,Mimoza,Nar,Nergis,Papatya,Pırıltı,Reyhan,Rüzgârgülü,Sardunya,Sedef,Serçe,Sümbül,Şafak,Tarçın,Telli Turna,Vişne,Yakamoz,Yasemin,Yediveren,Zambak,Zerdali'.split(',');
  const ic = 'İç mekan', dis = 'Dış mekan', perks = A.FILTERS.salon[2].opts, diets = A.FILTERS.yemek[2].opts, [ses, isik] = A.FILTERS.muzik[2].opts;
  /* ad sonları, fiyat aralığı (bin TL), kişi aralığı, özellikler, açıklamalar */
  const T = {
    balo: { ad: ['Balo Salonu', 'Davet Salonu', 'Düğün Sarayı'], tl: [190, 380], kisi: [[100, 150], [400, 700]], style: [['Klasik', 'Lüks'], ['Klasik']], space: [ic], d: ['Avizeli, yüksek tavanlı balo salonu. Sahne ve dans pisti salonun ortasında kurulur.', 'Yuvarlak masa düzeniyle kurulan klasik bir balo salonu. Gelin odası ve karşılama fuayesi var.'] },
    salon: { ad: ['Davet Evi', 'Salon', 'Kır Salonu'], tl: [120, 260], kisi: [[60, 120], [260, 480]], style: [['Klasik'], ['Modern'], ['Klasik', 'Modern']], space: [ic], d: ['Gün ışığı alan, sade bir davet salonu. Masa düzenini ve süslemeyi sen seçersin.', 'Geniş pencereli, tek katlı salon. Yemek ve dans aynı alanda, masalar sahneyi görür.', 'Ferah tavanlı davet salonu. Gündüz nikahı ve akşam yemeği için iki ayrı düzen kurulur.'] },
    ambar: { ad: ['Ambar', 'Taş Oda', 'Taş Kubbe'], tl: [90, 190], kisi: [[40, 80], [220, 300]], style: [['Rustik'], ['Rustik', 'Bohem']], space: [ic, dis], d: ['Ahşap ve taş dokulu eski bir yapı. Tören avluda, yemek içeride yapılır.', 'Kalın duvarlı, loş ve sıcak bir mekan. Uzun masa düzenine uygundur.'] },
    loft: { ad: ['Loft', 'Atölye', 'Depo'], tl: [110, 230], kisi: [[40, 80], [220, 340]], style: [['Modern'], ['Modern', 'Bohem']], space: [ic], d: ['Yüksek tavanlı, endüstriyel bir davet alanı. Işık düzeni renge göre ayarlanır.', 'Kokteyl düzenine uygun modern bir salon. DJ kabini ve ışık sistemi hazırdır.'] },
    bahce: { ad: ['Kır Bahçesi', 'Bahçe', 'Çayır'], tl: [90, 230], kisi: [[50, 100], [280, 500]], style: [['Bohem'], ['Rustik'], ['Bohem', 'Rustik']], space: [dis], d: ['Çim üstünde açık hava düğünü. Yağmur için aynı alana çadır kurulur.', 'Ağaçlar arasında sakin bir kır bahçesi. Tören ve yemek alanı ayrıdır.', 'Akşam ışıklarıyla süslenen bahçe. Serin geceler için ısıtıcı kurulur.'] },
    bag: { ad: ['Bağ Evi', 'Bağları', 'Asma'], tl: [120, 220], kisi: [[50, 80], [220, 300]], style: [['Rustik', 'Bohem'], ['Rustik']], space: [dis, ic], d: ['Bağ sıralarının arasında tören, taş evde yemek. Küçük konuk odaları var.', 'Üzüm bağına bakan geniş bir teras. Hasat zamanı en çok istenen dönemdir.'] },
    villa: { ad: ['Köşk', 'Villa', 'Havuz Bahçe'], tl: [220, 420], kisi: [[40, 80], [220, 350]], style: [['Lüks'], ['Lüks', 'Modern']], space: [dis], d: ['Havuz başında akşam daveti. Çift ve yakın aile gece konaklayabilir.', 'Palmiyeli bahçesi olan bir ev. Masalar havuzun çevresine kurulur.'] },
    avlu: { ad: ['Avlu', 'Taş Avlu', 'Taş Ev'], tl: [80, 180], kisi: [[30, 60], [220, 260]], style: [['Bohem', 'Rustik'], ['Klasik', 'Rustik']], space: [dis], d: ['Taş avlulu, saksı bitkileriyle çevrili küçük bir mekan. Samimi davetlere uygundur.', 'Duvarları sarmaşıklı avluda uzun sofra düzeni. Kışın kapalı salona geçilir.'] },
    teras: { ad: ['Teras', 'Çatı Terası', 'Seyir Terası'], tl: [120, 240], kisi: [[40, 80], [220, 280]], style: [['Modern', 'Bohem'], ['Modern']], space: [dis, ic], d: ['Mum ışığında akşam yemeği için teras. Rüzgarlı günlerde yanları kapanır.'] },
    tabak: { ad: ['Mutfak', 'Sofra Atölyesi', 'Tabak'], tl: [980, 1650], menu: [['Oturmalı'], ['Oturmalı', 'Kokteyl']], d: ['Masaya servis edilen menüler. Kalabalık sofralarda da tabaklar aynı anda çıkar.', 'Mevsim ürünleriyle hazırlanan, tek tek servis edilen tabaklar.', 'Ana yemeğini çiftle birlikte seçen bir mutfak. Servis ekibi dahildir.'] },
    kokteyl: { ad: ['İkram', 'Kokteyl', 'Lokma Atölyesi'], tl: [820, 1400], menu: [['Kokteyl'], ['Kokteyl', 'Açık büfe']], d: ['Ayakta davetler için tek lokmalık ikramlar. Tepsiler gece boyunca dolaşır.', 'Kanepe, mini tatlı ve karşılama ikramı hazırlar. Nikah sonrası için idealdir.'] },
    bufe: { ad: ['Sofrası', 'Ocağı', 'Meydan Mutfağı'], tl: [680, 1150], menu: [['Açık büfe'], ['Açık büfe', 'Oturmalı']], d: ['Kalabalık düğünler için açık büfe. Izgara ve salata istasyonu yerinde kurulur.', 'Pilav, ızgara ve mezelerden oluşan bol çeşitli büfe. Herkes kendi tabağını seçer.'] },
    dj: { ad: ['DJ Kabini', 'Plak', 'Ses ve Işık'], tl: [28, 62], tur: 'DJ', genre: [['Pop'], ['Pop', 'Yöresel'], ['Pop', 'Caz']], d: ['İstek listesini önceden alan DJ. Ses ve ışığı kendi getirir.', 'Karşılamadan son şarkıya kadar tek kişilik ekip. Halay ve pop dengesini iyi kurar.'] },
    orkestra: { ad: ['Orkestra', 'Beşlisi', 'Sahne'], tl: [75, 150], tur: 'Canlı orkestra', genre: [['Pop', 'Türk Sanat'], ['Caz', 'Pop'], ['Türk Sanat', 'Yöresel']], d: ['Solist ve beş müzisyenle canlı sahne. İlk dans şarkını senin için düzenler.', 'Yemekte sakin, gecede hareketli çalan bir topluluk. Ses kontrolü öğlen yapılır.'] },
    solo: { ad: ['Akustik', 'İkilisi', 'Tel ve Ses'], tl: [22, 48], tur: 'Solo sanatçı', genre: [['Pop'], ['Türk Sanat'], ['Caz', 'Pop']], d: ['Nikah ve yemek için akustik müzik. Küçük alanlara kolayca kurulur.', 'Bir ses, bir enstrüman. Kokteyl saatinde sohbeti bastırmadan çalar.'] },
    bando: { ad: ['Bando', 'Meydan Takımı', 'Gelin Alayı'], tl: [24, 55], tur: 'Bando', genre: [['Yöresel'], ['Yöresel', 'Pop']], d: ['Gelin alma ve salona giriş için gezici ekip. Halayı birlikte başlatır.', 'Akordeon, davul ve üflemeli çalgılarla karşılama yapar. Elektrik istemez.'] },
  };
  /* İllere göre fiyat düzeyi: örnek veride fark görünsün diye üç kademe. */
  const KAT = { istanbul: 1.35, ankara: 1.1, izmir: 1.15, antalya: 1.15, mugla: 1.2, bursa: 1.05 }, ORTA = 'adana aydin balikesir denizli diyarbakir eskisehir gaziantep hatay kayseri kocaeli konya manisa mersin sakarya samsun sanliurfa tekirdag trabzon yalova'.split(' ');
  const MUTFAK = { Ege: 'aydin balikesir canakkale denizli izmir manisa mugla usak'.split(' '), Akdeniz: 'adana antalya burdur hatay isparta mersin osmaniye'.split(' ') };

  const seed = s => { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h = h + 0x6D2B79F5 | 0; let t = Math.imul(h ^ h >>> 15, 1 | h); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const taken = new Set(A.VENDORS.map(v => v.city + v.name)), has = {}; for (const v of A.VENDORS) { const k = `${v.city}/${v.cat}/${A.slug(v.district)}`; has[k] = (has[k] || 0) + 1; }

  for (const [city, C] of Object.entries(A.CITIES)) for (const cat of ['salon', 'yemek', 'muzik']) {
    const r = seed(city + cat), at = l => l[Math.floor(r() * l.length)], mid = (a, b) => a + r() * (b - a), step = (x, s) => Math.round(x / s) * s;
    const shuffle = l => { const o = [...l]; for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } return o; };
    const photos = shuffle(Object.entries(POOL[cat]).flatMap(([kind, l]) => l.filter(n => uyar(cat, n, city)).map(n => [kind, `${cat}-${String(n).padStart(2, '0')}`])));
    /* Her ilçede en az iki, üç büyük ilde üç işletme olur (elle yazılmışlar sayılır). Merkeze yakın üç ilçeye fazladan birer, küçük illerde ikişer. */
    const near = [...C.districts].sort((a, b) => Math.hypot(a.lat - C.lat, a.lng - C.lng) - Math.hypot(b.lat - C.lat, b.lng - C.lng)).slice(0, 3);
    const gap = n => C.districts.filter(d => (has[`${city}/${cat}/${d.id}`] || 0) < n), seats = [...gap(1), ...near, ...gap(2), ...(A.BIG.slice(0, 3).includes(city) ? gap(3) : []), ...(C.districts.length < 9 ? near : [])];
    seats.forEach((d, i) => {
      const [kind, photo] = photos[i % photos.length], t = T[kind], tail = A.slug(d.name === 'Merkez' ? C.name : d.name);
      let name, id, k = 0; do { const a = at(FIRST), b = at(t.ad); name = `${a} ${b}`; id = `${A.slug(a)}-${A.slug(b)}-${tail}`; } while ((taken.has(id) || taken.has(city + name)) && ++k < 200); taken.add(id).add(city + name);
      const kat = KAT[city] || (ORTA.includes(city) ? .9 : .75), soft = cat === 'yemek' ? .5 + kat / 2 : kat, tl = mid(...t.tl) * soft;
      const v = {
        cat, city, id, photo, name, district: d.name, lat: +(d.lat + mid(-.012, .012)).toFixed(4), lng: +(d.lng + mid(-.012, .012)).toFixed(4),
        price: cat === 'yemek' ? step(tl, 10) : step(tl * 1000, cat === 'salon' ? 5000 : 1000),
        cancel: at(['esnek', 'esnek', 'orta', 'orta', 'siki']), resp: 1 + Math.floor(r() * 12), done: 12 + Math.floor(r() * 240), rating: +mid(4.1, 4.9).toFixed(1), verified: r() < .78, desc: at(t.d),
      };
      v.n = Math.max(4, Math.round(v.done * mid(.25, .6)));
      if (cat === 'salon') Object.assign(v, { min: step(mid(...t.kisi[0]), 10), max: step(mid(...t.kisi[1]), 10), style: at(t.style), space: t.space, perks: perks.filter((p, j) => p === 'Konaklama' ? ['villa', 'bag'].includes(kind) || r() < .12 : r() < [.75, .3, 0, .6][j]) });
      else if (cat === 'yemek') {
        const yer = Object.keys(MUTFAK).find(m => MUTFAK[m].includes(city));
        Object.assign(v, { min: step(mid(30, 90), 10), max: step(mid(350, 1000), 50), maxKm: step(mid(45, 120), 5), menu: at(t.menu), cuisine: [...new Set([yer && r() < .7 ? yer : 'Türk', r() < .35 ? at(['Osmanlı', 'Dünya', 'Akdeniz']) : 'Türk'])], diet: diets.filter((_, j) => r() < [.45, .7, .75, .4][j]) });
        if (!v.diet.length) v.diet = ['Vejetaryen'];
      } else Object.assign(v, { min: 0, max: 9999, maxKm: step(mid(60, 150), 5), kind: [t.tur], genre: at(t.genre), sound: t.tur === 'Bando' ? [] : kind === 'dj' ? [ses, isik] : r() < .7 ? [ses] : [] });
      if (cat === 'salon' && !v.perks.length) v.perks = ['Otopark'];
      A.VENDORS.push(v);
    });
  }
}
