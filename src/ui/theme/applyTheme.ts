import type { BarBranding } from '@/models';

/**
 * Color palettes for dark and light themes.
 * Neutral, professional colors suitable for bar environment.
 */
const darkPalette = {
  bg: '#0f0f0f',
  bgElevated: '#1a1a1a',
  bgMuted: '#141414',
  text: '#fafafa',
  textSecondary: '#a1a1a1',
  textMuted: '#6b6b6b',
  border: '#262626',
  borderSubtle: '#1f1f1f',
};

const lightPalette = {
  bg: '#fafafa',
  bgElevated: '#ffffff',
  bgMuted: '#f5f5f5',
  text: '#0f0f0f',
  textSecondary: '#525252',
  textMuted: '#a1a1a1',
  border: '#e5e5e5',
  borderSubtle: '#f0f0f0',
};

/**
 * Applies branding configuration to CSS custom properties.
 * Call this whenever branding changes to update the theme.
 */
export function applyTheme(branding: BarBranding): void {
  const root = document.documentElement;
  const palette = branding.mode === 'light' ? lightPalette : darkPalette;
  const accent = branding.accentHex || '#a78bfa';

  // Base colors
  root.style.setProperty('--color-bg', palette.bg);
  root.style.setProperty('--color-bg-elevated', palette.bgElevated);
  root.style.setProperty('--color-bg-muted', palette.bgMuted);
  root.style.setProperty('--color-text', palette.text);
  root.style.setProperty('--color-text-secondary', palette.textSecondary);
  root.style.setProperty('--color-text-muted', palette.textMuted);
  root.style.setProperty('--color-border', palette.border);
  root.style.setProperty('--color-border-subtle', palette.borderSubtle);

  // Accent color
  root.style.setProperty('--color-accent', accent);
  root.style.setProperty('--color-accent-text', getContrastText(accent));

  // Theme mode class for conditional styling
  root.classList.remove('light', 'dark');
  root.classList.add(branding.mode === 'light' ? 'light' : 'dark');
}

/**
 * Determines if text on the accent color should be light or dark.
 */
function getContrastText(hexColor: string): string {
  const hex = hexColor.replace('#', '');
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.5 ? '#0f0f0f' : '#fafafa';
}

/**
 * Default theme values for initial render.
 */
export function applyDefaultTheme(): void {
  applyTheme({
    barName: 'Intertwine',
    accentHex: '#a78bfa',
    mode: 'dark',
  });
}


