import React from 'react';
import { MessageCircle, Menu, Compass, Phone } from 'lucide-react';

interface StickyMobileBarProps {
  onOpenWhatsApp: () => void;
  onNavigateSection: (id: string) => void;
}

export const StickyMobileBar: React.FC<StickyMobileBarProps> = ({
  onOpenWhatsApp,
  onNavigateSection,
}) => {
  return (
    <div className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-[#140205]/95 backdrop-blur-md border-t border-[#740E20]/40 px-4 py-2.5 shadow-2xl">
      <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
        
        {/* Ara Button */}
        <a
          href="tel:+905440004343"
          className="p-2.5 rounded-full bg-[#280409] text-[#DCB3B9] hover:text-white border border-[#740E20]/50 transition-colors shrink-0"
          title="Bizi Arayın"
          aria-label="Telefonla ara"
        >
          <Phone className="w-4 h-4" />
        </a>

        {/* Menu */}
        <button
          onClick={() => onNavigateSection('menu')}
          className="py-2.5 px-3 rounded-full bg-[#280409] text-[#DCB3B9] hover:text-white border border-[#740E20]/50 text-xs font-sans whitespace-nowrap transition-colors"
        >
          Koleksiyonlar
        </button>

        {/* WhatsApp */}
        <button
          onClick={onOpenWhatsApp}
          className="flex-1 py-2.5 px-4 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-sans font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 shadow-lg shadow-[#25D366]/20 transition-all cursor-pointer truncate"
        >
          <MessageCircle className="w-4 h-4 fill-white shrink-0" />
          <span className="truncate">WhatsApp Sipariş</span>
        </button>
      </div>
    </div>
  );
};
