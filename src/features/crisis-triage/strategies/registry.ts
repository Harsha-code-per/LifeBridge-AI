/**
 * @module features/crisis-triage/strategies/registry
 * Strategy lookup registry keyed by CrisisCategory for O(1) deterministic rule resolution.
 */

import type { CrisisCategory } from '../../../types/crisis.js';
import { CRISIS_STRATEGIES } from './data.js';
import type { CrisisStrategy } from './types.js';

const STRATEGY_MAP = new Map<CrisisCategory, CrisisStrategy>(
  CRISIS_STRATEGIES.map((strategy) => [strategy.category, strategy]),
);

/** Returns all registered emergency domain strategies. */
export function listCrisisStrategies(): readonly CrisisStrategy[] {
  return CRISIS_STRATEGIES;
}

/** Resolves the strategy for a category, falling back to public_safety if unknown. */
export function getCrisisStrategy(category: CrisisCategory): CrisisStrategy {
  const found = STRATEGY_MAP.get(category);
  if (found) {
    return found;
  }
  const fallback = CRISIS_STRATEGIES[CRISIS_STRATEGIES.length - 1];
  if (!fallback) {
    throw new Error('Crisis strategy registry is empty');
  }
  return fallback;
}
