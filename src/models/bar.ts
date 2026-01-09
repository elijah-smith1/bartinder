import type { ID } from './common';

export interface BarBranding {
  barName: string;
  logoUrl?: string;
  accentHex?: string;
  heroImageUrl?: string;
  mode?: 'light' | 'dark';
}

export interface Bar {
  id: ID;
  slug: string;
  branding: BarBranding;
}

// Default branding values
export const DEFAULT_BRANDING: BarBranding = {
  barName: 'Intertwine',
  accentHex: '#c084fc',
  mode: 'dark',
};


