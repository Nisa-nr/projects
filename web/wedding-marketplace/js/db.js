/* Sunucudan açılan sayfada account.js yerine yüklenir (tools/serve.mjs). Aynı adları verir ama hesap, istek, takvim ve plan
   tarayıcıda değil veritabanındadır; kuralları sunucu uygular, bu dosya yalnızca sorar ve son durumu alır. */
{
  const A = globalThis.AY, { fail } = A.rules; let me = null, back = null, next = null, seen = '', last = 0; const listed = new Map();
  const call = async (method, path, body, as, more) => {
    let r, x; try { r = await fetch(A.API + path, { method, cache: 'no-store', ...(method === 'GET' ? {} : { body: JSON.stringify(body || {}) }), headers: { 'content-type': 'application/json', ...(as === undefined ? {} : { 'x-account': as }), ...more?.headers }, keepalive: more?.keepalive }); x = await r.json(); }
    catch { fail('', 'Sunucuya ulaşılamıyor. npm start penceresi açık mı?'); }
    if (x.state && x.state.at >= last) { // geç gelen eski yanıt yenisinin üstüne yazmaz
      const { at, ...s } = x.state, now = JSON.stringify(s); last = at; me = s.me; back = s.back; if (now !== seen) { seen = now; next = s; }
    }
    return r.ok ? x : fail(x.field || '', x.error);
  };
  /* Kayıtlı işletmeler listeye girer, bilgisi değişen yenilenir, silinen çıkar. */
  const take = () => {
    const s = next; next = null; if (!s) return null; const now = new Map(s.vendors.map(v => [v.id, JSON.stringify(v)]));
    for (const id of listed.keys()) if (!now.has(id)) { A.dropVendor(id); listed.delete(id); }
    for (const v of s.vendors) if (listed.get(v.id) !== now.get(v.id)) { A.setVendor(v); listed.set(v.id, now.get(v.id)); } return s;
  };
  /* Parola yalnızca bu bilgisayardaki sunucuya veya https ile gider. */
  const safe = () => globalThis.isSecureContext || fail('', 'Bu bağlantı şifreli değil, parola güvenle gönderilemez. Örnek hesapla deneyebilirsin.');
  const open = path => async d => { safe(); await call('POST', path, d); return me.id; };
  A.db = { call, take, load: active => call('GET', 'me', null, undefined, active ? { headers: { 'x-active': '1' } } : {}) };
  A.acc = {
    MIN: A.rules.MIN, get: id => [me, back].find(u => u?.id === id) || null, ownerOf: id => listed.has(id), sync: () => false,
    register: open('auth/register'), login: open('auth/login'), update: (id, d) => call('PATCH', 'me', d, id),
    secure: async (id, d) => { safe(); await call('PUT', 'me/login', d, id); }, remove: async (id, pass) => { safe(); await call('DELETE', 'me', { pass }, id); },
  };
}
