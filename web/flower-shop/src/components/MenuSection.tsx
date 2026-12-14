import React, { useState } from 'react';
import { MessageCircle, Heart, Eye, Sparkles, Check, ArrowRight } from 'lucide-react';
import { MENU_COLLECTIONS, MENU_PRODUCTS, MenuItem } from '../data/menuData';

interface MenuSectionProps {
  onSelectItem: (item: MenuItem) => void;
  onOpenWhatsApp: (productName: string, variant?: string, price?: number) => void;
}

export const MenuSection: React.FC<MenuSectionProps> = ({
  onSelectItem,
  onOpenWhatsApp,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'sonsuz-ask-kutusu': true,
    'ozel-soz-isteme-cicegi': true,
    'masal-gibi-pastel': true,
  });

  const toggleFav = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredProducts =
    activeCategory === 'all'
      ? MENU_PRODUCTS
      : MENU_PRODUCTS.filter((item) => item.category === activeCategory);

  return (
    <section id="menu" className="py-24 bg-[#140205] text-[#FFF5F5] border-t border-[#740E20]/30 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
            <span>Koleksiyon Menüsü</span>
            <span aria-hidden="true">·</span>
            <span>Özel Tasarımlar</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl text-[#FFF5F5] font-normal tracking-tight">
            Seçkin Çiçek Koleksiyonları
          </h2>

          <p className="font-sans text-xs sm:text-sm text-[#F6E4E7]/80 leading-relaxed">
            Tutkulu kırmızı güllerden masalsı pastel şakayıklara, söz &amp; isteme VIP aranjmanlarından solmayan güllere kadar Kütahya'nın en özel çiçek kataloğu.
          </p>
        </div>

        {/* Button*/}
        <div className="flex items-center justify-center gap-2 flex-wrap pb-2">
          <button
            onClick={() => setActiveCategory('all')}
            className={`px-4 py-2 rounded-full text-xs font-sans transition-all cursor-pointer whitespace-nowrap ${
              activeCategory === 'all'
                ? 'bg-[#9E152C] text-white shadow-lg border border-[#C52641]/50 font-medium'
                : 'bg-[#280409] text-[#DCB3B9] hover:text-white border border-[#740E20]/40 hover:bg-[#3E0711]'
            }`}
          >
            Tüm Koleksiyonlar ({MENU_PRODUCTS.length})
          </button>

          {MENU_COLLECTIONS.map((col) => (
            <button
              key={col.id}
              onClick={() => setActiveCategory(col.id)}
              className={`px-4 py-2 rounded-full text-xs font-sans transition-all cursor-pointer whitespace-nowrap ${
                activeCategory === col.id
                  ? 'bg-[#9E152C] text-white shadow-lg border border-[#C52641]/50 font-medium'
                  : 'bg-[#280409] text-[#DCB3B9] hover:text-white border border-[#740E20]/40 hover:bg-[#3E0711]'
              }`}
            >
              {col.title}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredProducts.map((item) => (
            <div
              key={item.id}
              onClick={() => onSelectItem(item)}
              className="group bg-[#280409] border border-[#740E20]/40 hover:border-[#DCB3B9]/50 rounded-xl overflow-hidden transition-all duration-300 flex flex-col justify-between shadow-md hover:shadow-2xl cursor-pointer"
            >
              <div className="relative aspect-4/3 w-full overflow-hidden bg-[#140205]">
                <img
                  src={item.image}
                  alt={item.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-[center_35%] group-hover:scale-105 transition-transform duration-700 filter brightness-95 group-hover:brightness-105"
                />
                
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-80" />

                {item.badge && (
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-2.5 py-1 rounded-sm bg-[#9E152C] text-white shadow-md">
                      {item.badge}
                    </span>
                  </div>
                )}

                <button
                  onClick={(e) => toggleFav(item.id, e)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-black/50 hover:bg-black/80 text-white backdrop-blur-sm transition-all cursor-pointer"
                  aria-label="Favorilere ekle"
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      favorites[item.id]
                        ? 'fill-[#C52641] text-[#C52641]'
                        : 'text-white/80 hover:text-white'
                    }`}
                  />
                </button>

                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs font-sans text-[#DCB3B9]">
                  <span className="text-[10px] uppercase tracking-widest text-[#D1A354] font-medium">
                    {item.categoryTitle}
                  </span>
                  {item.recommendedFor && (
                    <span className="text-[10px] text-[#F6E4E7]/70 hidden sm:inline">
                      {item.recommendedFor}
                    </span>
                  )}
                </div>
              </div>

              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-2xl text-[#FFF5F5] group-hover:text-[#F6E4E7] transition-colors leading-snug">
                      {item.name}
                    </h3>
                  </div>

                  <div className="font-mono text-base font-semibold text-[#D1A354] tabular-nums">
                    {item.priceDisplay}
                  </div>

                  <p className="font-sans text-xs text-[#DCB3B9]/80 font-medium">
                    {item.subtitle}
                  </p>

                  <p className="font-sans text-xs text-[#F6E4E7]/70 leading-relaxed line-clamp-3 pt-1">
                    {item.content}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#740E20]/30 flex items-center gap-3">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenWhatsApp(item.name, item.variants[0]?.label, item.minPrice);
                    }}
                    className="flex-1 py-2.5 px-4 rounded-full bg-[#140205] hover:bg-[#9E152C] text-[#FFF5F5] text-xs font-sans tracking-wide transition-all duration-200 border border-[#740E20]/50 hover:border-transparent flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-[#D1A354]" />
                    <span>WhatsApp Sipariş</span>
                  </button>

                  <button
                    onClick={() => onSelectItem(item)}
                    className="p-2.5 rounded-full bg-[#3E0711] hover:bg-[#740E20] text-white transition-colors cursor-pointer border border-[#740E20]/40"
                    title="Detaylı İncele & Not Ekle"
                    aria-label="Detayları gör"
                  >
                    <Eye className="w-4 h-4 text-[#DCB3B9]" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#280409] border border-[#740E20]/50 rounded-2xl p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-sans uppercase tracking-[0.25em] text-[#D1A354] font-semibold">
              Kişiye Özel Çiçek Tasarımı
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#FFF5F5]">
              Aradığınız Özel Bir Tasarım mı Var?
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#DCB3B9] max-w-xl leading-relaxed">
              Kız isteme töreniniz, özel yıldönümünüz veya hayalinizdeki gelin buketi için çiçek sanatçılarımızla doğrudan WhatsApp üzerinden görüşebilir, fotoğraf ileterek özel sipariş oluşturabilirsiniz.
            </p>
          </div>

          <button
            onClick={() => onOpenWhatsApp('Özel Tasarım Talebi')}
            className="px-8 py-3.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-white text-xs font-sans uppercase tracking-widest font-medium transition-all shadow-xl flex items-center gap-2 cursor-pointer shrink-0"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Özel Çiçek Danışmanı ile Konuş</span>
          </button>
        </div>
      </div>
    </section>
  );
};
