/* Arayüz: durum (S) değişir, görünüm yeniden çizilir. Çerçeve yok; hesaplar engine.js içindedir. */
{
  const A = globalThis.AY, $ = id => document.getElementById(id), CATS = Object.keys(A.CATS), VIEWS = ['planla', 'karsilastir', 'teklifler', 'tedarikci', 'seo-aeo'];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const n1 = x => x.toLocaleString('tr-TR', { minimumFractionDigits: 1 });
  const today = A.iso(new Date()), ST = { free: 'Müsait', hold: 'Opsiyonlu', booked: 'Dolu' }, KEY = 'ayrica-v1';
  const RQ = { bekliyor: ['Yanıt bekliyor', 'hold'], teyit: ['Teyit edildi', 'free'], red: ['Dolu', 'booked'], kabul: ['Rezerve', 'free'], serbest: ['Serbest bırakıldı', 'booked'] };

  const defDate = () => { // varsayılan: haziranın ikinci cumartesisi
    let y = A.parse(today).getFullYear(), d;
    do { d = new Date(y++, 5, 8); while (d.getDay() !== 6) d.setDate(d.getDate() + 1); } while (A.iso(d) <= A.addDays(today, 60));
    return A.iso(d);
  };
  const fresh = () => ({ city: 'istanbul', date: defDate(), guests: 200, budget: 0, cat: 'salon', radius: 40, holds: true, verified: false, sort: 'onerilen', filters: { salon: {}, yemek: {}, muzik: {} }, maxPrice: {}, cart: {}, cand: { salon: [], yemek: [], muzik: [] }, ov: {}, reqs: [], form: {}, sup: 'cinaralti-bahce', month: '', seo: 'tarih-salon' });

  let S = fresh(), first = true, dlg = null, touched = false;
  try { const old = JSON.parse(localStorage.getItem(KEY)); if (old) { S = { ...S, ...old }; first = false; } } catch { /* depolama kapalı olabilir */ }
  if (!A.isDate(S.date) || S.date < today) S.date = defDate();
  for (const c of CATS) { if (S.cart[c] && !A.byId(S.cart[c].id)) delete S.cart[c]; S.cand[c] = (S.cand[c] || []).filter(A.byId); }
  { // Statik sayfalardan gelen bağlantı: ?sehir=izmir&tarih=2027-06-12&kisi=150&kategori=yemek&sec=ege-otlari
    const q = new URLSearchParams(location.search), g = +q.get('kisi');
    if (A.CITIES[q.get('sehir')]) { if (q.get('sehir') !== S.city) S.cart = {}; S.city = q.get('sehir'); first = false; }
    if (A.isDate(q.get('tarih')) && q.get('tarih') >= today) S.date = q.get('tarih');
    if (g >= 20 && g <= 1500) S.guests = g;
    if (A.CATS[q.get('kategori')]) S.cat = q.get('kategori');
    const v = A.byId(q.get('sec')); if (v) { S.cart[v.cat] = { id: v.id, pkg: 0 }; S.cat = v.cat; }
  }

  const query = (cat = S.cat) => ({ cat, city: S.city, date: S.date, guests: S.guests, radius: S.radius, venue: S.cart.salon && A.byId(S.cart.salon.id).city === S.city ? A.byId(S.cart.salon.id) : null, filters: S.filters[cat], maxPrice: S.maxPrice[cat], holds: S.holds, verified: S.verified, sort: S.sort, ov: S.ov, budget: S.budget });
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* yok say */ } };
  let tt; const toast = m => { $('toast').textContent = m; clearTimeout(tt); tt = setTimeout(() => $('toast').textContent = '', 3200); };
  const badge = st => `<span class="st ${st}">${ST[st]}</span>`;
  const unit = v => v.cat === 'yemek' ? 'kişi başı' : v.cat === 'salon' ? 'salon kirası' : 'etkinlik';
  const cap = v => v.cat === 'muzik' ? '' : `${v.min}-${v.max} kişi`;
  const tags = v => v.cat === 'salon' ? [...v.style, ...v.space, ...v.perks] : v.cat === 'yemek' ? [...v.menu, ...v.diet] : [...v.kind, ...v.genre, ...v.sound];
  const alt = v => `${v.name}, ${v.district} ${A.CITIES[v.city].name}: ${v.cat === 'salon' ? v.style.join(' ve ').toLocaleLowerCase('tr') + ' tarzda düğün mekanı' : v.cat === 'yemek' ? v.cuisine.join(' ve ') + ' mutfağı düğün yemeği' : v.kind[0].toLocaleLowerCase('tr') + ', ' + v.genre.join(' ve ') + ' müzik'} (çizim)`;

  /* ---- Planla ---- */
  const strip = () => {
    $('strip').innerHTML = Array.from({ length: 7 }, (_, i) => A.addDays(S.date, i - 3)).map(d => {
      if (d < today) return `<button disabled><b>${A.trDate(d).slice(0, -5)}</b>Geçti</button>`;
      const c = A.dayCounts(query(), d), full = CATS.every(k => c[k]);
      return `<button data-act="date" data-v="${d}" data-k="d${d}" aria-pressed="${d === S.date}"><b>${A.trDate(d).slice(0, -5)}</b>${A.DAYS[A.parse(d).getDay()]}<br>${full ? `<span>${c.salon} salon,</span> <span>${c.yemek} yemek,</span> <span>${c.muzik} müzik</span>` : CATS.filter(k => !c[k]).map(k => A.CATS[k].one).join(', ') + ' yok'}</button>`;
    }).join('');
  };
  const tabs = () => {
    $('tabs').innerHTML = CATS.map(c => `<button data-act="cat" data-v="${c}" data-k="t${c}" aria-pressed="${c === S.cat}">${A.CATS[c].one}<small>${S.cart[c] ? esc(A.byId(S.cart[c].id).name) : 'Seçilmedi'}</small></button>`).join('');
  };
  const filters = () => {
    const f = S.filters[S.cat], prices = A.VENDORS.filter(v => v.cat === S.cat && v.city === S.city).map(v => v.price), hi = Math.max(...prices), lo = Math.min(...prices), max = S.maxPrice[S.cat] || hi;
    const step = S.cat === 'yemek' ? 10 : 1000;
    $('filBody').innerHTML = (S.cat === 'salon' ? '' : `<fieldset><legend>Yarıçap</legend><label for="radius" class="mut" id="radL"></label><input type="range" id="radius" min="5" max="120" step="5" value="${S.radius}"></fieldset>`) +
      `<fieldset><legend>En yüksek fiyat</legend><label for="maxp" class="mut" id="maxL"></label><input type="range" id="maxp" min="${lo}" max="${hi}" step="${step}" value="${max}"></fieldset>` +
      A.FILTERS[S.cat].map(g => `<fieldset><legend>${g.label}</legend>${g.opts.map((o, i) => `<label class="chk"><input type="checkbox" id="f-${g.k}-${i}" data-f="${g.k}" value="${o}" ${f[g.k]?.includes(o) ? 'checked' : ''}>${o}</label>`).join('')}</fieldset>`).join('') +
      `<fieldset><legend>Güven</legend><label class="chk"><input type="checkbox" id="f-ver" ${S.verified ? 'checked' : ''}>Yalnızca doğrulanmış</label><label class="chk"><input type="checkbox" id="f-hold" ${S.holds ? 'checked' : ''}>Opsiyonluları göster</label></fieldset><button class="lnk" data-act="clear">Filtreleri temizle</button>`;
    labels();
  };
  const labels = () => {
    const v = query().venue;
    if ($('radL')) $('radL').textContent = `${v ? v.name + ' çevresinde' : A.CITIES[S.city].name + ' merkezine'} ${S.radius} km`;
    if ($('maxL')) $('maxL').textContent = `${A.tl(S.maxPrice[S.cat] || +$('maxp').max)} (${unit({ cat: S.cat })})`;
    const n = Object.values(S.filters[S.cat]).flat().length + (S.maxPrice[S.cat] ? 1 : 0) + (S.verified ? 1 : 0) + (S.holds ? 0 : 1);
    $('nFil').textContent = n ? `(${n})` : '';
  };
  const card = ({ v, st, dist }) => {
    const on = S.cart[v.cat]?.id === v.id, cd = S.cand[v.cat].includes(v.id), venue = query().venue;
    return `<article class="card${on ? ' on' : ''}"><button class="pic" data-act="open" data-v="${v.id}" aria-label="${v.name} ayrıntıları"><img src="${v.img}" width="480" height="300" loading="lazy" decoding="async" alt="${esc(alt(v))}"></button><div class="cb">
      <div class="row sp"><h3>${v.name}</h3>${badge(st)}</div>
      <p class="meta"><b>${n1(v.rating)}</b> (${v.n} yorum), ${v.district}${v.cat === 'salon' ? `, ${cap(v)}` : `, ${venue ? 'salona' : 'merkeze'} ${Math.round(dist)} km`}</p>
      <p class="meta">${tags(v).join(', ')}</p>
      <p class="meta">${v.verified ? '<span class="ok">Doğrulanmış işletme</span>, ' : ''}ort. ${v.resp} saatte yanıt, ${v.done} düğün</p>
      <div class="row sp"><p class="price"><small>${unit(v)}</small> ${A.tl(v.price)}<small>'den başlar${v.cat === 'yemek' ? `<br>${S.guests} kişi için ${A.tl(v.price * S.guests)}` : ''}</small></p>
      <div class="row"><button class="sec" data-act="cand" data-v="${v.id}" data-k="c${v.id}" aria-pressed="${cd}">${cd ? 'Adaylardan çıkar' : 'Aday yap'}</button><button class="btn" data-act="pick" data-v="${v.id}" data-k="p${v.id}">${on ? 'Çıkar' : 'Sepete ekle'}</button></div></div>
    </div></article>`;
  };
  const list = () => {
    const { list: r, out } = A.search(query()), c = A.CATS[S.cat], hid = [[out.dolu, 'dolu'], [out.kapasite, 'kapasiteye uymuyor'], [out.uzak, 'hizmet alanı dışında'], [out.filtre, 'filtreye takıldı']].filter(x => x[0]).map(x => x.join(' ')).join(', ');
    $('listH').textContent = `${A.CITIES[S.city].loc} ${A.trDate(S.date)} için müsait ${c.many.toLocaleLowerCase('tr')}`;
    $('listInfo').textContent = `${r.length} sonuç, ${S.guests} misafir.${hid ? ` Gizlenen: ${hid}.` : ''}`;
    $('list').innerHTML = r.map(card).join('') || `<div class="empty"><h3>Bu koşullarda uygun ${c.one.toLocaleLowerCase('tr')} yok</h3><p>${hid ? `Gizlenen: ${hid}.` : ''} Yukarıdaki yakın tarihlerden birini deneyin veya koşulları genişletin.</p><div class="row"><button class="btn" data-act="clear">Filtreleri temizle</button>${S.cat !== 'salon' && S.radius < 120 ? '<button class="sec" data-act="wide">Yarıçapı 120 km yap</button>' : ''}</div></div>`;
    labels();
  };
  const cart = () => {
    const t = A.total(S.cart, S.guests), mine = S.reqs.filter(r => r.date === S.date).flatMap(r => r.items.filter(i => i.st === 'teyit').map(i => i.id));
    const cf = A.conflicts(S.cart, { ...S, mine }), left = CATS.filter(c => !S.cart[c]);
    $('cart').innerHTML = `<div class="row sp"><h2>Düğün sepeti</h2>${t.count ? '<button class="lnk" data-act="empty">Temizle</button>' : ''}</div><p style="color:#f3c2cd;font-size:15px">${A.trDate(S.date, true)}, ${S.guests} misafir</p>` +
      CATS.map(c => {
        const x = S.cart[c]; if (!x) return `<div class="slot"><div class="row"><span><b>${A.CATS[c].one}</b><small>Henüz seçilmedi</small></span><button class="lnk" data-act="cat" data-v="${c}" data-k="s${c}">Seç</button></div></div>`;
        const v = A.byId(x.id);
        return `<div class="slot f"><div class="row"><span><b>${v.name}</b><small>${c === 'yemek' ? `${A.tl(A.price(v, x.pkg))} × ${S.guests} kişi` : A.CATS[c].one}</small></span><b style="flex:none">${A.tl(t[c])}</b></div>
          <div class="row" style="align-items:center;gap:12px"><select id="pkg-${c}" data-pkg="${c}" aria-label="${v.name} paketi">${A.PACKS[c].map((p, i) => `<option value="${i}" ${i === x.pkg ? 'selected' : ''}>${p.name}, ${A.tl(A.price(v, i))}</option>`).join('')}</select><button class="lnk" data-act="pick" data-v="${v.id}" data-k="r${v.id}" style="margin:8px 0 0">Çıkar</button></div>
          ${cf.filter(k => k.c === c).map(k => `<p class="warn${k.block ? '' : ' soft'}">${esc(k.msg)}</p>`).join('')}</div>`;
      }).join('') +
      `<p class="sum">${A.tl(t.sum)}</p><p style="font-size:14px;color:#f3c2cd">Tahmini toplam${S.guests && t.count === 3 ? `, kişi başı ${A.tl(t.sum / S.guests)}` : ''}</p>` +
      (t.sum ? `<div class="parts" aria-hidden="true">${CATS.map((c, i) => `<i class="p${i}" style="width:${t[c] / t.sum * 100}%"></i>`).join('')}</div><p class="key">${CATS.map((c, i) => t[c] ? `<span><i class="p${i}"></i>${A.CATS[c].one} %${Math.round(t[c] / t.sum * 100)}</span>` : '').join('')}</p>` : '') +
      (S.budget && t.sum ? `<p style="margin-top:8px;font-weight:600">${t.sum <= S.budget ? `Bütçenizin ${A.tl(S.budget - t.sum)} altında` : `Bütçenizi ${A.tl(t.sum - S.budget)} aşıyor`}</p>` : '') +
      `<button class="btn" data-act="quote" ${!t.count || cf.some(k => k.block) ? 'disabled' : ''}>${t.count === 3 ? 'Üçünden teklif iste' : 'Teklif iste'}</button>` +
      (S.cart.salon && left.length ? '<button class="sec" data-act="auto">Salona en uygun ikiliyi bul</button>' : '') +
      `<p style="font-size:14px;color:#f3c2cd;margin-top:12px">Ulaşım, süsleme ve ek hizmetler dahil değildir.</p>`;
    $('bar').innerHTML = `<span><b>${A.tl(t.sum)}</b>${t.count}/3 seçildi</span><button class="btn" data-act="sheet" data-k="sheet" aria-expanded="${$('cart').classList.contains('open')}">${$('cart').classList.contains('open') ? 'Sepeti kapat' : 'Sepeti aç'}</button>`;
  };

  /* ---- Karşılaştır ---- */
  const group = c => [...new Set([S.cart[c]?.id, ...S.cand[c]].filter(Boolean))].map(A.byId);
  const compare = () => {
    const ven = query().venue;
    $('cmp').innerHTML = `<p class="lead">Her kategoride sepetteki seçiminiz ve en çok üç aday yan yana durur. En iyi değerler yeşil yazılır.</p>` + CATS.map(c => {
      const g = group(c); if (!g.length) return `<section class="cmp"><h2>${A.CATS[c].many}</h2><div class="empty"><p>Bu kategoride aday yok.</p><button class="btn" data-act="top3" data-v="${c}">Bu aramanın ilk üçünü ekle</button></div></section>`;
      const lo = k => Math.min(...g.map(k)), hi = k => Math.max(...g.map(k)), b = (v, k, best, txt) => g.length > 1 && k(v) === best ? `<span class="best">${txt}</span>` : txt;
      const line = v => A.lineTotal(v, S.cart[c]?.id === v.id ? S.cart[c].pkg : 0, S.guests), dist = v => A.km(ven || A.CITIES[S.city], v);
      const rows = [
        ['Durum', v => badge(A.status(v, S.date, S.ov))],
        ['Başlangıç fiyatı', v => `${A.tl(v.price)}, ${unit(v)}`],
        [`${S.guests} kişi için`, v => b(v, line, lo(line), A.tl(line(v)))],
        ...(c === 'muzik' ? [] : [['Kapasite', v => cap(v) + (S.guests < v.min || S.guests > v.max ? ' (uymuyor)' : '')]]),
        ...(c === 'salon' ? [['Tarz', v => v.style.join(', ')], ['Alan', v => v.space.join(', ')], ['Olanaklar', v => v.perks.join(', ')]] : c === 'yemek' ? [['Mutfak', v => v.cuisine.join(', ')], ['Menü tipi', v => v.menu.join(', ')], ['Diyet', v => v.diet.join(', ')]] : [['Ekip türü', v => v.kind[0]], ['Müzik türü', v => v.genre.join(', ')], ['Ses ve ışık', v => v.sound.join(', ') || 'Dahil değil']]),
        ...(c === 'salon' ? [] : [[ven ? 'Salona uzaklık' : 'Merkeze uzaklık', v => b(v, dist, lo(dist), Math.round(dist(v)) + ' km') + (dist(v) > v.maxKm ? ' (hizmet alanı dışında)' : '')]]),
        ['Puan', v => b(v, x => x.rating, hi(x => x.rating), n1(v.rating)) + `, ${v.n} yorum`],
        ['Yanıt süresi', v => b(v, x => x.resp, lo(x => x.resp), v.resp + ' saat')],
        ['Doğrulama', v => v.verified ? 'Doğrulandı' : 'Bekliyor'],
        ['İptal koşulu', v => `${A.CANCEL[v.cancel].name}: ${A.CANCEL[v.cancel].text}`],
        ['<span class="skip">İşlem</span>', v => S.cart[c]?.id === v.id ? '<b>Sepette</b>' : `<button class="btn" data-act="pick" data-v="${v.id}" data-k="p${v.id}">Sepete al</button><br><button class="lnk" data-act="cand" data-v="${v.id}" data-k="c${v.id}">Adaylardan çıkar</button>`],
      ];
      return `<section class="cmp"><h2>${A.CATS[c].many}</h2><div class="scroll"><table><thead><tr><th scope="col">Özellik</th>${g.map(v => `<th scope="col">${v.name}</th>`).join('')}</tr></thead><tbody>${rows.map(([h, f]) => `<tr><th scope="row">${h}</th>${g.map(v => `<td>${f(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></section>`;
    }).join('') + `<button class="btn" data-act="quote" ${Object.keys(S.cart).length ? '' : 'disabled'}>Sepet ve adaylara teklif isteği gönder</button>`;
  };

  /* ---- Teklifler ---- */
  const reqs = () => {
    $('reqs').innerHTML = S.reqs.length ? S.reqs.map(r => {
      const main = r.items.filter(i => i.role === 'secim'), all = main.every(i => i.st === 'teyit' || i.st === 'kabul'), sum = main.reduce((a, i) => a + i.sum, 0), done = main.every(i => i.st === 'kabul');
      return `<article class="req"><div class="row sp"><h2>${A.trDate(r.date, true)}</h2><b>${A.tl(sum)}</b></div><p class="meta">${A.CITIES[r.city].name}, ${r.guests} misafir, ${esc(r.name)}. Gönderim: ${esc(r.at)}</p>
      <div class="scroll"><table><thead><tr><th scope="col">Tedarikçi</th><th scope="col">Paket</th><th scope="col">Tutar</th><th scope="col">Durum</th></tr></thead><tbody>${r.items.map(i => { const v = A.byId(i.id); return `<tr><td><b>${v.name}</b><br><span class="mut">${A.CATS[v.cat].one}${i.role === 'aday' ? ', yedek aday' : ''}</span></td><td>${A.PACKS[v.cat][i.pkg].name}</td><td>${A.tl(i.sum)}</td><td><span class="st ${RQ[i.st][1]}">${RQ[i.st][0]}</span>${i.st === 'bekliyor' ? ` <button class="lnk" data-act="gosup" data-v="${v.id}">Tedarikçi olarak yanıtla</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>
      <div class="row">${done ? '<b class="ok">Rezervasyon tamamlandı, tarih takvimlerde dolu işaretlendi.</b>' : all ? `<button class="btn" data-act="accept" data-v="${r.id}">Hepsini kabul et ve tarihi ayırt</button>` : '<span class="mut">Seçili tedarikçilerin hepsi teyit verince kabul edebilirsiniz.</span>'}<button class="lnk" data-act="delreq" data-v="${r.id}">İsteği sil</button></div></article>`;
    }).join('') : '<div class="empty"><h2>Henüz teklif istemediniz</h2><p>Sepetinize salon, yemek veya müzik ekleyin ve teklif isteyin. Yanıtlar burada toplanır.</p><a class="lnk" href="#planla">Planlamaya dön</a></div>';
  };

  /* ---- Takvim (müşteri ve tedarikçi aynı veriyi görür) ---- */
  const calendar = (v, month, act, mini) => {
    const [y, m] = month.split('-').map(Number), lead = (new Date(y, m - 1, 1).getDay() + 6) % 7, len = new Date(y, m, 0).getDate();
    return `<div class="cal${mini ? ' mini' : ''}">${['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'].map(d => `<span>${d}</span>`).join('')}${'<i></i>'.repeat(lead)}${Array.from({ length: len }, (_, i) => {
      const d = `${month}-${String(i + 1).padStart(2, '0')}`, st = A.status(v, d, S.ov);
      return `<button class="${st}${d === S.date ? ' sel' : ''}" data-act="${act}" data-v="${d}" data-k="k${d}" ${d < today || (mini && st === 'booked') ? 'disabled' : ''} aria-label="${A.trDate(d)}: ${ST[st]}">${i + 1}<small>${ST[st]}</small></button>`;
    }).join('')}</div>`;
  };
  const mhead = (month, id) => { const [y, m] = month.split('-').map(Number); return `<div class="mhead"><button class="sec" data-act="month" data-v="-1" data-k="${id}p" aria-label="Önceki ay">Önceki</button><h3>${A.MONTHS[m - 1]} ${y}</h3><button class="sec" data-act="month" data-v="1" data-k="${id}n" aria-label="Sonraki ay">Sonraki</button></div>`; };
  const supplier = () => {
    const v = A.byId(S.sup), month = S.month || S.date.slice(0, 7), len = new Date(+month.slice(0, 4), +month.slice(5), 0).getDate(), n = { free: 0, hold: 0, booked: 0 };
    for (let i = 1; i <= len; i++) n[A.status(v, `${month}-${String(i).padStart(2, '0')}`, S.ov)]++;
    const others = [...new Set(S.reqs.flatMap(r => r.items.filter(i => i.st === 'bekliyor' && i.id !== v.id).map(i => i.id)))];
    const inbox = S.reqs.flatMap(r => r.items.filter(i => i.id === v.id).map(i => ({ r, i })));
    $('sup').innerHTML = `<p class="lead">Bir güne dokunun: müsait, opsiyonlu, dolu sırasıyla değişir. Değişiklik müşteri aramasına hemen yansır.</p><div class="two"><div>
      <label>İşletme <select id="supSel">${CATS.map(c => `<optgroup label="${A.CATS[c].many}">${A.VENDORS.filter(x => x.cat === c).map(x => `<option value="${x.id}" ${x.id === S.sup ? 'selected' : ''}>${x.name}, ${A.CITIES[x.city].name}</option>`).join('')}</optgroup>`).join('')}</select></label>
      ${mhead(month, 's')}${calendar(v, month, 'cycle')}</div><div>
      <h2>${v.name}</h2><div class="stat">${Object.keys(ST).map(k => `<div class="${k}"><b>${n[k]}</b>gün ${ST[k].toLocaleLowerCase('tr')}</div>`).join('')}</div>
      ${S.ov[v.id] ? '<button class="lnk" data-act="resetcal">Takvimi başlangıç hâline döndür</button>' : ''}
      <h3 style="margin:14px 0 8px">Gelen istekler</h3>${inbox.length ? inbox.map(({ r, i }) => `<div class="req" style="margin:10px 0"><b>${A.trDate(r.date, true)}</b><p>${esc(r.name)}, ${r.guests} misafir, ${A.PACKS[v.cat][i.pkg].name} paket, ${A.tl(i.sum)}</p>${r.note ? `<p class="mut">Not: ${esc(r.note)}</p>` : ''}<div class="row" style="margin-top:10px">${i.st === 'bekliyor' ? `<button class="btn" data-act="yes" data-v="${r.id}" data-k="y${r.id}" ${A.transition(A.status(v, r.date, S.ov), 'hold') ? '' : 'disabled'}>Teyit et, 72 saat opsiyonla</button><button class="sec" data-act="no" data-v="${r.id}">Dolu bildir</button>${A.transition(A.status(v, r.date, S.ov), 'hold') ? '' : `<p class="mut">Tarih şu an ${ST[A.status(v, r.date, S.ov)].toLocaleLowerCase('tr')}. Teyit etmek için önce takvimden müsait yapın.</p>`}` : `<span class="st ${RQ[i.st][1]}">${RQ[i.st][0]}</span>`}</div></div>`).join('') : '<p class="mut">Bu işletmeye istek gelmedi.</p>'}
      ${others.length ? `<p class="mut" style="margin-top:14px">Yanıt bekleyen diğer işletmeler</p>${others.map(id => `<button class="lnk" data-act="gosup" data-v="${id}" style="margin-right:16px">${A.byId(id).name}</button>`).join('')}` : ''}
      ${S.reqs.length ? '' : '<p class="mut">Planla bölümünden bir teklif isteği gönderip burada yanıtlayabilirsiniz.</p>'}</div></div>`;
  };

  /* ---- SEO görünümü ---- */
  const seoPages = () => [['ana', 'Ana sayfa ve SSS'], ...CATS.map(c => ['tarih-' + c, `${A.CATS[c].many}, ${A.CITIES[S.city].name}, ${A.trDate(S.date)}`]), ...CATS.map(c => ['sehir-' + c, `${A.CATS[c].many}, ${A.CITIES[S.city].name}`]), ...CATS.filter(c => S.cart[c]).map(c => ['isletme-' + c, A.byId(S.cart[c].id).name])];
  const seoFor = key => {
    const [k, c] = key.split('-');
    if (k === 'isletme' && S.cart[c]) { const v = A.byId(S.cart[c].id); return [A.vendorMeta(v), A.vendorLd(v, S.date, A.status(v, S.date, S.ov))]; }
    if (k === 'tarih') { const r = A.search({ ...query(c), filters: {}, maxPrice: 0, verified: false }).list; return [A.listMeta(c, S.city, S.date, r), A.listLd(c, S.city, S.date, r)]; }
    if (k === 'sehir') { const r = A.VENDORS.filter(v => v.cat === c && v.city === S.city).map(v => ({ v })); return [A.listMeta(c, S.city, null, r), A.listLd(c, S.city, null, r)]; }
    return [A.homeMeta(), A.homeLd()];
  };
  let ldCopy = '', metaCopy = '';
  const seo = () => {
    const P = seoPages(); if (!P.some(p => p[0] === S.seo)) S.seo = 'ana';
    const [m, ld] = seoFor(S.seo), u = A.ORIGIN + m.path;
    ldCopy = `<script type="application/ld+json">\n${A.ldText(ld)}\n<\/script>`;
    metaCopy = `<title>${esc(m.title)}</title>\n<meta name="description" content="${esc(m.desc)}">\n<link rel="canonical" href="${u}">\n<meta property="og:type" content="website">\n<meta property="og:locale" content="tr_TR">\n<meta property="og:title" content="${esc(m.title)}">\n<meta property="og:description" content="${esc(m.desc)}">\n<meta property="og:url" content="${u}">\n<meta property="og:image" content="${A.ORIGIN + m.image}">`;
    $('seo').innerHTML = `<p class="lead">Aramanızı veya sepetinizi değiştirdikçe sayfanın adresi, başlığı ve yapılandırılmış verisi de değişir. Yayında bu çıktı sunucuda üretilir.</p>
      <label style="max-width:560px">Sayfa <select id="seoSel">${P.map(([k, t]) => `<option value="${k}" ${k === S.seo ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
      <div class="serp"><p class="u">${u}</p><p class="t">${esc(m.title)}</p><p>${esc(m.desc)}</p></div>
      <p class="mut">Başlık ${m.title.length}, açıklama ${m.desc.length} karakter. H1: ${esc(m.h1)}</p>
      <div class="two"><div><div class="row sp"><h2>JSON-LD</h2><button class="sec" data-act="copyld">Kopyala</button></div><pre tabindex="0"><code>${esc(ldCopy)}</code></pre></div>
      <div><div class="row sp"><h2>Meta etiketleri</h2><button class="sec" data-act="copymeta">Kopyala</button></div><pre tabindex="0"><code>${esc(metaCopy)}</code></pre></div></div>`;
  };
  const head = () => { // sayfanın kendi meta etiketleri de aramayı izler
    if (!touched) return;
    const [m, ld] = seoFor('tarih-' + S.cat), set = (q, v) => document.querySelector(q)?.setAttribute(q.startsWith('link') ? 'href' : 'content', v);
    document.title = m.title; set('meta[name=description]', m.desc); set('link[rel=canonical]', A.ORIGIN + m.path);
    set('meta[property="og:title"]', m.title); set('meta[property="og:description"]', m.desc); set('meta[property="og:url"]', A.ORIGIN + m.path);
    $('ld').textContent = A.ldText(ld);
  };

  /* ---- Pencereler ---- */
  const vendorDlg = () => {
    const v = A.byId(dlg.id), st = A.status(v, S.date, S.ov), on = S.cart[v.cat]?.id === v.id, c = A.CANCEL[v.cancel];
    return `<img class="dimg" src="${v.img}" width="480" height="300" alt="${esc(alt(v))}"><button class="x" data-act="close" aria-label="Kapat">×</button><div class="din">
      <div><div class="row sp"><h2>${v.name}</h2>${badge(st)}</div><p class="meta" style="margin-top:6px">${v.district}, ${A.CITIES[v.city].name}. <b>${n1(v.rating)}</b> (${v.n} yorum)${v.verified ? ', <span class="ok">doğrulanmış işletme</span>' : ', doğrulama bekliyor'}</p></div>
      <p>${v.desc}</p>
      <dl>${v.cat === 'muzik' ? '' : `<dt>Kapasite</dt><dd>${cap(v)}</dd>`}<dt>Özellikler</dt><dd>${[...(v.cuisine || []).map(x => x + ' mutfağı'), ...tags(v)].join(', ')}</dd>${v.maxKm ? `<dt>Hizmet alanı</dt><dd>${v.district} çevresinde ${v.maxKm} km</dd>` : '<dt>Dış tedarikçi</dt><dd>Kendi yemek firmanızı ve müzik ekibinizi getirebilirsiniz</dd>'}<dt>Deneyim</dt><dd>${v.done} düğün, ortalama ${v.resp} saatte yanıt</dd><dt>İptal koşulu</dt><dd>${c.name}. ${c.text}</dd></dl>
      <div><h3>Paketler</h3><div class="scroll"><table><tbody>${A.PACKS[v.cat].map((p, i) => `<tr><th scope="row">${p.name}</th><td>${p.inc}</td><td style="white-space:nowrap"><b>${A.tl(A.price(v, i))}</b><br><span class="mut">${unit(v)}</span></td></tr>`).join('')}</tbody></table></div></div>
      <div><h3>Müsaitlik</h3>${mhead(dlg.month, 'v')}${calendar(v, dlg.month, 'date', true)}<p class="row" style="margin-top:10px">${Object.keys(ST).map(badge).join('')}</p></div>
      <div><h3>Çift yorumları</h3>${A.REVIEWS[v.cat].map(([w, s, t]) => `<p style="margin-top:8px"><b>${w}, ${s}/5.</b> ${t}</p>`).join('')}<p class="note">Örnek yorumlardır.</p></div>
      <div class="act"><button class="btn" data-act="pick" data-v="${v.id}" data-k="dp" ${st === 'booked' && !on ? 'disabled' : ''}>${on ? 'Sepetten çıkar' : 'Sepete ekle'}</button><button class="sec" data-act="cand" data-v="${v.id}" data-k="dc" aria-pressed="${S.cand[v.cat].includes(v.id)}">${S.cand[v.cat].includes(v.id) ? 'Adaylardan çıkar' : 'Aday yap'}</button></div></div>`;
  };
  const quoteDlg = () => {
    const t = A.total(S.cart, S.guests), extra = CATS.flatMap(c => group(c).filter(v => v.id !== S.cart[c]?.id && A.status(v, S.date, S.ov) !== 'booked')), f = S.form;
    return `<button class="x" data-act="close" aria-label="Kapat" style="background:var(--soft)">×</button><form class="din" id="qform"><h2 style="padding-right:50px">Müsaitlik teyidi ve teklif iste</h2>
      <p>${A.trDate(S.date, true)}, ${A.CITIES[S.city].name}, ${S.guests} misafir. Tahmini toplam <b>${A.tl(t.sum)}</b>.</p>
      <ul>${CATS.filter(c => S.cart[c]).map(c => `<li>${A.byId(S.cart[c].id).name}, ${A.PACKS[c][S.cart[c].pkg].name}: ${A.tl(t[c])}</li>`).join('')}</ul>
      ${extra.length ? `<label class="chk"><input type="checkbox" id="qx" ${f.x === false ? '' : 'checked'}>Yedek adaylara da gönder: ${extra.map(v => v.name).join(', ')}</label>` : ''}
      <label>Adınız <input id="qn" required maxlength="80" autocomplete="name" value="${esc(f.n || '')}"></label><label>E-posta <input id="qe" type="email" required maxlength="120" autocomplete="email" value="${esc(f.e || '')}"></label>
      <label>Tedarikçilere notunuz (isteğe bağlı) <textarea id="qt" maxlength="500">${esc(f.t || '')}</textarea></label>
      <label class="chk"><input type="checkbox" id="qk" required>Bilgilerimin yalnızca seçtiğim tedarikçilerle paylaşılmasını kabul ediyorum</label>
      <p class="note">Prototipte e-posta gönderilmez. İstek bu tarayıcıdaki Tedarikçi paneline düşer.</p><div class="act"><button class="btn">İsteği gönder</button></div></form>`;
  };
  const dialog = () => { const d = $('dlg'); if (!dlg) { if (d.open) d.close(); return; } const y = d.scrollTop; if (dlg.id || !d.open) d.innerHTML = dlg.id ? vendorDlg() : quoteDlg(); if (!d.open) { d.showModal(); d.scrollTop = 0; } else d.scrollTop = y; };
  $('dlg').addEventListener('close', () => { dlg = null; });
  $('dlg').addEventListener('click', e => { if (e.target === $('dlg')) $('dlg').close(); });

  /* ---- Çizim ---- */
  const view = () => { const h = location.hash.slice(1); return VIEWS.includes(h) ? h : 'planla'; };
  const DRAW = { planla: () => { strip(); tabs(); list(); }, karsilastir: compare, teklifler: reqs, tedarikci: supplier, 'seo-aeo': seo };
  const render = (withFilters) => {
    const k = document.activeElement?.dataset?.k, id = document.activeElement?.id, v = view(), sx = $('strip').scrollLeft;
    for (const x of VIEWS) $('v-' + x).hidden = x !== v;
    document.querySelectorAll('.top a').forEach(a => a.hash === '#' + v && !a.classList.contains('brand') ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
    for (const [i, x] of [['city', S.city], ['date', S.date], ['guests', S.guests], ['budget', S.budget || ''], ['sort', S.sort]]) if (document.activeElement !== $(i)) $(i).value = x;
    if (withFilters) filters();
    DRAW[v](); cart(); dialog(); head();
    $('bar').hidden = v !== 'planla'; $('strip').scrollLeft = sx;
    const nc = CATS.reduce((a, c) => a + S.cand[c].length, 0), nr = S.reqs.reduce((a, r) => a + r.items.filter(i => i.st === 'bekliyor').length, 0);
    $('nCmp').textContent = nc || ''; $('nReq').textContent = nr || '';
    if (document.activeElement === document.body || !document.activeElement) ((k && document.querySelector(`${dlg ? 'dialog ' : ''}[data-k="${k}"]`)) || (id ? $(id) : null))?.focus({ preventScroll: true });
    save();
  };

  const setOv = (id, d, st) => { (S.ov[id] ||= {})[d] = st; };
  const ACT = {
    date: d => { S.date = d; touched = true; },
    cat: c => { S.cat = c; touched = true; $('cart').classList.remove('open'); if (view() !== 'planla') location.hash = 'planla'; return true; },
    clear: () => { S.filters[S.cat] = {}; S.maxPrice[S.cat] = 0; S.verified = false; S.holds = true; return true; },
    wide: () => { S.radius = 120; return true; },
    open: id => { dlg = { id, month: S.date.slice(0, 7) }; },
    close: () => { dlg = null; },
    pick: id => {
      const v = A.byId(id), c = v.cat;
      if (S.cart[c]?.id === id) { delete S.cart[c]; toast(`${v.name} sepetten çıkarıldı`); }
      else { S.cart[c] = { id, pkg: 0 }; S.cand[c] = S.cand[c].filter(x => x !== id); const nx = CATS.find(x => !S.cart[x]); toast(`${v.name} sepete eklendi.${nx ? ` Sırada ${A.CATS[nx].one.toLocaleLowerCase('tr')} var.` : ' Üçü de tamam.'}`); }
      return true;
    },
    cand: id => {
      const v = A.byId(id), l = S.cand[v.cat];
      if (l.includes(id)) S.cand[v.cat] = l.filter(x => x !== id);
      else if (S.cart[v.cat]?.id === id) toast('Bu tedarikçi zaten sepette, karşılaştırmada görünür');
      else if (l.length >= 3) toast('En çok üç aday ekleyebilirsiniz');
      else { l.push(id); toast(`${v.name} adaylara eklendi`); }
    },
    top3: c => { S.cand[c] = A.search(query(c)).list.slice(0, 3).map(r => r.v.id); if (!S.cand[c].length) toast('Bu tarihte uygun aday yok'); },
    empty: () => { S.cart = {}; return true; },
    auto: () => {
      const q = query(), m = q.venue && A.autoMatch({ ...q, verified: false }, S.cart.salon.pkg);
      if (!m) return toast('Bu yarıçapta müsait ikili yok. Yarıçapı artırın.');
      S.cart.yemek = { id: m.yemek.id, pkg: 0 }; S.cart.muzik = { id: m.muzik.id, pkg: 0 };
      toast(S.budget && m.sum > S.budget ? 'Bütçeye sığan ikili yok, en uygun fiyatlısı eklendi' : 'En yüksek puanlı müsait ikili eklendi'); return true;
    },
    sheet: () => { $('cart').classList.toggle('open'); },
    quote: () => { dlg = { quote: 1 }; $('cart').classList.remove('open'); },
    month: n => { const cur = dlg?.id ? dlg.month : S.month || S.date.slice(0, 7), [y, m] = cur.split('-').map(Number), x = A.iso(new Date(y, m - 1 + +n, 1)).slice(0, 7); if (x < today.slice(0, 7)) return; if (dlg?.id) dlg.month = x; else S.month = x; },
    cycle: d => { const st = A.status(A.byId(S.sup), d, S.ov); setOv(S.sup, d, { free: 'hold', hold: 'booked', booked: 'free' }[st]); },
    resetcal: () => { delete S.ov[S.sup]; },
    gosup: id => { S.sup = id; const r = S.reqs.find(x => x.items.some(i => i.id === id && i.st === 'bekliyor')); if (r) S.month = r.date.slice(0, 7); if (view() !== 'tedarikci') location.hash = 'tedarikci'; },
    yes: rid => { const r = S.reqs.find(x => x.id === rid); r.items.find(i => i.id === S.sup).st = 'teyit'; setOv(S.sup, r.date, 'hold'); S.month = r.date.slice(0, 7); toast('Teyit gönderildi, tarih opsiyonlandı'); },
    no: rid => { const r = S.reqs.find(x => x.id === rid); r.items.find(i => i.id === S.sup).st = 'red'; setOv(S.sup, r.date, 'booked'); S.month = r.date.slice(0, 7); toast('Dolu bildirildi'); },
    accept: rid => { const r = S.reqs.find(x => x.id === rid); for (const i of r.items) { if (i.role === 'secim') { i.st = 'kabul'; setOv(i.id, r.date, 'booked'); } else { if (i.st === 'teyit') setOv(i.id, r.date, 'free'); if (i.st !== 'red') i.st = 'serbest'; } } if (r.date === S.date) S.cart = {}; toast('Tarih seçtiğiniz takvimlerde ayırtıldı'); },
    delreq: rid => { S.reqs = S.reqs.filter(r => r.id !== rid); },
    copyld: () => copy(ldCopy), copymeta: () => copy(metaCopy),
  };
  const copy = async t => { try { await navigator.clipboard.writeText(t); toast('Kopyalandı'); } catch { toast('Kopyalanamadı, metni elle seçin'); } };

  document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (b && !b.disabled) render(ACT[b.dataset.act](b.dataset.v) === true); });
  document.addEventListener('change', e => {
    const t = e.target, d = t.dataset;
    if (d.f) { const f = S.filters[S.cat], l = f[d.f] || []; f[d.f] = t.checked ? [...l, t.value] : l.filter(x => x !== t.value); }
    else if (d.pkg) S.cart[d.pkg].pkg = +t.value;
    else if (t.id === 'f-ver') S.verified = t.checked;
    else if (t.id === 'f-hold') S.holds = t.checked;
    else if (t.id === 'sort') S.sort = t.value;
    else if (t.id === 'supSel') S.sup = t.value;
    else if (t.id === 'seoSel') S.seo = t.value;
    else if (t.id === 'city') { S.city = t.value; S.cart = {}; S.cand = { salon: [], yemek: [], muzik: [] }; S.maxPrice = {}; touched = true; return render(true); }
    else if (t.id === 'date') { if (!A.isDate(t.value) || t.value < today) return; S.date = t.value; touched = true; }
    else return;
    render();
  });
  document.addEventListener('input', e => {
    const t = e.target, n = +t.value;
    if (t.id === 'radius') S.radius = n;
    else if (t.id === 'maxp') S.maxPrice[S.cat] = n >= +t.max ? 0 : n;
    else if (t.id === 'guests') { if (n < 20 || n > 1500) return; S.guests = Math.round(n); }
    else if (t.id === 'budget') S.budget = Math.max(0, n) || 0;
    else { const k = { qn: 'n', qe: 'e', qt: 't', qx: 'x' }[t.id]; if (k) { S.form[k] = k === 'x' ? t.checked : t.value; save(); } return; }
    render();
  });
  document.addEventListener('submit', e => {
    e.preventDefault();
    if (e.target.id === 'ask') { touched = true; render(); $('sonuclar').scrollIntoView(); return; }
    const mk = (v, pkg, role) => ({ id: v.id, pkg, role, sum: A.lineTotal(v, pkg, S.guests), st: 'bekliyor' });
    const items = CATS.filter(c => S.cart[c]).map(c => mk(A.byId(S.cart[c].id), S.cart[c].pkg, 'secim'));
    if ($('qx')?.checked) for (const c of CATS) for (const v of group(c)) if (v.id !== S.cart[c]?.id && A.status(v, S.date, S.ov) !== 'booked') items.push(mk(v, 0, 'aday'));
    S.reqs.unshift({ id: Date.now().toString(36), at: new Date().toLocaleString('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }), date: S.date, city: S.city, guests: S.guests, name: $('qn').value.trim(), email: $('qe').value.trim(), note: $('qt').value.trim(), items });
    S.form.t = ''; S.sup = items[0].id; S.month = S.date.slice(0, 7); dlg = null; toast(`${items.length} tedarikçiye istek iletildi`);
    if (location.hash === '#teklifler') render(); else location.hash = 'teklifler';
  });
  addEventListener('hashchange', () => { const h = location.hash.slice(1); if (h && !VIEWS.includes(h)) return; dlg = null; $('cart').classList.remove('open'); render(true); scrollTo({ top: 0, behavior: 'instant' }); });

  $('city').innerHTML = Object.entries(A.CITIES).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join('');
  $('date').min = today;
  $('filters').open = matchMedia('(min-width:1181px)').matches;
  if (first) { // ilk açılışta araç dolu görünsün: aramanın ilk müsait salonu ve yemeği
    const v = A.search(query('salon')).list[0]; if (v) S.cart.salon = { id: v.v.id, pkg: 0 };
    const y = A.search(query('yemek')).list[0]; if (y) S.cart.yemek = { id: y.v.id, pkg: 0 };
  }
  render(true);
}
