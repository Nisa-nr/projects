// giriş ve kurulum ekranının ortak tasarımı (solda foto, sağda form)
import type { ReactNode } from 'react';
import { binaFotoAdresi } from '../lib/temel';
import { Ikon } from './ortak';

export function KapiEkrani({ baslik, metin, foto, children, ek }: { baslik: string; metin: string; foto?: boolean; children: ReactNode; ek?: ReactNode }) {
  return (
    <div className="kapi-ekrani">
      <header className="sol">
        {foto && <img className="sol-foto" src={binaFotoAdresi()} alt={`${baslik} dış cephe görünümü`} onError={(e) => e.currentTarget.remove()} />}
        <div className="marka kapi-marka">
          <span className="marka-ikon"><Ikon ad="bina" /></span>
          <div><strong>Apartman Yönetim</strong><span>Aidat · Kasa · Arıza · Duyuru</span></div>
        </div>
        <div className="sol-metin"><h1>{baslik}</h1><p>{metin}</p></div>
      </header>
      <main className="sag">
        <div className="kapi-kart">{children}</div>
        {ek}
      </main>
    </div>
  );
}
