import React from 'react';
import { 
  Sparkles, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  MessageCircle, 
  Phone, 
  MapPin, 
  Heart,
  Award
} from 'lucide-react';
import { CATEGORIES } from '../data/products';
import { CategorySlug } from '../types';
import { useCart } from '../context/CartContext';
import { CheriBebeLogo } from './CheriBebeLogo';

interface FooterProps {
  onSelectCategory: (cat: CategorySlug) => void;
  onOpenSizeGuide: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenSizeGuide,
}) => {
  const { whatsappPhoneNumber } = useCart();

  return (
    <footer className="bg-slate-900 text-white pt-12 pb-24 md:pb-12 border-t border-slate-800">
      {/* Güven rozetleri */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-6 rounded-3xl bg-slate-800/60 border border-slate-700/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">%100 GOTS Organik</h4>
              <p className="text-[11px] text-slate-400">Pestisit ve toksin içermez</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">Antialerjik Tasarım</h4>
              <p className="text-[11px] text-slate-400">Nikel içermeyen çıtçıtlar</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-sky-500/20 text-sky-400 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">500 TL Üzeri Kargo Bedava</h4>
              <p className="text-[11px] text-slate-400">Aynı gün hızlı gönderim</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0">
              <RotateCcw className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-xs sm:text-sm text-white">14 Gün Kolay İade</h4>
              <p className="text-[11px] text-slate-400">Memnuniyet garantisi</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alt bilgi bağlantıları */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-10 border-b border-slate-800">
          {/* Marka tanıtımı */}
          <div className="md:col-span-1">
            <div className="mb-3">
              <CheriBebeLogo size="md" variant="light" />
            </div>
            <p className="text-xs text-slate-300 leading-relaxed mb-4">
              Bebeklerimizin ve çocuklarımızın narin ciltleri için özenle dokunmuş, %100 doğal organik pamuk ve keten kiraz şekerleri koleksiyonu.
            </p>
            <div className="flex items-center gap-2">
              <a
                href={`https://wa.me/${whatsappPhoneNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#65001E] hover:bg-[#8b0029] text-white text-xs font-bubbly font-bold transition-colors border border-[#FFBACF]"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp Sipariş Hattı 🍒</span>
              </a>
            </div>
          </div>

          {/* Kategoriler */}
          <div>
            <h4 className="font-bold text-xs tracking-wider uppercase text-amber-400 mb-3">
              Kategoriler
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {CATEGORIES.slice(1).map((cat) => (
                <li key={cat.id}>
                  <button
                    onClick={() => onSelectCategory(cat.slug as CategorySlug)}
                    className="hover:text-white transition-colors cursor-pointer"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Ebeveyn rehberi bağlantıları */}
          <div>
            <h4 className="font-bold text-xs tracking-wider uppercase text-amber-400 mb-3">
              Ebeveyn Rehberi
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <a href="#sss-ve-rehber" className="hover:text-white transition-colors">
                  Bebek montu nasıl seçilir?
                </a>
              </li>
              <li>
                <a href="#sss-ve-rehber" className="hover:text-white transition-colors">
                  Organik pamuk kumaşın faydaları
                </a>
              </li>
              <li>
                <a href="#sss-ve-rehber" className="hover:text-white transition-colors">
                  En rahat çocuk tişörtleri
                </a>
              </li>
              <li>
                <button onClick={onOpenSizeGuide} className="hover:text-white transition-colors text-left cursor-pointer">
                  Boy-Kilo Beden Hesaplama Tablosu
                </button>
              </li>
            </ul>
          </div>

          {/* İletişim bilgileri */}
          <div>
            <h4 className="font-bold text-xs tracking-wider uppercase text-amber-400 mb-3">
              İletişim & Sipariş
            </h4>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>Moda Cad. No: 42/B, Kadıköy, İstanbul</span>
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>WhatsApp: +{whatsappPhoneNumber}</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                <span>Haftanın 7 Günü 09:00 - 22:00</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Telif yazısı */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-3">
          <p>© {new Date().getFullYear()} Cheri Bebe Tüm hakları saklıdır.</p>
          <p className="flex items-center gap-1">
            Özenle dokundu, minik kalpler için tasarlandı <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          </p>
        </div>
      </div>
    </footer>
  );
};
