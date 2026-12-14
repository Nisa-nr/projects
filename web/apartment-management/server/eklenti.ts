// vite eklentisi: api, ana sayfa (seo), bina fotoğrafı, robots.txt ve sitemap burada
// ayrı bir sunucu yazmadık, hepsi npx vite ile birlikte açılıyor
import fs from 'node:fs';
import path from 'node:path';
import type { Plugin, ViteDevServer } from 'vite';
import { apiIsle, GUVENLIK, yuklenenFoto } from './api.ts';
import { robotsTxt, seoBasligi, seoIcerik, siteHaritasi } from './seo.ts';
import { VERI_YOLU } from './depo.ts';

export function apiEklentisi(): Plugin {
  return {
    name: 'apartman-api',
    configureServer(server: ViteDevServer) {
      server.middlewares.use(async (req, res, next) => {
        const u = new URL(req.url || '/', 'http://x');
        try {
          if (u.pathname.startsWith('/api/')) return await apiIsle(req, res, u);
          if (req.method !== 'GET' && req.method !== 'HEAD') return next();
          if (u.pathname === '/' || u.pathname === '/index.html') {
            // ana sayfaya seo etiketlerini koyup vite e veriyoruz
            const sablon = fs.readFileSync(path.resolve(server.config.root, 'index.html'), 'utf8');
            const html = await server.transformIndexHtml(req.url || '/', sablon.replace('<!--SEO-->', seoBasligi(req)).replace('<!--ICERIK-->', seoIcerik()));
            res.writeHead(200, { ...GUVENLIK, 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-cache' });
            return res.end(html);
          }
          if (u.pathname === '/bina-foto') {
            const foto = yuklenenFoto();
            const [tur, icerik] = foto ? [foto.tur, foto.icerik] : ['image/jpeg', fs.readFileSync(path.resolve(server.config.root, 'public/img/bina.jpg'))];
            res.writeHead(200, { 'content-type': tur, 'cache-control': 'public, max-age=86400' });
            return res.end(icerik);
          }
          if (u.pathname === '/robots.txt') { res.writeHead(200, { 'content-type': 'text/plain; charset=utf-8' }); return res.end(robotsTxt(req)); }
          if (u.pathname === '/sitemap.xml') { res.writeHead(200, { 'content-type': 'application/xml; charset=utf-8' }); return res.end(siteHaritasi(req)); }
          if (u.pathname === '/favicon.ico') { req.url = '/img/ikon.svg'; }
          next();
        } catch (e) {
          next(e);
        }
      });
      // terminalde veri dosyasının yerini yazdır
      server.httpServer?.once('listening', () => {
        setTimeout(() => server.config.logger.info(`\n  Veriler: ${VERI_YOLU}\n  Kapatmak için: Ctrl + C\n`), 50);
      });
    },
  };
}
