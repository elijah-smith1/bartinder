import { create } from 'zustand';
import type { CustomerSession, TagWeight, MenuItem, RankedItem } from '@/models';
import { getApiClient } from '@/api';
import { computeMatches, getSwipeDeck as getDeck } from '@/domain';

const SESSION_ID_KEY = 'bartinder_current_session';

interface SessionState {
  session: CustomerSession | null;
  isLoading: boolean;
  error: string | null;

  // Match-related state
  matchResults: RankedItem[];
  swipeDeck: MenuItem[];

  // Actions
  initSession: (barId: string) => Promise<void>;
  addLikePreference: (tag: TagWeight) => Promise<void>;
  addDislikePreference: (tag: TagWeight) => Promise<void>;
  setPreferences: (likes: TagWeight[], dislikes: TagWeight[]) => Promise<void>;
  recordSwipe: (menuItemId: string, direction: 'left' | 'right') => Promise<void>;
  computeMatches: (menuItems: MenuItem[]) => void;
  updateSwipeDeck: (menuItems: MenuItem[]) => void;
  clearSession: () => void;
}

export const useSessionStore = create<SessionState>((set, get) => ({
  session: null,
  isLoading: false,
  error: null,
  matchResults: [],
  swipeDeck: [],

  initSession: async (barId: string) => {
    set({ isLoading: true, error: null });

    try {
      const api = getApiClient();

      // Try to restore existing session
      const storedSessionId = localStorage.getItem(SESSION_ID_KEY + '_' + barId);
      if (storedSessionId) {
        const existing = await api.getSession(storedSessionId);
        if (existing && existing.barId === barId) {
          set({ session: existing, isLoading: false });
          return;
        }
      }

      // Create new session
      const session = await api.createSession(barId);
      localStorage.setItem(SESSION_ID_KEY + '_' + barId, session.id);
      set({ session, isLoading: false });
    } catch (error) {
      set({
        error: error instanceof Error ? error.message : 'Failed to initialize session',
        isLoading: false,
      });
    }
  },

  addLikePreference: async (tag: TagWeight) => {
    const { session } = get();
    if (!session) return;

    const api = getApiClient();
    const newLikes = [...session.preferences.likes, tag];
    const updated = await api.updateSession(session.id, {
      preferences: { ...session.preferences, likes: newLikes },
    });
    set({ session: updated });
  },

  addDislikePreference: async (tag: TagWeight) => {
    const { session } = get();
    if (!session) return;

    const api = getApiClient();
    const newDislikes = [...session.preferences.dislikes, tag];
    const updated = await api.updateSession(session.id, {
      preferences: { ...session.preferences, dislikes: newDislikes },
    });
    set({ session: updated });
  },

  setPreferences: async (likes: TagWeight[], dislikes: TagWeight[]) => {
    const { session } = get();
    if (!session) return;

    const api = getApiClient();
    const updated = await api.updateSession(session.id, {
      preferences: { likes, dislikes },
    });
    set({ session: updated });
  },

  recordSwipe: async (menuItemId: string, direction: 'left' | 'right') => {
    const { session } = get();
    if (!session) return;

    const api = getApiClient();
    const newSwipe = { menuItemId, direction, ts: Date.now() };
    const newHistory = [...session.swipeHistory, newSwipe];
    const updated = await api.updateSession(session.id, {
      swipeHistory: newHistory,
    });
    set({ session: updated });
  },

  computeMatches: (menuItems: MenuItem[]) => {
    const { session } = get();
    if (!session) return;

    const result = computeMatches(session, menuItems);
    set({ matchResults: result.ranked.filter((r) => r.score > -500) });
  },

  updateSwipeDeck: (menuItems: MenuItem[]) => {
    const { session } = get();
    if (!session) return;

    const deck = getDeck(session, menuItems);
    set({ swipeDeck: deck });
  },

  clearSession: () => {
    set({
      session: null,
      matchResults: [],
      swipeDeck: [],
    });
  },
}));


