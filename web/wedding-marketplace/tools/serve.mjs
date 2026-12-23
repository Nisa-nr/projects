/* Site ve API: http://localhost:4173. Kayıtlar db/ayrica.db dosyasında durur. Yalnızca bu bilgisayardan açılır.
   Aynı ağdaki telefondan bakmak için HOST=0.0.0.0 ile başlat (orada bağlantı şifreli olmadığından yalnızca örnek hesaplar çalışır). */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { readFileSync } from 'node:fs';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const DIST = fileURLToPath(new URL('../dist', import.meta.url));
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain' };
/* frame-ancestors yalnızca başlıkla verilebilir: site başka bir sayfanın içine gömülemez. */
const SAFE = { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'", 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()', 'cross-origin-resource-policy': 'same-origin' };

/* Sunucudan açılan sayfada işletme listesi ve hesaplar veritabanından gelir. Dosyadan açılan sayfa değişmez, tarayıcı deposuyla çalışır. */
export const withDb = html => [['<script src="js/samples.js"></script>', '<script src="api/v1/catalog.js"></script>'], ['<script src="js/account.js"></script>', '<script src="js/db.js"></script>'], ["script-src 'self';", "script-src 'self'; connect-src 'self';"]]
  .reduce((s, [a, b]) => { if (s.split(a).length !== 2) throw new Error(`index.html içinde bulunamadı: ${a}`); return s.replace(a, b); }, html);

export const start = async ({ file, port = 4173, host = 'localhost', dist = DIST } = {}) => {
  const { open } = await import('../server/database.mjs'), { createApi, hostOk } = await import('../server/api.mjs');
  const home = withDb(readFileSync(join(dist, 'index.html'), 'utf8')), db = open(file), api = createApi(db);
  const server = createServer(async (q, r) => {
    for (const k in SAFE) r.setHeader(k, SAFE[k]);
    const send = (code, type, body, more) => { r.writeHead(code, { 'content-type': type + '; charset=utf-8', ...more }); r.end(q.method === 'HEAD' ? undefined : body); };
    if (!hostOk(q.headers.host)) return send(421, 'text/plain', 'Bu adres bu sunucuya ait değil');
    let url; try { url = new URL(q.url, 'http://x'); } catch { return send(400, 'text/plain', 'Geçersiz adres'); }
    if (url.pathname.startsWith('/api/')) return api(q, r, url);
    if (q.method !== 'GET' && q.method !== 'HEAD') return send(405, 'text/plain', 'Desteklenmeyen istek', { allow: 'GET, HEAD' });
    if (url.pathname === '/' || url.pathname === '/index.html') return send(200, 'text/html', home, { 'cache-control': 'no-cache' });
    try {
      let p = normalize(join(dist, decodeURIComponent(url.pathname)));
      if (p !== dist && !p.startsWith(dist + sep)) throw 0;
      if (!extname(p)) p = join(p, 'index.html');
      send(200, T[extname(p)] || 'application/octet-stream', await readFile(p));
    } catch { send(404, 'text/plain', 'Sayfa bulunamadı'); }
  });
  await new Promise((ok, no) => server.once('error', no).listen(port, host, ok));
  return { db, server, port: server.address().port, stop: () => new Promise(ok => { server.close(() => { db.close(); ok(); }); server.closeAllConnections(); }) };
};

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [M, m] = process.versions.node.split('.').map(Number);
  if (M < 22 || M === 22 && m < 13) { console.error(`Veritabanı için Node.js 22.13 veya yenisi gerekir, sende ${process.version} var. https://nodejs.org`); process.exit(1); }
  try {
    const s = await start({ port: Number(process.env.PORT) || 4173, host: process.env.HOST || 'localhost' }); console.log(`Site hazır: http://localhost:${s.port}\nDurdurmak için Ctrl + C`);
    for (const x of ['SIGINT', 'SIGTERM']) process.on(x, () => s.stop().then(() => process.exit(0)));
  } catch (e) { console.error(e.code === 'EADDRINUSE' ? 'Site zaten açık veya 4173 numaralı kapı dolu. Öbür pencereyi kapatıp tekrar dene.' : e.message); process.exit(1); }
}
