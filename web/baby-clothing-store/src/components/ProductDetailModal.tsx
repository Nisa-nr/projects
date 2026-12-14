import React, { useState } from 'react';
import { 
  X, 
  Star, 
  ShoppingBag, 
  MessageCircle, 
  ShieldCheck, 
  Truck, 
  RotateCcw, 
  Check, 
  Ruler, 
  ChevronRight
} from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { CheriBebeLogo } from './CheriBebeLogo';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenSizeGuide: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenSizeGuide,
}) => {
  if (!product) return null;

  const { addToCart, whatsappPhoneNumber } = useCart();
  const { user } = useAuth();

  const [activeImage, setActiveImage] = useState(0);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [selectedColor, setSelectedColor] = useState(product.colors[0].name);
  const [quantity, setQuantity] = useState(1);
  const [addedToast, setAddedToast] = useState(false);

  const discountPercent = product.originalPrice
    ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
    : null;

  const handleAddToCart = () => {
    addToCart(product, selectedSize, selectedColor, quantity);
    setAddedToast(true);
    setTimeout(() => setAddedToast(false), 2200);
  };

  const handleQuickWhatsAppOrder = () => {
    const rawMessage = [
      `🍒 *CHERİ BEBE - HIZLI ÜRÜN SİPARİŞİ* 🍒`,
      `--------------------------------`,
      `📦 *Ürün:* ${product.name}`,
      `🏷️ *SKU:* ${product.sku}`,
      `👫 *Cinsiyet / Kategori:* ${product.genderLabel} - ${product.categoryName}`,
      `📏 *Beden:* ${selectedSize}`,
      `🎨 *Renk:* ${selectedColor}`,
      `🔢 *Adet:* ${quantity}`,
      `💰 *Toplam:* ${product.price * quantity} TL`,
      `--------------------------------`,
      user.fullName ? `👤 *Müşteri:* ${user.fullName} (${user.phone})` : '',
      user.address ? `📍 *Teslimat Adresi:* ${user.address}, ${user.district}/${user.city}` : '',
      `Bu ürünü sipariş etmek ve kargo detaylarını almak istiyorum.`,
    ].filter(Boolean).join('\n');

    const encoded = encodeURIComponent(rawMessage);
    window.open(`https://wa.me/${whatsappPhoneNumber}?text=${encoded}`, '_blank');
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="relative bg-white rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border-2 border-[#FFE9EC] flex flex-col md:flex-row my-auto"
        itemScope
        itemType="https://schema.org/Product"
      >
        {/* Kapat butonu */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 z-20 p-2 rounded-full bg-white/90 hover:bg-[#FFE9EC] text-[#65001E] shadow-sm backdrop-blur-xs transition-colors cursor-pointer"
          aria-label="Kapat"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Sol sütun: görseller */}
        <div className="w-full md:w-1/2 p-4 sm:p-6 bg-[#FFF5F7] flex flex-col justify-between">
          <div>
            {/* Sayfa yolu (Ana sayfa > Kategori > Ürün) */}
            <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-3" aria-label="Breadcrumb">
              <span className="hover:text-[#65001E] font-medium">Cheri Bebe</span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="hover:text-[#65001E] font-medium">{product.categoryName}</span>
              <ChevronRight className="w-3 h-3 text-slate-400" />
              <span className="font-bold text-[#65001E] truncate max-w-[120px]">{product.name}</span>
            </nav>

            {/* Seçili büyük görsel */}
            <div className="relative aspect-4/5 rounded-3xl overflow-hidden bg-white shadow-sm border-2 border-[#FFE9EC]">
              <img
                src={product.images[activeImage] || product.images[0]}
                alt={product.name}
                className="w-full h-full object-cover"
                itemProp="image"
              />
              <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                <span className="bg-[#FFE9EC] text-[#65001E] text-xs font-bubbly font-bold px-3 py-1 rounded-full shadow-md border border-[#FFBACF]">
                  {product.genderLabel}
                </span>
                {product.isOrganic && (
                  <span className="bg-[#65001E] text-white text-xs font-bubbly font-bold px-3 py-1 rounded-full shadow-md flex items-center gap-1">
                    <span>🍒</span>
                    <span>%100 Organik GOTS</span>
                  </span>
                )}
              </div>
            </div>

            {/* Küçük görseller, tıklayınca büyüğü değişiyor */}
            {product.images.length > 1 && (
              <div className="flex gap-2.5 mt-3">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-16 h-20 rounded-2xl overflow-hidden border-2 transition-all cursor-pointer ${
                      activeImage === idx ? 'border-[#65001E] shadow-md scale-95' : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Güvence maddeleri */}
          <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-[#FFE9EC] text-[11px] text-[#2B2B2B]">
            <div className="flex flex-col items-center text-center p-2 rounded-2xl bg-white border border-[#FFE9EC]">
              <ShieldCheck className="w-4 h-4 text-emerald-600 mb-1" />
              <span className="font-bubbly font-bold text-[#65001E]">GOTS Organik</span>
              <span className="text-[10px] text-slate-500">Kimyasalsız</span>
            </div>
            <div className="flex flex-col items-center text-center p-2 rounded-2xl bg-white border border-[#FFE9EC]">
              <Truck className="w-4 h-4 text-[#B05D76] mb-1" />
              <span className="font-bubbly font-bold text-[#65001E]">Aynı Gün Kargo</span>
              <span className="text-[10px] text-slate-500">500 TL Üzeri Bedava</span>
            </div>
            <div className="flex flex-col items-center text-center p-2 rounded-2xl bg-white border border-[#FFE9EC]">
              <RotateCcw className="w-4 h-4 text-rose-500 mb-1" />
              <span className="font-bubbly font-bold text-[#65001E]">14 Gün İade</span>
              <span className="text-[10px] text-slate-500">Kolay Değişim</span>
            </div>
          </div>
        </div>

        {/* Sağ sütun: ürün bilgileri ve butonlar */}
        <div className="w-full md:w-1/2 p-5 sm:p-7 flex flex-col justify-between overflow-y-auto">
          <div>
            {/* Ürün kodu ve puan */}
            <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
              <span className="font-mono text-[11px] text-slate-400">SKU: {product.sku}</span>
              <div className="flex items-center gap-1.5 bg-[#FFE9EC] px-2.5 py-1 rounded-full border border-[#FFBACF]">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="font-bubbly font-bold text-[#65001E]">{product.rating}</span>
                <span className="text-slate-500">({product.reviewCount} Değerlendirme)</span>
              </div>
            </div>

            {/* Ürün adı */}
            <h1 className="text-xl sm:text-2xl font-bubbly font-black text-[#65001E] tracking-tight leading-tight mb-2" itemProp="name">
              {product.name}
            </h1>

            {/* Kısa açıklama */}
            <p className="text-xs sm:text-sm text-slate-600 mb-4 leading-relaxed font-medium" itemProp="description">
              {product.description}
            </p>

            {/* Fiyat */}
            <div className="bg-[#FFF5F7] p-4 rounded-3xl border-2 border-[#FFE9EC] mb-5 flex items-center justify-between">
              <div>
                <span className="text-xs text-[#B05D76] font-bubbly font-bold block">KDV Dahil Fiyat</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl sm:text-3xl font-bubbly font-black text-[#65001E]">
                    {product.price} <span className="text-sm font-bold">TL</span>
                  </span>
                  {product.originalPrice && (
                    <span className="text-sm text-slate-400 line-through">
                      {product.originalPrice} TL
                    </span>
                  )}
                  {discountPercent && (
                    <span className="bg-[#B05D76] text-white text-xs font-bubbly font-bold px-2.5 py-0.5 rounded-full">
                      %{discountPercent} İndirim
                    </span>
                  )}
                </div>
              </div>

              <div className="text-right">
                <span className="inline-flex items-center gap-1 text-xs font-bubbly font-bold text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Stokta ({product.stockCount} adet)
                </span>
              </div>
            </div>

            {/* Beden seçimi */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <label className="text-xs font-bubbly font-bold text-[#65001E]">Beden / Yaş Seçimi</label>
                <button
                  onClick={onOpenSizeGuide}
                  className="text-xs text-[#B05D76] hover:text-[#65001E] font-bubbly font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Ruler className="w-3.5 h-3.5" />
                  Beden Tablosu
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`py-2 px-2 text-xs font-bubbly font-bold rounded-2xl border-2 text-center transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#65001E] bg-[#65001E] text-white shadow-sm'
                          : 'border-[#FFE9EC] bg-white text-[#2B2B2B] hover:border-[#FFBACF]'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Renk seçimi */}
            <div className="mb-5">
              <label className="text-xs font-bubbly font-bold text-[#65001E] block mb-2">
                Renk: <span className="font-normal text-slate-600">{selectedColor}</span>
              </label>
              <div className="flex items-center gap-3">
                {product.colors.map((color) => {
                  const isSelected = selectedColor === color.name;
                  return (
                    <button
                      key={color.name}
                      onClick={() => setSelectedColor(color.name)}
                      className={`group relative flex items-center gap-2 px-3 py-1.5 rounded-2xl border-2 text-xs font-bubbly font-bold cursor-pointer transition-all ${
                        isSelected ? 'border-[#65001E] bg-[#FFE9EC] text-[#65001E]' : 'border-[#FFE9EC] bg-white text-slate-600'
                      }`}
                    >
                      <span
                        className="w-4 h-4 rounded-full border border-black/10 shrink-0"
                        style={{ backgroundColor: color.hex }}
                      />
                      <span>{color.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Adet seçimi */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-xs font-bubbly font-bold text-[#65001E]">Adet:</span>
              <div className="flex items-center border-2 border-[#FFE9EC] rounded-2xl bg-[#FFF5F7]">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="px-3 py-1 text-[#65001E] hover:bg-white rounded-l-2xl font-bold text-base cursor-pointer"
                >
                  -
                </button>
                <span className="px-3 py-1 text-xs font-bubbly font-black text-[#65001E] min-w-[32px] text-center">
                  {quantity}
                </span>
                <button
                  onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                  className="px-3 py-1 text-[#65001E] hover:bg-white rounded-r-2xl font-bold text-base cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            {/* Sepete ekle ve WhatsApp'tan hemen sipariş butonları */}
            <div className="flex flex-col sm:flex-row gap-2.5 mb-6">
              <button
                onClick={handleAddToCart}
                className="flex-1 bg-[#65001E] hover:bg-[#8b0029] text-white font-bubbly font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#65001E]/30 active-press cursor-pointer transition-all text-xs sm:text-sm"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Sepete Ekle ({product.price * quantity} TL)</span>
              </button>

              <button
                onClick={handleQuickWhatsAppOrder}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bubbly font-bold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-emerald-600/25 active-press cursor-pointer transition-all text-xs sm:text-sm"
                title="WhatsApp Üzerinden Tek Tıkla Sipariş Ver"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>WhatsApp ile Hemen Al</span>
              </button>
            </div>

            {/* Sepete eklenince çıkan bilgi mesajı */}
            {addedToast && (
              <div className="mb-4 p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-2xl flex items-center gap-2 animate-in fade-in">
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Ürün başarıyla sepete eklendi! WhatsApp sipariş onayına hazırsınız.</span>
              </div>
            )}

            {/* Ürüne özel ebeveyn rehberi sorusu */}
            <div className="bg-[#FFE9EC]/60 border-2 border-[#FFBACF]/70 rounded-3xl p-4 mb-4">
              <div className="flex items-center gap-1.5 mb-1.5 text-xs font-bubbly font-black text-[#65001E]">
                <span>🍒</span>
                <span>Ebeveyn Rehberi</span>
              </div>
              <p className="text-xs font-bubbly font-bold text-[#65001E] mb-1">
                ❓ {product.aeoQuestionAnswer.question}
              </p>
              <p className="text-xs text-slate-700 leading-relaxed mb-2 font-medium">
                💡 {product.aeoQuestionAnswer.directAnswer}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {product.aeoQuestionAnswer.keyHighlights.map((hl, i) => (
                  <span key={i} className="text-[10px] bg-white text-[#65001E] px-2.5 py-0.5 rounded-full border border-[#FFBACF] font-bold">
                    ✓ {hl}
                  </span>
                ))}
              </div>
            </div>

            {/* Kumaş ve yıkama bilgileri */}
            <div className="text-xs text-slate-600 space-y-1.5 border-t border-[#FFE9EC] pt-3">
              <p>
                <strong className="text-[#65001E] font-bubbly">Kumaş & Malzeme:</strong> {product.materialDetails}
              </p>
              <p>
                <strong className="text-[#65001E] font-bubbly">Yıkama & Bakım:</strong> {product.careInstructions.join(' ')}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
