/**
 * Design tokens for consistent spacing, typography, and radii.
 * Use these values throughout the app for visual consistency.
 */

// Spacing scale (in pixels)
export const spacing = {
  0: '0px',
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  8: '32px',
  10: '40px',
  12: '48px',
  16: '64px',
} as const;

// Border radius scale
export const radii = {
  none: '0px',
  sm: '4px',
  md: '8px',
  lg: '12px',
  xl: '16px',
  full: '9999px',
} as const;

// Typography scale
export const typography = {
  display: {
    size: '28px',
    lineHeight: '34px',
    weight: '600',
    letterSpacing: '-0.02em',
  },
  h1: {
    size: '22px',
    lineHeight: '28px',
    weight: '600',
    letterSpacing: '-0.01em',
  },
  h2: {
    size: '18px',
    lineHeight: '24px',
    weight: '600',
    letterSpacing: '0',
  },
  h3: {
    size: '16px',
    lineHeight: '22px',
    weight: '600',
    letterSpacing: '0',
  },
  body: {
    size: '15px',
    lineHeight: '22px',
    weight: '400',
    letterSpacing: '0',
  },
  bodySmall: {
    size: '14px',
    lineHeight: '20px',
    weight: '400',
    letterSpacing: '0',
  },
  caption: {
    size: '12px',
    lineHeight: '16px',
    weight: '500',
    letterSpacing: '0.01em',
  },
  mono: {
    size: '14px',
    lineHeight: '20px',
    weight: '500',
    letterSpacing: '0',
  },
} as const;

// Shadow levels (subtle)
export const shadows = {
  none: 'none',
  sm: '0 1px 2px rgba(0, 0, 0, 0.1)',
  md: '0 2px 8px rgba(0, 0, 0, 0.15)',
} as const;

// Z-index scale
export const zIndex = {
  base: 0,
  dropdown: 10,
  sticky: 20,
  overlay: 30,
  modal: 40,
  toast: 50,
} as const;

// Transition durations
export const transitions = {
  fast: '100ms',
  normal: '200ms',
  slow: '300ms',
} as const;

// Minimum tap target size
export const TAP_TARGET_MIN = 44;


