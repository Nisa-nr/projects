import React, { useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ProcessSection } from './components/ProcessSection';
import { MenuSection } from './components/MenuSection';
import { ArticleSection } from './components/ArticleSection';
import { AboutSection } from './components/AboutSection';
import { LocationSection } from './components/LocationSection';
import { Footer } from './components/Footer';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { ProductQuickViewModal } from './components/ProductQuickViewModal';
import { StickyMobileBar } from './components/StickyMobileBar';
import { MenuItem } from './data/menuData';

export default function App() {
  const [selectedItemForModal, setSelectedItemForModal] = useState<MenuItem | null>(null);
  const [isWhatsAppModalOpen, setIsWhatsAppModalOpen] = useState<boolean>(false);
  const [activeWhatsAppTopic, setActiveWhatsAppTopic] = useState<string>('');

  const handleOpenWhatsAppModal = (productName?: string) => {
    setActiveWhatsAppTopic(productName || 'Genel Sipariş & Danışmanlık');
    setIsWhatsAppModalOpen(true);
  };

  const handleOpenProductQuickView = (item: MenuItem) => {
    setSelectedItemForModal(item);
  };

  const handleOrderWhatsAppFromMenu = (productName: string, variant?: string, price?: number) => {
    const item = {
      name: productName,
      variants: variant && price ? [{ label: variant, price }] : [],
    } as any;
    setSelectedItemForModal(item);
    setActiveWhatsAppTopic(productName);
    setIsWhatsAppModalOpen(true);
  };

  const handleNavigateSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#140205] text-[#FFF5F5] font-sans selection:bg-[#9E152C] selection:text-white">
      
      {/* Top Navigation Bar */}
      <Navbar
        onOpenWhatsApp={() => handleOpenWhatsAppModal()}
        onNavigateSection={handleNavigateSection}
      />

      {/* Hero Section with Scroll-Bound Bouquet Handoff Video */}
      <HeroSection
        onOpenWhatsApp={() => handleOpenWhatsAppModal()}
        onExploreMenu={() => handleNavigateSection('menu')}
      />

      {/* 5-Step Craftsmanship Process */}
      <ProcessSection />

      {/* Menu / Collections Section */}
      <MenuSection
        onSelectItem={handleOpenProductQuickView}
        onOpenWhatsApp={handleOrderWhatsAppFromMenu}
      />

      {/* Mini-Article / Flower Care & Conditioning Guide */}
      <ArticleSection />

      {/* About Us (Kütahya Story & Third-Wave Ethos) */}
      <AboutSection />

      {/* Location, Local SEO & Same-day Delivery Map */}
      <LocationSection
        onOpenWhatsApp={(topic) => handleOpenWhatsAppModal(topic)}
      />

      {/* Footer */}
      <Footer
        onOpenWhatsApp={() => handleOpenWhatsAppModal()}
        onNavigateSection={handleNavigateSection}
      />

      {/* Mobile Sticky Bar (<15% viewport height) */}
      <StickyMobileBar
        onOpenWhatsApp={() => handleOpenWhatsAppModal()}
        onNavigateSection={handleNavigateSection}
      />

      {/* WhatsApp Pre-filled Order Modal */}
      <WhatsAppOrderModal
        isOpen={isWhatsAppModalOpen}
        onClose={() => setIsWhatsAppModalOpen(false)}
        selectedItem={selectedItemForModal}
        defaultTopic={activeWhatsAppTopic}
      />

      {/* Product Detail Quick View Modal */}
      <ProductQuickViewModal
        item={selectedItemForModal}
        onClose={() => setSelectedItemForModal(null)}
        onOrderWhatsApp={(item) => {
          setSelectedItemForModal(item);
          setIsWhatsAppModalOpen(true);
        }}
      />
    </div>
  );
}
