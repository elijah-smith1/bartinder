import type { Bar } from '@/models';

export const BARS: Bar[] = [
  {
    id: 'bar-intertwine',
    slug: 'intertwine',
    branding: {
      barName: 'Intertwine',
      accentHex: '#c084fc',
      mode: 'dark',
    },
  },
  {
    id: 'bar-midnight-oasis',
    slug: 'midnight-oasis',
    branding: {
      barName: 'Midnight Oasis',
      accentHex: '#22d3ee',
      mode: 'dark',
    },
  },
];

// Create a map for quick lookup by slug
export const BAR_MAP_BY_SLUG = new Map(BARS.map((bar) => [bar.slug, bar]));
export const BAR_MAP_BY_ID = new Map(BARS.map((bar) => [bar.id, bar]));

export function getBarBySlug(slug: string): Bar | undefined {
  return BAR_MAP_BY_SLUG.get(slug);
}

export function getBarById(id: string): Bar | undefined {
  return BAR_MAP_BY_ID.get(id);
}

export const DEFAULT_BAR_SLUG = 'intertwine';


