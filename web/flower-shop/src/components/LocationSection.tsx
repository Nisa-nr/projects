import React from 'react';
import { MapPin, Clock, Phone, Navigation, MessageCircle, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface LocationSectionProps {
  onOpenWhatsApp: (topic?: string) => void;
}

export const LocationSection: React.FC<LocationSectionProps> = ({ onOpenWhatsApp }) => {
  const KUTAHYA_ZONES = [
    { name: 'Zafer Meydanı & Atatürk Bulvarı', time: '15-25 Dakika Hızlı Teslim' },
    { name: 'Ali Paşa & Germiyan Sokağı', time: '15 Dakika (Atölye Komşusu)' },
    { name: 'Zafertepe & Akkent Mahallesi', time: '20-35 Dakika' },
    { name: 'Dumlupınar Üniversitesi Kampüsü', time: '25-40 Dakika Öğrenci & Akademik' },
    { name: 'Bölücek, Yoncalı & Çevre İlçeler', time: 'Özel Randevulu VIP Servis' },
  ];

  const handleOpenGoogleMaps = () => {
    window.open('https://www.google.com/maps/search/?api=1&query=39.4242,29.9833', '_blank', 'noopener,noreferrer');
  };

  return (
    <section id="konum" className="py-24 bg-[#140205] text-[#FFF5F5] border-t border-[#740E20]/30 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-4">
          <div className="inline-flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
            <span>Atölye &amp; Teslimat Ağı</span>
            <span aria-hidden="true">·</span>
            <span>Kütahya Merkez</span>
          </div>

          <h2 className="font-serif text-3xl sm:text-5xl text-[#FFF5F5] font-normal tracking-tight">
            Konum &amp; Aynı Gün Teslimat
          </h2>

          <p className="font-sans text-xs sm:text-sm text-[#F6E4E7]/80 leading-relaxed">
            Kütahya'nın kalbinde yer alan atölyemizden tüm mahallelere ve kampüslere özel iklimlendirmeli kuryemizle aynı gün elden teslimat gerçekleştiriyoruz.
          </p>
        </div>

        {/* Harita */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          
          <div className="bg-[#280409] border border-[#740E20]/40 rounded-2xl p-6 sm:p-8 flex flex-col justify-between space-y-6 shadow-xl">
            <div className="space-y-6">
              
              {/* Adres Kutusu */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#140205] border border-[#740E20]/50 text-[#D1A354] shrink-0 mt-1">
                  <MapPin className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-lg text-[#FFF5F5]">Atölye Adresimiz</h4>
                  <p className="text-xs font-sans text-[#F6E4E7]/90 leading-relaxed">
                    Ali Paşa Mahallesi, Fatih Sultan Mehmet Bulvarı No:14/A<br />
                    43050 Merkez / Kütahya (Tarihi Germiyan Sokağı Yakını)
                  </p>
                </div>
              </div>

              {/* Saatler */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#140205] border border-[#740E20]/50 text-[#D1A354] shrink-0 mt-1">
                  <Clock className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-lg text-[#FFF5F5]">Çalışma &amp; Teslimat Saatleri</h4>
                  <p className="text-xs font-sans text-[#F6E4E7]/90">
                    Pazartesi – Pazar: <strong>08:30 – 22:30</strong> (Haftanın 7 Günü Açık)<br />
                    <span className="text-[#DCB3B9]/70 text-[11px]">
                      Özel günler (14 Şubat, Anneler Günü, İsteme günleri) 24 saat randevulu kurye.
                    </span>
                  </p>
                </div>
              </div>

              {/* İletişim */}
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-xl bg-[#140205] border border-[#740E20]/50 text-[#D1A354] shrink-0 mt-1">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-serif text-lg text-[#FFF5F5]">Sipariş &amp; Destek Hattı</h4>
                  <p className="text-xs font-sans text-[#F6E4E7]/90">
                    Telefon: <a href="tel:+905440004343" className="hover:text-white underline font-mono">+90 (544) 000 43 43</a><br />
                    WhatsApp: <span className="font-mono text-[#D1A354]">7/24 Canlı Çiçek Danışmanı</span>
                  </p>
                </div>
              </div>

              {/* Bölgeler */}
              <div className="pt-4 border-t border-[#740E20]/30 space-y-3">
                <h5 className="font-serif text-base text-[#FFF5F5] flex items-center gap-2">
                  <Navigation className="w-4 h-4 text-[#D1A354]" />
                  <span>Kütahya İçi Aynı Gün Teslimat Bölgeleri</span>
                </h5>
                <div className="space-y-2">
                  {KUTAHYA_ZONES.map((zone) => (
                    <div
                      key={zone.name}
                      className="flex items-center justify-between text-xs font-sans bg-[#140205] p-2.5 rounded-lg border border-white/5"
                    >
                      <span className="text-[#F6E4E7]">{zone.name}</span>
                      <span className="text-[#D1A354] font-medium text-[11px]">{zone.time}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Harita Button */}
            <div className="pt-4 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleOpenGoogleMaps}
                className="flex-1 py-3 px-4 rounded-full bg-[#140205] hover:bg-[#3E0711] text-xs font-sans text-[#FFF5F5] border border-[#740E20]/60 hover:border-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <Navigation className="w-3.5 h-3.5 text-[#D1A354]" />
                <span>Google Haritalar'da Aç</span>
              </button>

              <button
                onClick={() => onOpenWhatsApp('Kütahya Konum ve Yol Tarifi')}
                className="flex-1 py-3 px-4 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-xs font-sans text-white transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp'tan Konum İste</span>
              </button>
            </div>
          </div>

          {/* Map_Box */}
          <div className="bg-[#280409] border border-[#740E20]/40 rounded-2xl overflow-hidden relative flex flex-col shadow-xl">
            
            {/* Map Bar */}
            <div className="p-4 bg-[#140205] border-b border-[#740E20]/40 flex items-center justify-between text-xs font-sans text-[#DCB3B9]">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-white font-medium">Kütahya Merkez Harita Görünümü</span>
              </div>
              <span className="font-mono text-[11px] text-[#DCB3B9]/70">39.4242° K, 29.9833° D</span>
            </div>

            <div className="relative flex-1 min-h-[380px] bg-[#140205] flex items-center justify-center p-6 overflow-hidden">
              
              <div
                className="absolute inset-0 opacity-15"
                style={{
                  backgroundImage: `radial-gradient(circle at 50% 50%, #740E20 1px, transparent 1px), linear-gradient(to right, #740E20 1px, transparent 1px), linear-gradient(to bottom, #740E20 1px, transparent 1px)`,
                  backgroundSize: '32px 32px',
                }}
              />

              {/*  Radar  */}
              <div className="absolute w-64 h-64 rounded-full border border-[#D1A354]/20 animate-ping pointer-events-none" />
              <div className="absolute w-96 h-96 rounded-full border border-[#740E20]/30 pointer-events-none" />

              {/* Pin */}
              <div className="relative z-10 flex flex-col items-center group cursor-pointer" onClick={handleOpenGoogleMaps}>
                <div className="px-3.5 py-1.5 rounded-full bg-[#9E152C] text-white text-[11px] font-sans font-semibold tracking-wider shadow-xl flex items-center gap-1.5 border border-[#FFF5F5]/30 mb-2 animate-bounce">
                  <MapPin className="w-3.5 h-3.5 text-white" />
                  <span>Petal &amp; Co. Atölye</span>
                </div>
                <div className="w-5 h-5 rounded-full bg-[#D1A354] border-4 border-[#140205] shadow-lg" />
                <div className="w-10 h-2 bg-black/60 rounded-full blur-sm mt-1" />
              </div>

              <div className="absolute top-8 left-8 p-2 rounded-lg bg-[#280409]/90 border border-white/10 text-[10px] font-sans text-[#DCB3B9] backdrop-blur-sm shadow-md">
                <span>📍 Zafer Meydanı (0.8 km)</span>
              </div>

              <div className="absolute bottom-8 left-10 p-2 rounded-lg bg-[#280409]/90 border border-white/10 text-[10px] font-sans text-[#DCB3B9] backdrop-blur-sm shadow-md">
                <span>📍 Germiyan Sokağı (0.3 km)</span>
              </div>

              <div className="absolute top-12 right-8 p-2 rounded-lg bg-[#280409]/90 border border-white/10 text-[10px] font-sans text-[#DCB3B9] backdrop-blur-sm shadow-md">
                <span>📍 DPÜ Merkez (3.2 km)</span>
              </div>

              <div className="absolute bottom-4 inset-x-4 bg-[#140205]/90 border border-[#740E20]/50 backdrop-blur-md p-3.5 rounded-xl flex items-center justify-between text-xs font-sans">
                <span className="text-[#F6E4E7]">Adrese Yol Tarifi Başlat</span>
                <button
                  onClick={handleOpenGoogleMaps}
                  className="px-4 py-1.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-white text-[11px] font-medium transition-colors cursor-pointer"
                >
                  Rotayı Çiz &rarr;
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
