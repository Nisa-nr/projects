import React from 'react';
import { MessageCircle, Phone, MapPin, Instagram, Heart, ArrowUp, Download } from 'lucide-react';

interface FooterProps {
  onOpenWhatsApp: () => void;
  onNavigateSection: (id: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenWhatsApp, onNavigateSection }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#140205] text-[#FFF5F5] border-t border-[#740E20]/40 pt-16 pb-24 md:pb-16 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* Top Tier: Big Brand CTA with WhatsApp */}
        <div className="bg-[#280409] border border-[#740E20]/50 rounded-2xl p-8 sm:p-12 flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl">
          <div className="space-y-3 text-center md:text-left">
            <span className="text-xs font-sans uppercase tracking-[0.25em] text-[#D1A354] font-semibold">
              Merkez Kütahya &middot; Hızlı İletişim &amp; Rezervasyon
            </span>
            <h3 className="font-serif text-3xl sm:text-4xl text-[#FFF5F5] font-normal leading-tight">
              Duygularınızı Çiçeklerin Zarafetiyle Anlatın
            </h3>
            <p className="font-sans text-xs sm:text-sm text-[#DCB3B9] max-w-xl">
              İster bugün teslim edilecek acil bir kırmızı gül buketi, ister haftalar sonrası için planlanan görkemli bir isteme çiçeği... Çiçek danışmanımız bir mesaj uzağınızda.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0 w-full sm:w-auto">
            <a
             
            >
              
            </a>

            <button
              onClick={onOpenWhatsApp}
              className="w-full sm:w-auto px-8 py-4 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-sans uppercase tracking-widest font-semibold transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle className="w-4 h-4 fill-white" />
              <span>WhatsApp'tan Sipariş Ver</span>
            </button>

            <a
              href="tel:+905440004343"
              className="w-full sm:w-auto px-6 py-4 rounded-full bg-[#140205] hover:bg-[#3E0711] text-white text-xs font-sans tracking-wide transition-all border border-[#740E20]/60 flex items-center justify-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-[#D1A354]" />
              <span>0544 000 43 43</span>
            </a>
          </div>
        </div>

        {/* Middle Tier: 4 Columns Navigation & Local Information */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pt-6 text-xs font-sans">
          
          {/* Brand Info */}
          <div className="space-y-4 md:col-span-1">
            <h4 className="font-serif text-2xl text-[#FFF5F5]">Petal &amp; Co.</h4>
            <p className="text-[#DCB3B9]/80 leading-relaxed">
              Kütahya Merkez'de üçüncü dalga butik çiçek atölyesi. Ekvador gülleri, el yapımı seramikler ve mühürlü el yazısı notlar.
            </p>
            <div className="text-[11px] text-[#D1A354]">
              &middot; Merkez, Kütahya (TR-43)
            </div>
          </div>

          {/* Quick Nav Links */}
          <div className="space-y-3">
            <h5 className="font-serif text-base text-[#FFF5F5]">Bölümler</h5>
            <ul className="space-y-2 text-[#DCB3B9]">
              <li>
                <button onClick={() => onNavigateSection('surec')} className="hover:text-white transition-colors cursor-pointer">
                  5 Aşamalı Çiçek Sürecimiz
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('menu')} className="hover:text-white transition-colors cursor-pointer">
                  Koleksiyon Menüsü
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('makale')} className="hover:text-white transition-colors cursor-pointer">
                  Kondisyonlama Makalesi
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('hakkimizda')} className="hover:text-white transition-colors cursor-pointer">
                  Hakkımızda &amp; Felsefemiz
                </button>
              </li>
              <li>
                <button onClick={() => onNavigateSection('konum')} className="hover:text-white transition-colors cursor-pointer">
                  Atölye Konumu &amp; Harita
                </button>
              </li>
            </ul>
          </div>

          {/* Menus Overview */}
          <div className="space-y-3">
            <h5 className="font-serif text-base text-[#FFF5F5]">Özel Kategoriler</h5>
            <ul className="space-y-2 text-[#DCB3B9]">
              <li>Tutku &amp; Aşk (İthal Güller)</li>
              <li>Zarafet &amp; Pastel Şakayıklar</li>
              <li>Beauty &amp; The Beast Solmayan Gül</li>
              <li>VIP Söz &amp; İsteme Çiçekleri</li>
              <li>101 Kırmızı Gül Kucak Demeti</li>
            </ul>
          </div>

          {/* Local Delivery Info */}
          <div className="space-y-3">
            <h5 className="font-serif text-base text-[#FFF5F5]">Kütahya Teslimat</h5>
            <p className="text-[#DCB3B9]/80 leading-relaxed">
              Ali Paşa Mah. Fatih Sultan Mehmet Bulv. No:14/A, Merkez / Kütahya
            </p>
            <p className="text-[#DCB3B9]/80 leading-relaxed">
              Her Gün: <strong>08:30 – 22:30</strong>
            </p>
            <div className="pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-[#DCB3B9] hover:text-[#FFF5F5] transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#D1A354]" />
                <span>@petalandco_kutahya</span>
              </a>
            </div>
          </div>
        </div>

        {/* Local SEO Keywords Tag Cloud (Quiet Unboxed Inline Text) */}
        <div className="pt-6 border-t border-[#740E20]/20 text-[11px] font-sans text-[#DCB3B9]/60 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
          <span>Kütahya Çiçekçi</span>
          <span aria-hidden="true">&middot;</span>
          <span>Kütahya Butik Çiçek</span>
          <span aria-hidden="true">&middot;</span>
          <span>Kütahya Kız İsteme Çiçeği</span>
          <span aria-hidden="true">&middot;</span>
          <span>Kütahya Söz Çiçeği</span>
          <span aria-hidden="true">&middot;</span>
          <span>Aynı Gün Gül Buketi Kütahya</span>
          <span aria-hidden="true">&middot;</span>
          <span>101 Gül Kütahya</span>
          <span aria-hidden="true">&middot;</span>
          <span>Solmayan Gül Kütahya</span>
          <span aria-hidden="true">&middot;</span>
          <span>Dumlupınar Üniversitesi Çiçek Teslimatı</span>
        </div>

        {/* Bottom Copyright & Back to Top */}
        <div className="pt-4 border-t border-[#740E20]/20 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-sans text-[#DCB3B9]/70">
          <p>&copy; 2026 Petal &amp; Co. Floristry Studio  Nisa Nur Aydıngün - 202551501007. Tüm hakları saklıdır. Merkez, Kütahya.</p>
          
          <button
            onClick={scrollToTop}
            className="flex items-center gap-1.5 hover:text-white transition-colors cursor-pointer"
          >
            <span>Yukarı Çık</span>
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
};
