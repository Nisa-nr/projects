import React, { useState } from 'react';
import { Type, Sparkles, Sliders, Check, Copy } from 'lucide-react';
import { TYPOGRAPHY_TOKENS } from '../data/designTokens';
import { TypographyToken } from '../types/tokens';

export const TypographySection: React.FC = () => {
  const [testText, setTestText] = useState<string>('The Bouquet Edit — Petal & Co.');
  const [previewFont, setPreviewFont] = useState<'serif' | 'sans'>('serif');
  const [fontSizePx, setFontSizePx] = useState<number>(42);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyTokenCSS = (token: TypographyToken) => {
    const css = `font-family: ${token.fontFamily === 'Cormorant Garamond' ? 'var(--font-serif)' : 'var(--font-sans)'};\nfont-size: ${token.fontSize.split('/')[0].trim()};\nline-height: ${token.lineHeight};\nletter-spacing: ${token.letterSpacing};\nfont-weight: ${token.fontWeight.split('(')[0].trim()};`;
    navigator.clipboard.writeText(css);
    setCopiedId(token.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
          <span>02. Design Tokens</span>
          <span aria-hidden="true">·</span>
          <span>Typographic Architecture</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFF5F5] font-normal tracking-tight">
          Tipografi Sistemi &amp; Font Eşleştirmesi
        </h2>
        <p className="font-sans text-sm sm:text-base text-[#F6E4E7]/80 max-w-3xl leading-relaxed">
          Görseldeki "Maison Rouge" ve "The Bouquet Edit" zarif editoryal serif başlıklarından ve modern sans navigasyonundan ilham alınmıştır.
          2+1 font kuralı uygulanır: Lüks editoryal display için <strong>Cormorant Garamond</strong>, çağdaş okunabilir arayüz için <strong>Plus Jakarta Sans</strong> ve fiyatlarda <strong>Tabular Numerals</strong>.
        </p>
      </div>

      {/* Font */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        <div className="bg-[#280409] border border-[#740E20]/50 rounded-xl p-6 sm:p-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] px-2.5 py-1 bg-[#3E0711] text-[#DCB3B9] rounded border border-[#740E20]/40">
                Display &amp; Editorial Serif
              </span>
              <span className="text-xs font-mono text-[#DCB3B9]/70">Google Fonts</span>
            </div>
            <h3 className="font-serif text-3xl sm:text-4xl text-[#FFF5F5]">Cormorant Garamond</h3>
            <p className="font-sans text-xs text-[#DCB3B9] leading-relaxed">
              Claude Garamond’un klasik 16. yüzyıl font mirasına dayanan, yüksek kontrastlı ve keskin zarif serif harf formları. Çiçeklerin narin yapısını ve lüks editoryal estetiği yansıtır.
            </p>
          </div>

          <div className="bg-[#140205] p-5 rounded-lg border border-white/5 space-y-3">
            <div className="font-serif text-4xl text-[#FFF5F5] tracking-tight">
              Aa Bb Cc Gg Rr 123 &amp;
            </div>
            <div className="font-serif text-2xl italic text-[#DCB3B9]">
              "The Bouquet Edit — Rouge Privé"
            </div>
          </div>

          <div className="text-xs font-sans text-[#DCB3B9]/80 flex flex-wrap gap-2 pt-2 border-t border-[#740E20]/30">
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">Regular 400</span>
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">Medium 500</span>
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">SemiBold 600</span>
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">Italic</span>
          </div>
        </div>

        <div className="bg-[#280409] border border-[#740E20]/50 rounded-xl p-6 sm:p-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-sans font-semibold uppercase tracking-[0.2em] px-2.5 py-1 bg-[#3E0711] text-[#DCB3B9] rounded border border-[#740E20]/40">
                Interface &amp; Body Sans
              </span>
              <span className="text-xs font-mono text-[#DCB3B9]/70">Google Fonts</span>
            </div>
            <h3 className="font-sans text-3xl sm:text-4xl text-[#FFF5F5] font-light">Plus Jakarta Sans</h3>
            <p className="font-sans text-xs text-[#DCB3B9] leading-relaxed">
              Geometrik netliği ve yüksek x-yüksekliği ile koyu arka planlarda bile üstün okunabilirlik sağlayan modern sans-serif. Üst navigasyon, düğmeler ve ürün detayları için kullanılır.
            </p>
          </div>

          <div className="bg-[#140205] p-5 rounded-lg border border-white/5 space-y-3">
            <div className="font-sans text-3xl text-[#FFF5F5] font-light tracking-wide">
              Aa Bb Cc Gg Rr 123 &amp;
            </div>
            <div className="font-sans text-sm font-semibold uppercase tracking-[0.25em] text-[#DCB3B9]">
              SIGNATURE BOUQUETS · SEASONAL
            </div>
          </div>

          <div className="text-xs font-sans text-[#DCB3B9]/80 flex flex-wrap gap-2 pt-2 border-t border-[#740E20]/30">
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">Light 300</span>
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">Regular 400</span>
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">Medium 500</span>
            <span className="bg-[#3E0711]/60 px-2 py-0.5 rounded">SemiBold 600</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-serif text-2xl text-[#FFF5F5]">Tipografi Hiyerarşi Skalası</h3>
          <span className="text-xs font-sans text-[#DCB3B9]">CSS Değerlerini Kopyalamak İçin Tıklayın</span>
        </div>

        <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl overflow-hidden divide-y divide-[#740E20]/30">
          {TYPOGRAPHY_TOKENS.map((token: TypographyToken) => {
            const isSerif = token.fontFamily === 'Cormorant Garamond';
            return (
              <div
                key={token.id}
                className="p-5 sm:p-6 hover:bg-[#3E0711]/50 transition-colors group flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                
                <div className="w-full lg:w-72 space-y-1.5 shrink-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-medium text-[#FFF5F5]">{token.name}</span>
                    {isSerif ? (
                      <span className="text-[10px] bg-[#740E20]/60 text-[#F6E4E7] px-1.5 py-0.5 rounded font-serif">Serif</span>
                    ) : (
                      <span className="text-[10px] bg-[#3E0711] text-[#DCB3B9] px-1.5 py-0.5 rounded font-sans">Sans</span>
                    )}
                  </div>
                  <div className="text-[11px] font-sans text-[#DCB3B9]/70">{token.role}</div>
                  <div className="text-[11px] font-mono text-[#DCB3B9]/90 flex flex-wrap gap-x-3 gap-y-1 pt-1">
                    <span>Boyut: {token.fontSize.split('/')[0]}</span>
                    <span>Satır: {token.lineHeight}</span>
                    <span>Ağırlık: {token.fontWeight.split('(')[0]}</span>
                  </div>
                </div>

                {/* Sample Display */}
                <div className="flex-1 overflow-hidden py-1">
                  <div
                    className={`${isSerif ? 'font-serif' : 'font-sans'} text-[#FFF5F5] text-wrap-balance`}
                    style={{
                      fontSize: token.fontSize.split('/')[0].trim(),
                      lineHeight: token.lineHeight,
                      letterSpacing: token.letterSpacing,
                      textTransform: token.textTransform as any || 'none',
                    }}
                  >
                    {token.sampleText}
                  </div>
                  <div className="text-[11px] font-sans text-[#DCB3B9]/60 mt-1">
                    {token.usage}
                  </div>
                </div>

                <div className="shrink-0">
                  <button
                    onClick={() => copyTokenCSS(token)}
                    className="px-3 py-1.5 rounded-md bg-[#140205] hover:bg-[#3E0711] text-xs font-sans text-[#DCB3B9] hover:text-white border border-[#740E20]/40 transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                    title="CSS özelliklerini kopyala"
                  >
                    {copiedId === token.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Kopyalandı</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>CSS Kopyala</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#D1A354]" />
            <h3 className="font-serif text-xl text-[#FFF5F5]">Canlı Tipografi Test Cihazı</h3>
          </div>
          
          <div className="flex items-center gap-2 bg-[#140205] p-1 rounded-lg border border-[#740E20]/40">
            <button
              onClick={() => setPreviewFont('serif')}
              className={`px-3 py-1 rounded text-xs font-sans transition-all cursor-pointer ${
                previewFont === 'serif' ? 'bg-[#740E20] text-white' : 'text-[#DCB3B9]'
              }`}
            >
              Cormorant Garamond (Serif)
            </button>
            <button
              onClick={() => setPreviewFont('sans')}
              className={`px-3 py-1 rounded text-xs font-sans transition-all cursor-pointer ${
                previewFont === 'sans' ? 'bg-[#740E20] text-white' : 'text-[#DCB3B9]'
              }`}
            >
              Plus Jakarta Sans (Sans)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 space-y-1.5">
            <label className="text-xs font-sans text-[#DCB3B9]">Metni Değiştir</label>
            <input
              type="text"
              value={testText}
              onChange={(e) => setTestText(e.target.value)}
              className="w-full bg-[#140205] border border-[#740E20]/60 rounded-lg px-4 py-2.5 text-sm font-sans text-[#FFF5F5] focus:outline-none focus:border-[#DCB3B9]"
              placeholder="Önizlemek istediğiniz metni yazın..."
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs font-sans text-[#DCB3B9]">
              <span>Punto Büyüklüğü</span>
              <span className="font-mono text-[#FFF5F5]">{fontSizePx}px</span>
            </div>
            <input
              type="range"
              min="14"
              max="72"
              value={fontSizePx}
              onChange={(e) => setFontSizePx(Number(e.target.value))}
              className="w-full accent-[#9E152C] cursor-pointer mt-2"
            />
          </div>
        </div>

        <div className="bg-[#140205] border border-[#740E20]/50 rounded-xl p-8 min-h-[140px] flex items-center justify-center text-center overflow-x-auto shadow-inner">
          <p
            className={`${previewFont === 'serif' ? 'font-serif' : 'font-sans'} text-[#FFF5F5] transition-all`}
            style={{ fontSize: `${fontSizePx}px`, lineHeight: 1.2 }}
          >
            {testText || 'The Bouquet Edit — Petal & Co.'}
          </p>
        </div>
      </div>
    </section>
  );
};
