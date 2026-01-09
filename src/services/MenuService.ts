import type { MenuItem, DrinkCategory } from '@/models';

/**
 * Menu Service handles menu filtering and search operations.
 */

export interface MenuFilters {
  category?: DrinkCategory;
  tagIds?: string[];
  searchQuery?: string;
  includeUnavailable?: boolean;
}

/**
 * Normalize text for search
 */
function normalizeText(text: string): string {
  return text.toLowerCase().trim();
}

/**
 * Check if item matches search query
 */
function matchesSearch(item: MenuItem, query: string): boolean {
  const normalizedQuery = normalizeText(query);
  if (!normalizedQuery) return true;

  // Check normalized name
  if (item.search.normalizedName.includes(normalizedQuery)) {
    return true;
  }

  // Check keywords
  if (item.search.keywords.some((kw) => kw.includes(normalizedQuery))) {
    return true;
  }

  // Check description
  if (normalizeText(item.description).includes(normalizedQuery)) {
    return true;
  }

  return false;
}

/**
 * Filter menu items based on filters
 */
export function filterMenuItems(items: MenuItem[], filters: MenuFilters): MenuItem[] {
  return items.filter((item) => {
    // Availability filter
    if (!filters.includeUnavailable && !item.isAvailable) {
      return false;
    }

    // Category filter
    if (filters.category && item.category !== filters.category) {
      return false;
    }

    // Tag filter
    if (filters.tagIds && filters.tagIds.length > 0) {
      const itemTagIds = new Set(item.tags.map((t) => t.tagId));
      const hasMatchingTag = filters.tagIds.some((tagId) => itemTagIds.has(tagId));
      if (!hasMatchingTag) {
        return false;
      }
    }

    // Search filter
    if (filters.searchQuery && !matchesSearch(item, filters.searchQuery)) {
      return false;
    }

    return true;
  });
}

/**
 * Sort menu items with specials first, then by name
 */
export function sortMenuItems(items: MenuItem[]): MenuItem[] {
  return [...items].sort((a, b) => {
    // Specials first
    if (a.isSpecial && !b.isSpecial) return -1;
    if (!a.isSpecial && b.isSpecial) return 1;

    // Unavailable last
    if (a.isAvailable && !b.isAvailable) return -1;
    if (!a.isAvailable && b.isAvailable) return 1;

    // Then by name
    return a.name.localeCompare(b.name);
  });
}

/**
 * Group menu items by category
 */
export function groupByCategory(items: MenuItem[]): Map<DrinkCategory, MenuItem[]> {
  const groups = new Map<DrinkCategory, MenuItem[]>();

  for (const item of items) {
    const existing = groups.get(item.category) ?? [];
    existing.push(item);
    groups.set(item.category, existing);
  }

  return groups;
}

/**
 * Get unique categories from menu items
 */
export function getCategories(items: MenuItem[]): DrinkCategory[] {
  const categories = new Set<DrinkCategory>();
  for (const item of items) {
    categories.add(item.category);
  }
  return Array.from(categories);
}


