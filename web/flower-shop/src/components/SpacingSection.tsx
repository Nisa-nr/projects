import React from 'react';
import { Move, Maximize2, ShieldCheck, Box, Sparkles } from 'lucide-react';
import { SPACING_TOKENS, RADIUS_TOKENS, ELEVATION_TOKENS } from '../data/designTokens';

export const SpacingSection: React.FC = () => {
  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/*  Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
          <span>03. Design Tokens</span>
          <span aria-hidden="true">·</span>
          <span>Spatial &amp; Dimensional Math</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFF5F5] font-normal tracking-tight">
          Spacing, Radius &amp; Yüzey Sistemi
        </h2>
        <p className="font-sans text-sm sm:text-base text-[#F6E4E7]/80 max-w-3xl leading-relaxed">
          Petal &amp; Co. tasarım sistemi, 4px/8px modüler ızgara ritmi üzerine inşa edilmiştir.
          Görseldeki 4 sütunlu simetrik ürün ızgarası, editoryal nefes alma alanları ve buzlu cam (frosted glass) derinliği matematiksel kurallarla standardize edilmiştir.
        </p>
      </div>

     
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#280409] border border-[#740E20]/50 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-[#D1A354] font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Konteyner Matematiği</span>
          </div>
          <h4 className="font-serif text-lg text-[#FFF5F5]">Dış Dolgu &ge; İç Aralık</h4>
          <p className="font-sans text-xs text-[#DCB3B9] leading-relaxed">
            Konteyner dış padding değeri (örn. <code className="text-[#FFF5F5] font-mono">p-6 / 24px</code>), çocuklar arasındaki boşluktan (gap) daima büyük ya da eşit tutulur.
          </p>
        </div>

        <div className="bg-[#280409] border border-[#740E20]/50 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-[#D1A354] font-semibold">
            <Box className="w-4 h-4" />
            <span>Buton Oran Dengesi</span>
          </div>
          <h4 className="font-serif text-lg text-[#FFF5F5]">Yatay &asymp; 2&times; Dikey</h4>
          <p className="font-sans text-xs text-[#DCB3B9] leading-relaxed">
            Düğme padding oranlarında <code className="text-[#FFF5F5] font-mono">py-2.5 px-6</code> (10px dikey, 24px yatay) kullanılarak lüks editoryal şıklık sağlanır.
          </p>
        </div>

        <div className="bg-[#280409] border border-[#740E20]/50 rounded-xl p-5 space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-sans uppercase tracking-wider text-[#D1A354] font-semibold">
            <Maximize2 className="w-4 h-4" />
            <span>İç İçe Radius Formülü</span>
          </div>
          <h4 className="font-serif text-lg text-[#FFF5F5]">r_iç = r_dış - dolgu</h4>
          <p className="font-sans text-xs text-[#DCB3B9] leading-relaxed">
            İç içe geçen kartlarda köşe yarıçapı aritmetik olarak hesaplanır, böylece görsel çarpıklık veya boşluk taşması önlenir.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-2xl text-[#FFF5F5]">4px Tabanlı Spacing Skalası</h3>
        <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl overflow-hidden divide-y divide-[#740E20]/30">
          {SPACING_TOKENS.map((token) => (
            <div
              key={token.name}
              className="p-4 sm:p-5 hover:bg-[#3E0711]/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-sans"
            >
              <div className="flex items-center gap-4 w-44 shrink-0">
                <span className="font-mono text-xs font-semibold text-[#FFF5F5]">{token.name}</span>
                <span className="text-[11px] font-mono text-[#DCB3B9]/80">{token.sizePx}px ({token.sizeRem})</span>
              </div>

              {/* Visual meter bar */}
              <div className="flex-1 max-w-md flex items-center gap-3">
                <div
                  className="h-3 bg-[#9E152C] rounded-sm transition-all"
                  style={{ width: `${Math.min(token.sizePx * 2.5, 300)}px` }}
                />
                <code className="text-[10px] font-mono text-[#DCB3B9]/60">{token.tailwindClass}</code>
              </div>

              <div className="text-[#F6E4E7]/80 text-[11px] sm:text-right flex-1">
                {token.usage}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <h3 className="font-serif text-2xl text-[#FFF5F5]">Köşe Yarıçapı (Border Radius) Tokens</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {RADIUS_TOKENS.map((r) => (
            <div
              key={r.name}
              className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-5 space-y-3 flex flex-col justify-between"
            >
              <div className="space-y-1">
                <span className="font-mono text-xs font-semibold text-[#FFF5F5]">{r.name}</span>
                <div className="text-[11px] font-mono text-[#DCB3B9]">{r.sizePx} ({r.tailwindClass})</div>
              </div>

              <div className="h-16 w-full bg-[#140205] border border-[#DCB3B9]/40 flex items-center justify-center text-[10px] text-[#DCB3B9] transition-all"
                   style={{
                     borderRadius: r.name === 'radius-none' ? '0px' : r.name === 'radius-sm' ? '2px' : r.name === 'radius-md' ? '6px' : r.name === 'radius-lg' ? '12px' : '9999px'
                   }}
              >
                Önizleme
              </div>

              <p className="text-[11px] font-sans text-[#DCB3B9]/80 leading-normal">
                {r.description}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Elevation & Frosted Glass Spec */}
      <div className="space-y-4">
        <h3 className="font-serif text-2xl text-[#FFF5F5]">Yüzey Derinliği &amp; Buzlu Cam (Frosted Glass)</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ELEVATION_TOKENS.map((elev) => (
            <div
              key={elev.name}
              className="bg-[#280409] border border-[#740E20]/50 rounded-xl p-6 space-y-4 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <h4 className="font-serif text-lg text-[#FFF5F5]">{elev.name}</h4>
                <p className="font-sans text-xs text-[#DCB3B9]">{elev.description}</p>
              </div>

              <div className="p-4 rounded-lg bg-[#140205] flex items-center justify-center text-center">
                <div
                  className="px-6 py-4 rounded-lg backdrop-blur-md bg-[#280409]/60 border border-[#DCB3B9]/20 text-xs font-serif text-[#FFF5F5]"
                  style={{ boxShadow: elev.shadow }}
                >
                  Yüzey Etkisi
                </div>
              </div>

              <div className="text-[10px] font-mono text-[#DCB3B9]/70 bg-[#140205] p-2.5 rounded border border-white/5 break-all">
                {elev.shadow}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
