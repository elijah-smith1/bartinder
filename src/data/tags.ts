import type { Tag } from '@/models';

// Complete tag registry with consistent IDs
export const TAGS: Tag[] = [
  // Spirit tags
  { id: 'spirit-tequila', group: 'spirit', label: 'Tequila', emoji: '🌵' },
  { id: 'spirit-vodka', group: 'spirit', label: 'Vodka', emoji: '🥔' },
  { id: 'spirit-gin', group: 'spirit', label: 'Gin', emoji: '🌿' },
  { id: 'spirit-rum', group: 'spirit', label: 'Rum', emoji: '🏝️' },
  { id: 'spirit-whiskey', group: 'spirit', label: 'Whiskey', emoji: '🥃' },
  { id: 'spirit-mezcal', group: 'spirit', label: 'Mezcal', emoji: '🔥' },
  { id: 'spirit-bourbon', group: 'spirit', label: 'Bourbon', emoji: '🌽' },
  { id: 'spirit-none', group: 'spirit', label: 'Non-Alcoholic', emoji: '🍹' },

  // Flavor tags
  { id: 'flavor-fruity', group: 'flavor', label: 'Fruity', emoji: '🍓' },
  { id: 'flavor-citrus', group: 'flavor', label: 'Citrus', emoji: '🍋' },
  { id: 'flavor-herbal', group: 'flavor', label: 'Herbal', emoji: '🌿' },
  { id: 'flavor-spicy', group: 'flavor', label: 'Spicy', emoji: '🌶️' },
  { id: 'flavor-smoky', group: 'flavor', label: 'Smoky', emoji: '💨' },
  { id: 'flavor-bitter', group: 'flavor', label: 'Bitter', emoji: '🍂' },
  { id: 'flavor-floral', group: 'flavor', label: 'Floral', emoji: '🌸' },
  { id: 'flavor-tropical', group: 'flavor', label: 'Tropical', emoji: '🥥' },

  // Sweetness tags
  { id: 'sweetness-sweet', group: 'sweetness', label: 'Sweet', emoji: '🍯' },
  { id: 'sweetness-sour', group: 'sweetness', label: 'Sour', emoji: '😖' },
  { id: 'sweetness-balanced', group: 'sweetness', label: 'Balanced', emoji: '⚖️' },
  { id: 'sweetness-dry', group: 'sweetness', label: 'Dry', emoji: '🏜️' },

  // Strength tags
  { id: 'strength-light', group: 'strength', label: 'Light', emoji: '🪶' },
  { id: 'strength-medium', group: 'strength', label: 'Medium', emoji: '💪' },
  { id: 'strength-strong', group: 'strength', label: 'Strong', emoji: '🔥' },
  { id: 'strength-boozy', group: 'strength', label: 'Boozy', emoji: '🥴' },

  // Temperature tags
  { id: 'temp-cold', group: 'temperature', label: 'Cold', emoji: '🧊' },
  { id: 'temp-frozen', group: 'temperature', label: 'Frozen', emoji: '❄️' },
  { id: 'temp-neat', group: 'temperature', label: 'Neat', emoji: '🥃' },

  // Texture tags
  { id: 'texture-smooth', group: 'texture', label: 'Smooth', emoji: '🧈' },
  { id: 'texture-fizzy', group: 'texture', label: 'Fizzy', emoji: '🫧' },
  { id: 'texture-creamy', group: 'texture', label: 'Creamy', emoji: '🥛' },
  { id: 'texture-refreshing', group: 'texture', label: 'Refreshing', emoji: '💦' },

  // Diet tags
  { id: 'diet-vegan', group: 'diet', label: 'Vegan', emoji: '🌱' },
  { id: 'diet-gluten-free', group: 'diet', label: 'Gluten-Free', emoji: '🌾' },
  { id: 'diet-low-sugar', group: 'diet', label: 'Low Sugar', emoji: '📉' },

  // Occasion tags
  { id: 'occasion-celebratory', group: 'occasion', label: 'Celebratory', emoji: '🎉' },
  { id: 'occasion-romantic', group: 'occasion', label: 'Romantic', emoji: '💕' },
  { id: 'occasion-casual', group: 'occasion', label: 'Casual', emoji: '😎' },
  { id: 'occasion-nightcap', group: 'occasion', label: 'Nightcap', emoji: '🌙' },
];

// Create a map for quick lookup
export const TAG_MAP = new Map(TAGS.map((tag) => [tag.id, tag]));

// Helper to get tag by ID
export function getTagById(id: string): Tag | undefined {
  return TAG_MAP.get(id);
}

// Helper to get all tags in a group
export function getTagsByGroup(group: string): Tag[] {
  return TAGS.filter((tag) => tag.group === group);
}


