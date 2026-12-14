// bütün api adresleri burada
// roller: null -> herkes, '*' -> giriş yapan herkes, 'yonetici,gorevli' -> sadece bu roller
import type { IncomingMessage, ServerResponse } from 'node:http';
import { veri, yeniId, islem, tumunuSil, type Kullanici, type Oturum, type Borc, type Talep } from './depo.ts';
import {
  Hata, bugun, simdi, gunEkle, yuvarla, metin, sayi, tarihDogrula, donemDogrula, gorsel, liste,
  parolaOzetle, parolaDogru, parolaDogrula, kullaniciAdiDogrula, geciciParola, ozetle, rastgeleToken, waLink, waNumara, siteAdresi, donemAdi,
} from './yardimci.ts';
import {
  VARSAYILAN, ayarlar, A, ayarKaydet, modul, bul, daireBul, kullaniciBul, daireSirasi, daireEtiket, daireli, sakinAdlari, kisi,
  yapiDogrula, yapiUygula, kullaniciSil, sonOdemeTarihi, tahakkuk, otomatikTahakkuk, gecikme, borcGoster, ode, tahsilat, aylikOzet,
  kasaBakiye, daireOzetleri, sayaclar, duyuruAlanlari,
} from './is.ts';
import { hatirlatmaAlicilari, sablonOku, SABLON_VARSAYILAN, YER_TUTUCULAR, TONLAR, aiDurumu, aiSablonYaz } from './hatirlatma.ts';
import { ornekVeriYukle } from './ornek.ts';
import { sssListesi } from './seo.ts';

interface Baglam {
  k: Kullanici; oturum: Oturum; b: any; req: IncomingMessage; res: ServerResponse; s: URLSearchParams; id: number; host: string;
}
type Isleyici = (c: Baglam) => unknown | Promise<unknown>;
const rotalar: { metot: string; re: RegExp; roller: string | null; fn: Isleyici }[] = [];
function rota(metot: string, yol: string, roller: string | null, fn: Isleyici) {
  rotalar.push({ metot, re: new RegExp('^' + yol.replace(/:id/g, '(\\d+)') + '$'), roller, fn });
}
const Y = 'yonetici';

// --- oturum / çerez ---
// çerez adına portu ekledik, yoksa iki kopya açınca oturumlar birbirine karışıyordu
const cerezAdi = (host: string) => `oturum_${host.split(':')[1] || '80'}`;
function oturumAc(res: ServerResponse, host: string, kullaniciId: number) {
  const token = rastgeleToken();
  veri.oturumlar = veri.oturumlar.filter((o) => o.bitis >= bugun());
  veri.oturumlar.push({ token_ozet: ozetle(token), kullanici_id: kullaniciId, asil_id: null, bitis: gunEkle(30) });
  res.setHeader('Set-Cookie', `${cerezAdi(host)}=${token}; HttpOnly; SameSite=Strict; Path=/; Max-Age=2592000`);
}
function oturumBul(req: IncomingMessage, host: string) {
  const m = new RegExp(`(?:^|;\\s*)${cerezAdi(host)}=([a-f0-9]{64})`).exec(req.headers.cookie || '');
  if (!m) return null;
  const oz = ozetle(m[1]);
  return veri.oturumlar.find((o) => o.token_ozet === oz && o.bitis >= bugun()) || null;
}
const denemeler = new Map<string, { n: number; t: number }>();       // ip başına yanlış şifre sayısı
const kayitDenemeleri = new Map<string, { n: number; t: number }>();  // ip başına kayıt isteği sayısı

// --- durum, kurulum, giriş ---
rota('GET', '/api/durum', null, ({ k, oturum }) => {
  const a = ayarlar();
  if (!a) return { kurulu: false };
  if (!k) return { kurulu: true, site: { ad: a.ad, adres: a.adres, renk: a.renk, fotoSurum: a.fotoSurum, kayitAcik: a.moduller.kayit }, sss: sssListesi(a) };
  if (otomatikTahakkuk()) islem(() => null);
  return { kurulu: true, site: a, ben: kisi(k), taklit: !!oturum.asil_id, sayaclar: sayaclar(k), bugun: bugun(), daireSayisi: veri.daireler.length };
});

rota('POST', '/api/kurulum', null, ({ b, res, host }) => {
  if (ayarlar()) throw new Hata('Kurulum zaten yapılmış', 409);
  const a = {
    ...VARSAYILAN,
    ad: metin(b.ad, 'Apartman adı', { max: 60 }),
    adres: metin(b.adres, 'Adres', { bos: true, max: 200 }),
    ...yapiDogrula(b),
    aidat: sayi(b.aidat, 'Aidat tutarı', { max: 1e6 }),
  };
  const yoneticiAd = metin(b.yoneticiAd, 'Yönetici adı', { max: 60 });
  const kullaniciAdi = kullaniciAdiDogrula(b.kullaniciAdi);
  const p = parolaOzetle(parolaDogrula(b.parola));
  islem(() => {
    ayarKaydet(a);
    yapiUygula(a);
    const yid = yeniId('kullanicilar');
    veri.kullanicilar.push({ id: yid, kullanici_adi: kullaniciAdi, ad: yoneticiAd, rol: 'yonetici', daire_id: null, sakin_tipi: null, telefon: null, plaka: null, parola_ozet: p.ozet, parola_tuz: p.tuz, olusturma: simdi() });
    if (b.ornekVeri) ornekVeriYukle(yid);
    oturumAc(res, host, yid);
  });
  return { tamam: true };
});

rota('POST', '/api/giris', null, ({ b, req, res, host }) => {
  const ip = req.socket.remoteAddress || '';
  const d = denemeler.get(ip);
  if (d && Date.now() - d.t > 5 * 60e3) denemeler.delete(ip);
  else if (d && d.n >= 8) throw new Hata('Çok fazla hatalı deneme. 5 dakika sonra tekrar deneyin.', 429);
  const ad = String(b.kullaniciAdi ?? '').trim().toLowerCase();
  const k = veri.kullanicilar.find((x) => x.kullanici_adi.toLowerCase() === ad);
  if (!k || !parolaDogru(k, b.parola)) {
    denemeler.set(ip, { n: (denemeler.get(ip)?.n || 0) + 1, t: Date.now() });
    throw new Hata('Kullanıcı adı ya da parola hatalı');
  }
  denemeler.delete(ip);
  islem(() => oturumAc(res, host, k.id));
  return { tamam: true };
});

rota('POST', '/api/cikis', null, ({ oturum, res, host }) => {
  if (oturum) islem(() => { veri.oturumlar = veri.oturumlar.filter((o) => o.token_ozet !== oturum.token_ozet); });
  res.setHeader('Set-Cookie', `${cerezAdi(host)}=; HttpOnly; SameSite=Strict; Path=/; Max-Age=0`);
  return { tamam: true };
});

// --- sakin kaydı: önce istek atılıyor, yönetici onaylayınca hesap açılıyor ---
const kayitAcikMi = () => {
  const a = ayarlar();
  if (!a || !a.moduller.kayit) throw new Hata('Bu apartmanda çevrim içi kayıt kapalı; yöneticinize başvurun', 403);
  return a;
};
const adAlinmis = (ad: string) => veri.kullanicilar.some((k) => k.kullanici_adi === ad) || veri.kayitIstekleri.some((k) => k.kullanici_adi === ad);
rota('GET', '/api/kayit/daireler', null, () => {
  const a = kayitAcikMi();
  return { bloklar: a.bloklar, daireler: [...veri.daireler].sort(daireSirasi).map((d) => ({ id: d.id, blok: d.blok, no: d.no })) };
});
rota('POST', '/api/kayit', null, ({ b, req, host }) => {
  const a = kayitAcikMi();
  const ip = req.socket.remoteAddress || '';
  const d0 = kayitDenemeleri.get(ip);
  if (d0 && Date.now() - d0.t > 60 * 60e3) kayitDenemeleri.delete(ip);
  else if (d0 && d0.n >= 5) throw new Hata('Bu cihazdan çok fazla kayıt isteği gönderildi. Bir saat sonra tekrar deneyin.', 429);
  const ad = metin(b.ad, 'Ad soyad', { max: 60 });
  const kullaniciAdi = kullaniciAdiDogrula(b.kullanici_adi);
  const daire = daireBul(Number(b.daire_id) || 0);
  if (!daire) throw new Hata('Dairenizi seçin');
  const telefon = metin(b.telefon, 'Telefon', { max: 20 });
  if (!waNumara(telefon)) throw new Hata('Telefonu başında 0 ile 11 hane yazın (örnek: 0532 123 45 67)');
  const p = parolaOzetle(parolaDogrula(b.parola));
  if (adAlinmis(kullaniciAdi)) throw new Hata('Bu kullanıcı adı alınmış; başka bir ad deneyin');
  if (veri.kayitIstekleri.length >= 300) throw new Hata('Şu an çok fazla bekleyen istek var; yöneticinize başvurun', 429);
  islem(() => veri.kayitIstekleri.push({
    id: yeniId('kayitIstekleri'), kullanici_adi: kullaniciAdi, ad, daire_id: daire.id, sakin_tipi: b.sakin_tipi === 'kiraci' ? 'kiraci' : 'ev_sahibi',
    telefon, plaka: metin(b.plaka, 'Plaka', { bos: true, max: 12 }).toLocaleUpperCase('tr'), parola_ozet: p.ozet, parola_tuz: p.tuz, tarih: simdi(),
  }));
  kayitDenemeleri.set(ip, { n: (kayitDenemeleri.get(ip)?.n || 0) + 1, t: kayitDenemeleri.get(ip)?.t || Date.now() });
  return {
    tamam: true,
    whatsapp: waLink(a.yoneticiTelefon, `Merhaba, ${a.ad} için kayıt isteği gönderdim.\nAd: ${ad}\nDaire: ${daireEtiket(daire)}\nOnaylamak için: ${siteAdresi(host)}/#/daireler`),
  };
});
rota('POST', '/api/kayit-istekleri/:id/onayla', Y, ({ id }) => {
  const i = bul('kayitIstekleri', id);
  if (veri.kullanicilar.some((k) => k.kullanici_adi === i.kullanici_adi)) throw new Hata('Bu kullanıcı adı artık başka bir hesapta kullanılıyor; isteği reddedip yeniden kayıt isteyin');
  islem(() => {
    veri.kullanicilar.push({ id: yeniId('kullanicilar'), kullanici_adi: i.kullanici_adi, ad: i.ad, rol: 'sakin', daire_id: i.daire_id, sakin_tipi: i.sakin_tipi, telefon: i.telefon, plaka: i.plaka, parola_ozet: i.parola_ozet, parola_tuz: i.parola_tuz, olusturma: simdi() });
    veri.kayitIstekleri = veri.kayitIstekleri.filter((x) => x.id !== id);
  });
  return { tamam: true };
});
rota('POST', '/api/kayit-istekleri/:id/reddet', Y, ({ id }) => {
  bul('kayitIstekleri', id);
  islem(() => { veri.kayitIstekleri = veri.kayitIstekleri.filter((x) => x.id !== id); });
  return { tamam: true };
});

// yönetici başka birinin hesabına geçip siteyi onun gibi görebiliyor (sunumda işe yarıyor)
rota('POST', '/api/taklit/:id', Y, ({ id, oturum, k }) => {
  if (oturum.asil_id) throw new Hata('Önce kendi hesabınıza dönün');
  const hedef = bul<Kullanici>('kullanicilar', id);
  if (hedef.id === k.id) throw new Hata('Zaten bu hesaptasınız');
  islem(() => { oturum.asil_id = k.id; oturum.kullanici_id = hedef.id; });
  return { tamam: true };
});
rota('POST', '/api/taklit-bitir', '*', ({ oturum }) => {
  if (!oturum.asil_id) throw new Hata('Geçerli değil');
  islem(() => { oturum.kullanici_id = oturum.asil_id!; oturum.asil_id = null; });
  return { tamam: true };
});

// --- genel bakış ---
const sonDuyurular = (n: number) => [...veri.duyurular].sort((a, b) => b.sabit - a.sabit || b.tarih.localeCompare(a.tarih) || b.id - a.id).slice(0, n)
  .map(({ id, baslik, metin: m, onemli, sabit, tarih }) => ({ id, baslik, metin: m, onemli, sabit, tarih }));
rota('GET', '/api/pano', '*', ({ k }) => {
  const donem = bugun().slice(0, 7);
  if (k.rol === 'yonetici') {
    const acik = veri.borclar.filter((b) => b.durum !== 'odendi');
    return {
      rol: k.rol, tahsilat: tahsilat(donem), kasa: kasaBakiye(), daireler: daireOzetleri(),
      alacak: yuvarla(acik.reduce((s, b) => s + b.tutar + gecikme(b), 0)),
      acikTalep: veri.talepler.filter((t) => t.durum !== 'cozuldu').length,
      bildirimler: veri.borclar.filter((b) => b.durum === 'bildirildi').sort((a, b) => String(a.bildirim_tarih).localeCompare(String(b.bildirim_tarih))).map(borcGoster),
      hareketler: [...veri.hareketler].sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id).slice(0, 7).map(({ belge, ...h }) => h),
      aylik: aylikOzet(6),
      bekleyenler: veri.borclar.filter((b) => b.durum === 'odenmedi')
        .sort((a, b) => a.son_odeme.localeCompare(b.son_odeme) || daireSirasi(daireBul(a.daire_id)!, daireBul(b.daire_id)!)).slice(0, 6)
        .map((b) => ({ ...borcGoster(b), sakin: sakinAdlari(b.daire_id) })),
    };
  }
  if (k.rol === 'gorevli') {
    return {
      rol: k.rol, duyurular: sonDuyurular(3),
      talepler: veri.talepler.filter((t) => t.atanan_id === k.id && t.durum === 'atandi').sort((a, b) => a.tarih.localeCompare(b.tarih))
        .map((t) => ({ ...daireli(t), foto: undefined, aciklama: undefined })),
      kargolar: veri.kayitlar.filter((y) => y.teslim == null && y.tur === 'kargo').sort((a, b) => b.tarih.localeCompare(a.tarih)).map(daireli),
    };
  }
  return {
    rol: k.rol, duyurular: sonDuyurular(3), tahsilat: A().moduller.seffaflik ? tahsilat(donem) : null,
    borclar: veri.borclar.filter((b) => b.daire_id === k.daire_id && b.durum !== 'odendi').sort((a, b) => a.son_odeme.localeCompare(b.son_odeme)).map(borcGoster),
    talepler: veri.talepler.filter((t) => t.daire_id === k.daire_id && t.durum !== 'cozuldu').sort((a, b) => b.tarih.localeCompare(a.tarih))
      .map(({ id, baslik, durum, tarih }) => ({ id, baslik, durum, tarih })),
    kargolar: veri.kayitlar.filter((y) => y.daire_id === k.daire_id && y.teslim == null).sort((a, b) => b.tarih.localeCompare(a.tarih)),
  };
});

// --- daireler ve kullanıcılar ---
rota('GET', '/api/daireler', Y, ({ host }) => {
  const a = A();
  return {
    daireler: daireOzetleri(),
    istekler: veri.kayitIstekleri.map((i) => ({
      id: i.id, ad: i.ad, kullanici_adi: i.kullanici_adi, daire_id: i.daire_id, sakin_tipi: i.sakin_tipi, telefon: i.telefon, plaka: i.plaka, tarih: i.tarih,
      blok: daireBul(i.daire_id)?.blok, no: daireBul(i.daire_id)?.no,
      whatsappOnay: waLink(i.telefon, `Merhaba ${i.ad}, ${a.ad} kaydınız onaylandı. "${i.kullanici_adi}" kullanıcı adınız ve belirlediğiniz parolayla giriş yapabilirsiniz: ${siteAdresi(host)}`),
      whatsappRet: waLink(i.telefon, `Merhaba ${i.ad}, ${a.ad} kayıt isteğiniz onaylanmadı. Bilgi için yönetimle görüşebilirsiniz.`),
    })),
    personel: veri.kullanicilar.filter((k) => k.rol !== 'sakin').sort((x, y) => y.rol.localeCompare(x.rol) || x.ad.localeCompare(y.ad, 'tr')).map(kisi),
  };
});
rota('PUT', '/api/daireler/:id', Y, ({ id, b }) => {
  const d = bul('daireler', id);
  if (!['konut', 'isyeri'].includes(b.tip)) throw new Hata('Daire tipi geçersiz');
  const ozel = b.ozel_aidat === null || b.ozel_aidat === '' || b.ozel_aidat === undefined ? null : sayi(b.ozel_aidat, 'Özel aidat', { max: 1e6 });
  const notu = metin(b.notu, 'Not', { bos: true, max: 300 });
  islem(() => Object.assign(d, { tip: b.tip, ozel_aidat: ozel, notu }));
  return { tamam: true };
});

function kullaniciAlanlari(b: any) {
  const rol = b.rol;
  if (!['yonetici', 'sakin', 'gorevli'].includes(rol)) throw new Hata('Rol geçersiz');
  let daireId: number | null = b.daire_id ? Number(b.daire_id) : null;
  if (rol === 'gorevli') daireId = null;
  if (rol === 'sakin' && !daireId) throw new Hata('Sakin için daire seçin');
  if (daireId) bul('daireler', daireId);
  return {
    ad: metin(b.ad, 'Ad soyad', { max: 60 }), rol, daire_id: daireId,
    sakin_tipi: daireId ? (b.sakin_tipi === 'kiraci' ? 'kiraci' : 'ev_sahibi') : null,
    telefon: metin(b.telefon, 'Telefon', { bos: true, max: 20 }),
    plaka: metin(b.plaka, 'Plaka', { bos: true, max: 12 }).toLocaleUpperCase('tr'),
  } as Pick<Kullanici, 'ad' | 'rol' | 'daire_id' | 'sakin_tipi' | 'telefon' | 'plaka'>;
}
rota('POST', '/api/kullanicilar', Y, ({ b }) => {
  const v = kullaniciAlanlari(b);
  const kullaniciAdi = kullaniciAdiDogrula(b.kullanici_adi);
  if (adAlinmis(kullaniciAdi)) throw new Hata('Bu kullanıcı adı kullanılıyor');
  const parola = geciciParola();
  const p = parolaOzetle(parola);
  islem(() => veri.kullanicilar.push({ id: yeniId('kullanicilar'), kullanici_adi: kullaniciAdi, ...v, parola_ozet: p.ozet, parola_tuz: p.tuz, olusturma: simdi() }));
  return { kullaniciAdi, parola }; // geçici şifre sadece bir kere gösteriliyor
});
rota('PUT', '/api/kullanicilar/:id', Y, ({ id, b, k }) => {
  const eski = bul<Kullanici>('kullanicilar', id);
  const v = kullaniciAlanlari(b);
  if (eski.id === k.id && v.rol !== 'yonetici') throw new Hata('Kendi yönetici yetkinizi kaldıramazsınız');
  islem(() => Object.assign(eski, v));
  return { tamam: true };
});
rota('POST', '/api/kullanicilar/:id/parola', Y, ({ id }) => {
  const hedef = bul<Kullanici>('kullanicilar', id);
  const parola = geciciParola();
  const p = parolaOzetle(parola);
  islem(() => {
    Object.assign(hedef, { parola_ozet: p.ozet, parola_tuz: p.tuz });
    veri.oturumlar = veri.oturumlar.filter((o) => !(o.kullanici_id === id && o.asil_id == null));
  });
  return { kullaniciAdi: hedef.kullanici_adi, parola };
});
rota('DELETE', '/api/kullanicilar/:id', Y, ({ id, k }) => {
  bul('kullanicilar', id);
  if (id === k.id) throw new Hata('Kendi hesabınızı silemezsiniz');
  islem(() => kullaniciSil(id));
  return { tamam: true };
});

rota('PUT', '/api/profil', '*', ({ b, k }) => {
  const telefon = metin(b.telefon, 'Telefon', { bos: true, max: 20 }), plaka = metin(b.plaka, 'Plaka', { bos: true, max: 12 }).toLocaleUpperCase('tr');
  islem(() => Object.assign(k, { telefon, plaka }));
  return { tamam: true };
});
rota('POST', '/api/profil/parola', '*', ({ b, k, oturum }) => {
  if (oturum.asil_id) throw new Hata('Başkası adına parola değiştirilemez; Daireler sayfasından sıfırlayın');
  if (!parolaDogru(k, b.eski)) throw new Hata('Mevcut parola hatalı');
  const p = parolaOzetle(parolaDogrula(b.yeni));
  islem(() => {
    Object.assign(k, { parola_ozet: p.ozet, parola_tuz: p.tuz });
    veri.oturumlar = veri.oturumlar.filter((o) => o.kullanici_id !== k.id || o.token_ozet === oturum.token_ozet);
  });
  return { tamam: true };
});

// --- aidat / borçlar ---
rota('GET', '/api/borclar', '*', ({ k, s }) => {
  if (k.rol === 'yonetici') {
    const donemler = [...new Set(veri.borclar.map((b) => b.donem))].sort().reverse();
    const donem = s.get('donem') || donemler.find((d) => d <= bugun().slice(0, 7)) || donemler[0] || bugun().slice(0, 7);
    return {
      donemler, donem, tahsilat: tahsilat(donem),
      borclar: veri.borclar.filter((b) => b.donem === donem)
        .sort((a, b) => daireSirasi(daireBul(a.daire_id)!, daireBul(b.daire_id)!) || a.tur.localeCompare(b.tur))
        .map((b) => ({ ...borcGoster(b), sakin: sakinAdlari(b.daire_id) })),
    };
  }
  return {
    borclar: veri.borclar.filter((b) => b.daire_id === k.daire_id).sort((a, b) => b.son_odeme.localeCompare(a.son_odeme) || b.id - a.id).map(borcGoster),
  };
});
rota('POST', '/api/borclar/tahakkuk', Y, ({ b }) => ({ eklenen: islem(() => tahakkuk(donemDogrula(b.donem))) }));
rota('POST', '/api/borclar/ek', Y, ({ b }) => {
  const aciklama = metin(b.aciklama, 'Açıklama', { max: 80 });
  const tutar = sayi(b.tutar, 'Tutar', { min: 0.01, max: 1e7 });
  const son = tarihDogrula(b.son_odeme, 'Son ödeme tarihi');
  const hedef = b.daire_id ? [bul('daireler', Number(b.daire_id))] : veri.daireler;
  islem(() => {
    for (const d of hedef) veri.borclar.push({
      id: yeniId('borclar'), daire_id: d.id, donem: son.slice(0, 7), tur: 'ek', aciklama, tutar, son_odeme: son,
      durum: 'odenmedi', bildirim_notu: null, bildirim_tarih: null, odeme_tarih: null, odeme_yontemi: null, gecikme_tutar: null, odenen: null,
    });
  });
  return { eklenen: hedef.length };
});
rota('POST', '/api/borclar/:id/bildir', 'sakin,yonetici', ({ id, b, k }) => {
  const borc = bul<Borc>('borclar', id);
  if (borc.daire_id !== k.daire_id) throw new Hata('Bu borç size ait değil', 403);
  if (borc.durum !== 'odenmedi') throw new Hata('Bu borç için bildirim yapılamaz');
  const notu = metin(b.notu, 'Not', { bos: true, max: 200 });
  islem(() => Object.assign(borc, { durum: 'bildirildi', bildirim_notu: notu, bildirim_tarih: simdi() }));
  return { tamam: true };
});
rota('POST', '/api/borclar/:id/ode', Y, ({ id, b }) => {
  const borc = bul<Borc>('borclar', id);
  if (borc.durum === 'odendi') throw new Hata('Bu borç zaten ödenmiş');
  if (!['nakit', 'havale', 'kart'].includes(b.yontem)) throw new Hata('Ödeme yöntemi geçersiz');
  islem(() => ode(borc, b.yontem, b.gecikmeAl !== false));
  return { tamam: true };
});
rota('POST', '/api/borclar/:id/reddet', Y, ({ id }) => {
  const borc = bul<Borc>('borclar', id);
  if (borc.durum !== 'bildirildi') throw new Hata('Bekleyen bildirim yok');
  islem(() => Object.assign(borc, { durum: 'odenmedi', bildirim_notu: null, bildirim_tarih: null }));
  return { tamam: true };
});
rota('POST', '/api/borclar/:id/geri-al', Y, ({ id }) => {
  const borc = bul<Borc>('borclar', id);
  if (borc.durum !== 'odendi') throw new Hata('Bu borç ödenmemiş');
  islem(() => {
    veri.hareketler = veri.hareketler.filter((h) => h.borc_id !== id);
    Object.assign(borc, { durum: 'odenmedi', odeme_tarih: null, odeme_yontemi: null, gecikme_tutar: null, odenen: null, bildirim_notu: null, bildirim_tarih: null });
  });
  return { tamam: true };
});
rota('DELETE', '/api/borclar/:id', Y, ({ id }) => {
  if (bul<Borc>('borclar', id).durum === 'odendi') throw new Hata('Ödenmiş borç silinemez; önce ödemeyi geri alın');
  islem(() => { veri.borclar = veri.borclar.filter((b) => b.id !== id); });
  return { tamam: true };
});

// --- hesap defteri (gelir gider) ---
rota('GET', '/api/kasa', '*', ({ k }) => {
  modul('seffaflik', k);
  const yonetici = k.rol === 'yonetici';
  const aylik = aylikOzet(12);
  const baslangic = `${aylik[0].ay}-01`;
  const gider = veri.hareketler.filter((h) => h.tur === 'gider' && h.tarih >= baslangic);
  const kategoriler = Object.entries(gider.reduce<Record<string, number>>((m, h) => ({ ...m, [h.kategori]: (m[h.kategori] || 0) + h.tutar }), {}))
    .map(([kategori, tutar]) => ({ kategori, tutar: yuvarla(tutar) })).sort((a, b) => b.tutar - a.tutar);
  return {
    yonetici, kasa: kasaBakiye(), aylik, tahsilat: tahsilat(bugun().slice(0, 7)), kategoriler,
    // sakinler kimin ödediğini görmesin, aidatlar onlara sadece toplam olarak gidiyor
    hareketler: veri.hareketler.filter((h) => h.tarih >= baslangic && (yonetici || h.borc_id == null))
      .sort((a, b) => b.tarih.localeCompare(a.tarih) || b.id - a.id).slice(0, 400)
      .map(({ belge, ...h }) => ({ ...h, belge_var: !!belge })),
  };
});
rota('POST', '/api/hareketler', Y, ({ b }) => {
  if (!['gelir', 'gider'].includes(b.tur)) throw new Hata('Tür geçersiz');
  const kayit = {
    id: 0, tur: b.tur, kategori: metin(b.kategori, 'Kategori', { max: 40 }), aciklama: metin(b.aciklama, 'Açıklama', { max: 120 }),
    tutar: sayi(b.tutar, 'Tutar', { min: 0.01, max: 1e8 }), tarih: tarihDogrula(b.tarih, 'Tarih'), belge: gorsel(b.belge), borc_id: null,
  };
  islem(() => veri.hareketler.push({ ...kayit, id: yeniId('hareketler') }));
  return { tamam: true };
});
rota('GET', '/api/hareketler/:id/belge', '*', ({ id, k }) => {
  modul('seffaflik', k);
  return { belge: bul('hareketler', id).belge };
});
rota('DELETE', '/api/hareketler/:id', Y, ({ id }) => {
  if (bul('hareketler', id).borc_id) throw new Hata('Bu satır bir aidat ödemesine bağlı; Aidat sayfasından ödemeyi geri alın');
  islem(() => { veri.hareketler = veri.hareketler.filter((h) => h.id !== id); });
  return { tamam: true };
});

// --- duyurular ---
rota('GET', '/api/duyurular', '*', ({ k }) => {
  const daireOf = new Map(veri.kullanicilar.map((u) => [u.id, u.daire_id]));
  return {
    doluDaire: new Set(veri.kullanicilar.map((u) => u.daire_id).filter((x) => x != null)).size,
    duyurular: [...veri.duyurular].sort((a, b) => b.sabit - a.sabit || b.tarih.localeCompare(a.tarih) || b.id - a.id).map((d) => {
      const okuyanlar = veri.duyuruOkuma.filter((o) => o.duyuru_id === d.id);
      return {
        ...d, yazan: kullaniciBul(d.yazan_id)?.ad ?? null,
        okundu: okuyanlar.some((o) => o.kullanici_id === k.id),
        okuyan: new Set(okuyanlar.map((o) => daireOf.get(o.kullanici_id)).filter((x) => x != null)).size,
      };
    }),
  };
});
rota('POST', '/api/duyurular', Y, ({ b, k }) => {
  const alanlar = duyuruAlanlari(b);
  islem(() => {
    const id = yeniId('duyurular');
    veri.duyurular.push({ id, ...alanlar, tarih: simdi(), yazan_id: k.id });
    veri.duyuruOkuma.push({ duyuru_id: id, kullanici_id: k.id });
  });
  return { tamam: true };
});
rota('PUT', '/api/duyurular/:id', Y, ({ id, b }) => {
  const d = bul('duyurular', id);
  const alanlar = duyuruAlanlari(b);
  islem(() => Object.assign(d, alanlar));
  return { tamam: true };
});
rota('DELETE', '/api/duyurular/:id', Y, ({ id }) => {
  islem(() => {
    veri.duyurular = veri.duyurular.filter((d) => d.id !== id);
    veri.duyuruOkuma = veri.duyuruOkuma.filter((o) => o.duyuru_id !== id);
  });
  return { tamam: true };
});
rota('POST', '/api/duyurular/okundu', '*', ({ k }) => {
  const yeni = veri.duyurular.filter((d) => !veri.duyuruOkuma.some((o) => o.duyuru_id === d.id && o.kullanici_id === k.id));
  if (yeni.length) islem(() => yeni.forEach((d) => veri.duyuruOkuma.push({ duyuru_id: d.id, kullanici_id: k.id })));
  return { tamam: true };
});

// --- arıza / talepler ---
const talepErisim = (k: Kullanici, t: Talep) => {
  const izin = k.rol === 'yonetici' || (k.rol === 'gorevli' && t.atanan_id === k.id) || (k.daire_id && t.daire_id === k.daire_id) || t.acan_id === k.id;
  if (!izin) throw new Hata('Bu talebi görme yetkiniz yok', 403);
};
const DURUM_SIRASI = { acik: 0, atandi: 1, cozuldu: 2 };
rota('GET', '/api/talepler', '*', ({ k }) => {
  const gorur = (t: Talep) => k.rol === 'yonetici' || (k.rol === 'gorevli' ? t.atanan_id === k.id : (t.daire_id === k.daire_id && k.daire_id != null) || t.acan_id === k.id);
  return {
    gorevliler: k.rol === 'yonetici' ? veri.kullanicilar.filter((u) => u.rol === 'gorevli').sort((a, b) => a.ad.localeCompare(b.ad, 'tr')).map(({ id, ad }) => ({ id, ad })) : [],
    talepler: veri.talepler.filter(gorur).sort((a, b) => DURUM_SIRASI[a.durum] - DURUM_SIRASI[b.durum] || b.tarih.localeCompare(a.tarih)).map((t) => ({
      id: t.id, daire_id: t.daire_id, kategori: t.kategori, baslik: t.baslik, durum: t.durum, tarih: t.tarih, kapanis: t.kapanis, atanan_id: t.atanan_id,
      blok: daireBul(t.daire_id)?.blok ?? null, no: daireBul(t.daire_id)?.no ?? null, acan: kullaniciBul(t.acan_id)?.ad ?? null, atanan: kullaniciBul(t.atanan_id)?.ad ?? null,
    })),
  };
});
rota('POST', '/api/talepler', 'sakin,yonetici', ({ b, k }) => {
  const daireId = k.rol === 'yonetici' ? (b.daire_id ? bul('daireler', Number(b.daire_id)).id : null) : k.daire_id;
  const kayit = {
    daire_id: daireId, acan_id: k.id, kategori: metin(b.kategori, 'Kategori', { max: 40 }), baslik: metin(b.baslik, 'Başlık', { max: 100 }),
    aciklama: metin(b.aciklama, 'Açıklama', { max: 2000 }), foto: gorsel(b.foto),
  };
  islem(() => veri.talepler.push({ id: yeniId('talepler'), ...kayit, durum: 'acik', atanan_id: null, tarih: simdi(), kapanis: null }));
  return { tamam: true };
});
rota('GET', '/api/talepler/:id', '*', ({ id, k }) => {
  const t = bul<Talep>('talepler', id);
  talepErisim(k, t);
  const acan = kullaniciBul(t.acan_id);
  return {
    ...daireli(t), acan: acan?.ad ?? null, acan_telefon: acan?.telefon ?? null, atanan: kullaniciBul(t.atanan_id)?.ad ?? null,
    notlar: veri.talepNotlari.filter((n) => n.talep_id === id).sort((a, b) => a.id - b.id)
      .map((n) => { const y = kullaniciBul(n.yazan_id); return { id: n.id, metin: n.metin, tarih: n.tarih, yazan: y?.ad ?? null, rol: y?.rol ?? null }; }),
  };
});
const talepNotu = (talepId: number, kId: number, m: string) => veri.talepNotlari.push({ id: yeniId('talepNotlari'), talep_id: talepId, yazan_id: kId, metin: m, tarih: simdi() });
rota('POST', '/api/talepler/:id/not', '*', ({ id, b, k }) => {
  talepErisim(k, bul('talepler', id));
  const m = metin(b.metin, 'Not', { max: 1000 });
  islem(() => talepNotu(id, k.id, m));
  return { tamam: true };
});
rota('POST', '/api/talepler/:id/ata', Y, ({ id, b, k }) => {
  const t = bul<Talep>('talepler', id);
  const g = veri.kullanicilar.find((u) => u.id === Number(b.gorevli_id) && u.rol === 'gorevli');
  if (!g) throw new Hata('Görevli bulunamadı');
  islem(() => {
    Object.assign(t, { atanan_id: g.id, durum: 'atandi', kapanis: null });
    talepNotu(id, k.id, `${g.ad} görevlendirildi.`);
  });
  return { tamam: true };
});
rota('POST', '/api/talepler/:id/durum', 'yonetici,gorevli', ({ id, b, k }) => {
  const t = bul<Talep>('talepler', id);
  talepErisim(k, t);
  if (!['acik', 'atandi', 'cozuldu'].includes(b.durum)) throw new Hata('Durum geçersiz');
  if (b.durum === 'atandi' && !t.atanan_id) throw new Hata('Önce bir görevli atayın');
  islem(() => {
    Object.assign(t, { durum: b.durum, kapanis: b.durum === 'cozuldu' ? simdi() : null, atanan_id: b.durum === 'acik' ? null : t.atanan_id });
    talepNotu(id, k.id, ({ acik: 'Talep yeniden açıldı.', atandi: 'Talep yeniden işleme alındı.', cozuldu: 'Talep çözüldü olarak işaretlendi.' } as Record<string, string>)[b.durum]);
  });
  return { tamam: true };
});
rota('DELETE', '/api/talepler/:id', Y, ({ id }) => {
  islem(() => {
    veri.talepler = veri.talepler.filter((t) => t.id !== id);
    veri.talepNotlari = veri.talepNotlari.filter((n) => n.talep_id !== id);
  });
  return { tamam: true };
});

// --- oylamalar ---
rota('GET', '/api/oylamalar', '*', ({ k }) => {
  modul('oylama', k);
  const daireSayisi = veri.daireler.length;
  return {
    oylamalar: [...veri.oylamalar].sort((a, b) => a.kapali - b.kapali || b.bitis.localeCompare(a.bitis) || b.id - a.id).map((o) => {
      const sec = veri.secenekler.filter((s) => s.oylama_id === o.id).sort((a, b) => a.id - b.id)
        .map((s) => ({ id: s.id, metin: s.metin, oy: veri.oylar.filter((x) => x.secenek_id === s.id).length }));
      const benim = k.daire_id ? veri.oylar.find((x) => x.oylama_id === o.id && x.daire_id === k.daire_id)?.secenek_id ?? null : null;
      const aktif = !o.kapali && o.bitis >= bugun();
      const sonucAcik = k.rol === 'yonetici' || benim != null || !aktif; // oy vermeyen sonucu göremesin
      return {
        ...o, aktif, benim, sonucAcik, daireSayisi,
        toplam: sec.reduce((s, x) => s + x.oy, 0),
        oyKullanabilir: aktif && !!k.daire_id && benim == null,
        secenekler: sec.map((x) => ({ id: x.id, metin: x.metin, oy: sonucAcik ? x.oy : null })),
      };
    }),
  };
});
rota('POST', '/api/oylamalar', Y, ({ b }) => {
  const soru = metin(b.soru, 'Soru', { max: 160 });
  const secenekler = liste(b.secenekler, 'Seçenekler');
  if (secenekler.length < 2 || secenekler.length > 8) throw new Hata('2 ile 8 arasında seçenek yazın');
  const bitis = tarihDogrula(b.bitis, 'Bitiş tarihi');
  if (bitis < bugun()) throw new Hata('Bitiş tarihi geçmişte olamaz');
  const aciklama = metin(b.aciklama, 'Açıklama', { bos: true, max: 600 });
  islem(() => {
    const id = yeniId('oylamalar');
    veri.oylamalar.push({ id, soru, aciklama, bitis, tarih: simdi(), kapali: 0 });
    for (const s of secenekler) veri.secenekler.push({ id: yeniId('secenekler'), oylama_id: id, metin: s });
  });
  return { tamam: true };
});
rota('POST', '/api/oylamalar/:id/oy', '*', ({ id, b, k }) => {
  modul('oylama', k);
  const o = bul('oylamalar', id);
  if (!k.daire_id) throw new Hata('Oy kullanmak için bir daireye kayıtlı olmalısınız', 403);
  if (o.kapali || o.bitis < bugun()) throw new Hata('Bu oylama sona ermiş');
  const sec = veri.secenekler.find((s) => s.id === Number(b.secenek_id) && s.oylama_id === id);
  if (!sec) throw new Hata('Seçenek geçersiz');
  // her daire bir kere oy verebilir
  if (veri.oylar.some((x) => x.oylama_id === id && x.daire_id === k.daire_id)) throw new Hata('Daireniz adına zaten oy kullanılmış');
  islem(() => veri.oylar.push({ oylama_id: id, daire_id: k.daire_id!, secenek_id: sec.id }));
  return { tamam: true };
});
rota('POST', '/api/oylamalar/:id/kapat', Y, ({ id }) => { const o = bul('oylamalar', id); islem(() => { o.kapali = 1; }); return { tamam: true }; });
rota('DELETE', '/api/oylamalar/:id', Y, ({ id }) => {
  islem(() => {
    veri.oylamalar = veri.oylamalar.filter((o) => o.id !== id);
    veri.secenekler = veri.secenekler.filter((s) => s.oylama_id !== id);
    veri.oylar = veri.oylar.filter((x) => x.oylama_id !== id);
  });
  return { tamam: true };
});

// --- ortak alanlar / rezervasyon ---
const alanAlanlari = (b: any) => {
  const acilis = sayi(b.acilis, 'Açılış saati', { min: 0, max: 23, tam: true });
  const kapanis = sayi(b.kapanis, 'Kapanış saati', { min: 1, max: 24, tam: true });
  if (kapanis <= acilis) throw new Hata('Kapanış saati açılıştan sonra olmalı');
  return { ad: metin(b.ad, 'Alan adı', { max: 50 }), acilis, kapanis };
};
rota('POST', '/api/alanlar', Y, ({ b }) => { const v = alanAlanlari(b); islem(() => veri.alanlar.push({ id: yeniId('alanlar'), ...v })); return { tamam: true }; });
rota('PUT', '/api/alanlar/:id', Y, ({ id, b }) => { const a = bul('alanlar', id); const v = alanAlanlari(b); islem(() => Object.assign(a, v)); return { tamam: true }; });
rota('DELETE', '/api/alanlar/:id', Y, ({ id }) => {
  islem(() => {
    veri.alanlar = veri.alanlar.filter((a) => a.id !== id);
    veri.rezervasyonlar = veri.rezervasyonlar.filter((r) => r.alan_id !== id);
  });
  return { tamam: true };
});
rota('GET', '/api/rezervasyonlar', '*', ({ k, s }) => {
  modul('rezervasyon', k);
  const tarih = tarihDogrula(s.get('tarih') || bugun(), 'Tarih');
  const benimMi = (r: { daire_id: number | null; kullanici_id: number | null }) => (k.daire_id != null && r.daire_id === k.daire_id) || r.kullanici_id === k.id;
  return {
    tarih, alanlar: [...veri.alanlar].sort((a, b) => a.ad.localeCompare(b.ad, 'tr')),
    rezervasyonlar: veri.rezervasyonlar.filter((r) => r.tarih === tarih).sort((a, b) => a.baslangic - b.baslangic)
      .map((r) => ({ ...daireli(r), benim: benimMi(r), notu: k.rol === 'yonetici' || benimMi(r) ? r.notu : null })),
    benimkiler: veri.rezervasyonlar.filter((r) => r.tarih >= bugun() && benimMi(r)).sort((a, b) => a.tarih.localeCompare(b.tarih) || a.baslangic - b.baslangic)
      .map((r) => ({ ...r, alan: veri.alanlar.find((a) => a.id === r.alan_id)?.ad ?? '' })),
  };
});
rota('POST', '/api/rezervasyonlar', 'sakin,yonetici', ({ b, k }) => {
  modul('rezervasyon', k);
  const alan = bul('alanlar', Number(b.alan_id));
  const tarih = tarihDogrula(b.tarih, 'Tarih');
  if (tarih < bugun() || tarih > gunEkle(60)) throw new Hata('Bugünden en fazla 60 gün sonrasına rezervasyon yapılabilir');
  const bas = sayi(b.baslangic, 'Başlangıç', { min: alan.acilis, max: alan.kapanis - 1, tam: true });
  const bit = sayi(b.bitis, 'Bitiş', { min: bas + 1, max: Math.min(alan.kapanis, bas + 4), tam: true });
  if (veri.rezervasyonlar.some((r) => r.alan_id === alan.id && r.tarih === tarih && r.baslangic < bit && r.bitis > bas)) throw new Hata('Bu saat aralığı dolu');
  const notu = metin(b.notu, 'Not', { bos: true, max: 120 });
  islem(() => veri.rezervasyonlar.push({ id: yeniId('rezervasyonlar'), alan_id: alan.id, daire_id: k.daire_id, kullanici_id: k.id, tarih, baslangic: bas, bitis: bit, notu }));
  return { tamam: true };
});
rota('DELETE', '/api/rezervasyonlar/:id', '*', ({ id, k }) => {
  const r = bul('rezervasyonlar', id);
  if (k.rol !== 'yonetici' && r.kullanici_id !== k.id && !(k.daire_id && r.daire_id === k.daire_id)) throw new Hata('Bu rezervasyon size ait değil', 403);
  islem(() => { veri.rezervasyonlar = veri.rezervasyonlar.filter((x) => x.id !== id); });
  return { tamam: true };
});

// --- kargo ve ziyaretçi ---
rota('GET', '/api/kayitlar', '*', ({ k }) => {
  modul('kargo', k);
  const personel = k.rol !== 'sakin';
  return {
    personel,
    daireler: personel ? [...veri.daireler].sort(daireSirasi).map((d) => ({ id: d.id, blok: d.blok, no: d.no })) : [],
    kayitlar: veri.kayitlar.filter((y) => personel || y.daire_id === k.daire_id)
      .sort((a, b) => Number(a.teslim != null) - Number(b.teslim != null) || b.tarih.localeCompare(a.tarih)).slice(0, 120).map(daireli),
  };
});
rota('POST', '/api/kayitlar', 'yonetici,gorevli', ({ b }) => {
  if (!['kargo', 'ziyaretci'].includes(b.tur)) throw new Hata('Tür geçersiz');
  const d = bul('daireler', Number(b.daire_id));
  const aciklama = metin(b.aciklama, 'Açıklama', { max: 120 });
  // ziyaretçi sadece kayıt için, teslim alma yok
  islem(() => veri.kayitlar.push({ id: yeniId('kayitlar'), tur: b.tur, daire_id: d.id, aciklama, tarih: simdi(), teslim: b.tur === 'ziyaretci' ? simdi() : null }));
  return { tamam: true };
});
rota('POST', '/api/kayitlar/:id/teslim', '*', ({ id, k }) => {
  const y = bul('kayitlar', id);
  if (k.rol === 'sakin' && y.daire_id !== k.daire_id) throw new Hata('Bu kayıt size ait değil', 403);
  if (y.teslim == null) islem(() => { y.teslim = simdi(); });
  return { tamam: true };
});
rota('DELETE', '/api/kayitlar/:id', Y, ({ id }) => { islem(() => { veri.kayitlar = veri.kayitlar.filter((x) => x.id !== id); }); return { tamam: true }; });

// --- ayarlar ---
rota('PUT', '/api/ayarlar', Y, ({ b }) => {
  const a: any = { ...A() };
  const yazi = (anahtar: string, ad: string, max: number, bos = true) => { if (anahtar in b) a[anahtar] = metin(b[anahtar], ad, { bos, max }); };
  yazi('ad', 'Apartman adı', 60, false);
  yazi('adres', 'Adres', 200);
  yazi('yoneticiTelefon', 'Telefon', 20);
  yazi('bankaAdi', 'Banka adı', 60);
  yazi('hesapSahibi', 'Hesap sahibi', 80);
  yazi('iban', 'IBAN', 40);
  yazi('paraBirimi', 'Para birimi', 4, false);
  yazi('seoAciklama', 'Arama açıklaması', 160);
  if ('aidat' in b) a.aidat = sayi(b.aidat, 'Aidat tutarı', { max: 1e6 });
  if ('sonOdemeGunu' in b) a.sonOdemeGunu = sayi(b.sonOdemeGunu, 'Son ödeme günü', { min: 1, max: 31, tam: true });
  if ('gecikmeOrani' in b) a.gecikmeOrani = sayi(b.gecikmeOrani, 'Gecikme oranı', { max: 50 });
  if ('otomatikTahakkuk' in b) a.otomatikTahakkuk = !!b.otomatikTahakkuk;
  if ('aramadaGorunsun' in b) a.aramadaGorunsun = !!b.aramadaGorunsun;
  if ('renk' in b) {
    if (!/^#[0-9a-f]{6}$/i.test(b.renk)) throw new Hata('Renk geçersiz');
    a.renk = b.renk.toLowerCase();
  }
  if (b.moduller && typeof b.moduller === 'object')
    a.moduller = Object.fromEntries(Object.keys(VARSAYILAN.moduller).map((m) => [m, m in b.moduller ? !!b.moduller[m] : a.moduller[m]]));
  for (const [anahtar, ad] of [['giderKategorileri', 'Gider kategorileri'], ['gelirKategorileri', 'Gelir kategorileri'], ['talepKategorileri', 'Talep kategorileri']])
    if (anahtar in b) a[anahtar] = liste(b[anahtar], ad);
  islem(() => {
    ayarKaydet(a);
    // işaretlendiyse bu ayın ödenmemiş aidatlarını da yeni tutara çekiyoruz
    if (b.buAyiGuncelle) {
      const donem = bugun().slice(0, 7);
      const ozelsiz = new Set(veri.daireler.filter((d) => d.ozel_aidat == null).map((d) => d.id));
      veri.borclar.forEach((x) => {
        if (x.donem === donem && x.tur === 'aidat' && x.durum === 'odenmedi' && ozelsiz.has(x.daire_id)) Object.assign(x, { tutar: a.aidat, son_odeme: sonOdemeTarihi(donem, a) });
      });
    }
  });
  return { tamam: true };
});
// bina fotoğrafı (yüklenmediyse public/img/bina.jpg çıkıyor)
rota('PUT', '/api/ayarlar/foto', Y, ({ b }) => {
  const foto = gorsel(b.foto);
  if (!foto) throw new Hata('Fotoğraf seçin');
  islem(() => { veri.ek.binaFoto = foto; ayarKaydet({ ...A(), fotoSurum: (A().fotoSurum || 0) + 1 }); });
  return { tamam: true };
});
rota('DELETE', '/api/ayarlar/foto', Y, () => {
  islem(() => { delete veri.ek.binaFoto; ayarKaydet({ ...A(), fotoSurum: (A().fotoSurum || 0) + 1 }); });
  return { tamam: true };
});
rota('PUT', '/api/ayarlar/yapi', Y, ({ b }) => {
  const a = { ...A(), ...yapiDogrula(b) };
  return islem(() => {
    const r = yapiUygula(a);
    ayarKaydet(a);
    if (a.otomatikTahakkuk && r.eklenen) tahakkuk(bugun().slice(0, 7));
    return r;
  });
});

// --- whatsapp hatırlatma ---
rota('GET', '/api/hatirlatma', Y, ({ s }) => {
  const hedef = s.get('hedef') === 'herkes' ? 'herkes' : 'borclu';
  return { hedef, sablon: sablonOku(), varsayilan: SABLON_VARSAYILAN, ai: aiDurumu(), tonlar: Object.keys(TONLAR), yerTutucular: YER_TUTUCULAR, alicilar: hatirlatmaAlicilari(hedef) };
});
rota('POST', '/api/hatirlatma/ai', Y, async ({ b }) => ({ sablon: await aiSablonYaz(String(b.ton || 'nazik'), metin(b.ek, 'Ek istek', { bos: true, max: 300 })) }));
rota('PUT', '/api/hatirlatma/sablon', Y, ({ b }) => {
  const sablon = metin(b.sablon, 'Mesaj', { max: 1000 });
  islem(() => { veri.ek.hatirlatmaSablon = sablon; });
  return { tamam: true };
});
rota('POST', '/api/hatirlatma/gonderildi/:id', Y, ({ id }) => {
  bul('kullanicilar', id);
  islem(() => veri.hatirlatmalar.push({ id: yeniId('hatirlatmalar'), kullanici_id: id, donem: bugun().slice(0, 7), tarih: simdi() }));
  return { tamam: true };
});

// --- her şeyi sıfırla ---
rota('POST', '/api/sifirla', Y, ({ b, k, oturum }) => {
  if (oturum.asil_id) throw new Hata('Geçerli değil');
  if (String(b.onay ?? '').trim() !== A().ad) throw new Hata('Onay için apartman adını aynen yazın');
  if (!parolaDogru(k, b.parola)) throw new Hata('Parola hatalı');
  tumunuSil();
  return { tamam: true };
});

// ----------------- istekleri karşılayan kısım -----------------
function govdeOku(req: IncomingMessage): Promise<any> {
  return new Promise((coz, red) => {
    let boyut = 0; const parcalar: Buffer[] = [];
    req.on('data', (c: Buffer) => { boyut += c.length; if (boyut > 3e6) { red(new Hata('İstek çok büyük', 413)); req.destroy(); } else parcalar.push(c); });
    req.on('end', () => {
      if (!parcalar.length) return coz({});
      try { const j = JSON.parse(Buffer.concat(parcalar).toString('utf8')); coz(j && typeof j === 'object' ? j : {}); }
      catch { red(new Hata('İstek okunamadı')); }
    });
    req.on('error', red);
  });
}
export const GUVENLIK = { 'x-content-type-options': 'nosniff', 'referrer-policy': 'no-referrer' };

export async function apiIsle(req: IncomingMessage, res: ServerResponse, u: URL) {
  // api cevaplarında kişisel bilgi var, google bunları indekslemesin
  const yanit = (kod: number, v: unknown) => {
    res.writeHead(kod, { ...GUVENLIK, 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow' });
    res.end(JSON.stringify(v));
  };
  try {
    let es: RegExpExecArray | null = null, r: (typeof rotalar)[number] | undefined;
    for (const x of rotalar) if (x.metot === req.method && (es = x.re.exec(u.pathname))) { r = x; break; }
    if (!r || !es) throw new Hata('Bulunamadı', 404);
    const host = String(req.headers.host || 'localhost');
    if (req.method !== 'GET') {
      // başka sitelerden istek gelmesin diye origin ve json kontrolü
      const kaynak = req.headers.origin;
      if (kaynak && new URL(kaynak).host !== host) throw new Hata('Geçersiz kaynak', 403);
      if (!/^application\/json/.test(String(req.headers['content-type'] || ''))) throw new Hata('Geçersiz istek', 415);
    }
    const oturum = ayarlar() ? oturumBul(req, host) : null;
    const k = oturum ? kullaniciBul(oturum.kullanici_id) ?? null : null;
    if (r.roller !== null) {
      if (!k || !oturum) throw new Hata('Oturum açmanız gerekiyor', 401);
      if (r.roller !== '*' && !r.roller.split(',').includes(k.rol)) throw new Hata('Bu işlem için yetkiniz yok', 403);
    }
    const b = req.method === 'GET' ? {} : await govdeOku(req);
    yanit(200, await r.fn({ k: k!, oturum: oturum!, b, req, res, s: u.searchParams, id: es[1] ? Number(es[1]) : 0, host }));
  } catch (e) {
    if (!(e instanceof Hata)) console.error(e);
    yanit(e instanceof Hata ? e.kod : 500, { hata: e instanceof Hata ? e.message : 'Sunucu hatası' });
  }
}

// yönetici foto yüklediyse onu döndür, yoksa null
export function yuklenenFoto() {
  const m = veri.ek.binaFoto && /^data:(image\/(?:jpeg|png|webp));base64,(.+)$/.exec(veri.ek.binaFoto);
  return m ? { tur: m[1], icerik: Buffer.from(m[2], 'base64') } : null;
}
export { donemAdi };
