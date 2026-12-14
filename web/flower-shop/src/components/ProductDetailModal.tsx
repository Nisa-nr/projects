import React, { useState } from 'react';
import { X, ShoppingBag, Heart, Check, Sparkles, Clock, ShieldCheck, ChevronRight } from 'lucide-react';
import { ProductItem } from '../types/tokens';

interface ProductDetailModalProps {
  product: ProductItem | null;
  onClose: () => void;
  onAddToCart: (product: ProductItem) => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onAddToCart,
}) => {
  const [selectedVase, setSelectedVase] = useState<string>('matte-black');
  const [added, setAdded] = useState<boolean>(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => {
      setAdded(false);
      onClose();
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#140205] border border-[#740E20]/50 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl relative">
        
        {/* Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/50 hover:bg-black/80 text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Left */}
          <div className="relative aspect-3/4 md:aspect-auto h-72 md:h-full bg-[#280409] overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center filter brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-50" />
            
            {/* Kategori */}
            <div className="absolute bottom-4 left-4">
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.25em] px-2.5 py-1 rounded bg-black/60 text-[#FFF5F5] backdrop-blur-sm border border-white/10">
                {product.category} COLLECTION
              </span>
            </div>
          </div>

          {/* Right */}
          <div className="p-6 sm:p-8 space-y-6 flex flex-col justify-between bg-[#140205]">
            <div className="space-y-4">
              {/* Header */}
              <div>
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#DCB3B9]">
                  PETAL &amp; CO. FLORISTRY
                </span>
                <h3 className="font-serif text-3xl text-[#FFF5F5]">{product.name}</h3>
                <div className="font-mono text-xl text-[#D1A354] tabular-nums mt-1">
                  ${product.price}
                </div>
              </div>

              {/* Description */}
              <p className="text-xs font-sans text-[#F6E4E7]/90 leading-relaxed">
                {product.description}
              </p>

              <div className="space-y-1.5 pt-2 border-t border-[#740E20]/30">
                <span className="text-[10px] font-sans font-semibold uppercase tracking-wider text-[#DCB3B9]">
                  Botanik İçerik &amp; Çiçekler
                </span>
                <div className="flex flex-wrap gap-x-2 gap-y-1 text-xs font-sans text-[#FFF5F5]">
                  {product.stems.map((stem, i) => (
                    <span key={stem} className="flex items-center gap-1.5">
                      <span>{stem}</span>
                      {i < product.stems.length - 1 && (
                        <span className="text-[#DCB3B9]/40" aria-hidden="true">
                          &middot;
                        </span>
                      )}
                    </span>
                  ))}
                </div>
              </div>

              {/* Dimensions */}
              <div className="text-[11px] font-sans text-[#DCB3B9] flex items-center gap-2">
                <span className="text-[#FFF5F5] font-medium">Boyutlar:</span>
                <span>{product.dimensions}</span>
              </div>
            </div>

            {/* Actions */}
            <div className="space-y-3 pt-4 border-t border-[#740E20]/30">
              <button
                onClick={handleAdd}
                disabled={added}
                className="w-full py-3 bg-[#9E152C] hover:bg-[#C52641] text-white font-sans text-xs uppercase tracking-wider rounded-full flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
              >
                {added ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>Sepete Eklendi</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Sepete Ekle &middot; ${product.price}</span>
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-4 text-[10px] font-sans text-[#DCB3B9]/70">
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-[#D1A354]" />
                  Aynı Gün Teslimat
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-emerald-400" />
                  Tazelik Garantisi
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
