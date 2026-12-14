import React, { useState } from 'react';
import { X, MessageCircle, Heart, Sparkles, Send, Clock, MapPin, FileText, Check } from 'lucide-react';
import { MenuItem } from '../data/menuData';

interface WhatsAppOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedItem: MenuItem | null;
  defaultTopic?: string;
}

export const WhatsAppOrderModal: React.FC<WhatsAppOrderModalProps> = ({
  isOpen,
  onClose,
  selectedItem,
  defaultTopic,
}) => {
  const [selectedVariantIndex, setSelectedVariantIndex] = useState<number>(0);
  const [receiverName, setReceiverName] = useState<string>('');
  const [deliveryAddress, setDeliveryAddress] = useState<string>('Kütahya Merkez');
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState<string>('Bugün (Aynı Gün Hızlı Teslimat)');
  const [giftNote, setGiftNote] = useState<string>('Her yaprağında sana olan sevgim ve hayranlığım var... İyi ki varsın.');

  if (!isOpen) return null;

  const productName = selectedItem ? selectedItem.name : defaultTopic || 'Özel Sipariş & Çiçek Danışmanlığı';
  const currentVariant = selectedItem?.variants[selectedVariantIndex];
  const priceDisplay = currentVariant ? `${currentVariant.price} TL` : selectedItem ? selectedItem.priceDisplay : 'Kişiye Özel Fiyatlandırma';

  const generateWhatsAppMessage = () => {
    let msg = `🌸 *Petal & Co. Kütahya — Sipariş Talebi* 🌸\n\n`;
    msg += `📌 *Seçilen Tasarım:* ${productName}\n`;
    if (currentVariant) {
      msg += `💎 *Varyant:* ${currentVariant.label}\n`;
      msg += `💰 *Tutar:* ${currentVariant.price} TL\n`;
    }
    msg += `\n📍 *Teslimat Adresi:* ${deliveryAddress}\n`;
    msg += `⏰ *İstenen Zaman:* ${deliveryTimeSlot}\n`;
    if (receiverName.trim()) {
      msg += `👤 *Alıcı Adı:* ${receiverName}\n`;
    }
    if (giftNote.trim()) {
      msg += `\n✍️ *El Yazısı Hediye Kartı Notu:*\n"${giftNote}"\n`;
    }
    msg += `\nSiparişimin hazırlanması ve IBAN / Kredi Kartı ile ödeme teyidi için yardımcı olabilir misiniz? Teşekkür ederim.`;
    return encodeURIComponent(msg);
  };

  const handleSendWhatsApp = () => {
    const encoded = generateWhatsAppMessage();
    const url = `https://wa.me/905440004343?text=${encoded}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="bg-[#140205] border border-[#740E20]/60 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto flex flex-col justify-between shadow-2xl relative text-[#FFF5F5]">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-[#280409] border-b border-[#740E20]/40 flex items-center justify-between sticky top-0 z-10">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#140205] border border-[#D1A354]/40 flex items-center justify-center text-[#D1A354]">
              <MessageCircle className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-sans uppercase tracking-[0.2em] text-[#DCB3B9]">
                Kütahya Merkez &middot; WhatsApp Hızlı Sipariş
              </span>
              <h3 className="font-serif text-xl sm:text-2xl text-[#FFF5F5]">
                {productName}
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-[#140205] hover:bg-[#3E0711] text-[#DCB3B9] hover:text-white transition-colors cursor-pointer"
            aria-label="Kapat"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 sm:p-6 space-y-6 flex-1 text-xs font-sans">
          
          {/* Price & Variant Selection */}
          {selectedItem?.variants && selectedItem.variants.length > 0 && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-[#DCB3B9] flex justify-between">
                <span>Boyut / Varyant Seçin:</span>
                <span className="text-[#D1A354] font-mono text-sm">{priceDisplay}</span>
              </label>
              <div className="grid grid-cols-1 gap-2">
                {selectedItem.variants.map((v, i) => (
                  <button
                    key={v.label}
                    onClick={() => setSelectedVariantIndex(i)}
                    className={`p-3 rounded-lg text-left transition-all border flex items-center justify-between cursor-pointer ${
                      selectedVariantIndex === i
                        ? 'bg-[#280409] border-[#D1A354] text-white shadow-md'
                        : 'bg-[#140205] border-[#740E20]/40 text-[#DCB3B9] hover:border-[#DCB3B9]/40'
                    }`}
                  >
                    <span>{v.label}</span>
                    <span className="font-mono font-medium text-[#D1A354] tabular-nums">
                      {v.price} TL
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Receiver Name */}
            <div className="space-y-1.5">
              <label className="text-[#DCB3B9] font-medium flex items-center gap-1.5">
                <span>Alıcı Adı Soyadı:</span>
              </label>
              <input
                type="text"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder="Örn: Ayşe Yılmaz"
                className="w-full bg-[#280409] border border-[#740E20]/60 rounded-lg p-3 text-xs text-[#FFF5F5] placeholder-[#DCB3B9]/40 focus:outline-none focus:border-[#D1A354]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[#DCB3B9] font-medium flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-[#D1A354]" />
                <span>Teslimat Saati / Zamanı:</span>
              </label>
              <select
                value={deliveryTimeSlot}
                onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                className="w-full bg-[#280409] border border-[#740E20]/60 rounded-lg p-3 text-xs text-[#FFF5F5] focus:outline-none focus:border-[#D1A354] cursor-pointer"
              >
                <option value="Bugün (Aynı Gün Hızlı Teslimat)">Bugün (Aynı Gün 2-3 Saat İçinde)</option>
                <option value="Bugün Akşam (18:00 - 21:00)">Bugün Akşam (18:00 - 21:00)</option>
                <option value="Yarın Sabah (09:00 - 12:00)">Yarın Sabah (09:00 - 12:00)</option>
                <option value="Yarın Öğleden Sonra (13:00 - 17:00)">Yarın Öğleden Sonra (13:00 - 17:00)</option>
                <option value="Özel Randevu Saati Belirteceğim">Özel Randevu Saati Belirteceğim...</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-[#DCB3B9] font-medium flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#D1A354]" />
              <span>Kütahya İçi Teslimat Adresi &amp; Mahalle:</span>
            </label>
            <input
              type="text"
              value={deliveryAddress}
              onChange={(e) => setDeliveryAddress(e.target.value)}
              placeholder="Örn: Zafertepe Mah. İmam Gazali Cad. No:12 Daire:4, Kütahya"
              className="w-full bg-[#280409] border border-[#740E20]/60 rounded-lg p-3 text-xs text-[#FFF5F5] placeholder-[#DCB3B9]/40 focus:outline-none focus:border-[#D1A354]"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[#DCB3B9] font-medium flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-[#D1A354]" />
                <span>Balmumu Mühürlü Kart Notunuz:</span>
              </span>
              <span className="text-[10px] text-[#DCB3B9]/60">{giftNote.length}/180 Karakter</span>
            </label>
            <textarea
              rows={3}
              maxLength={180}
              value={giftNote}
              onChange={(e) => setGiftNote(e.target.value)}
              placeholder="Çiçeğinizin yanına iliştirilecek özel notunuzu buraya yazın..."
              className="w-full bg-[#280409] border border-[#740E20]/60 rounded-lg p-3 text-xs font-serif text-[#FFF5F5] italic placeholder-[#DCB3B9]/40 focus:outline-none focus:border-[#D1A354] resize-none"
            />
          </div>

          <div className="bg-[#140205] border border-white/10 rounded-xl p-4 space-y-1.5 text-[11px] text-[#DCB3B9]">
            <span className="text-[#D1A354] uppercase tracking-wider font-semibold block text-[10px]">
              📱 WhatsApp Mesaj Önizlemesi
            </span>
            <p className="font-mono text-[#F6E4E7]/90 whitespace-pre-wrap leading-relaxed bg-[#280409]/60 p-3 rounded-lg border border-white/5">
              {decodeURIComponent(generateWhatsAppMessage())}
            </p>
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-[#280409] border-t border-[#740E20]/40 flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-0">
          <div className="text-xs font-sans text-[#DCB3B9] flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-[#D1A354]" />
            <span>Kütahya içi aynı gün kapıda / elden teslimat</span>
          </div>

          <button
            onClick={handleSendWhatsApp}
            className="w-full sm:w-auto px-8 py-3 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-sans uppercase tracking-wider font-semibold transition-all shadow-xl flex items-center justify-center gap-2 cursor-pointer"
          >
            <MessageCircle className="w-4 h-4 fill-white" />
            <span>WhatsApp ile Siparişi Gönder</span>
          </button>
        </div>
      </div>
    </div>
  );
};
