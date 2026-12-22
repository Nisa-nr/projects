/* Bağımlılıksız önizleme sunucusu: http://localhost:4173. Yalnızca bu bilgisayardan açılır.
   Aynı ağdaki telefondan bakmak için: HOST=0.0.0.0 npm start (kayıt ve giriş https ister, orada örnek hesaplar çalışır). */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIST = fileURLToPath(new URL('../dist', import.meta.url)), PORT = process.env.PORT || 4173, HOST = process.env.HOST || 'localhost';
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.xml': 'application/xml', '.txt': 'text/plain' };
/* Yayındaki sunucuda da bulunması gereken başlıklar. frame-ancestors yalnızca başlıkla verilebilir: site başka bir sayfanın içine gömülemez. */
const SAFE = { 'x-content-type-options': 'nosniff', 'x-frame-options': 'DENY', 'content-security-policy': "frame-ancestors 'none'", 'referrer-policy': 'strict-origin-when-cross-origin', 'permissions-policy': 'camera=(), microphone=(), geolocation=()' };
createServer(async (q, r) => {
  const send = (code, type, body, more) => { r.writeHead(code, { ...SAFE, 'content-type': type + '; charset=utf-8', ...more }); r.end(q.method === 'HEAD' ? undefined : body); };
  if (q.method !== 'GET' && q.method !== 'HEAD') return send(405, 'text/plain', 'Desteklenmeyen istek', { allow: 'GET, HEAD' });
  try {
    let p = normalize(join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (p !== DIST && !p.startsWith(DIST + sep)) throw 0;
    if (!extname(p)) p = join(p, 'index.html');
    send(200, T[extname(p)] || 'application/octet-stream', await readFile(p));
  } catch { send(404, 'text/plain', 'Sayfa bulunamadı'); }
}).listen(PORT, HOST, () => console.log(`http://localhost:${PORT}`));
