import React from 'react';
import { Home, Grid, Search, ShoppingBag, MessageCircle, User } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CategorySlug } from '../types';

interface MobileBottomNavProps {
  currentCategory: CategorySlug;
  onSelectCategory: (category: CategorySlug) => void;
  onOpenSearch: () => void;
  onOpenProfile: () => void;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentCategory,
  onSelectCategory,
  onOpenSearch,
  onOpenProfile,
}) => {
  const { totalItems, openCart, whatsappPhoneNumber } = useCart();
  const { isLoggedIn } = useAuth();

  return (
    <nav 
      aria-label="Mobil Hızlı Menü"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-lg border-t-2 border-[#FFE9EC] px-2 py-1.5 shadow-[0_-4px_20px_rgba(101,0,30,0.08)]"
    >
      <div className="flex items-center justify-around max-w-md mx-auto">
        {/* Ana sayfa butonu */}
        <button
          onClick={() => onSelectCategory('tumu')}
          className={`flex flex-col items-center justify-center p-1.5 rounded-lg active-press cursor-pointer font-bubbly ${
            currentCategory === 'tumu' ? 'text-[#65001E] font-bold' : 'text-slate-500'
          }`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Ana Sayfa</span>
        </button>

        {/* Kategoriler butonu */}
        <button
          onClick={() => onSelectCategory('mont-kaban')}
          className={`flex flex-col items-center justify-center p-1.5 rounded-lg active-press cursor-pointer font-bubbly ${
            currentCategory !== 'tumu' ? 'text-[#65001E] font-bold' : 'text-slate-500'
          }`}
        >
          <Grid className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Koleksiyon</span>
        </button>

        {/* Ortadaki WhatsApp butonu */}
        <a
          href={`https://wa.me/${whatsappPhoneNumber}?text=${encodeURIComponent('Merhaba Cheri Bebe, ürünleriniz hakkında bilgi almak istiyorum.')}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex flex-col items-center justify-center -mt-4 bg-[#65001E] text-white p-3 rounded-full shadow-lg shadow-[#65001E]/40 active-press border-2 border-white cursor-pointer"
          title="WhatsApp Destek Hattı"
        >
          <MessageCircle className="w-5 h-5 fill-white" />
        </a>

        {/* Sepet butonu */}
        <button
          onClick={openCart}
          className="relative flex flex-col items-center justify-center p-1.5 rounded-lg text-slate-600 active-press cursor-pointer font-bubbly"
        >
          <ShoppingBag className="w-5 h-5 text-[#65001E]" />
          {totalItems > 0 && (
            <span className="absolute top-0 right-1.5 bg-[#FFBACF] text-[#65001E] text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
              {totalItems}
            </span>
          )}
          <span className="text-[10px] mt-0.5 font-bold text-[#65001E]">Sepetim</span>
        </button>

        {/* Profil butonu */}
        <button
          onClick={onOpenProfile}
          className="flex flex-col items-center justify-center p-1.5 rounded-lg text-slate-500 active-press cursor-pointer font-bubbly"
        >
          <User className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">{isLoggedIn ? 'Hesabım' : 'Giriş'}</span>
        </button>
      </div>
    </nav>
  );
};
