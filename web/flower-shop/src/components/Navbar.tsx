import React, { useState } from 'react';
import { MessageCircle, Menu, X, Phone, MapPin, Download } from 'lucide-react';

interface NavbarProps {
  onOpenWhatsApp: () => void;
  onNavigateSection: (id: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  onOpenWhatsApp,
  onNavigateSection,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  return (
    <header className="sticky top-0 z-50 w-full bg-[#140205] border-b border-[#740E20]/60 shadow-xl shadow-black/60 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-8 h-16">
          
          <div className="flex items-center gap-3 shrink-0">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="text-2xl font-serif tracking-wide text-[#FFF5F5] hover:text-[#F6E4E7] whitespace-nowrap shrink-0 transition-colors"
            >
              Petal &amp; Co.
            </a>
            <span className="hidden xl:inline-block text-[10px] font-sans uppercase tracking-[0.2em] text-[#DCB3B9]/70 border-l border-[#740E20]/50 pl-3">
              Merkez Kütahya
            </span>
          </div>

          {/*  Menü, İletişim, Konum  */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-sans tracking-widest uppercase font-medium text-[#DCB3B9]">
            <button
              onClick={() => handleNavClick('menu')}
              className="hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#D1A354]"
            >
              Menü
            </button>
            <button
              onClick={() => handleNavClick('konum')}
              className="hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#D1A354]"
            >
              Konum
            </button>
            <button
              onClick={onOpenWhatsApp}
              className="hover:text-[#FFF5F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b border-transparent hover:border-[#D1A354]"
            >
              İletişim
            </button>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">

            <button
              onClick={onOpenWhatsApp}
              className="hidden sm:inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-[#FFF5F5] text-xs font-sans uppercase tracking-wider font-semibold transition-all duration-300 shadow-md shadow-[#9E152C]/30 border border-[#DCB3B9]/30 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <MessageCircle className="w-3.5 h-3.5 fill-white" />
              <span>WhatsApp Sipariş</span>
            </button>

            {/* Mobile Menü Hamburger */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-full bg-[#280409] text-[#DCB3B9] hover:text-white border border-[#740E20]/50 transition-colors cursor-pointer"
              aria-label="Menüyü aç/kapat"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-[#180306] border-t border-[#740E20]/50 py-4 px-2 space-y-3 text-xs font-sans animate-in fade-in duration-200">
            <button
              onClick={() => handleNavClick('menu')}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#280409] text-[#DCB3B9] hover:text-white transition-colors uppercase tracking-wider font-medium"
            >
              Menü (Tüm Koleksiyonlar)
            </button>
            <button
              onClick={() => handleNavClick('konum')}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#280409] text-[#DCB3B9] hover:text-white transition-colors uppercase tracking-wider font-medium"
            >
              Konum (Atölye &amp; Harita)
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenWhatsApp();
              }}
              className="w-full text-left py-2 px-3 rounded-lg hover:bg-[#280409] text-[#DCB3B9] hover:text-white transition-colors uppercase tracking-wider font-medium"
            >
              İletişim &amp; WhatsApp
            </button>

            <div className="pt-2 border-t border-[#740E20]/30 space-y-2">
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  onOpenWhatsApp();
                }}
                className="w-full py-3 rounded-full bg-[#25D366] text-white font-semibold uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp ile Hızlı Sipariş</span>
              </button>

              <a
                href="tel:+905440004343"
                className="w-full py-2.5 rounded-full bg-[#280409] text-white flex items-center justify-center gap-2 text-xs border border-white/10"
              >
                <Phone className="w-3.5 h-3.5 text-[#D1A354]" />
                <span>0544 000 43 43 (Hemen Ara)</span>
              </a>
            </div>
          </div>
        )}
      </div>
    </header>
  );
};
