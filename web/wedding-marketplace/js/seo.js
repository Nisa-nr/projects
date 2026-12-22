/* Meta etiketleri ve schema.org JSON-LD üretimi. Hem uygulama hem statik sayfa üretici kullanır. */
globalThis.AY = globalThis.AY || {};
{
  const ORIGIN = 'https://www.ayrica.example';
  const DIET = { Vegan: 'VeganDiet', Vejetaryen: 'VegetarianDiet', Helal: 'HalalDiet', Glütensiz: 'GlutenFreeDiet' };
  const AVAIL = { free: 'https://schema.org/InStock', hold: 'https://schema.org/LimitedAvailability', booked: 'https://schema.org/SoldOut' };
  const cap = s => s[0].toLocaleUpperCase('tr') + s.slice(1), titled = s => s.split(' ').map(w => w === 've' ? w : cap(w)).join(' ');

  const cityPath = (cat, city) => `/${AY.CATS[cat].path}/${city}/`;
  const datePath = (cat, city, date) => `${cityPath(cat, city)}${AY.dateSlug(date)}-musait-${AY.CATS[cat].slug}/`;
  const vendorPath = v => `${cityPath(v.cat, v.city)}${v.id}/`;

  /* rows: [{ v }] o sayfada listelenen tedarikçiler; fiyat aralığı yalnızca onlardan hesaplanır. */
  const listMeta = (cat, city, date, rows) => {
    const c = AY.CATS[cat], C = AY.CITIES[city], p = rows.map(r => r.v.price), when = date ? AY.trDate(date) + ' ' : '';
    return {
      path: date ? datePath(cat, city, date) : cityPath(cat, city),
      h1: date ? `${C.loc} ${AY.trDate(date)} için müsait ${c.seo}` : `${C.name} ${c.seo}`,
      title: `${when}${C.name} ${titled(c.seo)}${date ? ': Müsait Olanlar' : ' ve Fiyatları'} | Ayrıca`,
      desc: `${C.loc} ${date ? AY.trDate(date) + ' tarihinde müsait ' : ''}${rows.length} seçenek.${p.length ? ` ${cap(c.unit)} ${AY.tl(Math.min(...p))} ile ${AY.tl(Math.max(...p))} arası.` : ''} Fiyat ve yorumları karşılaştırın, tek seferde teklif isteyin.`,
      image: '/img/og.png',
    };
  };
  const vendorMeta = v => {
    const c = AY.CATS[v.cat];
    return {
      path: vendorPath(v), h1: v.name, image: '/' + v.img,
      title: `${v.name}, ${v.district} ${AY.CITIES[v.city].name}: Fiyat ve Müsaitlik | Ayrıca`,
      desc: `${v.desc} ${cap(c.unit)} ${AY.tl(v.price)} fiyattan başlar. ${v.n} yorumda ${v.rating.toLocaleString('tr-TR')} puan.`,
    };
  };

  const base = v => ({
    '@id': ORIGIN + vendorPath(v) + '#isletme', name: v.name, url: ORIGIN + vendorPath(v), image: ORIGIN + '/' + v.img, description: v.desc,
    address: { '@type': 'PostalAddress', addressLocality: v.district, addressRegion: AY.CITIES[v.city].name, addressCountry: 'TR' },
  });
  const rating = v => ({ aggregateRating: { '@type': 'AggregateRating', ratingValue: v.rating, reviewCount: v.n, bestRating: 5, worstRating: 1 } });
  const area = v => ({ areaServed: { '@type': 'GeoCircle', geoMidpoint: { '@type': 'GeoCoordinates', latitude: v.lat, longitude: v.lng }, geoRadius: v.maxKm * 1000 } });

  const offers = (v, date, st) => AY.PACKS[v.cat].map((p, i) => ({
    '@type': 'Offer', name: `${v.name} ${p.name}`, description: p.inc, priceCurrency: 'TRY', price: AY.price(v, i),
    priceSpecification: v.cat === 'yemek'
      ? { '@type': 'UnitPriceSpecification', price: AY.price(v, i), priceCurrency: 'TRY', unitText: 'kişi', referenceQuantity: { '@type': 'QuantitativeValue', value: 1, unitText: 'kişi' } }
      : { '@type': 'PriceSpecification', price: AY.price(v, i), priceCurrency: 'TRY' },
    ...(date && { availability: AVAIL[st], availabilityStarts: date, availabilityEnds: date }),
    ...(v.cat === 'yemek' && { eligibleQuantity: { '@type': 'QuantitativeValue', minValue: v.min, maxValue: v.max, unitText: 'kişi' } }),
  }));

  /* EventVenue yalnızca Place alt türüdür; makesOffer ve puan için LocalBusiness ile birlikte kullanılır. */
  const entity = (v, date, st) => {
    const o = { makesOffer: offers(v, date, st) };
    if (v.cat === 'salon') return {
      '@type': ['EventVenue', 'LocalBusiness'], ...base(v), geo: { '@type': 'GeoCoordinates', latitude: v.lat, longitude: v.lng },
      maximumAttendeeCapacity: v.max, priceRange: `${AY.tl(AY.price(v, 0))} - ${AY.tl(AY.price(v, 2))}`,
      amenityFeature: [...v.space, ...v.perks].map(name => ({ '@type': 'LocationFeatureSpecification', name, value: true })), ...rating(v), ...o,
    };
    if (v.cat === 'yemek') return {
      '@type': 'FoodEstablishment', ...base(v), servesCuisine: v.cuisine.map(c => c + ' mutfağı'), acceptsReservations: true, priceRange: `kişi başı ${AY.tl(AY.price(v, 0))} - ${AY.tl(AY.price(v, 2))}`,
      hasMenu: { '@type': 'Menu', name: 'Düğün menüsü', hasMenuItem: v.menu.map(m => ({ '@type': 'MenuItem', name: m + ' menü', suitableForDiet: v.diet.map(d => 'https://schema.org/' + DIET[d]) })) },
      ...area(v), ...rating(v), ...o,
    };
    return { '@type': 'MusicGroup', ...base(v), genre: v.genre, ...area(v), ...rating(v), ...o };
  };

  const crumbs = parts => ({ '@type': 'BreadcrumbList', itemListElement: parts.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: ORIGIN + path })) });
  const crumbParts = (cat, city) => [['Ana sayfa', '/'], [`${AY.CITIES[city].name} ${AY.CATS[cat].seo}`, cityPath(cat, city)]];
  const graph = (...g) => ({ '@context': 'https://schema.org', '@graph': g });

  const faqLd = (items = AY.FAQ) => ({ '@type': 'FAQPage', '@id': ORIGIN + '/#sss', mainEntity: items.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) });
  const listLd = (cat, city, date, rows) => {
    const m = listMeta(cat, city, date, rows);
    return graph(
      { '@type': 'CollectionPage', '@id': ORIGIN + m.path, url: ORIGIN + m.path, name: m.h1, description: m.desc, inLanguage: 'tr-TR', isPartOf: { '@id': ORIGIN + '/#site' } },
      { '@type': 'ItemList', name: m.h1, numberOfItems: rows.length, itemListElement: rows.map((r, i) => ({ '@type': 'ListItem', position: i + 1, item: entity(r.v, date, r.st) })) },
      crumbs([...crumbParts(cat, city), ...(date ? [[AY.trDate(date), m.path]] : [])]),
    );
  };
  const vendorLd = (v, date, st) => graph(entity(v, date, st), crumbs([...crumbParts(v.cat, v.city), [v.name, vendorPath(v)]]));
  const homeLd = () => graph(
    { '@type': 'Organization', '@id': ORIGIN + '/#kurum', name: 'Ayrıca', url: ORIGIN + '/', description: 'Düğün salonu, yemek ve müziği ayrı ayrı planlama platformu.' },
    { '@type': 'WebSite', '@id': ORIGIN + '/#site', url: ORIGIN + '/', name: 'Ayrıca', inLanguage: 'tr-TR', publisher: { '@id': ORIGIN + '/#kurum' } },
    faqLd(),
  );
  const homeMeta = () => ({
    path: '/', h1: 'Düğün salonu, yemek ve müziği ayrı ayrı seçin', image: '/img/og.png',
    title: 'Düğün Salonu, Yemek ve Müziği Ayrı Ayrı Planlayın | Ayrıca',
    desc: 'Tarih, şehir ve kişi sayısı girin. O gün müsait düğün salonu, catering ve müzik ekiplerini karşılaştırın, toplam bütçeyi görün, tek seferde teklif isteyin.',
  });

  /* <script> içine gömülürken etiket kapanmasını engeller */
  const ldText = o => JSON.stringify(o, null, 2).replace(/</g, '\\u003c');

  Object.assign(AY, { ORIGIN, cityPath, datePath, vendorPath, listMeta, vendorMeta, homeMeta, entity, faqLd, listLd, vendorLd, homeLd, ldText });
}
