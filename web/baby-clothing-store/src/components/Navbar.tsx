import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Search, 
  User, 
  MessageCircle, 
  X, 
  ChevronDown,
  Ruler
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES, PRODUCTS } from '../data/products';
import { CategorySlug } from '../types';
import { CheriBebeLogo } from './CheriBebeLogo';

interface NavbarProps {
  selectedCategory: CategorySlug;
  onSelectCategory: (category: CategorySlug) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onOpenSizeGuide: () => void;
  selectedGender: 'tumu' | 'kiz' | 'erkek' | 'unisex';
  onSelectGender: (gender: 'tumu' | 'kiz' | 'erkek' | 'unisex') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onOpenSizeGuide,
  selectedGender,
  onSelectGender,
}) => {
  const { totalItems, openCart, whatsappPhoneNumber } = useCart();
  const { user, isLoggedIn, openAuthModal, logout } = useAuth();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b-2 border-[#FFE9EC] shadow-xs">
      {/* En üstteki duyuru şeridi */}
      <div className="bg-gradient-to-r from-[#65001E] via-[#8b0029] to-[#65001E] text-white text-xs py-2 px-4 font-bubbly font-bold">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 overflow-hidden whitespace-nowrap text-ellipsis">
            <span className="inline-flex items-center justify-center bg-[#FFBACF] text-[#65001E] px-2.5 py-0.5 rounded-full text-[11px] font-black shadow-xs">
              🍒 CHERİ BEBE
            </span>
            <span className="hidden sm:inline font-medium">500 TL Üzeri Ücretsiz Kargo</span>
            <span className="hidden md:inline font-medium">• Şeker Tadında Organik Bebek & Çocuk Giyimi</span>
            <span className="hidden lg:inline font-medium">• WhatsApp ile Anında Sipariş</span>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0 text-xs">
            <button
              onClick={onOpenSizeGuide}
              className="hover:text-[#FFBACF] hidden sm:flex items-center gap-1 cursor-pointer transition-colors"
              title="Bebek ve Çocuk Beden Tablosu"
            >
              <Ruler className="w-3.5 h-3.5" />
              <span>Beden Rehberi</span>
            </button>
          </div>
        </div>
      </div>

      {/* Ana menü */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-3">
          {/* Logo, tıklayınca filtreler sıfırlanıp başa dönüyor */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                onSelectCategory('tumu');
                onSelectGender('tumu');
              }}
              className="flex items-center text-left cursor-pointer"
            >
              <CheriBebeLogo size="md" variant="burgundy" />
            </button>
          </div>

          {/* Ortadaki cinsiyet butonları (sadece geniş ekranda) */}
          <div className="hidden lg:flex items-center bg-[#FFE9EC] p-1.5 rounded-2xl border border-[#FFBACF]">
            <button
              onClick={() => onSelectGender('tumu')}
              className={`px-3 py-1 rounded-xl text-xs font-bubbly font-bold transition-all cursor-pointer ${
                selectedGender === 'tumu'
                  ? 'bg-[#65001E] text-white shadow-xs'
                  : 'text-[#65001E] hover:bg-white/60'
              }`}
            >
              Tümü 🍒
            </button>
            <button
              onClick={() => onSelectGender('kiz')}
              className={`px-3 py-1 rounded-xl text-xs font-bubbly font-bold transition-all cursor-pointer ${
                selectedGender === 'kiz'
                  ? 'bg-[#65001E] text-white shadow-xs'
                  : 'text-[#65001E] hover:bg-white/60'
              }`}
            >
              👧 Kız Çocuk
            </button>
            <button
              onClick={() => onSelectGender('erkek')}
              className={`px-3 py-1 rounded-xl text-xs font-bubbly font-bold transition-all cursor-pointer ${
                selectedGender === 'erkek'
                  ? 'bg-[#65001E] text-white shadow-xs'
                  : 'text-[#65001E] hover:bg-white/60'
              }`}
            >
              👦 Erkek Çocuk
            </button>
            <button
              onClick={() => onSelectGender('unisex')}
              className={`px-3 py-1 rounded-xl text-xs font-bubbly font-bold transition-all cursor-pointer ${
                selectedGender === 'unisex'
                  ? 'bg-[#65001E] text-white shadow-xs'
                  : 'text-[#65001E] hover:bg-white/60'
              }`}
            >
              👶 Unisex
            </button>
          </div>

          {/* Arama kutusu (masaüstü) */}
          <div className="hidden md:flex flex-1 max-w-xs mx-4">
            <div className="relative w-full">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B05D76]" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Şeker tulum, mont veya tişört ara..."
                className="w-full pl-10 pr-9 py-2 rounded-2xl bg-[#FFF5F7] border border-[#FFBACF] focus:bg-white focus:border-[#65001E] focus:ring-2 focus:ring-[#FFBACF]/50 text-xs font-medium outline-none transition-all placeholder:text-[#B05D76]/70 text-[#2B2B2B]"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Sağdaki butonlar */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            {/* Mobilde aramayı açan buton */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="md:hidden p-2.5 rounded-2xl text-[#65001E] bg-[#FFE9EC] hover:bg-[#FFBACF] cursor-pointer transition-colors"
              aria-label="Arama"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            {/* WhatsApp destek bağlantısı */}
            <a
              href={`https://wa.me/${whatsappPhoneNumber}?text=${encodeURIComponent('Merhaba Cheri Bebe, ürünleriniz ve sipariş hakkında bilgi almak istiyorum.')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-xs font-bubbly font-bold border border-emerald-200 transition-colors"
              title="WhatsApp Müşteri Desteği"
            >
              <MessageCircle className="w-4 h-4 text-emerald-600 fill-emerald-600" />
              <span>WhatsApp Hattı</span>
            </a>

            {/* Giriş / hesap butonu */}
            <div className="relative">
              {isLoggedIn ? (
                <button
                  onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FFE9EC] text-[#65001E] hover:bg-[#FFBACF]/60 text-xs font-bubbly font-bold border border-[#FFBACF] transition-colors cursor-pointer"
                >
                  <User className="w-4 h-4 text-[#65001E]" />
                  <span className="max-w-[80px] truncate">
                    {user.fullName.split(' ')[0] || 'Hesabım'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#65001E]" />
                </button>
              ) : (
                <button
                  onClick={() => openAuthModal('login')}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-[#FFE9EC] text-[#65001E] hover:bg-[#FFBACF] text-xs font-bubbly font-bold transition-colors cursor-pointer border border-[#FFBACF]"
                >
                  <User className="w-4 h-4 text-[#65001E]" />
                  <span className="hidden sm:inline">Giriş</span>
                </button>
              )}

              {/* Hesap menüsü */}
              {isLoggedIn && isUserMenuOpen && (
                <div 
                  className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-2xl border-2 border-[#FFE9EC] py-2 z-50 animate-in fade-in zoom-in-95"
                  onMouseLeave={() => setIsUserMenuOpen(false)}
                >
                  <div className="px-4 py-2 border-b border-[#FFE9EC] bg-[#FFF5F7]">
                    <p className="text-xs font-bubbly font-bold text-[#65001E]">{user.fullName || 'Değerli Anne/Baba'}</p>
                    <p className="text-[11px] text-slate-500 truncate">{user.phone || user.email}</p>
                    {user.district && (
                      <p className="text-[11px] text-[#B05D76] mt-0.5 truncate font-medium">
                        📍 {user.district}, {user.city}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      openAuthModal('register');
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-medium text-slate-700 hover:bg-[#FFE9EC] flex items-center gap-2 cursor-pointer"
                  >
                    <User className="w-3.5 h-3.5 text-[#65001E]" />
                    <span>Teslimat Bilgilerini Düzenle</span>
                  </button>
                  <button
                    onClick={() => {
                      setIsUserMenuOpen(false);
                      logout();
                    }}
                    className="w-full text-left px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 cursor-pointer border-t border-slate-50"
                  >
                    <span>Çıkış Yap</span>
                  </button>
                </div>
              )}
            </div>

            {/* Sepet butonu */}
            <button
              onClick={openCart}
              className="relative p-2.5 rounded-2xl bg-[#65001E] hover:bg-[#8b0029] text-white font-bubbly font-bold flex items-center gap-2 shadow-lg shadow-[#65001E]/30 active-press cursor-pointer transition-all"
              aria-label="Sepeti Aç"
            >
              <ShoppingBag className="w-4.5 h-4.5" />
              <span className="hidden sm:inline text-xs">Sepetim</span>
              {totalItems > 0 && (
                <span className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-[#FFBACF] text-[#65001E] text-[11px] font-black rounded-full flex items-center justify-center ring-2 ring-white">
                  {totalItems}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobilde açılan arama kutusu */}
        {isSearchOpen && (
          <div className="md:hidden pb-3 pt-1">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#B05D76]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Mont, bebek tulumu, keten gömlek ara..."
                className="w-full pl-10 pr-9 py-2.5 rounded-2xl bg-[#FFF5F7] border border-[#FFBACF] text-xs font-medium outline-none focus:bg-white focus:border-[#65001E]"
              />
              {searchQuery && (
                <button
                  onClick={() => onSearchChange('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        )}

        {/* Yana kaydırılan kategori listesi */}
        <nav 
          aria-label="Kategoriler" 
          className="flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-none -mx-4 px-4 sm:mx-0 sm:px-0 border-t border-[#FFE9EC]"
        >
          {CATEGORIES.map((cat) => {
            const isActive = selectedCategory === cat.slug;
            return (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.slug as CategorySlug)}
                className={`whitespace-nowrap px-4 py-1.5 rounded-2xl text-xs font-bubbly font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-[#65001E] text-white shadow-md shadow-[#65001E]/20 scale-102'
                    : 'bg-[#FFE9EC]/80 text-[#65001E] hover:bg-[#FFBACF] hover:text-[#65001E]'
                }`}
              >
                <span>{cat.name}</span>
                <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${isActive ? 'bg-[#FFBACF] text-[#65001E]' : 'bg-white/80 text-[#B05D76]'}`}>
                  {cat.slug === 'tumu' ? PRODUCTS.length : PRODUCTS.filter((p) => p.category === cat.slug).length}
                </span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
