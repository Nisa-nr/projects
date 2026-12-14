import React, { useState } from 'react';
import { Copy, Check, Download, FileCode, CheckCircle2 } from 'lucide-react';
import { COLOR_CATEGORIES, TYPOGRAPHY_TOKENS, SPACING_TOKENS, RADIUS_TOKENS } from '../data/designTokens';

export const TokenExportSection: React.FC = () => {
  const [activeFormat, setActiveFormat] = useState<'css' | 'tailwind' | 'json' | 'scss'>('css');
  const [copied, setCopied] = useState<boolean>(false);

  // Generate CSS Variables
  const cssVariables = `:root {
  /* ==========================================================================
     Petal & Co. Design System — Romantic & Modern Design Tokens
     Extracted from Maison Rouge Photography Archive
     ========================================================================== */

  /* Color Tokens: Velvet Bordeaux & Wine */
  --petal-velvet-noir: #140205;
  --petal-bordeaux-deep: #280409;
  --petal-crimson-royale: #4A0813;
  --petal-garnet-bloom: #740E20;
  --petal-ruby-lustre: #9E152C;
  --petal-rosewood-flame: #C52641;

  /* Color Tokens: Romantic Petal & Blush */
  --petal-silk: #FFF5F5;
  --petal-blush-porcelain: #F6E4E7;
  --petal-dusty-peony: #DCB3B9;
  --petal-cashmere-mauve: #A77881;
  --petal-frosted-veil: rgba(246, 228, 231, 0.08);

  /* Color Tokens: Champagne & Gilded Bronze */
  --petal-champagne-glow: #FAF0E4;
  --petal-gilded-bloom: #D1A354;
  --petal-antique-bronze: #8D672A;

  /* Typography Families */
  --font-serif-display: 'Cormorant Garamond', Georgia, serif;
  --font-sans-interface: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;

  /* Spacing Scale (4px Base) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
  --space-24: 96px;

  /* Radius Tokens */
  --radius-none: 0px;
  --radius-sm: 2px;
  --radius-md: 6px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Elevation */
  --shadow-frosted-glass: 0 20px 50px rgba(0, 0, 0, 0.45), inset 0 0 0 1px rgba(246, 228, 231, 0.12);
  --shadow-velvet-ambient: 0 12px 32px rgba(20, 2, 5, 0.65);
}`;

  const tailwindConfig = `// tailwind.config.ts
import type { Config } from 'tailwindcss';

export default {
  theme: {
    extend: {
      colors: {
        petal: {
          noir: '#140205',
          bordeaux: '#280409',
          crimson: '#4A0813',
          garnet: '#740E20',
          ruby: '#9E152C',
          rosewood: '#C52641',
          silk: '#FFF5F5',
          blush: '#F6E4E7',
          peony: '#DCB3B9',
          mauve: '#A77881',
          champagne: '#FAF0E4',
          gold: '#D1A354',
          bronze: '#8D672A',
        },
      },
      fontFamily: {
        serif: ['"Cormorant Garamond"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'petal-pill': '9999px',
        'petal-card': '12px',
      },
      boxShadow: {
        'frosted-glass': '0 20px 50px rgba(0, 0, 0, 0.45)',
        'velvet': '0 12px 32px rgba(20, 2, 5, 0.65)',
      },
    },
  },
} satisfies Config;`;

  // Tokens JSON
  const designTokensJSON = JSON.stringify(
    {
      name: 'Petal & Co. Design Tokens',
      version: '1.0.0',
      description: 'Extracted romantic & modern design system tokens',
      color: {
        brand: {
          noir: { value: '#140205', type: 'color' },
          bordeaux: { value: '#280409', type: 'color' },
          crimson: { value: '#4A0813', type: 'color' },
          ruby: { value: '#9E152C', type: 'color' },
          silk: { value: '#FFF5F5', type: 'color' },
          blush: { value: '#F6E4E7', type: 'color' },
          peony: { value: '#DCB3B9', type: 'color' },
          gold: { value: '#D1A354', type: 'color' },
        },
      },
      typography: {
        fontFamily: {
          display: { value: 'Cormorant Garamond', type: 'fontFamily' },
          body: { value: 'Plus Jakarta Sans', type: 'fontFamily' },
        },
      },
      spacing: {
        base: { value: '4px', type: 'dimension' },
        cardGap: { value: '24px', type: 'dimension' },
        sectionPadding: { value: '64px', type: 'dimension' },
      },
      borderRadius: {
        pill: { value: '9999px', type: 'dimension' },
        editorialPhoto: { value: '0px', type: 'dimension' },
      },
    },
    null,
    2
  );

  // Generate SCSS
  const scssMap = `// _petal-tokens.scss
$petal-colors: (
  'velvet-noir': #140205,
  'bordeaux-deep': #280409,
  'crimson-royale': #4A0813,
  'garnet-bloom': #740E20,
  'ruby-lustre': #9E152C,
  'petal-silk': #FFF5F5,
  'blush-porcelain': #F6E4E7,
  'dusty-peony': #DCB3B9,
  'gilded-bloom': #D1A354
);

$petal-font-display: 'Cormorant Garamond', Georgia, serif;
$petal-font-interface: 'Plus Jakarta Sans', sans-serif;

@function petal-color($key) {
  @return map-get($petal-colors, $key);
}`;

  const currentSnippet =
    activeFormat === 'css'
      ? cssVariables
      : activeFormat === 'tailwind'
      ? tailwindConfig
      : activeFormat === 'json'
      ? designTokensJSON
      : scssMap;

  const handleCopy = () => {
    navigator.clipboard.writeText(currentSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const filename =
      activeFormat === 'css'
        ? 'petal-tokens.css'
        : activeFormat === 'tailwind'
        ? 'tailwind.config.ts'
        : activeFormat === 'json'
        ? 'petal-tokens.json'
        : '_petal-tokens.scss';
    const blob = new Blob([currentSnippet], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
          <span>05. Developer Handoff</span>
          <span aria-hidden="true">·</span>
          <span>Token Serialization</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFF5F5] font-normal tracking-tight">
          Token Kod Dışa Aktarımı
        </h2>
        <p className="font-sans text-sm sm:text-base text-[#F6E4E7]/80 max-w-3xl leading-relaxed">
          Tüm renk, tipografi, radius ve spacing tokenlerini doğrudan projenizde kullanmak üzere CSS Variables, Tailwind v4/v3, W3C JSON veya SCSS formatlarında tek tıkla kopyalayın ya da indirin.
        </p>
      </div>

      {/* Editor Box */}
      <div className="bg-[#140205] border border-[#740E20]/50 rounded-xl overflow-hidden shadow-2xl space-y-0">
        
        {/* Top bar with tabs  actions */}
        <div className="bg-[#280409] border-b border-[#740E20]/40 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1">
            <button
              onClick={() => setActiveFormat('css')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeFormat === 'css'
                  ? 'bg-[#740E20] text-white font-semibold'
                  : 'text-[#DCB3B9] hover:text-white hover:bg-[#3E0711]'
              }`}
            >
              CSS Variables
            </button>
            <button
              onClick={() => setActiveFormat('tailwind')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeFormat === 'tailwind'
                  ? 'bg-[#740E20] text-white font-semibold'
                  : 'text-[#DCB3B9] hover:text-white hover:bg-[#3E0711]'
              }`}
            >
              Tailwind Config
            </button>
            <button
              onClick={() => setActiveFormat('json')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeFormat === 'json'
                  ? 'bg-[#740E20] text-white font-semibold'
                  : 'text-[#DCB3B9] hover:text-white hover:bg-[#3E0711]'
              }`}
            >
              Tokens JSON (W3C)
            </button>
            <button
              onClick={() => setActiveFormat('scss')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors cursor-pointer ${
                activeFormat === 'scss'
                  ? 'bg-[#740E20] text-white font-semibold'
                  : 'text-[#DCB3B9] hover:text-white hover:bg-[#3E0711]'
              }`}
            >
              SCSS Map
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-md bg-[#3E0711] hover:bg-[#740E20] text-xs font-sans text-[#FFF5F5] transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm border border-[#740E20]/50"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Kopyalandı!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Kopyala</span>
                </>
              )}
            </button>

            <button
              onClick={handleDownload}
              className="px-3 py-1.5 rounded-md bg-[#9E152C] hover:bg-[#C52641] text-xs font-sans text-white transition-colors flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Download className="w-3.5 h-3.5" />
              <span>İndir</span>
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-6 overflow-x-auto max-h-[500px] text-xs font-mono text-[#F6E4E7]/90 leading-relaxed bg-[#140205]">
          <pre>
            <code>{currentSnippet}</code>
          </pre>
        </div>
      </div>
    </section>
  );
};
