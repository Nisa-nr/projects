// sunum için örnek veriler (kurulumda "örnek verilerle doldur" seçilirse)
// her seferinde aynı veriler çıksın diye sabit tohum kullandık. örnek hesapların şifresi: apartman123
import { veri, yeniId } from './depo.ts';
import { A, ayarKaydet, ode, tahakkuk } from './is.ts';
import { bugun, donemEkle, gunEkle, pad, parolaOzetle, simdi } from './yardimci.ts';

export const ORNEK_PAROLA = 'apartman123';

export function ornekVeriYukle(yoneticiId: number) {
  ayarKaydet({ ...A(), bankaAdi: 'Örnek Bankası', hesapSahibi: `${A().ad} Yönetimi`, iban: 'TR00 0000 0000 0000 0000 0000 00', yoneticiTelefon: '0500 000 00 00' });
  const a = A();
  let tohum = 20261;
  const rnd = () => { // basit rastgele sayı üretici
    let t = (tohum += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const sec = <T,>(l: T[]) => l[Math.floor(rnd() * l.length)];
  const ADLAR = ['Ayşe', 'Mehmet', 'Fatma', 'Ali', 'Zeynep', 'Mustafa', 'Elif', 'Hüseyin', 'Merve', 'İbrahim', 'Selin', 'Osman', 'Derya', 'Kemal',
    'Gülşen', 'Emre', 'Burcu', 'Serkan', 'Nurcan', 'Tolga', 'Esra', 'Cem', 'Hatice', 'Barış', 'Sevgi', 'Orhan', 'Pınar', 'Volkan'];
  const SOYADLAR = ['Yılmaz', 'Kaya', 'Demir', 'Şahin', 'Çelik', 'Yıldız', 'Aydın', 'Öztürk', 'Arslan', 'Doğan', 'Kılıç', 'Aslan', 'Çetin',
    'Koç', 'Kurt', 'Özkan', 'Şimşek', 'Polat', 'Korkmaz', 'Erdoğan', 'Güneş', 'Aksoy', 'Tekin', 'Bulut'];
  const p = parolaOzetle(ORNEK_PAROLA);
  const kullanici = (kadi: string, ad: string, rol: 'sakin' | 'gorevli', daireId: number | null, tip: 'ev_sahibi' | 'kiraci' | null) => {
    const id = yeniId('kullanicilar');
    veri.kullanicilar.push({
      id, kullanici_adi: kadi, ad, rol, daire_id: daireId, sakin_tipi: tip,
      telefon: `05${30 + Math.floor(rnd() * 20)} ${100 + Math.floor(rnd() * 900)} ${10 + Math.floor(rnd() * 90)} ${10 + Math.floor(rnd() * 90)}`,
      plaka: daireId && rnd() < 0.6 ? `${sec(['34', '06', '35', '16'])} ${sec(['AB', 'KT', 'ZR', 'NM', 'EH'])} ${100 + Math.floor(rnd() * 900)}` : '',
      parola_ozet: p.ozet, parola_tuz: p.tuz, olusturma: simdi(),
    });
    return id;
  };

  const daireler = [...veri.daireler].sort((x, y) => x.blok.localeCompare(y.blok) || x.no - y.no);
  const sakinler: { id: number; daire: (typeof daireler)[number] }[] = [];
  daireler.forEach((d, sira) => {
    if (sira % 9 === 6) return; // bazı daireler boş olsun
    const kadi = `${d.blok}${d.no}`.toLowerCase().replace(/[^a-z0-9]/g, '') || `d${d.id}`;
    sakinler.push({ id: kullanici(kadi, `${sec(ADLAR)} ${sec(SOYADLAR)}`, 'sakin', d.id, rnd() < 0.65 ? 'ev_sahibi' : 'kiraci'), daire: d });
  });
  const gorevli1 = kullanici('gorevli1', 'Hasan Kılıç', 'gorevli', null, null);
  const gorevli2 = kullanici('gorevli2', 'Murat Tekin', 'gorevli', null, null);

  // son 6 ay + bu ayın aidat, ödeme ve giderleri
  const bugunGun = new Date().getDate();
  const aylikGelir = daireler.length * a.aidat;
  for (let i = -6; i <= 0; i++) {
    const donem = donemEkle(i);
    tahakkuk(donem);
    const odemeOrani = i < -1 ? 0.97 : i === -1 ? 0.88 : bugunGun > a.sonOdemeGunu ? 0.74 : 0.5;
    for (const b of veri.borclar.filter((x) => x.donem === donem)) {
      const r = rnd();
      const enGec = i === 0 ? bugunGun : 27;
      if (r < odemeOrani) ode(b, sec(['havale', 'havale', 'nakit', 'kart']), false, `${donem}-${pad(1 + Math.floor(rnd() * enGec))}`);
      else if (i === 0 && r < odemeOrani + 0.12)
        Object.assign(b, { durum: 'bildirildi', bildirim_notu: sec(['Havale yaptım, dekont bende.', 'EFT ile gönderdim.', 'Bankadan yatırdım.']), bildirim_tarih: simdi() });
    }
    const gider = (kategori: string, aciklama: string, pay: number, gun: number) => {
      const tutar = Math.max(50, Math.round(aylikGelir * pay * (0.9 + rnd() * 0.2) / 10) * 10);
      const g = i === 0 ? Math.min(gun, bugunGun) : gun;
      veri.hareketler.push({ id: yeniId('hareketler'), tur: 'gider', kategori, aciklama, tutar, tarih: `${donem}-${pad(g)}`, belge: null, borc_id: null });
    };
    gider('Personel', 'Görevli maaşı ve SGK', 0.36, 1);
    gider('Elektrik', 'Ortak alan elektrik faturası', 0.11, 12);
    gider('Su', 'Ortak alan su faturası', 0.06, 14);
    gider('Asansör', 'Aylık asansör bakımı', 0.08, 5);
    gider('Temizlik', 'Temizlik malzemesi', 0.05, 8);
    if (rnd() < 0.55) gider('Bakım-Onarım', sec(['Hidrofor tamiri', 'Çatı izolasyon onarımı', 'Kapı otomatiği değişimi', 'Merdiven aydınlatma yenileme']), 0.1, 18);
    if (rnd() < 0.4) gider('Bahçe', 'Bahçe bakımı ve peyzaj', 0.04, 20);
  }
  veri.hareketler.push({ id: yeniId('hareketler'), tur: 'gelir', kategori: 'Kira geliri', aciklama: 'Çatı baz istasyonu kirası', tutar: Math.round(aylikGelir * 0.15 / 50) * 50, tarih: `${donemEkle(-2)}-15`, belge: null, borc_id: null });

  // duyurular
  const duyuru = (baslik: string, m: string, onemli: number, sabit: number, gunOnce: number) => {
    const id = yeniId('duyurular');
    veri.duyurular.push({ id, baslik, metin: m, onemli, sabit, tarih: `${gunEkle(-gunOnce)} 10:30`, yazan_id: yoneticiId });
    veri.duyuruOkuma.push({ duyuru_id: id, kullanici_id: yoneticiId });
    for (const s of sakinler) if (rnd() < Math.min(0.9, 0.25 + gunOnce * 0.06)) veri.duyuruOkuma.push({ duyuru_id: id, kullanici_id: s.id });
  };
  duyuru('Su kesintisi', 'Cumartesi günü 10.00–14.00 arasında ana vana değişimi nedeniyle sular kesilecektir. Lütfen önceden su biriktiriniz.', 1, 1, 1);
  duyuru('Olağan genel kurul toplantısı', 'Yıllık olağan genel kurul toplantımız ayın son pazar günü saat 14.00’te toplantı salonunda yapılacaktır. Gündem: bütçe, dış cephe ve yönetim seçimi.', 0, 0, 4);
  duyuru('Asansör periyodik bakımı', 'Asansörün yıllık periyodik kontrolü tamamlandı, yeşil etiket alındı.', 0, 0, 11);
  duyuru('Otopark kullanımı hakkında', 'Misafir araçlarının sakinlere ayrılan yerlere park etmemesi için misafirlerinizi bilgilendirmenizi rica ederiz.', 0, 0, 19);

  // talepler
  const talep = (kategori: string, baslik: string, aciklama: string, durum: 'acik' | 'atandi' | 'cozuldu', gunOnce: number, notlar: [string, string][] = []) => {
    if (!sakinler.length) return;
    const s = sec(sakinler);
    const atanan = durum === 'acik' ? null : sec([gorevli1, gorevli2]);
    const id = yeniId('talepler');
    veri.talepler.push({ id, daire_id: s.daire.id, acan_id: s.id, kategori, baslik, aciklama, foto: null, durum, atanan_id: atanan, tarih: `${gunEkle(-gunOnce)} 09:15`, kapanis: durum === 'cozuldu' ? `${gunEkle(-gunOnce + 2)} 16:40` : null });
    notlar.forEach(([kim, m], n) => veri.talepNotlari.push({
      id: yeniId('talepNotlari'), talep_id: id, yazan_id: kim === 'y' ? yoneticiId : kim === 'g' ? atanan : s.id, metin: m, tarih: `${gunEkle(-gunOnce + Math.min(n, gunOnce))} ${pad(10 + n)}:00`,
    }));
  };
  talep('Su tesisatı', 'Banyo tavanından su damlıyor', 'Üst kattan geldiğini düşünüyorum, tavanda sararma başladı.', 'acik', 1);
  talep('Elektrik', '3. kat koridor lambası yanmıyor', 'Sensör çalışıyor ama lamba yanmıyor, akşamları merdiven karanlık.', 'atandi', 3, [['y', 'Görevli yönlendirildi.'], ['g', 'Ampul değil duy arızalı, yarın malzeme alınıp değişecek.']]);
  talep('Asansör', 'Asansör kapısı geç kapanıyor', 'Kapı sensörü takılıyor gibi, bazen tekrar açılıyor.', 'atandi', 5, [['y', 'Bakım firmasına haber verildi.']]);
  talep('Otopark', 'Yerime yabancı araç park ediyor', 'Son bir haftadır akşamları yerim dolu oluyor.', 'cozuldu', 12, [['y', 'Araç sahibi bulundu ve uyarıldı.'], ['s', 'Teşekkürler, sorun çözüldü.']]);
  talep('Temizlik', 'Çöp odası kokusu', 'Çöp odasının daha sık temizlenmesini rica ediyorum.', 'cozuldu', 20, [['g', 'Haftada üç gün yıkama programına alındı.']]);

  // oylamalar (ilk iki daire oy vermesin, sunumda gösterebilelim)
  const oylama = (soru: string, aciklama: string, bitis: string, kapali: number, secenekler: string[], katilim: number) => {
    const id = yeniId('oylamalar');
    veri.oylamalar.push({ id, soru, aciklama, bitis, tarih: simdi(), kapali });
    const ids = secenekler.map((m) => { const sid = yeniId('secenekler'); veri.secenekler.push({ id: sid, oylama_id: id, metin: m }); return sid; });
    sakinler.forEach((s, n) => {
      if (n > 1 && rnd() < katilim && !veri.oylar.some((o) => o.oylama_id === id && o.daire_id === s.daire.id))
        veri.oylar.push({ oylama_id: id, daire_id: s.daire.id, secenek_id: ids[Math.floor(rnd() * rnd() * ids.length)] });
    });
  };
  oylama('Dış cephe bu yıl boyansın mı?', 'Alınan teklif daire başına yaklaşık 3 aidat tutarında ek ödeme gerektiriyor.', gunEkle(9), 0, ['Evet, bu yıl yapılsın', 'Hayır, gelecek yıla kalsın', 'Önce yeni teklif alınsın'], 0.45);
  oylama('Bahçeye çocuk oyun alanı yapılsın mı?', '', gunEkle(-14), 1, ['Evet', 'Hayır'], 0.8);

  // ortak alanlar, rezervasyonlar, kargolar
  const salon = yeniId('alanlar'); veri.alanlar.push({ id: salon, ad: 'Toplantı Salonu', acilis: 10, kapanis: 22 });
  const otopark = yeniId('alanlar'); veri.alanlar.push({ id: otopark, ad: 'Misafir Otoparkı', acilis: 8, kapanis: 24 });
  const rez = (alan: number, gun: number, bas: number, bit: number, notu: string) => {
    if (!sakinler.length) return;
    const s = sec(sakinler);
    veri.rezervasyonlar.push({ id: yeniId('rezervasyonlar'), alan_id: alan, daire_id: s.daire.id, kullanici_id: s.id, tarih: gunEkle(gun), baslangic: bas, bitis: bit, notu });
  };
  rez(salon, 0, 18, 20, 'Doğum günü');
  rez(salon, 2, 14, 17, 'Aile toplantısı');
  rez(otopark, 0, 19, 23, 'Misafir aracı');
  rez(otopark, 1, 12, 15, '');
  for (const [tur, aciklama, teslim] of [['kargo', 'Yurtiçi Kargo — orta boy koli', 0], ['kargo', 'PTT — zarf', 0], ['kargo', 'Aras Kargo — küçük paket', 1], ['ziyaretci', 'Tesisatçı (kombi bakımı)', 1]] as const) {
    if (!sakinler.length) break;
    veri.kayitlar.push({ id: yeniId('kayitlar'), tur, daire_id: sec(sakinler).daire.id, aciklama, tarih: `${gunEkle(teslim ? -2 : 0)} 11:20`, teslim: teslim ? `${gunEkle(-1)} 18:05` : null });
  }
  veri.ek.sonTahakkuk = bugun().slice(0, 7);
}
