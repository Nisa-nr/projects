import React from 'react';
import { Star, ShoppingBag, Eye, Heart } from 'lucide-react';
import { Product } from '../types';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product) => void;
  onQuickAdd: (product: Product, size: string, color: string) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, onSelect, onQuickAdd }) => {
  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const genderBadgeConfig = {
    kiz: {
      label: '👧 Kız Çocuk',
      bg: 'bg-[#FFE9EC] text-[#65001E] border-[#FFBACF]',
    },
    erkek: {
      label: '👦 Erkek Çocuk',
      bg: 'bg-sky-50 text-sky-900 border-sky-200',
    },
    unisex: {
      label: '👶 Unisex',
      bg: 'bg-amber-50 text-amber-900 border-amber-200',
    },
  }[product.gender];

  return (
    <article
      className="group bg-white rounded-3xl border-2 border-[#FFE9EC] hover:border-[#FFBACF] overflow-hidden shadow-xs hover:shadow-xl hover:shadow-[#FFBACF]/25 transition-all duration-300 flex flex-col h-full relative"
      itemScope
      itemType="https://schema.org/Product"
    >
      <meta itemProp="name" content={product.name} />
      <meta itemProp="sku" content={product.sku} />
      <meta itemProp="description" content={product.shortDescription} />

      {/* Ürün görseli */}
      <div 
        onClick={() => onSelect(product)}
        className="relative aspect-4/5 overflow-hidden bg-[#FFF5F7] cursor-pointer"
      >
        <img
          src={product.images[0]}
          alt={`${product.name} - Cheri Bebe Bebek ve Çocuk Giyim`}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-500"
          itemProp="image"
        />

        {/* Görselin üstündeki etiketler */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
          {/* Cinsiyet etiketi */}
          <span className={`text-[10px] font-bubbly font-bold px-2.5 py-0.5 rounded-full border shadow-xs ${genderBadgeConfig.bg}`}>
            {genderBadgeConfig.label}
          </span>

          {/* Organik etiketi */}
          {product.isOrganic && (
            <span className="bg-[#65001E] text-white text-[10px] font-bubbly font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1">
              <span>🍒</span>
              <span>%100 Organik</span>
            </span>
          )}

          {/* İndirim oranı */}
          {discountPercent && (
            <span className="bg-[#B05D76] text-white text-[10px] font-bubbly font-extrabold px-2 py-0.5 rounded-full shadow-xs">
              %{discountPercent} İndirim
            </span>
          )}
        </div>

        {/* Yaş grubu */}
        <div className="absolute top-2.5 right-2.5">
          <span className="bg-white/90 backdrop-blur-xs text-[#65001E] text-[10px] font-bubbly font-bold px-2.5 py-0.5 rounded-full border border-[#FFBACF] shadow-xs">
            {product.ageGroup}
          </span>
        </div>

        {/* Üzerine gelince çıkan "Hemen İncele" butonu */}
        <div className="absolute inset-0 bg-[#65001E]/15 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <span className="bg-white text-[#65001E] text-xs font-bubbly font-bold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform border border-[#FFBACF]">
            <Eye className="w-3.5 h-3.5 text-[#B05D76]" />
            Hemen İncele 🍒
          </span>
        </div>
      </div>

      {/* Kartın alt kısmı */}
      <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between bg-white">
        <div>
          {/* Kategori ve puan */}
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="font-bubbly font-bold text-[#B05D76] text-[11px] tracking-wide">
              {product.categoryName}
            </span>
            <div className="flex items-center gap-1 bg-[#FFE9EC] px-2 py-0.5 rounded-full" itemProp="aggregateRating" itemScope itemType="https://schema.org/AggregateRating">
              <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
              <span className="font-bubbly font-bold text-[#65001E] text-[11px]" itemProp="ratingValue">{product.rating}</span>
              <span className="text-slate-400 text-[10px]" itemProp="reviewCount">({product.reviewCount})</span>
            </div>
          </div>

          {/* Ürün adı */}
          <h2
            onClick={() => onSelect(product)}
            className="font-bubbly font-bold text-sm sm:text-base text-[#2B2B2B] line-clamp-2 hover:text-[#65001E] cursor-pointer transition-colors leading-snug mb-2"
          >
            {product.name}
          </h2>

          {/* Bedenler, ilk üçü gösteriliyor, fazlası +1 gibi yazıyor */}
          <div className="flex flex-wrap gap-1 mb-3">
            {product.sizes.slice(0, 3).map((size) => (
              <span
                key={size}
                className="text-[10px] bg-[#FFE9EC]/80 text-[#65001E] px-2 py-0.5 rounded-lg font-bold border border-[#FFBACF]/50"
              >
                {size}
              </span>
            ))}
            {product.sizes.length > 3 && (
              <span className="text-[10px] bg-[#FFF5F7] text-[#B05D76] px-1.5 py-0.5 rounded-lg font-bold">
                +{product.sizes.length - 3}
              </span>
            )}
          </div>
        </div>

        {/* Fiyat ve sepete ekle butonu */}
        <div className="pt-2.5 border-t border-[#FFE9EC] flex items-center justify-between gap-2 mt-auto">
          <div 
            itemProp="offers" 
            itemScope 
            itemType="https://schema.org/Offer" 
            className="flex flex-col"
          >
            <meta itemProp="priceCurrency" content="TRY" />
            <meta itemProp="price" content={product.price.toString()} />
            <div className="flex items-baseline gap-1.5">
              <span className="text-base sm:text-lg font-bubbly font-black text-[#65001E]">
                {product.price} <span className="text-xs font-bold">TL</span>
              </span>
              {product.originalPrice && (
                <span className="text-xs text-slate-400 line-through">
                  {product.originalPrice} TL
                </span>
              )}
            </div>
          </div>

          <button
            onClick={() => onSelect(product)}
            className="bg-[#65001E] hover:bg-[#8b0029] text-white p-2 sm:px-3 sm:py-2 rounded-2xl text-xs font-bubbly font-bold transition-all flex items-center gap-1.5 cursor-pointer active-press shrink-0 shadow-sm shadow-[#65001E]/30"
            title="Beden Seç ve Sepete Ekle"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Seç & Al</span>
          </button>
        </div>
      </div>
    </article>
  );
};
