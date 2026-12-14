export interface ColorToken {
  id: string;
  name: string;
  hex: string;
  rgb: string;
  hsl: string;
  description: string;
  role: 'background' | 'surface' | 'border' | 'primary' | 'accent' | 'text' | 'muted';
  contrastOnDark: string; // WCAG contrast ratio against #180306
  contrastOnLight: string; // WCAG contrast ratio against #FFF5F5
  usageRecommendation: string;
}

export interface ColorCategory {
  title: string;
  subtitle: string;
  description: string;
  tokens: ColorToken[];
}

export interface TypographyToken {
  id: string;
  name: string;
  role: string;
  fontFamily: 'Cormorant Garamond' | 'Plus Jakarta Sans';
  fontSize: string;
  lineHeight: string;
  letterSpacing: string;
  fontWeight: string;
  textTransform?: string;
  usage: string;
  sampleText: string;
}

export interface SpacingToken {
  name: string;
  sizePx: number;
  sizeRem: string;
  tailwindClass: string;
  usage: string;
}

export interface RadiusToken {
  name: string;
  sizePx: string;
  tailwindClass: string;
  description: string;
}

export interface ElevationToken {
  name: string;
  shadow: string;
  backdropBlur?: string;
  description: string;
}

export interface ProductItem {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  image: string;
  category: 'Seasonal' | 'Signature' | 'Privé' | 'Bespoke';
  description: string;
  stems: string[];
  dimensions: string;
  isFavorite?: boolean;
}
