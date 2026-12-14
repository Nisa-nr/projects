import React, { useState } from 'react';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ShoppingBag, 
  MessageCircle, 
  Truck, 
  Tag, 
  Check, 
  Copy, 
  UserCheck, 
  AlertCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { UserProfile } from '../types';

export const CartDrawer: React.FC = () => {
  const {
    cart,
    isCartOpen,
    closeCart,
    removeFromCart,
    updateQuantity,
    subtotal,
    shippingFee,
    remainingForFreeShipping,
    freeShippingThreshold,
    totalPrice,
    couponCode,
    discountAmount,
    applyCoupon,
    removeCoupon,
    generateWhatsAppMessage,
    sendWhatsAppOrder,
  } = useCart();

  const { user, isLoggedIn, updateProfile, openAuthModal } = useAuth();

  // Teslimat formu, giriş yapılmışsa kayıtlı bilgilerle dolu geliyor
  const [formData, setFormData] = useState<UserProfile>({
    fullName: user.fullName || '',
    phone: user.phone || '',
    email: user.email || '',
    address: user.address || '',
    district: user.district || '',
    city: user.city || 'İstanbul',
    postalCode: user.postalCode || '',
    orderNotes: user.orderNotes || '',
    isLoggedIn: user.isLoggedIn,
  });

  const [inputCoupon, setInputCoupon] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ success: boolean; message: string } | null>(null);
  const [showPreviewMessage, setShowPreviewMessage] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [orderLink, setOrderLink] = useState<{ url: string; opened: boolean } | null>(null);
  const formRef = React.useRef<HTMLDivElement>(null);

  // Kullanıcı bilgileri sonradan değişirse formu da güncelliyoruz
  React.useEffect(() => {
    if (user.fullName || user.phone || user.address) {
      setFormData((prev) => ({
        ...prev,
        fullName: user.fullName || prev.fullName,
        phone: user.phone || prev.phone,
        email: user.email || prev.email,
        address: user.address || prev.address,
        district: user.district || prev.district,
        city: user.city || prev.city,
      }));
    }
  }, [user]);

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCoupon) return;
    const res = applyCoupon(inputCoupon);
    setCouponFeedback(res);
  };

  const validateAndCheckout = () => {
    const errors: string[] = [];
    if (!formData.fullName.trim()) errors.push('Ad Soyad bilgisi zorunludur');
    if (!formData.phone.trim()) errors.push('Telefon numarası zorunludur');
    if (!formData.address.trim()) errors.push('Teslimat adresi zorunludur');

    if (errors.length > 0) {
      setFormErrors(errors);
      setOrderLink(null);
      // Form sepetin üst tarafında kalıyor, hatayı görsün diye oraya kaydırıyoruz
      setTimeout(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50);
      return;
    }
    setFormErrors([]);

    // Bir dahaki siparişte tekrar yazmasın diye bilgileri kaydediyoruz
    updateProfile({
      fullName: formData.fullName,
      phone: formData.phone,
      address: formData.address,
      district: formData.district,
      city: formData.city,
      orderNotes: formData.orderNotes,
    });

    setOrderLink(sendWhatsAppOrder(formData, formData.orderNotes));
  };

  const handleCopyMessage = () => {
    const msg = generateWhatsAppMessage(formData, formData.orderNotes);
    navigator.clipboard.writeText(msg);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div 
      className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 backdrop-blur-xs flex justify-end animate-in fade-in duration-200"
      role="dialog"
      aria-modal="true"
    >
      <div 
        className="w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between overflow-hidden animate-in slide-in-from-right duration-300"
      >
        {/* Sepet başlığı */}
        <div className="p-4 border-b-2 border-[#FFE9EC] flex items-center justify-between bg-[#FFF5F7]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[#65001E] text-white flex items-center justify-center font-bold text-sm shadow-xs">
              🍒
            </div>
            <div>
              <h2 className="font-bubbly font-black text-base text-[#65001E]">Alışveriş Sepetim</h2>
              <span className="text-xs text-[#B05D76] font-bold">
                {cart.length > 0 ? `${cart.length} farklı şeker ürün seçildi` : 'Sepetiniz henüz boş'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={closeCart}
              className="p-2 text-slate-400 hover:text-[#65001E] rounded-xl hover:bg-[#FFE9EC] transition-colors cursor-pointer"
              aria-label="Sepeti Kapat"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Ücretsiz kargoya ne kadar kaldığını gösteren çubuk */}
        {cart.length > 0 && (
          <div className="bg-amber-50/90 px-4 py-2.5 border-b border-amber-100 flex items-center gap-3">
            <Truck className="w-4 h-4 text-amber-600 shrink-0" />
            <div className="flex-1">
              {remainingForFreeShipping > 0 ? (
                <div>
                  <p className="text-xs text-amber-900 font-medium">
                    Ücretsiz kargo için sepetinize <strong className="font-bold text-amber-700">{remainingForFreeShipping} TL</strong> daha ürün ekleyin!
                  </p>
                  <div className="w-full bg-amber-200/60 rounded-full h-1.5 mt-1.5 overflow-hidden">
                    <div 
                      className="bg-amber-600 h-full rounded-full transition-all duration-300"
                      style={{ width: `${Math.min(100, (subtotal / freeShippingThreshold) * 100)}%` }}
                    />
                  </div>
                </div>
              ) : (
                <p className="text-xs text-emerald-800 font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  Tebrikler! Ücretsiz Kargo avantajını yakaladınız.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Ürünler ve teslimat formu (kaydırılabilir alan) */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 px-4">
              <div className="w-20 h-20 rounded-full bg-slate-100 flex items-center justify-center text-slate-300 mb-4">
                <ShoppingBag className="w-10 h-10" />
              </div>
              <h3 className="font-bold text-slate-800 text-lg mb-1">Sepetiniz Boş</h3>
              <p className="text-xs text-slate-500 max-w-xs mb-6">
                Bebeğiniz veya çocuğunuz için organik pamuk tulumlarımızı, montlarımızı ve takımlarımızı keşfedin.
              </p>
              <button
                onClick={closeCart}
                className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Koleksiyonu İncele
              </button>
            </div>
          ) : (
            <>
              {/* Sepetteki ürünler */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 bg-white p-3 rounded-2xl border border-slate-200/80 shadow-xs hover:border-slate-300 transition-all"
                  >
                    <img
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-20 h-24 object-cover rounded-xl bg-slate-100 shrink-0"
                    />

                    <div className="flex-1 flex flex-col justify-between min-w-0">
                      <div>
                        <div className="flex items-start justify-between gap-1">
                          <h4 className="font-bold text-xs sm:text-sm text-slate-900 truncate">
                            {item.product.name}
                          </h4>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-400 hover:text-rose-500 p-1 cursor-pointer transition-colors"
                            title="Ürünü Sepetten Kaldır"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-1">
                          <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
                            {item.selectedSize}
                          </span>
                          <span className="bg-slate-100 px-2 py-0.5 rounded font-medium">
                            {item.selectedColor}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between mt-2 pt-2 border-t border-slate-100">
                        <div className="flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1 hover:bg-white text-slate-600 rounded-l cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="px-2 text-xs font-bold text-slate-800">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1 hover:bg-white text-slate-600 rounded-r cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="text-right">
                          <span className="font-black text-sm text-slate-900">
                            {item.product.price * item.quantity} TL
                          </span>
                          {item.quantity > 1 && (
                            <span className="block text-[10px] text-slate-400">
                              ({item.product.price} TL/adet)
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Kupon kodu */}
              <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200/70">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={inputCoupon}
                      onChange={(e) => setInputCoupon(e.target.value)}
                      placeholder="Kupon Kodu (Örn: MINIK10)"
                      className="w-full pl-9 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl outline-none focus:border-amber-500 uppercase font-semibold"
                    />
                  </div>
                  <button
                    type="submit"
                    className="bg-slate-900 text-white px-3 py-1.5 rounded-xl text-xs font-bold hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Uygula
                  </button>
                </form>

                {couponFeedback && (
                  <p className={`text-[11px] mt-1.5 font-medium ${couponFeedback.success ? 'text-emerald-700' : 'text-rose-600'}`}>
                    {couponFeedback.message}
                  </p>
                )}

                {couponCode && (
                  <div className="flex items-center justify-between text-xs text-emerald-800 bg-emerald-50 px-2 py-1 rounded-lg mt-2">
                    <span className="font-bold">🏷️ Aktif Kupon: {couponCode} (-{discountAmount} TL)</span>
                    <button onClick={removeCoupon} className="text-rose-600 hover:underline font-bold text-[10px]">
                      Kaldır
                    </button>
                  </div>
                )}
              </div>

              {/* Alıcı ve teslimat bilgileri, WhatsApp mesajına bunlar ekleniyor */}
              <div className="bg-amber-50/50 p-4 rounded-2xl border border-amber-200/70">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-amber-600" />
                    <h3 className="font-bold text-xs text-slate-900">
                      Alıcı & Teslimat Bilgileri
                    </h3>
                  </div>

                  {!isLoggedIn ? (
                    <button
                      onClick={() => openAuthModal('login')}
                      className="text-[11px] text-amber-700 hover:underline font-bold cursor-pointer"
                    >
                      Giriş Yaparak Doldur
                    </button>
                  ) : (
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full font-bold">
                      ✓ Kayıtlı Hesap
                    </span>
                  )}
                </div>

                <p className="text-[11px] text-slate-500 mb-3">
                  Bu bilgiler WhatsApp sipariş şablonuna otomatik eklenecek ve kargo etiketine işlenecektir.
                </p>

                {formErrors.length > 0 && (
                  <div ref={formRef} className="mb-3 p-2 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs">
                    <div className="flex items-center gap-1 font-bold mb-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Lütfen eksik alanları tamamlayın:</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                      {formErrors.map((err, i) => (
                        <li key={i}>{err}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-2.5">
                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Ad Soyad <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="Örn: Ayşe Yılmaz"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Telefon Numarası (WhatsApp) <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="Örn: 0555 123 4567"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                      Teslimat Adresi (Cadde, Sokak, No, Daire) <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      placeholder="Örn: Moda Cad. Güneş Apt. No: 14 Daire: 3"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                        İlçe
                      </label>
                      <input
                        type="text"
                        value={formData.district}
                        onChange={(e) => setFormData({ ...formData, district: e.target.value })}
                        placeholder="Örn: Kadıköy"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 block mb-0.5">
                        İl
                      </label>
                      <input
                        type="text"
                        value={formData.city}
                        onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                        placeholder="Örn: İstanbul"
                        className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 block mb-0.5">
                      Sipariş Notu (Opsiyonel)
                    </label>
                    <input
                      type="text"
                      value={formData.orderNotes || ''}
                      onChange={(e) => setFormData({ ...formData, orderNotes: e.target.value })}
                      placeholder="Örn: Zili çalmayınız, bebek uyuyor."
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-xs outline-none focus:border-amber-500"
                    />
                  </div>
                </div>
              </div>

              {/* Gönderilecek WhatsApp mesajının önizlemesi */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  type="button"
                  onClick={() => setShowPreviewMessage(!showPreviewMessage)}
                  className="w-full bg-slate-50 hover:bg-slate-100 p-3 text-xs font-bold text-slate-800 flex items-center justify-between cursor-pointer transition-colors"
                >
                  <div className="flex items-center gap-1.5 text-emerald-800">
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    <span>WhatsApp Sipariş Mesajı Taslağını Gör</span>
                  </div>
                  {showPreviewMessage ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>

                {showPreviewMessage && (
                  <div className="p-3 bg-slate-900 text-emerald-300 font-mono text-[11px] leading-relaxed whitespace-pre-wrap select-all">
                    {generateWhatsAppMessage(formData, formData.orderNotes)}
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Alttaki toplam tutar ve sipariş butonu */}
        {cart.length > 0 && (
          <div className="p-4 bg-white border-t border-slate-200/80 shadow-[0_-10px_20px_rgba(0,0,0,0.03)] space-y-3">
            {/* Tutar dökümü */}
            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Ara Toplam:</span>
                <span className="font-bold text-slate-900">{subtotal.toLocaleString('tr-TR')} TL</span>
              </div>
              <div className="flex justify-between">
                <span>Kargo Bedeli:</span>
                <span className="font-bold">
                  {shippingFee === 0 ? (
                    <span className="text-emerald-600 font-black">ÜCRETSİZ</span>
                  ) : (
                    `${shippingFee.toFixed(2)} TL`
                  )}
                </span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700 font-medium">
                  <span>Kupon İndirimi ({couponCode}):</span>
                  <span>-{discountAmount} TL</span>
                </div>
              )}
              <div className="flex justify-between text-base font-black text-slate-900 pt-2 border-t border-slate-100">
                <span>Genel Toplam:</span>
                <span className="text-amber-600">{totalPrice.toLocaleString('tr-TR')} TL</span>
              </div>
            </div>

            {formErrors.length > 0 && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold flex items-start gap-1.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-px" />
                <span>Sipariş için teslimat bilgilerini doldurun: {formErrors.join(', ')}.</span>
              </div>
            )}

            {orderLink && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900">
                <p className="font-bold flex items-center gap-1.5">
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span>Sipariş mesajınız hazır!</span>
                </p>
                <p className="mt-1 text-emerald-800">
                  {orderLink.opened
                    ? 'WhatsApp yeni sekmede açıldı; siparişi tamamlamak için orada "Gönder"e basın. Açılmadıysa:'
                    : 'Tarayıcınız yeni sekmeyi engelledi. Siparişi tamamlamak için:'}
                </p>
                <a
                  href={orderLink.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>WhatsApp'ı Aç</span>
                </a>
              </div>
            )}

            {/* Asıl sipariş butonu */}
            <button
              onClick={validateAndCheckout}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold py-3.5 px-4 rounded-2xl flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-600/30 active-press transition-all cursor-pointer text-sm"
            >
              <MessageCircle className="w-5 h-5 fill-white" />
              <span>Sepeti Onayla & WhatsApp ile Sipariş Ver</span>
            </button>

            {/* Mesajı kopyalama butonu */}
            <div className="flex items-center justify-center gap-3 text-xs">
              <button
                onClick={handleCopyMessage}
                className="text-slate-500 hover:text-slate-800 flex items-center gap-1 font-semibold cursor-pointer py-1"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Mesaj Kopyalandı!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Mesaj Metnini Kopyala</span>
                  </>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
