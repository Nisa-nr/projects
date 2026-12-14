import React from 'react';
import { Heart, Sparkles, Award, MapPin } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="hakkimizda" className="py-24 bg-[#140205] text-[#FFF5F5] border-t border-[#740E20]/30 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Text Story */}
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
              <span>Hakkımızda &middot; Kütahya Merkez</span>
              <span aria-hidden="true">·</span>
              <span>Atölye Hikayemiz</span>
            </div>

            <h2 className="font-serif text-3xl sm:text-5xl text-[#FFF5F5] font-normal tracking-tight leading-tight">
              Kütahya'da Yeni Nesil <br />
              <span className="italic text-[#DCB3B9]">Üçüncü Dalga Çiçekçilik</span>
            </h2>

            <div className="space-y-4 font-sans text-xs sm:text-sm text-[#F6E4E7]/85 leading-relaxed">
              <p>
                <strong>Petal &amp; Co.</strong>, Kütahya'nın tarihi sokaklarında kök salan zanaat ve seramik kültürünü, çağdaş Avrupa çiçek tasarım disipliniyle harmanlamak amacıyla kuruldu.
              </p>
              <p>
                Geleneksel çiçekçiliğin tekdüze, sentetik parlatıcılı ve naylon torbalı dünyasına sırtımızı döndük. Bizim için her buket; Ekvador vadilerinden gelen kadife kırmızı güllerin, Hollanda mezatlarından seçilen taze şakayıkların ve el yapımı özel seramik kapların birleştiği yaşayan bir heykeltıraşlık deneyimidir.
              </p>
              <p>
                Söz, nişan, evlilik teklifi ya da sıradan bir salı gününü unutulmaz kılmak istediğinizde; çiçeği sadece bir hediye değil, kalbinizden geçen sözcüklerin somutlaşmış hali olarak tasarlıyoruz.
              </p>
            </div>

            
            <div className="grid grid-cols-2 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-[#280409] border border-[#740E20]/40 space-y-1">
                <span className="font-serif text-2xl text-[#D1A354]">A+</span>
                <h4 className="font-serif text-base text-[#FFF5F5]">İthal Taze Saplar</h4>
                <p className="text-[11px] font-sans text-[#DCB3B9]/70">
                  Haftalık taze mezat akışı ile bayatlamamış çiçekler.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-[#280409] border border-[#740E20]/40 space-y-1">
                <span className="font-serif text-2xl text-[#D1A354]">100%</span>
                <h4 className="font-serif text-base text-[#FFF5F5]">Kütahya İçi VIP Kurye</h4>
                <p className="text-[11px] font-sans text-[#DCB3B9]/70">
                  İklimlendirmeli araçlarımızla elden sarsıntısız teslimat.
                </p>
              </div>
            </div>
          </div>

          
          <div className="relative">
            <div className="aspect-4/5 rounded-2xl overflow-hidden border border-[#740E20]/50 relative shadow-2xl bg-[#280409] group">
              <img
                src="/src/assets/images/kutahya_atelier_craft_1792484370143.jpg"
                alt="Petal & Co. Kütahya Atölyesi Çiçek Tasarım Masası ve Usta Çiçekçi"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover object-center filter brightness-95 group-hover:scale-102 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />
              
              <div className="absolute bottom-6 left-6 right-6 p-4 rounded-xl backdrop-blur-md bg-[#140205]/85 border border-[#DCB3B9]/20 text-xs font-sans text-[#DCB3B9] space-y-1 shadow-lg">
                <div className="font-serif text-base text-[#FFF5F5] flex items-center justify-between">
                  <span>Ali Paşa Atölyemiz, Kütahya</span>
                  <span className="text-[10px] font-sans uppercase tracking-wider text-[#D1A354] bg-[#280409] px-2 py-0.5 rounded border border-[#740E20]/50">
                    Canlı Atölye
                  </span>
                </div>
                <p className="text-[11px] text-[#DCB3B9]/80 leading-relaxed">
                  Usta ellerde taze Ekvador gülleri, kır çiçekleri ve el yapımı seramik vazoların buluştuğu hazırlık masamız.
                </p>
              </div>
            </div>

           
            <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-[#9E152C] border-2 border-[#140205] text-white flex flex-col items-center justify-center text-center shadow-xl p-2 hidden sm:flex">
              <span className="text-[9px] uppercase font-sans tracking-widest font-bold">MERKEZ</span>
              <span className="font-serif text-xs italic font-medium">Kütahya</span>
              <span className="text-[8px] font-mono">TR-43</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
