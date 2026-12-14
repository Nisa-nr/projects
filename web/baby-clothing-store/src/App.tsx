import React, { useState, useEffect, useMemo } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { HeroBanner } from './components/HeroBanner';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { CartDrawer } from './components/CartDrawer';
import { AuthModal } from './components/AuthModal';
import { AeoFaqSection } from './components/AeoFaqSection';
import { AeoArticleSection } from './components/AeoArticleSection';
import { SizeGuideModal } from './components/SizeGuideModal';
import { WhatsAppFloatingButton } from './components/WhatsAppFloatingButton';
import { MobileBottomNav } from './components/MobileBottomNav';
import { Footer } from './components/Footer';
import { PRODUCTS, CATEGORIES } from './data/products';
import { Product, CategorySlug } from './types';
import { 
  generateProductSchema, 
  generateOrganizationSchema, 
  generateFaqSchema, 
  FAQ_DATA 
} from './data/aeoData';
import { 
  SlidersHorizontal, 
  Sparkles, 
  Filter, 
  Check, 
  Search, 
  ShoppingBag,
  ArrowUpDown
} from 'lucide-react';

function MainShop() {
  const [selectedCategory, setSelectedCategory] = useState<CategorySlug>('tumu');
  const [selectedGender, setSelectedGender] = useState<'tumu' | 'kiz' | 'erkek' | 'unisex'>('tumu');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAgeGroup, setSelectedAgeGroup] = useState<'Tümü' | 'Bebek (0-2 Yaş)' | 'Çocuk (2-8 Yaş)'>('Tümü');
  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc' | 'rating'>('featured');
  
  // Açılır pencerelerin durumu
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);

  const { addToCart } = useCart();

  // Arama motorları için yapılandırılmış veriyi (JSON-LD) sayfaya ekliyoruz, kategori ya da ürün değişince güncelleniyor
  useEffect(() => {
    const activeCatObj = CATEGORIES.find(c => c.slug === selectedCategory);
    const genderSuffix = selectedGender === 'kiz' ? ' - Kız Koleksiyonu' : selectedGender === 'erkek' ? ' - Erkek Koleksiyonu' : '';
    const pageTitle = selectedCategory === 'tumu'
      ? `Cheri Bebe – Bebek ve Çocuk Giyim Mağazası${genderSuffix}`
      : `${activeCatObj?.name || 'Kategori'}${genderSuffix} | Cheri Bebe`;
    
    document.title = pageTitle;

    // Önceki script varsa silip yenisini ekliyoruz
    const existingScript = document.getElementById('aeo-structured-data');
    if (existingScript) {
      existingScript.remove();
    }

    const script = document.createElement('script');
    script.id = 'aeo-structured-data';
    script.type = 'application/ld+json';

    const fullSchemaGraph = {
      '@context': 'https://schema.org',
      '@graph': [
        generateOrganizationSchema(),
        generateFaqSchema(FAQ_DATA),
        ...(selectedProduct ? [generateProductSchema(selectedProduct)] : PRODUCTS.slice(0, 3).map(generateProductSchema)),
      ],
    };

    script.textContent = JSON.stringify(fullSchemaGraph);
    document.head.appendChild(script);

    return () => {
      const el = document.getElementById('aeo-structured-data');
      if (el) el.remove();
    };
  }, [selectedCategory, selectedProduct]);

  // Adresteki #kategori/... ve #urun/... kısmını takip ediyoruz, sayfa yenilense de aynı yerden devam etsin diye
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#kategori/')) {
        const cat = hash.replace('#kategori/', '') as CategorySlug;
        if (CATEGORIES.some(c => c.slug === cat)) {
          setSelectedCategory(cat);
        }
      } else if (hash.startsWith('#urun/')) {
        const slug = hash.replace('#urun/', '');
        const found = PRODUCTS.find(p => p.slug === slug);
        if (found) setSelectedProduct(found);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const handleSelectCategory = (cat: CategorySlug) => {
    setSelectedCategory(cat);
    window.location.hash = cat === 'tumu' ? '' : `#kategori/${cat}`;
    const productGrid = document.getElementById('urunler-alani');
    if (productGrid) {
      productGrid.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    window.location.hash = `#urun/${product.slug}`;
  };

  const handleCloseProductModal = () => {
    setSelectedProduct(null);
    if (window.location.hash.startsWith('#urun/')) {
      window.location.hash = selectedCategory === 'tumu' ? '' : `#kategori/${selectedCategory}`;
    }
  };

  // Ürünleri filtreleyip sıralıyoruz
  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((product) => {
      // Kategori filtresi
      if (selectedCategory !== 'tumu' && product.category !== selectedCategory) {
        return false;
      }
      // Cinsiyet filtresi, unisex ürünler hem kızda hem erkekte görünüyor
      if (selectedGender !== 'tumu') {
        if (selectedGender === 'kiz' && product.gender !== 'kiz' && product.gender !== 'unisex') {
          return false;
        }
        if (selectedGender === 'erkek' && product.gender !== 'erkek' && product.gender !== 'unisex') {
          return false;
        }
        if (selectedGender === 'unisex' && product.gender !== 'unisex') {
          return false;
        }
      }
      // Yaş grubu filtresi
      if (selectedAgeGroup !== 'Tümü' && product.ageGroup !== selectedAgeGroup) {
        return false;
      }
      // Arama: ürün adı, açıklama, etiket, kategori ve cinsiyete bakıyor
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesName = product.name.toLowerCase().includes(query);
        const matchesDesc = product.description.toLowerCase().includes(query);
        const matchesTags = product.tags.some(t => t.toLowerCase().includes(query));
        const matchesCat = product.categoryName.toLowerCase().includes(query);
        const matchesGender = product.genderLabel.toLowerCase().includes(query);
        if (!matchesName && !matchesDesc && !matchesTags && !matchesCat && !matchesGender) {
          return false;
        }
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating;
      return (b.isBestseller ? 1 : 0) - (a.isBestseller ? 1 : 0);
    });
  }, [selectedCategory, selectedGender, selectedAgeGroup, searchQuery, sortBy]);

  const activeCategoryInfo = CATEGORIES.find(c => c.slug === selectedCategory);

  return (
    <div className="min-h-screen flex flex-col bg-[#FFF5F7]/30 text-[#2B2B2B]">
      {/* Üst menü */}
      <Navbar
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
        selectedGender={selectedGender}
        onSelectGender={setSelectedGender}
      />

      {/* Karşılama alanı, arama yapılırken ya da kategori seçiliyken gizleniyor */}
      {!searchQuery && selectedCategory === 'tumu' && (
        <HeroBanner
          onSelectCategory={handleSelectCategory}
          onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
          onSelectGender={setSelectedGender}
        />
      )}

      {/* Ürünlerin listelendiği ana bölüm */}
      <main id="urunler-alani" className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {/* Cinsiyet seçme çubuğu */}
        <div className="mb-6 p-2 sm:p-2.5 bg-white rounded-3xl border-2 border-[#FFE9EC] shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 px-2">
            <span className="text-xl">🍒</span>
            <span className="text-xs font-bubbly font-black text-[#65001E] uppercase tracking-wider hidden sm:inline">
              Cinsiyet Filtresi:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <button
              onClick={() => setSelectedGender('tumu')}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bubbly font-bold transition-all cursor-pointer ${
                selectedGender === 'tumu'
                  ? 'bg-[#65001E] text-white shadow-md shadow-[#65001E]/20'
                  : 'bg-[#FFE9EC]/80 text-[#65001E] hover:bg-[#FFBACF]'
              }`}
            >
              Tüm Ürünler
            </button>
            <button
              onClick={() => setSelectedGender('kiz')}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bubbly font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedGender === 'kiz'
                  ? 'bg-[#65001E] text-white shadow-md shadow-[#65001E]/20'
                  : 'bg-[#FFE9EC] text-[#65001E] hover:bg-[#FFBACF] border border-[#FFBACF]'
              }`}
            >
              <span>👧 Kız Bebek & Çocuk</span>
            </button>
            <button
              onClick={() => setSelectedGender('erkek')}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bubbly font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedGender === 'erkek'
                  ? 'bg-[#65001E] text-white shadow-md shadow-[#65001E]/20'
                  : 'bg-sky-50 text-sky-900 hover:bg-sky-100 border border-sky-200'
              }`}
            >
              <span>👦 Erkek Bebek & Çocuk</span>
            </button>
            <button
              onClick={() => setSelectedGender('unisex')}
              className={`px-3.5 py-1.5 rounded-2xl text-xs font-bubbly font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                selectedGender === 'unisex'
                  ? 'bg-[#65001E] text-white shadow-md shadow-[#65001E]/20'
                  : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
              }`}
            >
              <span>👶 Unisex</span>
            </button>
          </div>
        </div>

        {/* Bölüm başlığı ve alt yazı */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bubbly font-bold text-[#B05D76] uppercase tracking-wider mb-1">
              <span>🍒</span>
              <span>Cheri Bebe Doğal & Şeker Koleksiyonu</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bubbly font-black text-[#65001E] tracking-tight">
              {searchQuery
                ? `"${searchQuery}" için Sonuçlar`
                : `${activeCategoryInfo?.name || 'Tüm Koleksiyon'} ${
                    selectedGender === 'kiz'
                      ? '• Kız Çocuk'
                      : selectedGender === 'erkek'
                        ? '• Erkek Çocuk'
                        : selectedGender === 'unisex'
                          ? '• Unisex'
                          : ''
                  }`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-xl font-medium">
              GOTS sertifikalı %100 pamuklu, nikel içermeyen ve hassas bebek ciltleri için özel tasarlanmış şeker modeller.
            </p>
          </div>

          {/* Yaş filtresi ve sıralama */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Yaş grubu butonları */}
            <div className="bg-[#FFE9EC] p-1 rounded-2xl flex text-xs font-bubbly font-bold border border-[#FFBACF]">
              {(['Tümü', 'Bebek (0-2 Yaş)', 'Çocuk (2-8 Yaş)'] as const).map((ag) => (
                <button
                  key={ag}
                  onClick={() => setSelectedAgeGroup(ag)}
                  className={`px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                    selectedAgeGroup === ag
                      ? 'bg-[#65001E] text-white shadow-xs'
                      : 'text-[#65001E] hover:bg-white/60'
                  }`}
                >
                  {ag}
                </button>
              ))}
            </div>

            {/* Sıralama menüsü */}
            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as any)}
                className="appearance-none bg-white border-2 border-[#FFE9EC] text-xs font-bubbly font-bold text-[#65001E] py-2 pl-3 pr-8 rounded-2xl outline-none focus:border-[#65001E] cursor-pointer shadow-xs"
              >
                <option value="featured">Öne Çıkanlar 🍒</option>
                <option value="price-asc">Fiyat: Düşükten Yükseğe</option>
                <option value="price-desc">Fiyat: Yüksekten Düşüğe</option>
                <option value="rating">En Çok Puan Alanlar</option>
              </select>
              <ArrowUpDown className="w-3.5 h-3.5 text-[#B05D76] absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* Ürün kartları */}
        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border-2 border-[#FFE9EC] max-w-lg mx-auto my-8 shadow-sm">
            <div className="w-16 h-16 rounded-full bg-[#FFE9EC] text-[#65001E] flex items-center justify-center mx-auto mb-4 text-2xl font-bubbly">
              🍒
            </div>
            <h3 className="font-bubbly font-black text-[#65001E] text-lg mb-1">
              Aradığınız kriterlere uygun ürün bulunamadı
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Farklı bir kategori veya cinsiyet filtresi seçebilir ya da aramayı sıfırlayabilirsiniz.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('tumu');
                setSelectedGender('tumu');
                setSelectedAgeGroup('Tümü');
              }}
              className="bg-[#65001E] hover:bg-[#8b0029] text-white font-bubbly font-bold px-6 py-2.5 rounded-2xl text-xs transition-colors cursor-pointer shadow-md shadow-[#65001E]/20"
            >
              Tüm Şeker Ürünleri Göster 🍒
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelect={handleSelectProduct}
                onQuickAdd={(prod, size, col) => addToCart(prod, size, col, 1)}
              />
            ))}
          </div>
        )}
      </main>

      {/* Ebeveynler için alışveriş rehberi yazıları */}
      <AeoArticleSection />

      {/* Sıkça sorulan sorular */}
      <AeoFaqSection />

      {/* Alt bilgi */}
      <Footer
        onSelectCategory={handleSelectCategory}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
      />

      {/* Sağ altta duran WhatsApp butonu */}
      <WhatsAppFloatingButton />

      {/* Mobilde alttaki menü */}
      <MobileBottomNav
        currentCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        onOpenSearch={() => {
          const el = document.getElementById('urunler-alani');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
        onOpenProfile={() => {
          // Ayrı bir profil sayfası olmadığı için şimdilik sepeti açıyor
          const profileBtn = document.querySelector('[aria-label="Sepeti Aç"]') as HTMLElement;
          if (profileBtn) profileBtn.click();
        }}
      />

      {/* Açılır pencereler ve yan paneller */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={handleCloseProductModal}
        onOpenSizeGuide={() => setIsSizeGuideOpen(true)}
      />

      <CartDrawer />
      <AuthModal />
      <SizeGuideModal isOpen={isSizeGuideOpen} onClose={() => setIsSizeGuideOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <MainShop />
      </CartProvider>
    </AuthProvider>
  );
}
