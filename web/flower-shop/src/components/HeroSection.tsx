import React, { useRef, useEffect, useState } from 'react';
import { ArrowDown, MessageCircle, Sparkles, Volume2, VolumeX, Play, Pause } from 'lucide-react';

interface HeroSectionProps {
  onOpenWhatsApp: (productName?: string) => void;
  onExploreMenu: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  onOpenWhatsApp,
  onExploreMenu,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [scrollProgress, setScrollProgress] = useState<number>(0);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (!heroContainerRef.current || !videoRef.current) {
            ticking = false;
            return;
          }

          const rect = heroContainerRef.current.getBoundingClientRect();
          const windowHeight = window.innerHeight;
          const totalHeight = rect.height;
          
          // Scroll kaydırma hesabı
          const scrolled = -rect.top;
          const maxScroll = totalHeight - windowHeight;

          if (maxScroll > 0) {
            const rawProgress = Math.min(Math.max(scrolled / maxScroll, 0), 1);
            setScrollProgress(rawProgress);

            const video = videoRef.current;
            if (video && video.duration && !isNaN(video.duration)) {
              // Smoothly map scroll progress to video duration
              const targetTime = rawProgress * video.duration;
              if (Math.abs(video.currentTime - targetTime) > 0.05) {
                video.currentTime = targetTime;
              }
            }
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  return (
    <div
      ref={heroContainerRef}
      className="relative w-full min-h-[140vh] bg-[#140205] text-[#FFF5F5]"
    >
      {/* Video alanı ayarlamaları */}
      <div className="sticky top-16 h-[calc(100vh-4rem)] w-full overflow-hidden flex items-center justify-center">
        
        {/* Hero videosu */}
        <video
          ref={videoRef}
          src="/assets/aistudio/My_first_board_Bouquet_Handoff_Hero_Video_3YUdYjUB_3edaa865.mp4"
          playsInline
          muted
          loop
          autoPlay
          className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.82] contrast-105 pointer-events-none"
        />

        {/* Sinematik ayarları */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#140205] via-[#140205]/40 to-[#140205]/75 pointer-events-none" />
        <div className="absolute inset-0 bg-radial from-transparent via-[#140205]/20 to-[#140205]/85 pointer-events-none" />

        
        <div className="relative z-10 max-w-4xl mx-auto px-6 text-center space-y-6 sm:space-y-8">
          
         
          <div className="flex items-center justify-center text-[11px] sm:text-xs font-sans tracking-[0.35em] uppercase text-[#D1A354] font-medium">
            <span>Kütahya Merkez</span>
          </div>

          
          <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl text-[#FFF5F5] font-normal tracking-tight leading-[1.05]">
            Petal &amp; Co.
          </h1>

          
          <p className="font-serif italic text-xl sm:text-2xl lg:text-3xl text-[#F6E4E7]/90 max-w-2xl mx-auto leading-relaxed">
            "Zarafetle Elden Ele: Duyguların Çiçek Hali"
          </p>

          <p className="font-sans text-xs sm:text-sm text-[#F6E4E7]/80 max-w-xl mx-auto leading-relaxed">
            Bazen tek bir yaprak, söylenmemiş binlerce cümlenin en zarif yankısıdır. Aşkınızı, özleminizi ve kalbinizin en saf hislerini taçyaprakların büyüsüyle birbirine fısıldıyoruz.
          </p>

          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button
              onClick={onExploreMenu}
              className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-[#FFF5F5] text-xs font-sans tracking-widest uppercase transition-all duration-300 shadow-xl shadow-[#9E152C]/20 border border-[#DCB3B9]/30 flex items-center justify-center gap-2 cursor-pointer group"
            >
              <span>Koleksiyonları Keşfet</span>
              <ArrowDown className="w-3.5 h-3.5 group-hover:translate-y-1 transition-transform" />
            </button>

            <button
              onClick={() => onOpenWhatsApp()}
              className="w-full sm:w-auto px-7 py-3.5 rounded-full bg-[#140205]/80 hover:bg-[#280409] text-[#FFF5F5] text-xs font-sans tracking-widest uppercase transition-all duration-300 border border-[#DCB3B9]/30 backdrop-blur-md flex items-center justify-center gap-2 cursor-pointer shadow-lg"
            >
              <MessageCircle className="w-4 h-4 text-[#D1A354]" />
              <span>WhatsApp Hızlı Sipariş</span>
            </button>
          </div>

          {/* Micro Trust Indicators */}
          <div className="pt-4 flex items-center justify-center gap-4 text-[11px] font-sans text-[#DCB3B9]/70">
            <span>Aynı Gün Kütahya İçi Teslim</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>Özel İklimlendirmeli Taşıma</span>
            <span aria-hidden="true" className="opacity-40">·</span>
            <span>%100 Taze İthal Saplar</span>
          </div>
        </div>

        
        
        
      </div>
    </div>
  );
};