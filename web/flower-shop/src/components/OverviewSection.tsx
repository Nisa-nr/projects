import React from 'react';
import { Sparkles, Palette, Type, Move, ShoppingBag, Code2, ArrowRight, Layers, Eye } from 'lucide-react';

interface OverviewSectionProps {
  onNavigate: (tab: 'colors' | 'typography' | 'spacing' | 'storefront' | 'playground' | 'export') => void;
  onOpenOriginalImage: () => void;
}

export const OverviewSection: React.FC<OverviewSectionProps> = ({
  onNavigate,
  onOpenOriginalImage,
}) => {
  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
      
      {/* Hero Card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#280409] via-[#140205] to-[#280409] border border-[#740E20]/50 p-8 sm:p-12 lg:p-16 shadow-2xl">
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#3E0711] border border-[#740E20]/60 text-xs font-sans text-[#DCB3B9]">
            <Sparkles className="w-3.5 h-3.5 text-[#D1A354]" />
            <span>Görselden Çıkarılan Tasarım Sistemi &middot; Petal &amp; Co.</span>
          </div>

          <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl text-[#FFF5F5] font-normal leading-tight">
            Romantik &amp; Modern<br />
            <span className="italic text-[#DCB3B9]">Floral Tasarım Sistemi</span>
          </h1>

          <p className="font-sans text-sm sm:text-base text-[#F6E4E7]/90 leading-relaxed max-w-2xl">
            Yüklediğiniz <strong>Maison Rouge</strong> görselinden ilham alınarak <strong>Petal &amp; Co.</strong> markası için özel olarak oluşturulmuş; derin kadife bordo, narin pudra ve fildişi zarafetini modern UI matematiğiyle birleştiren eksiksiz tasarım dili.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={() => onNavigate('storefront')}
              className="px-6 py-3 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-[#FFF5F5] text-xs font-sans font-medium tracking-wider transition-all duration-300 flex items-center gap-2 shadow-lg cursor-pointer group"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#D1A354]" />
              <span>Canlı Vitrini İncele (Görsel Birebiri)</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </button>

            <button
              onClick={onOpenOriginalImage}
              className="px-5 py-3 rounded-full border border-[#740E20]/60 bg-[#140205] hover:bg-[#3E0711] text-[#DCB3B9] hover:text-[#FFF5F5] text-xs font-sans tracking-wider transition-all flex items-center gap-2 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5 text-[#D1A354]" />
              <span>Orijinal Görseli Görüntüle</span>
            </button>
          </div>
        </div>

        <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-[#740E20]/20 blur-3xl pointer-events-none" />
      </section>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Colors  */}
        <div
          onClick={() => onNavigate('colors')}
          className="bg-[#280409] border border-[#740E20]/40 hover:border-[#DCB3B9]/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all duration-200 group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#3E0711] border border-[#740E20]/60 flex items-center justify-center text-[#DCB3B9] group-hover:text-white transition-colors">
              <Palette className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl text-[#FFF5F5]">Renk Tokenleri</h3>
            <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
              Velvet Noir (<code className="text-white">#140205</code>), Bordeaux Profond (<code className="text-white">#280409</code>), Petal Silk (<code className="text-white">#FFF5F5</code>) ve Gilded Bloom (<code className="text-white">#D1A354</code>).
            </p>
          </div>

          <div className="pt-4 border-t border-[#740E20]/30 flex items-center justify-between text-xs font-sans text-[#DCB3B9] group-hover:text-white">
            <span>Paletleri &amp; Kontrastı İncele</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Tipografi */}
        <div
          onClick={() => onNavigate('typography')}
          className="bg-[#280409] border border-[#740E20]/40 hover:border-[#DCB3B9]/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all duration-200 group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#3E0711] border border-[#740E20]/60 flex items-center justify-center text-[#DCB3B9] group-hover:text-white transition-colors">
              <Type className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl text-[#FFF5F5]">Tipografi Hiyerarşisi</h3>
            <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
              Cormorant Garamond (haute couture serif) &amp; Plus Jakarta Sans (çağdaş okunabilir sans) ikilisi ve tabular fiyat rakamları.
            </p>
          </div>

          <div className="pt-4 border-t border-[#740E20]/30 flex items-center justify-between text-xs font-sans text-[#DCB3B9] group-hover:text-white">
            <span>Font Skalasını Test Et</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>

        {/* Spacing */}
        <div
          onClick={() => onNavigate('spacing')}
          className="bg-[#280409] border border-[#740E20]/40 hover:border-[#DCB3B9]/50 rounded-xl p-6 space-y-4 cursor-pointer transition-all duration-200 group flex flex-col justify-between"
        >
          <div className="space-y-3">
            <div className="w-10 h-10 rounded-lg bg-[#3E0711] border border-[#740E20]/60 flex items-center justify-center text-[#DCB3B9] group-hover:text-white transition-colors">
              <Move className="w-5 h-5" />
            </div>
            <h3 className="font-serif text-2xl text-[#FFF5F5]">Spacing &amp; Yüzeyler</h3>
            <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
              4px tabanlı modüler ölçek, görseldeki "The Bouquet Edit" buzlu cam kartı (<code className="text-white">backdrop-blur-md</code>) ve lüks hap butonlar.
            </p>
          </div>

          <div className="pt-4 border-t border-[#740E20]/30 flex items-center justify-between text-xs font-sans text-[#DCB3B9] group-hover:text-white">
            <span>Izgara &amp; Radius Kuralları</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </div>
        </div>
      </div>

      <section className="bg-[#280409] border border-[#740E20]/40 rounded-2xl overflow-hidden p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-xs font-sans uppercase tracking-[0.25em] text-[#D1A354] font-semibold">
              Görselin Yaşayan Karşılığı
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl text-[#FFF5F5]">
              Petal &amp; Co. Canlı Vitrini
            </h3>
            <p className="text-xs font-sans text-[#DCB3B9]">
              Görseldeki "Maison Rouge" vitrini, yeni tasarım sistemi kurallarıyla tamamen çalışan interaktif bir mağazaya dönüştürülmüştür.
            </p>
          </div>

          <button
            onClick={() => onNavigate('storefront')}
            className="px-5 py-2.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-xs font-sans text-white transition-colors flex items-center gap-2 cursor-pointer self-start sm:self-auto shrink-0"
          >
            <span>Vitrine Git</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div
          onClick={() => onNavigate('storefront')}
          className="relative h-64 sm:h-80 rounded-xl overflow-hidden cursor-pointer group border border-white/10"
        >
          <img
            src="/assets/aistudio/image_6fb31daf.png"
            alt="Preview of the bouquet edit"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top filter brightness-85 group-hover:scale-102 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent flex items-end p-6">
            <div className="space-y-1 text-white">
              <span className="text-[10px] uppercase tracking-[0.25em] font-sans font-semibold text-[#DCB3B9]">
                CANLI ETKİLEŞİM
              </span>
              <h4 className="font-serif text-2xl">The Bouquet Edit — Koleksiyon &amp; Sepet Deneyimi</h4>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
