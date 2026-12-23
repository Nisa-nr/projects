/* Parola, oturum ve deneme sınırı. Parola scrypt ile özetlenir; oturum anahtarı yalnızca çerezde durur, veritabanına özeti yazılır. */
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { A } from './database.mjs';
const { fail } = A.rules, IDLE = 72e5, LONGEST = 864e5, NAME = 'ayrica_oturum', [LOG, R, P] = [17, 8, 1]; // 2 saat işlemsiz, en çok 24 saat
const sha = s => createHash('sha256').update(s).digest('hex');

const derive = (pass, salt) => new Promise((ok, no) => scrypt(String(pass ?? '').slice(0, 200).normalize('NFKC'), salt, 32, { N: 2 ** LOG, r: R, p: P, maxmem: 2 ** 28 }, (e, k) => e ? no(e) : ok(k)));
export const seal = async pass => { const salt = randomBytes(16); return ['scrypt', LOG, R, P, salt.toString('base64'), (await derive(pass, salt)).toString('base64')].join('$'); };
/* Hesap yoksa da aynı süre harcanır: yanıt süresi hesabın varlığını ele vermez. */
export const verify = async (pass, stored) => {
  const [, , , , salt, hash] = (stored || `scrypt$$$$${'A'.repeat(22)}==$${'A'.repeat(43)}=`).split('$'), key = await derive(pass, Buffer.from(salt, 'base64'));
  return timingSafeEqual(key, Buffer.from(hash, 'base64')) && !!stored;
};

/* Her özet 128 MB bellek ister: sırayla hesaplanır, sıra uzarsa yeni istek geri çevrilir. */
let line = Promise.resolve(), waiting = 0;
export const turn = fn => {
  if (waiting >= 20) fail('wait', 'Şu anda çok fazla giriş isteği var. Biraz sonra tekrar dene.');
  waiting++; const run = line.then(fn); line = run.catch(() => {}).then(() => { waiting--; }); return run;
};

/* free hatadan sonra bekleme 30 saniyeden başlar, her hatada ikiye katlanır, en çok 15 dakika. */
const wait = (n, free) => n < free ? 0 : Math.min(900, 30 * 2 ** (n - free)) * 1000;
export const limiter = db => ({
  check: (...keys) => {
    const now = Date.now(); db.run('DELETE FROM login_attempts WHERE last_at < ?', now - 864e5);
    for (const [key, free] of keys) { const r = db.get('SELECT fails, last_at FROM login_attempts WHERE key = ?', sha(key)), left = r ? Math.ceil((r.last_at + wait(r.fails, free) - now) / 1000) : 0; if (left > 0) fail('wait', `Çok fazla hatalı deneme oldu. ${left < 90 ? `${left} saniye` : `${Math.ceil(left / 60)} dakika`} sonra tekrar dene.`); }
  },
  count: (...keys) => { for (const [key] of keys) db.run('INSERT INTO login_attempts VALUES (?, 1, ?) ON CONFLICT (key) DO UPDATE SET fails = fails + 1, last_at = excluded.last_at', sha(key), Date.now()); },
  clear: key => db.run('DELETE FROM login_attempts WHERE key = ?', sha(key)),
});

const token = req => (req.headers.cookie || '').split(';').map(x => x.trim().split('=')).find(x => x[0] === NAME)?.[1] || '';
export const sessions = db => {
  const cookie = (v, age) => `${NAME}=${v}; Path=/; HttpOnly; SameSite=Strict${age === undefined ? '' : `; Max-Age=${age}`}`;
  const end = (req, res) => { db.run('DELETE FROM sessions WHERE token_hash = ?', sha(token(req))); res.setHeader('set-cookie', cookie('', 0)); };
  return {
    end,
    /* Her girişte yeni anahtar üretilir, eskisi silinir. */
    start: (req, res, { user = null, vendor = null, back = null }) => {
      const t = randomBytes(32).toString('base64url'), now = Date.now(); end(req, res); db.run('DELETE FROM sessions WHERE last_seen_at < ? OR created_at < ?', now - IDLE, now - LONGEST);
      db.run('INSERT INTO sessions VALUES (?, ?, ?, ?, ?, ?)', sha(t), user, vendor, back, now, now); res.setHeader('set-cookie', cookie(t)); return find(db, sha(t));
    },
    /* active: kişi gerçekten bir şey yaptıysa süre uzar, sayfanın kendi yoklaması uzatmaz */
    read: (req, active) => {
      const t = token(req); if (!t) return null; const h = sha(t), now = Date.now(), s = db.get('SELECT created_at, last_seen_at FROM sessions WHERE token_hash = ?', h); if (!s) return null;
      if (s.last_seen_at < now - IDLE || s.created_at < now - LONGEST) { db.run('DELETE FROM sessions WHERE token_hash = ?', h); return null; }
      if (active && s.last_seen_at < now - 3e4) db.run('UPDATE sessions SET last_seen_at = ? WHERE token_hash = ?', now, h); return find(db, h);
    },
    /* Parola değişince o hesabın bütün oturumları kapanır. */
    endAll: user => db.run('DELETE FROM sessions WHERE user_id = ? OR back_user_id = ?', user, user),
  };
};
const person = u => u && { id: u.id, role: u.role, name: u.name, email: u.email };
/* İsteği yapan: { id, role, name, email, vendor, demo, back } */
const find = (db, h) => {
  const s = db.get('SELECT * FROM sessions WHERE token_hash = ?', h), one = id => person(db.get('SELECT id, role, name, email FROM users WHERE id = ?', id)); if (!s) return null;
  if (s.demo_vendor_id) { const v = db.get('SELECT id, name FROM vendors WHERE id = ? AND owner_id IS NULL', s.demo_vendor_id); return v ? { id: `ornek:${v.id}`, role: 'isletme', name: v.name, email: '', vendor: v.id, demo: true, back: s.back_user_id ? one(s.back_user_id) : null } : null; }
  const u = one(s.user_id), v = u.role === 'isletme' ? db.get('SELECT id FROM vendors WHERE owner_id = ?', u.id) : null; return { ...u, vendor: v?.id, demo: u.id === 'ornek', back: null };
};
