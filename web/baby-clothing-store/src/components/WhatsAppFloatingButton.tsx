import React from 'react';
import { MessageCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const WhatsAppFloatingButton: React.FC = () => {
  const { whatsappPhoneNumber, cart, totalPrice, openCart } = useCart();

  const handleAction = () => {
    if (cart.length > 0) {
      // Sepette ürün varsa direkt sepeti açıyoruz, yoksa WhatsApp'a yönlendiriyoruz
      openCart();
    } else {
      const msg = encodeURIComponent('Merhaba Cheri Bebe, ürünleriniz hakkında WhatsApp üzerinden bilgi ve destek almak istiyorum.');
      window.open(`https://wa.me/${whatsappPhoneNumber}?text=${msg}`, '_blank');
    }
  };

  return (
    <aside 
      aria-label="WhatsApp İletişim Butonu"
      className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-30 flex flex-col items-end gap-2"
    >
      <button
        onClick={handleAction}
        className="group flex items-center gap-2.5 bg-emerald-600 hover:bg-emerald-500 text-white pl-3.5 pr-4 py-3 rounded-full shadow-2xl shadow-emerald-600/40 border-2 border-white/80 active-press transition-all cursor-pointer"
        title="WhatsApp Destek & Sipariş"
      >
        <div className="relative">
          <MessageCircle className="w-6 h-6 fill-white" />
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-300 rounded-full animate-ping"></span>
        </div>
        <div className="text-left hidden sm:block">
          <span className="block text-[10px] text-emerald-100 font-semibold uppercase tracking-wider">
            WhatsApp Sipariş & Destek
          </span>
          <span className="block text-xs font-black">
            {cart.length > 0 ? `Sepeti Onayla (${totalPrice} TL)` : 'Danışmana Yazın'}
          </span>
        </div>
      </button>
    </aside>
  );
};
