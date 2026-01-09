import { create } from 'zustand';
import type { MenuItem, Recipe, DrinkCategory } from '@/models';
import { getApiClient } from '@/api';
import { filterMenuItems, sortMenuItems } from '@/services/MenuService';

interface MenuFilters {
  category: DrinkCategory | null;
  searchQuery: string;
  tagIds: string[];
}

interface MenuState {
  // Data
  items: MenuItem[];
  recipes: Recipe[];
  isLoading: boolean;
  error: string | null;

  // Filters
  filters: MenuFilters;

  // Computed
  filteredItems: MenuItem[];

  // Actions
  loadMenu: (barId: string) => Promise<void>;
  setCategory: (category: DrinkCategory | null) => void;
  setSearchQuery: (query: string) => void;
  setTagFilters: (tagIds: string[]) => void;
  clearFilters: () => void;
  getItemById: (id: string) => MenuItem | undefined;
  getRecipeById: (id: string) => Recipe | undefined;
}

const defaultFilters: MenuFilters = {
  category: null,
  searchQuery: '',
  tagIds: [],
};

function applyFilters(items: MenuItem[], filters: MenuFilters): MenuItem[] {
  const filtered = filterMenuItems(items, {
    category: filters.category ?? undefined,
    searchQuery: filters.searchQuery || undefined,
    tagIds: filters.tagIds.length > 0 ? filters.tagIds : undefined,
    includeUnavailable: true, // Show unavailable items but marked
  });
  return sortMenuItems(filtered);
}

export const useMenuStore = create<MenuState>((set, get) => ({
  items: [],
  recipes: [],
  isLoading: false,
  error: null,
  filters: defaultFilters,
  filteredItems: [],

  loadMenu: async (barId: string) => {
    set({ isLoading: true, error: null });

    try {
      const api = getApiClient();
      const [items, recipes] = await Promise.all([
        api.getMenu(barId),
        api.getRecipes(barId),
      ]);

      const { filters } = get();
      const filteredItems = applyFilters(items, filters);

      set({ items, recipes, filteredItems, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to load menu',
        isLoading: false,
      });
    }
  },

  setCategory: (category: DrinkCategory | null) => {
    const { items } = get();
    const filters = { ...get().filters, category };
    const filteredItems = applyFilters(items, filters);
    set({ filters, filteredItems });
  },

  setSearchQuery: (query: string) => {
    const { items } = get();
    const filters = { ...get().filters, searchQuery: query };
    const filteredItems = applyFilters(items, filters);
    set({ filters, filteredItems });
  },

  setTagFilters: (tagIds: string[]) => {
    const { items } = get();
    const filters = { ...get().filters, tagIds };
    const filteredItems = applyFilters(items, filters);
    set({ filters, filteredItems });
  },

  clearFilters: () => {
    const { items } = get();
    const filteredItems = applyFilters(items, defaultFilters);
    set({ filters: defaultFilters, filteredItems });
  },

  getItemById: (id: string) => {
    return get().items.find((item) => item.id === id);
  },

  getRecipeById: (id: string) => {
    return get().recipes.find((recipe) => recipe.id === id);
  },
}));


