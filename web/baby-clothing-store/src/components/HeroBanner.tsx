import React from 'react';
import { ArrowRight, MessageCircle, ShieldCheck, Heart, Sparkles, Smile } from 'lucide-react';
import { CategorySlug } from '../types';
import { useCart } from '../context/CartContext';
import { CheriBebeLogo } from './CheriBebeLogo';

interface HeroBannerProps {
  onSelectCategory: (cat: CategorySlug) => void;
  onOpenSizeGuide: () => void;
  onSelectGender: (gender: 'tumu' | 'kiz' | 'erkek' | 'unisex') => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ 
  onSelectCategory, 
  onOpenSizeGuide,
  onSelectGender 
}) => {
  const { whatsappPhoneNumber } = useCart();

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-[#FFE9EC] via-[#FFF5F7] to-[#fbfbf9] pt-6 pb-12 sm:pb-16 border-b-2 border-[#FFBACF]/40">
      {/* Arka plandaki süs balonları ve emojiler */}
      <div className="absolute top-2 right-12 w-64 h-64 bg-[#FFBACF]/30 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-10 left-10 w-72 h-72 bg-[#FFE9EC] rounded-full blur-2xl pointer-events-none" />
      <div className="absolute top-20 left-1/3 text-3xl opacity-30 select-none pointer-events-none animate-pulse">🍒</div>
      <div className="absolute bottom-10 right-1/4 text-2xl opacity-30 select-none pointer-events-none">🍭</div>
      <div className="absolute top-1/2 right-10 text-3xl opacity-20 select-none pointer-events-none">🧸</div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Sol taraf: yazılar */}
          <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
            {/* Üstteki küçük etiket */}
            <div className="inline-flex items-center gap-2 bg-white text-[#65001E] px-4 py-1.5 rounded-full text-xs font-bubbly font-bold border-2 border-[#FFBACF] shadow-sm">
              <span className="text-base">🍒</span>
              <span>CHERİ BEBE • GOTS Sertifikalı Şeker Bebek & Çocuk Butiği</span>
            </div>

            {/* Ana başlık */}
            <h1 className="text-3xl sm:text-5xl md:text-6xl font-bubbly font-black text-[#65001E] tracking-tight leading-tight">
              Şeker Kadar Tatlı, <br />
              <span className="text-[#B05D76]">Bulut Kadar</span> Yumuşak! 🍒
            </h1>

            {/* Alt başlık */}
            <p className="text-sm sm:text-base text-[#2B2B2B] max-w-xl mx-auto lg:mx-0 leading-relaxed font-medium">
              Bebekler ve minik kahramanlar için %100 organik pamuklu tulumlar, sıcacık teddy montlar ve rahat takımlar. 
              Kız ve erkek çocuklar için en tatlı renkleri keşfedin, sepetinizi WhatsApp üzerinden anında onaylayın.
            </p>

            {/* Hızlı filtre butonları */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-2.5 pt-1">
              <button
                onClick={() => onSelectGender('kiz')}
                className="bg-[#FFE9EC] hover:bg-[#FFBACF] text-[#65001E] border-2 border-[#FFBACF] font-bubbly font-bold px-4 py-2.5 rounded-2xl text-xs sm:text-sm flex items-center gap-2 active-press cursor-pointer transition-all shadow-xs"
              >
                <span>👧 Kız Çocuk Koleksiyonu</span>
              </button>

              <button
                onClick={() => onSelectGender('erkek')}
                className="bg-sky-50 hover:bg-sky-100 text-sky-950 border-2 border-sky-200 font-bubbly font-bold px-4 py-2.5 rounded-2xl text-xs sm:text-sm flex items-center gap-2 active-press cursor-pointer transition-all shadow-xs"
              >
                <span>👦 Erkek Çocuk Koleksiyonu</span>
              </button>

              <button
                onClick={() => onSelectCategory('mont-kaban')}
                className="bg-[#65001E] hover:bg-[#8b0029] text-white font-bubbly font-bold px-5 py-2.5 rounded-2xl text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-[#65001E]/25 active-press cursor-pointer transition-all"
              >
                <span>🧸 Kışlık Montlar</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Kısa özellikler */}
            <div className="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-slate-700">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#65001E]">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>%100 Organik GOTS Pamuk</span>
              </div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#B05D76]">
                <Heart className="w-4 h-4 text-rose-500 fill-rose-500" />
                <span>Hassas Ten Dostu</span>
              </div>
              <div 
                className="flex items-center gap-1.5 text-xs font-bold text-[#65001E] cursor-pointer hover:underline"
                onClick={onOpenSizeGuide}
              >
                <span>📏 Boy-Kilo Beden Rehberi</span>
              </div>
            </div>
          </div>

          {/* Sağ taraf: büyük görsel ve üstündeki kartlar */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm sm:max-w-md">
              {/* Ana görsel */}
              <div className="aspect-4/5 rounded-3xl overflow-hidden shadow-2xl border-4 border-white bg-[#FFE9EC]">
                <img
                  src="https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=800&q=80"
                  alt="Cheri Bebe Şeker Bebek ve Çocuk Giyim Koleksiyonu"
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Sağ üstte zıplayan logo kartı */}
              <div className="absolute -top-4 -right-3 bg-white p-2.5 rounded-3xl shadow-xl border-2 border-[#FFBACF] flex items-center gap-2 animate-bounce">
                <CheriBebeLogo size="sm" showText={false} variant="burgundy" />
                <div className="pr-1 text-left">
                  <span className="block text-[11px] font-bubbly font-black text-[#65001E]">CHERİ BEBE</span>
                  <span className="block text-[9px] font-bold text-[#B05D76] -mt-0.5">%100 Şeker Şıklık 🍒</span>
                </div>
              </div>

              {/* Sol alttaki müşteri yorumu kartı */}
              <div className="absolute -bottom-5 -left-4 sm:-left-6 bg-white/95 backdrop-blur-md p-3.5 rounded-2xl shadow-xl border-2 border-[#FFE9EC] max-w-[230px]">
                <div className="flex items-center gap-1 text-[#65001E] font-bubbly text-xs mb-1">
                  {'★★★★★'} <span className="text-[10px] text-slate-500 font-bold ml-1">5.0</span>
                </div>
                <p className="text-[11px] font-bubbly font-bold text-[#2B2B2B] leading-snug">
                  "Kızımın en sevdiği tulum oldu, kumaşı pamuk şeker gibi!"
                </p>
                <span className="text-[10px] text-[#B05D76] font-bold mt-1 block">Zeynep B. • Anne Onaylı</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
