/**
 * @module features/crisis-triage/providers/fallback
 * Deterministic fallback provider used when GEMINI_API_KEY is absent or upstream AI fails.
 */

import type {
  AiFusionProvider,
  AiFusionResult,
  DeterministicAssessment,
  TriageRequest,
} from '../../../types/crisis.js';

export class RulesFallbackProvider implements AiFusionProvider {
  readonly name = 'rules-fallback';

  analyze(_request: TriageRequest, _baseline: DeterministicAssessment): Promise<AiFusionResult> {
    return Promise.resolve({
      insight: null,
      modelUsed: null,
      cached: false,
    });
  }
}
