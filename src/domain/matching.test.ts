import { describe, it, expect } from 'vitest';
import {
  buildPreferenceVector,
  applySwipeHistory,
  scoreDrink,
  computeMatches,
  getTopMatches,
} from './matching';
import type { CustomerSession, MenuItem } from '@/models';

// Test fixtures
const createTestSession = (overrides: Partial<CustomerSession> = {}): CustomerSession => ({
  id: 'test-session',
  barId: 'test-bar',
  createdAt: Date.now(),
  preferences: {
    likes: [],
    dislikes: [],
  },
  swipeHistory: [],
  ...overrides,
});

const createTestMenuItem = (overrides: Partial<MenuItem> = {}): MenuItem => ({
  id: 'test-drink',
  barId: 'test-bar',
  name: 'Test Drink',
  category: 'Cocktail',
  description: 'A test drink',
  price: { amountCents: 1200, currency: 'USD' },
  isAvailable: true,
  tags: [],
  search: { normalizedName: 'test drink', keywords: [] },
  ...overrides,
});

describe('buildPreferenceVector', () => {
  it('should create empty vector for session with no preferences', () => {
    const session = createTestSession();
    const vector = buildPreferenceVector(session);
    expect(vector.size).toBe(0);
  });

  it('should add positive weight for liked tags', () => {
    const session = createTestSession({
      preferences: {
        likes: [{ tagId: 'spirit-tequila', weight: 1 }],
        dislikes: [],
      },
    });
    const vector = buildPreferenceVector(session);
    expect(vector.get('spirit-tequila')).toBe(2); // PREFERENCE_LIKE_WEIGHT * weight
  });

  it('should add negative weight for disliked tags', () => {
    const session = createTestSession({
      preferences: {
        likes: [],
        dislikes: [{ tagId: 'flavor-bitter', weight: 1 }],
      },
    });
    const vector = buildPreferenceVector(session);
    expect(vector.get('flavor-bitter')).toBe(-2); // PREFERENCE_DISLIKE_WEIGHT * weight
  });

  it('should handle multiple preferences', () => {
    const session = createTestSession({
      preferences: {
        likes: [
          { tagId: 'spirit-tequila', weight: 1 },
          { tagId: 'flavor-citrus', weight: 0.5 },
        ],
        dislikes: [{ tagId: 'flavor-bitter', weight: 1 }],
      },
    });
    const vector = buildPreferenceVector(session);
    expect(vector.get('spirit-tequila')).toBe(2);
    expect(vector.get('flavor-citrus')).toBe(1); // 2 * 0.5
    expect(vector.get('flavor-bitter')).toBe(-2);
  });
});

describe('applySwipeHistory', () => {
  it('should add weight for right swipes', () => {
    const session = createTestSession({
      swipeHistory: [{ menuItemId: 'drink-1', direction: 'right', ts: Date.now() }],
    });
    const menuItems = [
      createTestMenuItem({
        id: 'drink-1',
        tags: [{ tagId: 'spirit-tequila', weight: 1 }],
      }),
    ];
    const vector = new Map<string, number>();
    applySwipeHistory(vector, session, menuItems);
    expect(vector.get('spirit-tequila')).toBe(1); // SWIPE_RIGHT_WEIGHT * weight
  });

  it('should subtract weight for left swipes', () => {
    const session = createTestSession({
      swipeHistory: [{ menuItemId: 'drink-1', direction: 'left', ts: Date.now() }],
    });
    const menuItems = [
      createTestMenuItem({
        id: 'drink-1',
        tags: [{ tagId: 'flavor-bitter', weight: 1 }],
      }),
    ];
    const vector = new Map<string, number>();
    applySwipeHistory(vector, session, menuItems);
    expect(vector.get('flavor-bitter')).toBe(-0.5); // SWIPE_LEFT_WEIGHT * weight
  });
});

describe('scoreDrink', () => {
  it('should return 0 score for empty preference vector', () => {
    const item = createTestMenuItem({
      tags: [{ tagId: 'spirit-tequila', weight: 1 }],
    });
    const vector = new Map<string, number>();
    const { score } = scoreDrink(item, vector);
    expect(score).toBe(0);
  });

  it('should calculate positive score for matching preferences', () => {
    const item = createTestMenuItem({
      tags: [{ tagId: 'spirit-tequila', weight: 1 }],
    });
    const vector = new Map([['spirit-tequila', 2]]);
    const { score } = scoreDrink(item, vector);
    expect(score).toBe(2); // preference * weight
  });

  it('should add bonus for specials', () => {
    const item = createTestMenuItem({
      isSpecial: true,
      tags: [],
    });
    const vector = new Map<string, number>();
    const { score } = scoreDrink(item, vector);
    expect(score).toBe(0.5); // SPECIAL_BONUS
  });

  it('should penalize unavailable items', () => {
    const item = createTestMenuItem({
      isAvailable: false,
      tags: [{ tagId: 'spirit-tequila', weight: 1 }],
    });
    const vector = new Map([['spirit-tequila', 2]]);
    const { score } = scoreDrink(item, vector);
    expect(score).toBeLessThan(-500);
  });
});

describe('computeMatches', () => {
  it('should rank drinks by score', () => {
    const session = createTestSession({
      preferences: {
        likes: [{ tagId: 'spirit-tequila', weight: 1 }],
        dislikes: [],
      },
    });
    const menuItems = [
      createTestMenuItem({
        id: 'drink-1',
        tags: [{ tagId: 'spirit-gin', weight: 1 }],
      }),
      createTestMenuItem({
        id: 'drink-2',
        tags: [{ tagId: 'spirit-tequila', weight: 1 }],
      }),
    ];
    const result = computeMatches(session, menuItems);
    expect(result.ranked[0]?.menuItemId).toBe('drink-2');
    expect(result.ranked[1]?.menuItemId).toBe('drink-1');
  });

  it('should prioritize specials when scores are close', () => {
    const session = createTestSession();
    const menuItems = [
      createTestMenuItem({ id: 'drink-1', isSpecial: false }),
      createTestMenuItem({ id: 'drink-2', isSpecial: true }),
    ];
    const result = computeMatches(session, menuItems);
    expect(result.ranked[0]?.menuItemId).toBe('drink-2');
  });
});

describe('getTopMatches', () => {
  it('should filter out unavailable drinks', () => {
    const session = createTestSession();
    const menuItems = [
      createTestMenuItem({ id: 'drink-1', isAvailable: true }),
      createTestMenuItem({ id: 'drink-2', isAvailable: false }),
    ];
    const matches = getTopMatches(session, menuItems);
    expect(matches).toHaveLength(1);
    expect(matches[0]?.menuItemId).toBe('drink-1');
  });

  it('should respect limit parameter', () => {
    const session = createTestSession();
    const menuItems = [
      createTestMenuItem({ id: 'drink-1' }),
      createTestMenuItem({ id: 'drink-2' }),
      createTestMenuItem({ id: 'drink-3' }),
    ];
    const matches = getTopMatches(session, menuItems, 2);
    expect(matches).toHaveLength(2);
  });
});


