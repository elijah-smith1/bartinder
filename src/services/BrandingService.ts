import type { BarBranding } from '@/models';
import { DEFAULT_BRANDING } from '@/models';
import { applyTheme } from '@/ui/theme/applyTheme';

/**
 * Branding Service manages the visual theme for each bar.
 * Persists branding config to localStorage and applies CSS variables.
 */

const BRANDING_STORAGE_KEY = 'bartinder_branding';

interface StoredBranding {
  [barSlug: string]: Partial<BarBranding>;
}

/**
 * Get stored branding for all bars
 */
function getStoredBranding(): StoredBranding {
  try {
    const stored = localStorage.getItem(BRANDING_STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Save branding for a bar
 */
function saveBranding(barSlug: string, branding: Partial<BarBranding>): void {
  const stored = getStoredBranding();
  stored[barSlug] = branding;
  localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(stored));
}

/**
 * Get branding for a specific bar (merged with defaults)
 */
export function getBranding(barSlug: string, defaultBranding?: BarBranding): BarBranding {
  const stored = getStoredBranding()[barSlug];
  const base = defaultBranding ?? DEFAULT_BRANDING;

  return {
    ...base,
    ...stored,
  };
}

/**
 * Update branding for a bar
 */
export function updateBranding(barSlug: string, updates: Partial<BarBranding>): BarBranding {
  const current = getBranding(barSlug);
  const updated = { ...current, ...updates };
  saveBranding(barSlug, updated);
  applyTheme(updated);
  return updated;
}

/**
 * Reset branding to defaults for a bar
 */
export function resetBranding(barSlug: string, defaultBranding?: BarBranding): BarBranding {
  const stored = getStoredBranding();
  delete stored[barSlug];
  localStorage.setItem(BRANDING_STORAGE_KEY, JSON.stringify(stored));

  const branding = defaultBranding ?? DEFAULT_BRANDING;
  applyTheme(branding);
  return branding;
}

/**
 * Apply branding to DOM via CSS variables
 */
export function applyBrandingToDOM(branding: BarBranding): void {
  applyTheme(branding);
}

/**
 * Handle logo upload and convert to data URL
 */
export async function handleLogoUpload(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read file'));
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}
