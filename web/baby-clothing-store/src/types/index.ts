export type CategorySlug = 
  | 'tumu'
  | 'bebek-0-24-ay'
  | 'cocuk-2-8-yas'
  | 'mont-kaban'
  | 'tulum-takim'
  | 'gomlek-bluz'
  | 'tisort-body'
  | 'pantolon-tayt'
  | 'pijama-organik';

export interface Product {
  id: string;
  name: string;
  slug: string;
  category: CategorySlug;
  categoryName: string;
  gender: 'kiz' | 'erkek' | 'unisex';
  genderLabel: 'Kız Çocuk' | 'Erkek Çocuk' | 'Unisex';
  ageGroup: 'Bebek (0-2 Yaş)' | 'Çocuk (2-8 Yaş)' | 'Unisex';
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  stockCount: number;
  images: string[];
  sizes: string[];
  colors: {
    name: string;
    hex: string;
  }[];
  isOrganic: boolean;
  isBestseller?: boolean;
  isNewArrival?: boolean;
  shortDescription: string;
  description: string;
  materialDetails: string;
  careInstructions: string[];
  aeoQuestionAnswer: {
    question: string;
    directAnswer: string;
    keyHighlights: string[];
  };
  sku: string;
  tags: string[];
}

export interface CartItem {
  id: string; // sepetteki her satırın id'si: ürünId_beden_renk
  product: Product;
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface UserProfile {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  district: string;
  city: string;
  postalCode?: string;
  orderNotes?: string;
  isLoggedIn: boolean;
}

export interface FAQItem {
  id: string;
  question: string;
  shortAnswer: string;
  fullAnswer: string;
  category: 'Kumaş & Sağlık' | 'Beden & Seçim' | 'Kargo & Sipariş' | 'Bakım & Yıkama';
  relatedKeywords: string[];
}

export interface BreadcrumbItem {
  name: string;
  item: string;
}
