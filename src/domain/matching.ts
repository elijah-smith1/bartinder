import type {
  CustomerSession,
  MenuItem,
  TagWeight,
  MatchResult,
  RankedItem,
} from '@/models';
import { getTagById } from '@/data';

/**
 * Deterministic matching engine for drink recommendations.
 *
 * Scoring algorithm:
 * 1. Build session preference vector from:
 *    - Preference cards: like = +2, dislike = -2
 *    - Drink swipes: right = +1 per tag, left = -0.5 per tag
 * 2. Score each drink:
 *    score = Σ(sessionWeight[tagId] * drinkTagWeight[tagId])
 *    +0.5 bonus if isSpecial
 *    -999 penalty if !isAvailable
 * 3. Reasons: top 3 positively contributing tags
 */

// Weight constants
const PREFERENCE_LIKE_WEIGHT = 2;
const PREFERENCE_DISLIKE_WEIGHT = -2;
const SWIPE_RIGHT_WEIGHT = 1;
const SWIPE_LEFT_WEIGHT = -0.5;
const SPECIAL_BONUS = 0.5;
const UNAVAILABLE_PENALTY = -999;

/**
 * Build preference vector from session history
 */
export function buildPreferenceVector(session: CustomerSession): Map<string, number> {
  const vector = new Map<string, number>();

  // Add preference card weights
  for (const like of session.preferences.likes) {
    const current = vector.get(like.tagId) ?? 0;
    vector.set(like.tagId, current + PREFERENCE_LIKE_WEIGHT * like.weight);
  }

  for (const dislike of session.preferences.dislikes) {
    const current = vector.get(dislike.tagId) ?? 0;
    vector.set(dislike.tagId, current + PREFERENCE_DISLIKE_WEIGHT * dislike.weight);
  }

  return vector;
}

/**
 * Update preference vector with swipe history
 */
export function applySwipeHistory(
  vector: Map<string, number>,
  session: CustomerSession,
  menuItems: MenuItem[]
): void {
  const menuMap = new Map(menuItems.map((item) => [item.id, item]));

  for (const swipe of session.swipeHistory) {
    const item = menuMap.get(swipe.menuItemId);
    if (!item) continue;

    const weight = swipe.direction === 'right' ? SWIPE_RIGHT_WEIGHT : SWIPE_LEFT_WEIGHT;

    for (const tag of item.tags) {
      const current = vector.get(tag.tagId) ?? 0;
      vector.set(tag.tagId, current + weight * tag.weight);
    }
  }
}

/**
 * Calculate match score for a single drink
 */
export function scoreDrink(
  item: MenuItem,
  preferenceVector: Map<string, number>
): { score: number; contributions: Array<{ tagId: string; contribution: number }> } {
  let score = 0;
  const contributions: Array<{ tagId: string; contribution: number }> = [];

  // Calculate tag overlaps
  for (const tag of item.tags) {
    const preference = preferenceVector.get(tag.tagId) ?? 0;
    if (preference !== 0) {
      const contribution = preference * tag.weight;
      score += contribution;
      contributions.push({ tagId: tag.tagId, contribution });
    }
  }

  // Special bonus
  if (item.isSpecial) {
    score += SPECIAL_BONUS;
  }

  // Unavailable penalty
  if (!item.isAvailable) {
    score += UNAVAILABLE_PENALTY;
  }

  return { score, contributions };
}

/**
 * Get top 3 positive contributing tags as reasons
 */
export function getReasons(
  contributions: Array<{ tagId: string; contribution: number }>
): string[] {
  return contributions
    .filter((c) => c.contribution > 0)
    .sort((a, b) => b.contribution - a.contribution)
    .slice(0, 3)
    .map((c) => {
      const tag = getTagById(c.tagId);
      return tag ? `${tag.emoji ?? ''} ${tag.label}`.trim() : c.tagId;
    });
}

/**
 * Main matching function
 */
export function computeMatches(
  session: CustomerSession,
  menuItems: MenuItem[]
): MatchResult {
  // Build preference vector
  const preferenceVector = buildPreferenceVector(session);
  applySwipeHistory(preferenceVector, session, menuItems);

  // Score all drinks
  const ranked: RankedItem[] = menuItems.map((item) => {
    const { score, contributions } = scoreDrink(item, preferenceVector);
    const reasons = getReasons(contributions);

    return {
      menuItemId: item.id,
      score,
      reasons,
    };
  });

  // Sort by score descending
  ranked.sort((a, b) => b.score - a.score);

  return {
    sessionId: session.id,
    ranked,
  };
}

/**
 * Get available drinks sorted by match score
 */
export function getTopMatches(
  session: CustomerSession,
  menuItems: MenuItem[],
  limit?: number
): RankedItem[] {
  const result = computeMatches(session, menuItems);

  // Filter out unavailable drinks (score < -500 indicates unavailable)
  const available = result.ranked.filter((item) => item.score > -500);

  return limit ? available.slice(0, limit) : available;
}

/**
 * Get swipe-ready deck (excludes already swiped items)
 */
export function getSwipeDeck(
  session: CustomerSession,
  menuItems: MenuItem[]
): MenuItem[] {
  const swipedIds = new Set(session.swipeHistory.map((s) => s.menuItemId));
  const matches = computeMatches(session, menuItems);

  // Get available items not yet swiped, sorted by match score
  return matches.ranked
    .filter((item) => item.score > -500 && !swipedIds.has(item.menuItemId))
    .map((ranked) => menuItems.find((m) => m.id === ranked.menuItemId)!)
    .filter(Boolean);
}


