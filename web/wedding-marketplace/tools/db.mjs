/* npm run db: veritabanını (yoksa kurar) özetler. npm run db:reset: siler ve örnek verilerle yeniden kurar.
   npm run db -- "SELECT ...": tek bir sorgu çalıştırır, yalnızca okuma. */
import { open, reset, exists, FILE } from '../server/database.mjs';
const sql = process.argv.slice(2).find(x => !x.startsWith('--'));
try {
  if (process.argv.includes('--reset')) { reset(); console.log('Eski veritabanı silindi.'); }
  const fresh = !exists(), db = open(); if (fresh) console.log('Veritabanı kuruldu, örnek veriler yazıldı.');
  if (sql) { db.raw.exec('PRAGMA query_only = ON'); console.table(db.raw.prepare(sql).all().slice(0, 200)); }
  else {
    console.log(FILE); console.table(Object.fromEntries(db.all("SELECT name FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY rowid").map(({ name }) => [name, { satır: db.get(`SELECT count(*) AS n FROM "${name}"`).n }])));
    const bad = db.all('PRAGMA foreign_key_check').length, ok = db.get('PRAGMA integrity_check').integrity_check === 'ok' && !bad; console.log(ok ? 'Bütünlük denetimi: sorun yok' : 'Bütünlük denetimi: SORUN VAR');
  }
  db.close();
} catch (e) { console.error(['EBUSY', 'EPERM'].includes(e.code) ? 'Dosya kullanımda. Önce siteyi (npm start penceresi) ve veritabanını açan programı kapat.' : e.message); process.exit(1); }
