import { create } from 'zustand';
import type { BarBranding, Bar } from '@/models';
import { DEFAULT_BRANDING } from '@/models';
import {
  getBranding,
  updateBranding as updateStoredBranding,
  resetBranding as resetStoredBranding,
  handleLogoUpload,
} from '@/services/BrandingService';
import { applyTheme } from '@/ui/theme/applyTheme';

interface BrandingState {
  currentBar: Bar | null;
  branding: BarBranding;

  setCurrentBar: (bar: Bar) => void;
  updateBranding: (updates: Partial<BarBranding>) => void;
  resetBranding: () => void;
  uploadLogo: (file: File) => Promise<void>;
}

export const useBrandingStore = create<BrandingState>((set, get) => ({
  currentBar: null,
  branding: DEFAULT_BRANDING,

  setCurrentBar: (bar: Bar) => {
    const branding = getBranding(bar.slug, bar.branding);
    applyTheme(branding);
    set({ currentBar: bar, branding });
  },

  updateBranding: (updates: Partial<BarBranding>) => {
    const { currentBar } = get();
    if (!currentBar) return;

    const updated = updateStoredBranding(currentBar.slug, updates);
    set({ branding: updated });
  },

  resetBranding: () => {
    const { currentBar } = get();
    if (!currentBar) return;

    const reset = resetStoredBranding(currentBar.slug, currentBar.branding);
    set({ branding: reset });
  },

  uploadLogo: async (file: File) => {
    const logoUrl = await handleLogoUpload(file);
    get().updateBranding({ logoUrl });
  },
}));
