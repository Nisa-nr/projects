import React, { useState } from 'react';
import { ArrowRight, Heart, ShoppingBag, Check, Sparkles, Send, Calendar, Clock, ChevronDown } from 'lucide-react';

export const ComponentPlayground: React.FC = () => {
  const [buttonState, setButtonState] = useState<'default' | 'loading' | 'success'>('default');
  const [heartActive, setHeartActive] = useState<boolean>(false);
  const [giftNote, setGiftNote] = useState<string>('En zarif güller senin için açsın... Sevgilerle.');
  const [selectedVase, setSelectedVase] = useState<string>('matte-black');
  const [deliveryDate, setDeliveryDate] = useState<string>('Bugün (16:00 - 19:00)');

  const simulateCheckout = () => {
    setButtonState('loading');
    setTimeout(() => {
      setButtonState('success');
      setTimeout(() => setButtonState('default'), 2500);
    }, 1200);
  };

  return (
    <section className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
      {/* Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-semibold">
          <span>04. UI Primitives</span>
          <span aria-hidden="true">·</span>
          <span>Component Sandbox</span>
        </div>
        <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl text-[#FFF5F5] font-normal tracking-tight">
          Bileşen Oyun Alanı &amp; Arayüz Öğeleri
        </h2>
        <p className="font-sans text-sm sm:text-base text-[#F6E4E7]/80 max-w-3xl leading-relaxed">
          Petal &amp; Co. tasarım sisteminin düğmeler, form alanları, buzlu cam kartları ve bildirim öğeleri.
          Bileşenler doğrudan tokenlerle beslenir ve anlık durum geçişlerini destekler.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Kart 1 */}
        <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h3 className="font-serif text-xl text-[#FFF5F5]">Buton &amp; Aksiyon Seti</h3>
            <p className="text-xs font-sans text-[#DCB3B9]">
              Görseldeki "Shop now &rarr;" hap butonundan ilham alan hiyerarşik buton varyantları.
            </p>
          </div>

          <div className="space-y-4 pt-2">
            {/* Primary Action Button */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#140205] border border-white/5">
              <span className="text-xs font-sans text-[#DCB3B9]">Primary Pill CTA (Shop Now)</span>
              <button
                onClick={simulateCheckout}
                disabled={buttonState === 'loading'}
                className="px-6 py-2.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-[#FFF5F5] text-xs font-sans tracking-wider transition-all duration-300 flex items-center justify-center gap-2 shadow-md cursor-pointer group"
              >
                {buttonState === 'loading' ? (
                  <span>İşleniyor...</span>
                ) : buttonState === 'success' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-white" />
                    <span>Sipariş Alındı</span>
                  </>
                ) : (
                  <>
                    <span>Shop now</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </div>

            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#140205] border border-white/5">
              <span className="text-xs font-sans text-[#DCB3B9]">Secondary Outlined (Collections)</span>
              <button className="px-6 py-2.5 rounded-full border border-[#DCB3B9]/40 bg-[#140205] hover:bg-[#3E0711] text-[#FFF5F5] text-xs font-sans tracking-wider transition-all cursor-pointer flex items-center justify-center gap-2">
                <span>View all collections</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-lg bg-[#140205] border border-white/5">
              <span className="text-xs font-sans text-[#DCB3B9]">Wishlist Heart &amp; Floating Bag</span>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setHeartActive(!heartActive)}
                  className="p-2.5 rounded-full bg-[#3E0711] hover:bg-[#740E20] text-white transition-all cursor-pointer border border-[#740E20]/40"
                  title="Favorilere ekle"
                >
                  <Heart className={`w-4 h-4 ${heartActive ? 'fill-[#C52641] text-[#C52641]' : 'text-white'}`} />
                </button>

                <button
                  className="p-2.5 rounded-full bg-[#9E152C] hover:bg-[#C52641] text-white transition-all cursor-pointer shadow-md"
                  title="Sepete at"
                >
                  <ShoppingBag className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Kart 2*/}
        <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-6 sm:p-8 space-y-6">
          <div className="space-y-1">
            <h3 className="font-serif text-xl text-[#FFF5F5]">Form Girişleri &amp; Kişiselleştirme</h3>
            <p className="text-xs font-sans text-[#DCB3B9]">
              Çiçek siparişlerinde romantik kart notu yazımı ve teslimat zamanlayıcısı.
            </p>
          </div>

          <div className="space-y-4">
            {/* Hediye Kartı  */}
            <div className="space-y-1.5">
              <label className="text-xs font-sans text-[#DCB3B9] flex items-center justify-between">
                <span>Özel Hediye Kartı Notu</span>
                <span className="text-[10px] text-[#DCB3B9]/60">{giftNote.length}/140 karakter</span>
              </label>
              <textarea
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                maxLength={140}
                rows={3}
                className="w-full bg-[#140205] border border-[#740E20]/60 rounded-lg p-3 text-xs font-serif text-[#FFF5F5] placeholder-[#DCB3B9]/40 focus:outline-none focus:border-[#DCB3B9] transition-colors resize-none italic"
              />
            </div>

            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-sans text-[#DCB3B9]">Vazo Seçimi</label>
                <div className="relative">
                  <select
                    value={selectedVase}
                    onChange={(e) => setSelectedVase(e.target.value)}
                    className="w-full bg-[#140205] border border-[#740E20]/60 rounded-lg px-3 py-2 text-xs font-sans text-[#FFF5F5] focus:outline-none focus:border-[#DCB3B9] appearance-none cursor-pointer"
                  >
                    <option value="matte-black">Siyah Yivli Seramik (Varsayılan)</option>
                    <option value="ribbed-glass">Yivli Şeffaf Cam Vazo</option>
                    <option value="ivory-urn">Fildişi Mat Çömlek</option>
                    <option value="none">Sadece El Buketi (Vazosuz)</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#DCB3B9] absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-sans text-[#DCB3B9]">Teslimat Aralığı</label>
                <div className="relative">
                  <select
                    value={deliveryDate}
                    onChange={(e) => setDeliveryDate(e.target.value)}
                    className="w-full bg-[#140205] border border-[#740E20]/60 rounded-lg px-3 py-2 text-xs font-sans text-[#FFF5F5] focus:outline-none focus:border-[#DCB3B9] appearance-none cursor-pointer"
                  >
                    <option value="Bugün (16:00 - 19:00)">Bugün (16:00 - 19:00) · Aynı Gün</option>
                    <option value="Yarın Sabah (09:00 - 12:00)">Yarın Sabah (09:00 - 12:00)</option>
                    <option value="Yarın Akşam (17:00 - 20:00)">Yarın Akşam (17:00 - 20:00)</option>
                    <option value="Özel Tarih Seç">Özel Tarih Seç...</option>
                  </select>
                  <ChevronDown className="w-3.5 h-3.5 text-[#DCB3B9] absolute right-3 top-3 pointer-events-none" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Kart 3*/}
      <div className="bg-[#280409] border border-[#740E20]/40 rounded-xl p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <div className="text-xs font-sans uppercase tracking-[0.2em] text-[#D1A354] font-semibold">
            Tasarım Anayasası &amp; Kalite Standardı
          </div>
          <h3 className="font-serif text-2xl text-[#FFF5F5]">Sıfır-Pill Disiplini (Zero-Pill Metadata)</h3>
          <p className="text-xs font-sans text-[#DCB3B9] max-w-2xl leading-relaxed">
            AI tarafından üretilen ucuz tasarımlar her metni renkli kapsüllere (pill badge) sarar. Petal &amp; Co. tasarım sisteminde tüm ürün bilgileri nefes alan sessiz tipografik ayraçlarla (<code>&middot;</code> veya <code>/</code>) sunulur.
          </p>
        </div>

      </div>
    </section>
  );
};
