import React, { useState } from 'react';
import { Heart, ShoppingBag, ArrowRight, Check, Sparkles, Star, Shield, Clock } from 'lucide-react';
import { PETAL_PRODUCTS } from '../data/products';
import { ProductItem } from '../types/tokens';

interface LiveStorefrontProps {
  onAddToCart: (product: ProductItem) => void;
  onOpenQuickView: (product: ProductItem) => void;
}

export const LiveStorefront: React.FC<LiveStorefrontProps> = ({
  onAddToCart,
  onOpenQuickView,
}) => {
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'velvet-blush': true,
    'rouge-prive-editorial': true,
    'burgundy-reserve': true,
  });
  const [addedNotice, setAddedNotice] = useState<string | null>(null);

  const toggleFavorite = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAdd = (product: ProductItem, e: React.MouseEvent) => {
    e.stopPropagation();
    onAddToCart(product);
    setAddedNotice(product.name);
    setTimeout(() => setAddedNotice(null), 2500);
  };

 
  const topProducts = PETAL_PRODUCTS.slice(0, 4);
  const bottomProducts = PETAL_PRODUCTS.slice(5, 9);
  const featureProduct = PETAL_PRODUCTS[4]; // Rouge Privé Bridal Edit

  return (
    <div className="bg-[#280409] text-[#FFF5F5] min-h-screen selection:bg-[#9E152C] selection:text-white">
      
      {/* Banner */}
      <div className="bg-[#140205] border-b border-[#740E20]/40 py-2.5 px-4 text-center">
        <p className="text-xs font-sans text-[#DCB3B9] flex items-center justify-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#D1A354]" />
          <span>Canlı Vitrin: Referans görseldeki kompozisyon Petal &amp; Co. tasarım sistemi tokenleriyle birebir canlandırılmıştır.</span>
        </p>
      </div>

      {/* Header */}
      <nav className="border-b border-[#740E20]/30 py-5 px-6 sm:px-12 flex items-center justify-between">
        <a href="#storefront" className="font-serif text-2xl sm:text-3xl tracking-wide text-[#FFF5F5] hover:text-[#F6E4E7] transition-colors">
          Petal &amp; Co.
        </a>
        <div className="hidden md:flex items-center gap-8 text-xs font-sans text-[#DCB3B9]">
          <a href="#collections" className="hover:text-[#FFF5F5] transition-colors">Collections</a>
          <a href="#delivery" className="hover:text-[#FFF5F5] transition-colors">Delivery</a>
          <a href="#reviews" className="hover:text-[#FFF5F5] transition-colors">Reviews</a>
          <a href="#contact" className="hover:text-[#FFF5F5] transition-colors">Contact</a>
        </div>
        <div className="flex items-center gap-4 text-xs font-sans text-[#DCB3B9]">
          <span className="hidden sm:inline">Paris · London · Istanbul</span>
        </div>
      </nav>

      
      {addedNotice && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#140205] border border-[#DCB3B9]/40 text-[#FFF5F5] px-5 py-3 rounded-xl shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-3 duration-300">
          <div className="w-5 h-5 rounded-full bg-[#9E152C] flex items-center justify-center text-white">
            <Check className="w-3 h-3" />
          </div>
          <span className="text-xs font-sans">
            <strong>{addedNotice}</strong> sepete eklendi
          </span>
        </div>
      )}

      
      <section className="relative w-full overflow-hidden bg-[#140205] border-b border-[#740E20]/30">
        
        
        <div className="relative h-[480px] sm:h-[580px] w-full flex items-center justify-center">
          <img
            src="/assets/aistudio/image_6fb31daf.png"
            alt="Signature Bouquets Hero Background"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover object-top opacity-70 filter brightness-90 contrast-105"
          />
          
          
          <div className="absolute inset-0 bg-radial from-transparent via-[#140205]/40 to-[#140205]/90 pointer-events-none" />

          
          <div className="relative z-10 max-w-md mx-4 p-8 sm:p-10 rounded-xl backdrop-blur-md bg-[#280409]/65 border border-[#DCB3B9]/20 text-center shadow-2xl space-y-4">
            <div className="text-[11px] font-sans font-semibold uppercase tracking-[0.25em] text-[#DCB3B9]">
              SIGNATURE BOUQUETS
            </div>
            
            <h1 className="font-serif text-4xl sm:text-5xl text-[#FFF5F5] font-normal leading-tight">
              The Bouquet<br />Edit
            </h1>

            <div className="pt-2">
              <button
                onClick={() => {
                  const elem = document.getElementById('collections');
                  elem?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full border border-[#DCB3B9]/40 bg-[#140205]/60 hover:bg-[#9E152C] text-[#FFF5F5] text-xs font-sans tracking-wider transition-all duration-300 hover:border-[#FFF5F5] cursor-pointer shadow-md group"
              >
                <span>Shop now</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </section>
    
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16" id="collections">
        
        <div className="flex items-center gap-4">
          <div className="w-12 h-px bg-[#DCB3B9]/40" />
          <span className="text-xs font-sans tracking-[0.25em] text-[#DCB3B9] uppercase font-medium">
            SEASONAL
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {topProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => onOpenQuickView(product)}
              className="group cursor-pointer space-y-3"
            >
              <div className="relative aspect-3/4 w-full overflow-hidden rounded-none bg-[#140205] border border-[#740E20]/40 group-hover:border-[#DCB3B9]/40 transition-colors">
                
                <div className="w-full h-full relative overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_28%] group-hover:scale-105 transition-transform duration-500 filter brightness-95 group-hover:brightness-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                </div>
                <button
                  onClick={(e) => toggleFavorite(product.id, e)}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 hover:bg-black/70 text-[#FFF5F5] backdrop-blur-sm transition-all cursor-pointer z-10"
                  aria-label="Favorilere ekle"
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      favorites[product.id]
                        ? 'fill-[#C52641] text-[#C52641]'
                        : 'text-[#FFF5F5]/80 hover:text-white'
                    }`}
                  />
                </button>

                {/*Hover */}
                <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => handleAdd(product, e)}
                    className="w-full py-2 bg-[#9E152C] hover:bg-[#C52641] text-white text-xs font-sans rounded-full flex items-center justify-center gap-1.5 shadow-lg transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Sepete Ekle</span>
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-lg text-[#FFF5F5] group-hover:text-[#F6E4E7] transition-colors">
                    {product.name}
                  </h3>
                </div>
                <div className="font-mono text-sm text-[#DCB3B9] tabular-nums">
                  ${product.price}
                </div>
                <p className="text-[11px] font-sans text-[#DCB3B9]/60 line-clamp-1">
                  {product.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>
          {/* Banner */}
        <section
          onClick={() => onOpenQuickView(featureProduct)}
          className="group relative w-full h-[460px] sm:h-[540px] overflow-hidden bg-[#140205] border border-[#740E20]/40 rounded-none cursor-pointer"
        >
          <img
            src={featureProduct.image}
            alt="Rouge Privé Bridal Couture Hand-Tied Bouquet"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-[center_56%] group-hover:scale-102 transition-transform duration-700 filter brightness-95 group-hover:brightness-100"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
          <div className="absolute bottom-6 left-6 sm:bottom-10 sm:left-10 space-y-2">
            <span className="text-xs font-sans uppercase tracking-[0.25em] text-[#DCB3B9] font-medium">
              HAUTE COUTURE FLORISTRY
            </span>
            <h2 className="font-serif text-2xl sm:text-4xl text-[#FFF5F5]">
              Rouge Privé
            </h2>
            <p className="font-sans text-xs sm:text-sm text-[#F6E4E7]/80 max-w-md hidden sm:block">
              Özel dantel eldiven sunumuyla beyaz ponpon dahlialar ve bordo vurgular. Özel davetler ve unutulmaz anlar için.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-2 text-xs font-sans text-[#DCB3B9] group-hover:text-white transition-colors underline underline-offset-4">
                <span>Koleksiyonu İncele</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </section>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {bottomProducts.map((product) => (
            <div
              key={product.id}
              onClick={() => onOpenQuickView(product)}
              className="group cursor-pointer space-y-3"
            >
              {/* Görsel */}
              <div className="relative aspect-3/4 w-full overflow-hidden rounded-none bg-[#140205] border border-[#740E20]/40 group-hover:border-[#DCB3B9]/40 transition-colors">
                
                <div className="w-full h-full relative overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-[center_82%] group-hover:scale-105 transition-transform duration-500 filter brightness-95 group-hover:brightness-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60" />
                </div>

                <button
                  onClick={(e) => toggleFavorite(product.id, e)}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-black/40 hover:bg-black/70 text-[#FFF5F5] backdrop-blur-sm transition-all cursor-pointer z-10"
                  aria-label="Favorilere ekle"
                >
                  <Heart
                    className={`w-4 h-4 transition-colors ${
                      favorites[product.id]
                        ? 'fill-[#C52641] text-[#C52641]'
                        : 'text-[#FFF5F5]/80 hover:text-white'
                    }`}
                  />
                </button>

                <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                  <button
                    onClick={(e) => handleAdd(product, e)}
                    className="w-full py-2 bg-[#9E152C] hover:bg-[#C52641] text-white text-xs font-sans rounded-full flex items-center justify-center gap-1.5 shadow-lg transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Sepete Ekle</span>
                  </button>
                </div>
              </div>


              <div className="space-y-1">
                <div className="flex items-baseline justify-between">
                  <h3 className="font-serif text-lg text-[#FFF5F5] group-hover:text-[#F6E4E7] transition-colors">
                    {product.name}
                  </h3>
                </div>
                <div className="font-mono text-sm text-[#DCB3B9] tabular-nums">
                  ${product.price}
                </div>
                <p className="text-[11px] font-sans text-[#DCB3B9]/60 line-clamp-1">
                  {product.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center pt-6">
          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full border border-[#DCB3B9]/40 bg-[#140205] hover:bg-[#3E0711] text-[#FFF5F5] text-xs font-sans tracking-wider transition-all duration-300 hover:border-[#FFF5F5] shadow-lg cursor-pointer group"
          >
            <span>View all collections</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </main>
      <section className="border-t border-[#740E20]/30 bg-[#140205] py-12 px-6 sm:px-12">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center sm:text-left">
          <div className="space-y-2">
            <div className="text-[#D1A354] font-serif text-lg flex items-center justify-center sm:justify-start gap-2">
              <Clock className="w-4 h-4" />
              <span>Aynı Gün Özel Kurye</span>
            </div>
            <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
              Özel iklimlendirmeli araçlarımızla çiçekler dalından yeni koparılmış tazeliğinde kapınıza teslim edilir.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-[#D1A354] font-serif text-lg flex items-center justify-center sm:justify-start gap-2">
              <Star className="w-4 h-4" />
              <span>Haute Couture Düzenleme</span>
            </div>
            <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
              Her aranjman usta çiçek sanatçılarımız tarafından el yapımı seramik vazolar ve ipek kurdelelerle hazırlanır.
            </p>
          </div>
          <div className="space-y-2">
            <div className="text-[#D1A354] font-serif text-lg flex items-center justify-center sm:justify-start gap-2">
              <Shield className="w-4 h-4" />
              <span>7 Gün Tazelik Garantisi</span>
            </div>
            <p className="text-xs font-sans text-[#DCB3B9] leading-relaxed">
              Özel floral besin solüsyonumuz ve bakım kartımızla çiçekleriniz en az 7 gün boyunca ilk günkü tazeliğini korur.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#740E20]/20 py-8 px-6 sm:px-12 text-center text-xs font-sans text-[#DCB3B9]/60 space-y-2">
        <p>&copy; 2026 Petal &amp; Co. Floristry Studio. All rights reserved.</p>
        <p>Curated Botanical Artistry &middot; Paris &middot; London &middot; Istanbul</p>
      </footer>
    </div>
  );
};
