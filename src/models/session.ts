import type { ID, TagWeight } from './common';

export interface SwipeHistoryEntry {
  menuItemId: ID;
  direction: 'left' | 'right';
  ts: number;
}

export interface CustomerPreferences {
  likes: TagWeight[];
  dislikes: TagWeight[];
}

export interface CustomerSession {
  id: ID;
  barId: ID;
  createdAt: number;
  preferences: CustomerPreferences;
  swipeHistory: SwipeHistoryEntry[];
}

// Create a new empty session
export function createEmptySession(id: ID, barId: ID): CustomerSession {
  return {
    id,
    barId,
    createdAt: Date.now(),
    preferences: {
      likes: [],
      dislikes: [],
    },
    swipeHistory: [],
  };
}


