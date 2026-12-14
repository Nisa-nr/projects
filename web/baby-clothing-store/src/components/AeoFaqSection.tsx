import React, { useState } from 'react';
import { 
  ChevronDown, 
  ChevronUp, 
  Sparkles, 
  HelpCircle, 
  Search, 
  CheckCircle2, 
  Bot,
  BrainCircuit,
  Share2
} from 'lucide-react';
import { FAQ_DATA } from '../data/aeoData';
import { FAQItem } from '../types';

export const AeoFaqSection: React.FC = () => {
  const [activeFaq, setActiveFaq] = useState<string | null>(FAQ_DATA[0].id);
  const [selectedCategory, setSelectedCategory] = useState<string>('Tümü');

  const categories = ['Tümü', 'Beden & Seçim', 'Kumaş & Sağlık', 'Kargo & Sipariş', 'Bakım & Yıkama'];

  const filteredFaqs = selectedCategory === 'Tümü'
    ? FAQ_DATA
    : FAQ_DATA.filter((item) => item.category === selectedCategory);

  return (
    <section 
      id="sss-ve-rehber"
      className="py-12 sm:py-16 bg-white border-y border-amber-100"
      itemScope
      itemType="https://schema.org/FAQPage"
    >
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* SSS bölümünün başlık kutusu */}
        <div className="bg-gradient-to-br from-amber-500/10 via-orange-500/5 to-transparent border border-amber-200/80 rounded-3xl p-6 sm:p-8 mb-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-900 text-xs font-black px-3 py-1 rounded-full mb-3">
                <BrainCircuit className="w-3.5 h-3.5 text-amber-600" />
                <span>Sıkça Sorulan Sorular & Ebeveyn Rehberi</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                Bebek ve Çocuk Giyimi Hakkında Merak Edilenler
              </h2>
              <p className="text-sm text-slate-600 mt-2 max-w-2xl leading-relaxed">
                Beden seçimi, kumaşlar, bakım ve sipariş hakkında en çok sorulan soruların kısa ve net yanıtları.
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0 bg-white p-3 rounded-2xl border border-amber-200/60 shadow-xs">
              <Bot className="w-8 h-8 text-amber-600 p-1.5 bg-amber-50 rounded-xl" />
              <div className="text-left text-xs">
                <span className="font-bold text-slate-800 block">Doğrudan Yanıtlar</span>
                <span className="text-[11px] text-emerald-700 font-semibold">✓ Kısa ve Net</span>
              </div>
            </div>
          </div>
        </div>

        {/* Soru kategorileri */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Açılıp kapanan soru listesi */}
        <div className="space-y-4">
          {filteredFaqs.map((faq) => {
            const isOpen = activeFaq === faq.id;
            return (
              <article
                key={faq.id}
                itemScope
                itemProp="mainEntity"
                itemType="https://schema.org/Question"
                className="bg-slate-50/70 hover:bg-slate-50 rounded-2xl border border-slate-200/80 overflow-hidden transition-all shadow-xs"
              >
                {/* Soru başlığı */}
                <button
                  type="button"
                  onClick={() => setActiveFaq(isOpen ? null : faq.id)}
                  className="w-full p-4 sm:p-5 text-left flex items-start justify-between gap-4 cursor-pointer"
                  aria-expanded={isOpen}
                >
                  <div className="flex items-start gap-3">
                    <span className="w-7 h-7 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                      ?
                    </span>
                    <div>
                      <h3 
                        itemProp="name" 
                        className="text-sm sm:text-base font-bold text-slate-900 hover:text-amber-700 transition-colors"
                      >
                        {faq.question}
                      </h3>
                      {/* Kısa cevap, soru kapalıyken de görünüyor */}
                      {!isOpen && (
                        <p className="text-xs text-slate-500 mt-1 line-clamp-1">
                          {faq.shortAnswer}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="p-1 rounded-lg bg-white border border-slate-200 text-slate-500 shrink-0">
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </div>
                </button>

                {/* Cevap içeriği */}
                {isOpen && (
                  <div
                    itemScope
                    itemProp="acceptedAnswer"
                    itemType="https://schema.org/Answer"
                    className="px-4 pb-5 sm:px-6 sm:pb-6 pt-1 text-slate-700 border-t border-slate-200/60 bg-white"
                  >
                    {/* Kısa cevap kutusu */}
                    <div className="bg-emerald-50/70 border border-emerald-200 rounded-xl p-3 mb-3 text-xs flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-emerald-900 block font-bold">Özet Cevap:</strong>
                        <p className="text-emerald-800 font-medium leading-relaxed" itemProp="text">
                          {faq.shortAnswer}
                        </p>
                      </div>
                    </div>

                    {/* Detaylı cevap */}
                    <div className="text-xs sm:text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                      {faq.fullAnswer}
                    </div>

                    {/* İlgili anahtar kelimeler */}
                    <div className="flex flex-wrap items-center gap-1.5 mt-4 pt-3 border-t border-slate-100">
                      <span className="text-[10px] text-slate-400 font-bold uppercase">Arama Terimleri:</span>
                      {faq.relatedKeywords.map((kw, i) => (
                        <span key={i} className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono">
                          #{kw}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
};
