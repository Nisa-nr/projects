/* Bağımlılıksız önizleme sunucusu: http://localhost:4173 */
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { join, extname, normalize, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
const DIST = fileURLToPath(new URL('../dist', import.meta.url)), PORT = process.env.PORT || 4173;
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.xml': 'application/xml', '.txt': 'text/plain' };
createServer(async (q, r) => {
  try {
    let p = normalize(join(DIST, decodeURIComponent(new URL(q.url, 'http://x').pathname)));
    if (p !== DIST && !p.startsWith(DIST + sep)) throw 0;
    if (!extname(p)) p = join(p, 'index.html');
    const b = await readFile(p); r.writeHead(200, { 'content-type': (T[extname(p)] || 'application/octet-stream') + '; charset=utf-8' }); r.end(b);
  } catch { r.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }); r.end('Sayfa bulunamadı'); }
}).listen(PORT, () => console.log(`http://localhost:${PORT}`));
