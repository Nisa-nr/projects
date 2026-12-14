import React from 'react';
import { X, MessageCircle, Heart, Check, Sparkles, Clock, ShieldCheck } from 'lucide-react';
import { MenuItem } from '../data/menuData';

interface ProductQuickViewModalProps {
  item: MenuItem | null;
  onClose: () => void;
  onOrderWhatsApp: (item: MenuItem) => void;
}

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  item,
  onClose,
  onOrderWhatsApp,
}) => {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#140205] border border-[#740E20]/60 rounded-2xl w-full max-w-3xl overflow-hidden shadow-2xl relative text-[#FFF5F5]">
        
        {/*  Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-10 p-2 rounded-full bg-black/60 hover:bg-black/90 text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-2">
          
          {/* Visual Left */}
          <div className="relative aspect-4/3 md:aspect-auto h-64 md:h-full bg-[#280409] overflow-hidden">
            <img
              src={item.image}
              alt={item.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-[center_35%] filter brightness-95"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-60" />
            
            {item.badge && (
              <div className="absolute top-4 left-4">
                <span className="text-[10px] font-sans font-semibold uppercase tracking-wider px-3 py-1 rounded-sm bg-[#9E152C] text-white shadow-md">
                  {item.badge}
                </span>
              </div>
            )}
          </div>

          {/*  Right */}
          <div className="p-6 sm:p-8 space-y-6 flex flex-col justify-between bg-[#140205]">
            <div className="space-y-4">
              <div>
                <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#D1A354] font-medium">
                  {item.categoryTitle} &middot; Kütahya
                </span>
                <h3 className="font-serif text-3xl text-[#FFF5F5] mt-1">{item.name}</h3>
                <div className="font-mono text-xl text-[#D1A354] tabular-nums mt-1 font-semibold">
                  {item.priceDisplay}
                </div>
                <p className="text-xs font-sans text-[#DCB3B9] mt-1 italic">
                  {item.subtitle}
                </p>
              </div>

              <div className="space-y-2 text-xs font-sans text-[#F6E4E7]/90 leading-relaxed border-t border-[#740E20]/30 pt-3">
                <strong className="text-white block">Tasarım İçeriği:</strong>
                <p>{item.content}</p>
              </div>

              {item.variants && item.variants.length > 0 && (
                <div className="space-y-2 border-t border-[#740E20]/30 pt-3 text-xs font-sans">
                  <strong className="text-white block">Mevcut Boyut &amp; Seçenekler:</strong>
                  <div className="space-y-1 text-[#DCB3B9]">
                    {item.variants.map((v) => (
                      <div key={v.label} className="flex justify-between py-1 border-b border-white/5">
                        <span>{v.label}</span>
                        <span className="font-mono text-[#D1A354]">{v.price} TL</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-[#740E20]/30 space-y-3">
              <button
                onClick={() => {
                  onClose();
                  onOrderWhatsApp(item);
                }}
                className="w-full py-3.5 bg-[#9E152C] hover:bg-[#C52641] text-white font-sans text-xs uppercase tracking-wider font-semibold rounded-full flex items-center justify-center gap-2 shadow-xl transition-all cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <a href="https://api.whatsapp.com/send/?phone=905440004343&text=%EF%BF%BD+%2APetal+%26+Co.+K%C3%BCtahya+%E2%80%94+Sipari%C5%9F+Talebi%2A+%EF%BF%BD%0A%0A%EF%BF%BD+%2ASe%C3%A7ilen+Tasar%C4%B1m%3A%2A+%22Romantik+Klasi%C4%9Fimiz%22%0A%0A%EF%BF%BD+%2ATeslimat+Adresi%3A%2A+K%C3%BCtahya+Merkez%0A%EF%BF%BD+%2A%C4%B0stenen+Zaman%3A%2A+Bug%C3%BCn+%28Ayn%C4%B1+G%C3%BCn+H%C4%B1zl%C4%B1+Teslimat%29%0A%0A%EF%BF%BD+%2AEl+Yaz%C4%B1s%C4%B1+Hediye+Kart%C4%B1+Notu%3A%2A%0A%22Her+yapra%C4%9F%C4%B1nda+sana+olan+sevgim+ve+hayranl%C4%B1%C4%9F%C4%B1m+var...+%C4%B0yi+ki+vars%C4%B1n.%22%0A%0ASipari%C5%9Fimin+haz%C4%B1rlanmas%C4%B1+ve+IBAN+%2F+Kredi+Kart%C4%B1+ile+%C3%B6deme+teyidi+i%C3%A7in+yard%C4%B1mc%C4%B1+olabilir+misiniz%3F+Te%C5%9Fekk%C3%BCr+ederim.&type=phone_number&app_absent=0" target="blank" rel="noopener noreferrer">
                <span>WhatsApp İle Bu Çiçeği Sipariş Ver</span>
                </a>
                
              </button>

              <div className="flex items-center justify-center gap-4 text-[10px] font-sans text-[#DCB3B9]/70">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-[#D1A354]" />
                  Aynı Gün Elden Teslim
                </span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Mühürlü Hediye Kartı
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
