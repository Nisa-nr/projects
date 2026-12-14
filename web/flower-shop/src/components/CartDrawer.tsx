import React from 'react';
import { X, Trash2, Plus, Minus, ArrowRight, ShieldCheck, Check } from 'lucide-react';
import { ProductItem } from '../types/tokens';

export interface CartItem {
  product: ProductItem;
  quantity: number;
}

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onCheckout: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="absolute inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#140205] border-l border-[#740E20]/50 shadow-2xl flex flex-col justify-between">
          
          {/* Header */}
          <div className="p-6 bg-[#280409] border-b border-[#740E20]/40 flex items-center justify-between">
            <div>
              <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#DCB3B9]">
                Petal &amp; Co. Floristry
              </span>
              <h3 className="font-serif text-2xl text-[#FFF5F5]">Alışveriş Çantası</h3>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-full bg-[#140205] hover:bg-[#3E0711] text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* İtem  list */}
          <div className="p-6 overflow-y-auto flex-1 divide-y divide-[#740E20]/30 space-y-4">
            {items.length === 0 ? (
              <div className="text-center py-16 space-y-4">
                <div className="w-16 h-16 mx-auto rounded-full bg-[#280409] border border-[#740E20]/40 flex items-center justify-center text-[#DCB3B9]">
                  <span className="font-serif text-2xl italic">&amp;</span>
                </div>
                <h4 className="font-serif text-xl text-[#FFF5F5]">Çantanız Henüz Boş</h4>
                <p className="text-xs font-sans text-[#DCB3B9] max-w-xs mx-auto">
                  Koleksiyonumuzdaki el yapımı buketleri inceleyerek sepetinizi güzelleştirin.
                </p>
              </div>
            ) : (
              items.map((item) => (
                <div key={item.product.id} className="pt-4 first:pt-0 flex gap-4">
                  {/* Thumbnail */}
                  <div className="w-20 h-24 rounded-none bg-[#280409] border border-[#740E20]/40 overflow-hidden shrink-0">
                    <img
                      src={item.product.image}
                      alt={item.product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center filter brightness-95"
                    />
                  </div>

                  {/* Info */}
                  <div className="flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <div className="flex items-start justify-between">
                        <h4 className="font-serif text-lg text-[#FFF5F5]">
                          {item.product.name}
                        </h4>
                        <button
                          onClick={() => onRemoveItem(item.product.id)}
                          className="text-[#DCB3B9]/60 hover:text-rose-400 p-1 cursor-pointer transition-colors"
                          title="Kaldır"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="font-mono text-xs text-[#DCB3B9] tabular-nums">
                        ${item.product.price}
                      </div>
                    </div>

                    
                    <div className="flex items-center gap-3 pt-2">
                      <div className="flex items-center border border-[#740E20]/60 rounded-full bg-[#280409] px-2 py-0.5">
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, -1)}
                          className="p-1 text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-mono text-xs text-[#FFF5F5] tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => onUpdateQuantity(item.product.id, 1)}
                          className="p-1 text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-mono text-[#FFF5F5] tabular-nums">
                        ${item.product.price * item.quantity}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          
          {items.length > 0 && (
            <div className="p-6 bg-[#280409] border-t border-[#740E20]/40 space-y-4">
              <div className="space-y-1.5 text-xs font-sans">
                <div className="flex justify-between text-[#DCB3B9]">
                  <span>Ara Toplam</span>
                  <span className="font-mono text-[#FFF5F5] tabular-nums">${subtotal}</span>
                </div>
                <div className="flex justify-between text-[#DCB3B9]">
                  <span>Özel İklimlendirmeli Kurye</span>
                  <span className="text-emerald-400 font-medium">Ücretsiz (Lüks Teslimat)</span>
                </div>
                <div className="flex justify-between text-base font-serif text-[#FFF5F5] pt-2 border-t border-[#740E20]/40">
                  <span>Toplam</span>
                  <span className="font-mono tabular-nums text-lg font-normal text-[#D1A354]">
                    ${subtotal}
                  </span>
                </div>
              </div>

              <button
                onClick={onCheckout}
                className="w-full py-3 bg-[#9E152C] hover:bg-[#C52641] text-white font-sans text-xs uppercase tracking-wider rounded-full flex items-center justify-center gap-2 shadow-lg transition-colors cursor-pointer group"
              >
                <span>Siparişi Tamamla &amp; Ödemeye Geç</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>

              <div className="flex items-center justify-center gap-2 text-[10px] font-sans text-[#DCB3B9]/70 pt-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#D1A354]" />
                <span>256-Bit SSL Güvenli Ödeme &amp; Canlı Takip</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
