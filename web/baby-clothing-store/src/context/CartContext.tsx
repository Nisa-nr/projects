import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, Product, UserProfile } from '../types';

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, size: string, color: string, quantity?: number) => void;
  removeFromCart: (cartItemId: string) => void;
  updateQuantity: (cartItemId: string, quantity: number) => void;
  clearCart: () => void;
  isCartOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  totalItems: number;
  subtotal: number;
  shippingFee: number;
  freeShippingThreshold: number;
  remainingForFreeShipping: number;
  totalPrice: number;
  couponCode: string;
  discountAmount: number;
  applyCoupon: (code: string) => { success: boolean; message: string };
  removeCoupon: () => void;
  whatsappPhoneNumber: string;
  setWhatsappPhoneNumber: (phone: string) => void;
  generateWhatsAppMessage: (customerProfile: UserProfile, orderNote?: string) => string;
  sendWhatsAppOrder: (customerProfile: UserProfile, orderNote?: string) => { url: string; opened: boolean };
  lastAddedItem: { product: Product; size: string; color: string } | null;
  clearLastAddedItem: () => void;
}

const STORAGE_CART_KEY = 'cheribebe_cart_items';
const STORAGE_PHONE_KEY = 'cheribebe_whatsapp_phone';
// Siparişlerin gideceği mağaza numarası. Ülke koduyla, + ve boşluk olmadan yazılmalı (örn. 905321234567)
const DEFAULT_WHATSAPP_PHONE = '905551234567';
const FREE_SHIPPING_THRESHOLD = 500;
const STANDARD_SHIPPING_FEE = 49.90;

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_CART_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse cart items', e);
    }
    return [];
  });

  const [whatsappPhoneNumber, setWhatsappPhoneNumberState] = useState<string>(DEFAULT_WHATSAPP_PHONE);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [lastAddedItem, setLastAddedItem] = useState<{ product: Product; size: string; color: string } | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_CART_KEY, JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart', e);
    }
  }, [cart]);

  const setWhatsappPhoneNumber = (phone: string) => {
    const cleaned = phone.replace(/\D/g, '');
    setWhatsappPhoneNumberState(cleaned);
    try {
      localStorage.setItem(STORAGE_PHONE_KEY, cleaned);
    } catch (e) {
      console.error('Failed to save phone', e);
    }
  };

  const openCart = () => setIsCartOpen(true);
  const closeCart = () => setIsCartOpen(false);

  const addToCart = (product: Product, size: string, color: string, quantity = 1) => {
    const id = `${product.id}_${size}_${color}`;
    setCart((prev) => {
      const existing = prev.find((item) => item.id === id);
      if (existing) {
        return prev.map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...prev, { id, product, selectedSize: size, selectedColor: color, quantity }];
    });
    setLastAddedItem({ product, size, color });
    setIsCartOpen(true);
  };

  const removeFromCart = (cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  };

  const updateQuantity = (cartItemId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(cartItemId);
      return;
    }
    setCart((prev) =>
      prev.map((item) => (item.id === cartItemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCart([]);
    setCouponCode('');
    setDiscountAmount(0);
  };

  const clearLastAddedItem = () => setLastAddedItem(null);

  const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD || subtotal === 0 ? 0 : STANDARD_SHIPPING_FEE;
  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const totalPrice = Math.max(0, subtotal - discountAmount + shippingFee);

  const applyCoupon = (code: string) => {
    const cleaned = code.trim().toUpperCase();
    if (cleaned === 'MINIK10') {
      const disc = Math.round(subtotal * 0.1);
      setDiscountAmount(disc);
      setCouponCode(cleaned);
      return { success: true, message: '%10 İndirim Kuponu Başarıyla Uygulandı!' };
    }
    if (cleaned === 'BEBEK50' && subtotal >= 400) {
      setDiscountAmount(50);
      setCouponCode(cleaned);
      return { success: true, message: '50 TL Hoş Geldin İndirimi Uygulandı!' };
    }
    return { success: false, message: 'Geçersiz kupon kodu veya sepet tutarı yetersiz.' };
  };

  const removeCoupon = () => {
    setCouponCode('');
    setDiscountAmount(0);
  };

  /**
   * WhatsApp'a gidecek sipariş mesajını hazırlıyor.
   * Sırayla alıcı bilgileri, sepetteki ürünler (beden, renk, adet, fiyat)
   * ve toplam tutar yazılıyor.
   * Link şöyle oluşuyor: https://wa.me/NUMARA?text=MESAJ
   */
  const generateWhatsAppMessage = (customerProfile: UserProfile, orderNote?: string): string => {
    const dateStr = new Date().toLocaleDateString('tr-TR', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const lines: string[] = [
      `🍒 *CHERİ BEBE - YENİ SİPARİŞ ONAYI* 🍒`,
      `📅 Tarih: ${dateStr}`,
      `--------------------------------`,
      `👤 *ALICI BİLGİLERİ:*`,
      `• *Ad Soyad:* ${customerProfile.fullName || 'Belirtilmedi'}`,
      `• *Telefon:* ${customerProfile.phone || 'Belirtilmedi'}`,
      `• *Adres:* ${customerProfile.address || 'Belirtilmedi'}`,
      customerProfile.district || customerProfile.city 
        ? `• *İlçe/İl:* ${customerProfile.district ? customerProfile.district + ' / ' : ''}${customerProfile.city || ''}`
        : '',
      customerProfile.postalCode ? `• *Posta Kodu:* ${customerProfile.postalCode}` : '',
      `--------------------------------`,
      `📦 *SİPARİŞ DETAYLARI:*`,
    ].filter(Boolean);

    cart.forEach((item, index) => {
      const itemSubtotal = item.product.price * item.quantity;
      lines.push(
        `${index + 1}. *${item.product.name}*`,
        `   • Kategori/Cinsiyet: ${item.product.genderLabel} (${item.product.categoryName})`,
        `   • Beden: ${item.selectedSize} | Renk: ${item.selectedColor}`,
        `   • Adet: ${item.quantity} adet x ${item.product.price} TL = *${itemSubtotal} TL*`
      );
    });

    lines.push(
      `--------------------------------`,
      `💵 *Ara Toplam:* ${subtotal.toLocaleString('tr-TR')} TL`,
      shippingFee === 0 ? `🚚 *Kargo:* ÜCRETSİZ (500 TL Üzeri)` : `🚚 *Kargo:* ${shippingFee.toFixed(2)} TL`,
      discountAmount > 0 ? `🏷️ *İndirim (${couponCode}):* -${discountAmount} TL` : '',
      `💰 *GENEL TOPLAM TUTAR:* ${totalPrice.toLocaleString('tr-TR')} TL`,
      `--------------------------------`
    );

    if (orderNote || customerProfile.orderNotes) {
      lines.push(`💬 *Sipariş Notu:* ${orderNote || customerProfile.orderNotes}`);
    }

    lines.push(
      `🍒 Siparişimi onaylamak ve ödeme/kargo detaylarını almak istiyorum.`
    );

    return lines.filter(Boolean).join('\n');
  };

  const sendWhatsAppOrder = (customerProfile: UserProfile, orderNote?: string) => {
    const rawMessage = generateWhatsAppMessage(customerProfile, orderNote);
    const encoded = encodeURIComponent(rawMessage);
    const targetPhone = whatsappPhoneNumber || DEFAULT_WHATSAPP_PHONE;
    const whatsappUrl = `https://wa.me/${targetPhone}?text=${encoded}`;

    // WhatsApp'ı yeni sekmede açıyoruz (telefonda direkt uygulama açılıyor). Tarayıcı
    // bazen sekmeyi engelliyor, o yüzden linki geri döndürüp sepette ayrıca buton gösteriyoruz.
    let opened = false;
    try {
      const win = window.open(whatsappUrl, '_blank');
      if (win) {
        win.opener = null;
        opened = true;
      }
    } catch {
      opened = false;
    }
    return { url: whatsappUrl, opened };
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        isCartOpen,
        openCart,
        closeCart,
        totalItems,
        subtotal,
        shippingFee,
        freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
        remainingForFreeShipping,
        totalPrice,
        couponCode,
        discountAmount,
        applyCoupon,
        removeCoupon,
        whatsappPhoneNumber,
        setWhatsappPhoneNumber,
        generateWhatsAppMessage,
        sendWhatsAppOrder,
        lastAddedItem,
        clearLastAddedItem,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
