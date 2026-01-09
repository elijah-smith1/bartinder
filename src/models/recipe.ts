import type { ID, TagWeight } from './common';

export interface Ingredient {
  name: string;
  amount?: string;
  unit?: string;
  notes?: string;
}

export interface Recipe {
  id: ID;
  steps: string[];
  ingredients: Ingredient[];
  tags: TagWeight[];
  allergens?: string[];
}


