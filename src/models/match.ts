import type { ID } from './common';

export interface RankedItem {
  menuItemId: ID;
  score: number;
  reasons: string[];
}

export interface MatchResult {
  sessionId: ID;
  ranked: RankedItem[];
}


