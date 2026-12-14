import React from 'react';
import { Compass, Droplets, Palette, Sparkles, Truck, ShieldCheck } from 'lucide-react';
import { PROCESS_STEPS } from '../data/menuData';

export const ProcessSection: React.FC = () => {
  const getIcon = (name: string) => {
    switch (name) {
      case 'Compass':
        return <Compass className="w-5 h-5 text-[#D1A354]" />;
      case 'Droplets':
        return <Droplets className="w-5 h-5 text-[#D1A354]" />;
      case 'Palette':
        return <Palette className="w-5 h-5 text-[#D1A354]" />;
      case 'Sparkles':
        return <Sparkles className="w-5 h-5 text-[#D1A354]" />;
      case 'Truck':
        return <Truck className="w-5 h-5 text-[#D1A354]" />;
      default:
        return <Sparkles className="w-5 h-5 text-[#D1A354]" />;
    }
  };

  return (
    <section id="surec" className="py-24 bg-[#140205] text-[#FFF5F5] border-t border-[#740E20]/30 relative overflow-hidden">
      
      {/* Background Subtle Floral Atmosphere */}
      <div className="absolute top-1/2 left-0 w-96 h-96 bg-[#280409]/60 rounded-full blur-3xl pointer-events-none -translate-y-1/2 -translate-x-1/2" />
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-[#3E0711]/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 space-y-16">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
            <span>Zanaatkarlık İlkeleri</span>
            <span aria-hidden="true">·</span>
            <span>Third-Wave Felsefesi</span>
          </div>
          
          <h2 className="font-serif text-3xl sm:text-5xl text-[#FFF5F5] font-normal tracking-tight">
            Tohumdan Kalbe: <span className="italic text-[#DCB3B9]">5 Aşamada Çiçek Sürecimiz</span>
          </h2>
          
          <p className="font-sans text-xs sm:text-sm text-[#F6E4E7]/80 leading-relaxed">
            Sıradan çiçekçilerin aksine, her çiçeği yaşayan bir varlık olarak karşılıyor ve ona hak ettiği kondisyonlamayı sağlıyoruz. İşte Kütahya atölyemizde her buketin geçtiği 5 titiz aşama:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {PROCESS_STEPS.map((step, idx) => (
            <div
              key={step.stepNumber}
              className="group bg-[#280409] border border-[#740E20]/40 hover:border-[#DCB3B9]/50 rounded-xl p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 shadow-md hover:shadow-xl relative"
            >
              {/* İkon */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl sm:text-4xl text-[#740E20] group-hover:text-[#D1A354] transition-colors font-medium">
                    {step.stepNumber}
                  </span>
                  <div className="p-2.5 rounded-lg bg-[#140205] border border-[#740E20]/40 group-hover:border-[#D1A354]/40 transition-colors">
                    {getIcon(step.iconName)}
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="font-serif text-xl text-[#FFF5F5] group-hover:text-[#F6E4E7] transition-colors">
                    {step.title}
                  </h3>
                  <div className="text-[11px] font-sans font-medium text-[#D1A354] uppercase tracking-wider">
                    {step.subtitle}
                  </div>
                </div>

                <p className="font-sans text-xs text-[#F6E4E7]/80 leading-relaxed">
                  {step.description}
                </p>
              </div>

              {/* Not */}
              <div className="mt-4 pt-3 border-t border-[#740E20]/30 text-[11px] font-sans text-[#DCB3B9]/70 leading-normal">
                {step.detail}
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#140205] border border-[#D1A354]/50 flex items-center justify-center text-[#D1A354] shrink-0">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-serif text-lg sm:text-xl text-[#FFF5F5]">
                Petal &amp; Co. 7 Gün Tazelik Güvencesi
              </h4>
              <p className="text-xs font-sans text-[#DCB3B9]">
                Özel bitki besini ve bakım talimatlarımızla aranjmanlarımız en az 7 gün boyunca ilk günkü diriliğini korur.
              </p>
            </div>
          </div>

          <div className="text-xs font-sans text-[#F6E4E7] font-mono shrink-0 bg-[#140205] px-4 py-2 rounded-lg border border-white/5">
            Merkez Kütahya &middot; Soğuk Zincir Garantisi
          </div>
        </div>
      </div>
    </section>
  );
};
