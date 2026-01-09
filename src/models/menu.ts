import type { ID, Money, DrinkCategory, TagWeight } from './common';

export interface MenuItem {
  id: ID;
  barId: ID;
  name: string;
  category: DrinkCategory;
  description: string;
  price: Money;
  imageUrl?: string;
  isAvailable: boolean;
  isSpecial?: boolean;
  recipeId?: ID;
  tags: TagWeight[];
  square?: {
    catalogObjectId?: string;
    variationId?: string;
  };
  search: {
    normalizedName: string;
    keywords: string[];
  };
}


