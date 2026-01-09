// Common types used across the application

export type ID = string;

export interface Money {
  amountCents: number;
  currency: 'USD';
}

export type DrinkCategory = 'Cocktail' | 'Beer' | 'Wine' | 'ZeroProof';

export type TagGroup =
  | 'spirit'
  | 'flavor'
  | 'sweetness'
  | 'strength'
  | 'temperature'
  | 'texture'
  | 'diet'
  | 'occasion';

export interface Tag {
  id: ID;
  group: TagGroup;
  label: string;
  emoji?: string;
}

export interface TagWeight {
  tagId: ID;
  weight: number;
}

// Helper to format money for display
export function formatMoney(money: Money): string {
  return `$${(money.amountCents / 100).toFixed(2)}`;
}


