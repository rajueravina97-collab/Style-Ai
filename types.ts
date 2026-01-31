
export type SkinTone = string; // Moving to descriptive strings for continuous mapping
export type Gender = 'Male' | 'Female' | 'Non-binary' | 'Prefer not to say';
export type StyleVibe = 'Minimalist' | 'Bohemian' | 'Streetwear' | 'Professional' | 'Edgy' | 'Classic';

export interface StyleColor {
  name: string;
  hex: string;
}

export interface ColorPalette {
  primary: StyleColor[];
  secondary: StyleColor[];
  accents: StyleColor[];
}

export interface RecommendationSet {
  dressCodes: {
    formal: string;
    business: string;
    casual: string;
    party: string;
  };
  outfit: {
    top: string;
    bottom: string;
    shoes: string;
  };
  hairstyle: {
    suggestion: string;
    tips: string[];
  };
  accessories: {
    earrings?: string;
    necklaces?: string;
    bracelets?: string;
    watches?: string;
  };
  explanation: string;
  shoppingLinks: ShoppingLink[];
}

export interface ShoppingLink {
  platform: 'Amazon' | 'Myntra' | 'Zara';
  itemType: string;
  url: string;
}

export interface AnalysisResult {
  id: string;
  timestamp: number;
  image: string;
  skinTone: SkinTone;
  recommendations: RecommendationSet;
  palette: ColorPalette;
  preferences: {
    gender: Gender;
    vibe: StyleVibe;
  };
}
