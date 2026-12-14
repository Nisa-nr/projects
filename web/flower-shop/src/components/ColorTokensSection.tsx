import React, { useState } from 'react';
import { Copy, Check, Info, Sparkles, CheckCircle2 } from 'lucide-react';
import { COLOR_CATEGORIES } from '../data/designTokens';
import { ColorToken } from '../types/tokens';

export const ColorTokensSection: React.FC = () => {
  const [copiedToken, setCopiedToken] = useState<string | null>(null);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number>(0);
  const [testFg, setTestFg] = useState<string>('#FFF5F5');
  const [testBg, setTestBg] = useState<string>('#280409');

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedToken(id);
    setTimeout(() => setCopiedToken(null), 2000);
  };

  const activeCategory = COLOR_CATEGORIES[activeCategoryIndex];

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Section Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
          <span>01. Design Tokens</span>
          <span aria-hidden="true">·</span>
          <span>Chromatic Harmony</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFF5F5] font-normal tracking-tight">
          Renk Sistemi &amp; Romantik Tonlar
        </h2>
        <p className="font-sans text-sm sm:text-base text-[#F6E4E7]/80 max-w-3xl leading-relaxed">
          Görseldeki koyu kırmızı kadife perdeler, siyah yivli seramik vazolar ve taçyapraklardan çıkarılan renk paleti.
          60-30-10 kuralına sadık kalarak %60 derin kadife bordo, %30 narin pudra ve fildişi, %10 yakut ve şampanya altın dengesi kurulmuştur.
        </p>
      </div>

      
      <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h3 className="font-serif text-lg text-[#FFF5F5]">60-30-10 Renk Dağılım Mimarisi</h3>
          <span className="text-xs font-sans text-[#DCB3B9]">Sektörel Lüks &amp; Erişilebilir Kontrast İlkesi</span>
        </div>
        
        
        <div className="h-6 w-full rounded-md overflow-hidden flex border border-white/10 shadow-inner">
          <div 
            className="h-full bg-[#140205] flex items-center justify-center text-[10px] font-sans font-medium text-[#DCB3B9] px-2 truncate"
            style={{ width: '60%' }}
            title="60% Velvet Noir & Bordeaux Arka Plan"
          >
            60% Velvet Canvas (#140205 &amp; #280409)
          </div>
          <div 
            className="h-full bg-[#F6E4E7] flex items-center justify-center text-[10px] font-sans font-medium text-[#140205] px-2 truncate"
            style={{ width: '30%' }}
            title="30% Petal Blush & Metin Yüzeyleri"
          >
            30% Petal Blush (#F6E4E7)
          </div>
          <div 
            className="h-full bg-[#9E152C] flex items-center justify-center text-[10px] font-sans font-medium text-white px-2 truncate"
            style={{ width: '10%' }}
            title="10% Ruby & Gold Vurgu"
          >
            10% Ruby (#9E152C)
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-sans text-[#DCB3B9]/90">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#140205] border border-white/20 shrink-0" />
            <span><strong>%60 Taban:</strong> Derin kadife tuval, tiyatro fonu</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#F6E4E7] shrink-0" />
            <span><strong>%30 Yapı:</strong> Tipografi, kartlar, fildişi zarafet</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-sm bg-[#9E152C] shrink-0" />
            <span><strong>%10 Aksiyon:</strong> CTA düğmeleri, altın ışıltılar</span>
          </div>
        </div>
      </div>

      
      <div className="flex items-center gap-2 border-b border-[#740E20]/30 pb-4 overflow-x-auto no-scrollbar">
        {COLOR_CATEGORIES.map((cat, idx) => (
          <button
            key={cat.title}
            onClick={() => setActiveCategoryIndex(idx)}
            className={`px-4 py-2 rounded-full text-xs font-sans transition-all whitespace-nowrap cursor-pointer ${
              activeCategoryIndex === idx
                ? 'bg-[#740E20] text-[#FFF5F5] font-medium shadow-md'
                : 'text-[#DCB3B9] hover:text-[#FFF5F5] hover:bg-[#3E0711]'
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      
      <div className="space-y-1">
        <h3 className="font-serif text-2xl text-[#FFF5F5]">{activeCategory.subtitle}</h3>
        <p className="font-sans text-xs sm:text-sm text-[#DCB3B9]">{activeCategory.description}</p>
      </div>

     
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {activeCategory.tokens.map((token: ColorToken) => (
          <div
            key={token.id}
            className="group bg-[#280409] border border-[#740E20]/40 rounded-xl overflow-hidden hover:border-[#DCB3B9]/50 transition-all duration-200 flex flex-col justify-between shadow-sm hover:shadow-lg"
          >
            
            <div
              className="h-28 w-full p-4 flex flex-col justify-between relative transition-transform duration-200"
              style={{ backgroundColor: token.hex }}
            >
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-sans uppercase tracking-wider px-2 py-0.5 rounded bg-black/40 text-white backdrop-blur-sm border border-white/10 font-semibold">
                  {token.role}
                </span>
                <button
                  onClick={() => copyToClipboard(token.hex, token.id)}
                  className="p-1.5 rounded-md bg-black/40 hover:bg-black/70 text-white transition-colors backdrop-blur-sm cursor-pointer"
                  title="HEX Kodunu Kopyala"
                >
                  {copiedToken === token.id ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              <div className="flex items-baseline justify-between text-white drop-shadow-md">
                <span className="font-serif text-lg font-medium">{token.name}</span>
                <span className="font-mono text-xs tabular-nums tracking-wide">{token.hex}</span>
              </div>
            </div>

            
            <div className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
              <p className="font-sans text-xs text-[#F6E4E7]/90 leading-relaxed">
                {token.description}
              </p>

              
              <div className="bg-[#140205] rounded-lg p-2.5 space-y-1.5 font-mono text-[11px] text-[#DCB3B9]">
                <div className="flex justify-between items-center">
                  <span className="text-white/40">RGB</span>
                  <span className="tabular-nums text-white/90">{token.rgb}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white/40">HSL</span>
                  <span className="tabular-nums text-white/90">{token.hsl}</span>
                </div>
              </div>

              
              <div className="pt-2 border-t border-[#740E20]/30 space-y-1.5 text-[11px] font-sans">
                <div className="flex items-center justify-between">
                  <span className="text-[#DCB3B9]/70">Karanlık Zemin Kontrastı (#140205)</span>
                  <span className="font-mono font-medium text-[#FFF5F5]">{token.contrastOnDark}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#DCB3B9]/70">Aydınlık Zemin Kontrastı (#FFF5F5)</span>
                  <span className="font-mono font-medium text-[#FFF5F5]">{token.contrastOnLight}</span>
                </div>
              </div>

              
              <div className="text-[11px] font-sans text-[#DCB3B9]/80 bg-[#3E0711]/40 p-2 rounded border border-[#740E20]/20">
                <strong className="text-[#FFF5F5]">Kullanım: </strong>
                {token.usageRecommendation}
              </div>
            </div>
          </div>
        ))}
      </div>

      
      <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-6 space-y-6">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-[#D1A354]" />
          <h3 className="font-serif text-xl text-[#FFF5F5]">Canlı Kontrast &amp; Tipografi Eşleştirme Testi</h3>
        </div>
        <p className="font-sans text-xs text-[#DCB3B9]">
          Petal &amp; Co. renk tokenleri arasındaki kontrastı ve okunabilirliği canlı olarak test edin.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-sans text-[#DCB3B9] mb-1.5">Metin Rengi (Foreground)</label>
              <div className="flex flex-wrap gap-2">
                {['#FFF5F5', '#F6E4E7', '#DCB3B9', '#D1A354', '#9E152C', '#140205'].map((color) => (
                  <button
                    key={color}
                    onClick={() => setTestFg(color)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                      testFg === color ? 'ring-2 ring-white font-bold' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color, color: color === '#FFF5F5' || color === '#F6E4E7' || color === '#DCB3B9' || color === '#D1A354' ? '#140205' : '#FFF5F5' }}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-sans text-[#DCB3B9] mb-1.5">Zemin Rengi (Background)</label>
              <div className="flex flex-wrap gap-2">
                {['#140205', '#280409', '#3E0711', '#740E20', '#FAF0E4', '#FFF5F5'].map((color) => (
                  <button
                    key={color}
                    onClick={() => setTestBg(color)}
                    className={`px-3 py-1.5 rounded-md text-xs font-mono flex items-center gap-1.5 transition-all cursor-pointer ${
                      testBg === color ? 'ring-2 ring-white font-bold' : 'opacity-80 hover:opacity-100'
                    }`}
                    style={{ backgroundColor: color, color: color === '#FAF0E4' || color === '#FFF5F5' ? '#140205' : '#FFF5F5' }}
                  >
                    {color}
                  </button>
                ))}
              </div>
            </div>
          </div>

          
          <div
            className="rounded-lg p-6 flex flex-col justify-center space-y-3 border border-white/10 transition-all duration-300 shadow-inner"
            style={{ backgroundColor: testBg, color: testFg }}
          >
            <span className="text-[10px] uppercase tracking-[0.25em] font-sans font-semibold opacity-80">
              PETAL &amp; CO. · SIGNATURE BOUQUET
            </span>
            <h4 className="font-serif text-3xl">The Bouquet Edit</h4>
            <p className="font-sans text-xs leading-relaxed opacity-90">
              Derin bordo kadife zemin üzerinde fildişi şakayıklar ve siyah calla zambakları. Modern romantik tipografi ve renk dengesi.
            </p>
            <div className="pt-2">
              <span className="inline-block px-4 py-1.5 rounded-full border border-current text-xs font-sans font-medium">
                Shop now &rarr;
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
