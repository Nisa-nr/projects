import React from 'react';
import { X, ExternalLink, Sparkles, Palette, ZoomIn } from 'lucide-react';

interface OriginalImageModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OriginalImageModal: React.FC<OriginalImageModalProps> = ({
  isOpen,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#140205] border border-[#740E20]/60 rounded-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl">
        
        {/* Header */}
        <div className="p-4 sm:p-5 bg-[#280409] border-b border-[#740E20]/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Palette className="w-4 h-4 text-[#D1A354]" />
            <h3 className="font-serif text-lg sm:text-xl text-[#FFF5F5]">
              Kullanıcı Referans Görseli Analizi
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#140205] hover:bg-[#3E0711] text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            
            {/* İmage */}
            <div className="bg-black/50 rounded-xl overflow-hidden border border-[#740E20]/40 relative group">
              <img
                src="/assets/aistudio/image_6fb31daf.png"
                alt="Petal & Co. Reference Design"
                referrerPolicy="no-referrer"
                className="w-full h-auto object-contain max-h-[65vh] mx-auto rounded-lg"
              />
              <div className="absolute bottom-3 left-3 right-3 bg-black/75 backdrop-blur-sm p-2 rounded text-[11px] font-sans text-[#DCB3B9] text-center border border-white/10">
                Orijinal Görsel: Maison Rouge Floral Studio E-Commerce
              </div>
            </div>
            <div className="space-y-4 font-sans text-xs text-[#DCB3B9]">
              <div className="bg-[#280409] p-4 rounded-xl border border-[#740E20]/30 space-y-2">
                <span className="text-[10px] uppercase font-semibold tracking-wider text-[#D1A354]">
                  Görselden Çıkarılan Temel Nitelikler
                </span>
                <h4 className="font-serif text-lg text-[#FFF5F5]">
                  Romantik &amp; Modern Haute Couture Kimliği
                </h4>
                <p className="leading-relaxed text-[#F6E4E7]/80">
                  Görsel, klasik Fransız haute floristry estetiğini modern dijital minimalizmle harmanlıyor.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-[#280409]/60 border border-[#740E20]/20 space-y-1">
                  <strong className="text-[#FFF5F5] block">1. Renk Hiyerarşisi (Velvet Bordeaux &amp; Blush)</strong>
                  <p>
                    Ana fon koyu bordeaux kadife perde dokusu (<code className="text-[#DCB3B9]">#280409</code>), metinler ve çiçekler fildişi/pudra (<code className="text-[#FFF5F5]">#FFF5F5</code>), vurgular yakut kırmızısı ve şampanya altın.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#280409]/60 border border-[#740E20]/20 space-y-1">
                  <strong className="text-[#FFF5F5] block">2. Buzlu Cam (Frosted Glass) Hero Paneli</strong>
                  <p>
                    Kahraman görselin tam merkezinde yer alan <code className="text-[#DCB3B9]">backdrop-blur-md</code> panel, "The Bouquet Edit" yazısını arka plandaki çiçeklerin üzerinden gizemli bir derinlikle yükseltiyor.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#280409]/60 border border-[#740E20]/20 space-y-1">
                  <strong className="text-[#FFF5F5] block">3. 4 Sütunlu Ürün Izgarası (4-Col Grid)</strong>
                  <p>
                    Noir Velvet, Velvet Blush, Golden Reverie ve Light Nightmare 3:4 dikey oranlı keskin çerçevelerde sergileniyor. Fiyatlar ve başlıklar altlarında temiz unboxed şekilde yer alıyor.
                  </p>
                </div>

                <div className="p-3 rounded-lg bg-[#280409]/60 border border-[#740E20]/20 space-y-1">
                  <strong className="text-[#FFF5F5] block">4. "Rouge Privé" Editoryal Ara Bölümü</strong>
                  <p>
                    Dantel eldivenli modelin tuttuğu beyaz/krem dahlia buketi, sitenin nefes alma ve lüks hikaye anlatım merkezini oluşturuyor.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#280409] border-t border-[#740E20]/40 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-xs font-sans text-white transition-colors cursor-pointer"
          >
            Anladım, Kapat
          </button>
        </div>
      </div>
    </div>
  );
};
