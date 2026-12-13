/**
 * @module features/crisis-triage/providers/cached
 * LRU+TTL caching decorator over an AiFusionProvider.
 * Caches only successful AI insights so transient failures never poison subsequent requests.
 */

import type { LruTtlCache } from '../../../lib/cache.js';
import { hashPayload } from '../../../lib/hash.js';
import type {
  AiFusionProvider,
  AiFusionResult,
  DeterministicAssessment,
  TriageRequest,
} from '../../../types/crisis.js';

export class CachedFusionProvider implements AiFusionProvider {
  readonly name = 'cached-fusion';
  private readonly inner: AiFusionProvider;
  private readonly cache: LruTtlCache<AiFusionResult>;
  private readonly aiEnabled: boolean;

  constructor(options: {
    inner: AiFusionProvider;
    cache: LruTtlCache<AiFusionResult>;
    aiEnabled: boolean;
  }) {
    this.inner = options.inner;
    this.cache = options.cache;
    this.aiEnabled = options.aiEnabled;
  }

  /** Serves cached structured AI insights by full request hash, skipping cache for degraded fallbacks. */
  async analyze(
    request: TriageRequest,
    baseline: DeterministicAssessment,
  ): Promise<AiFusionResult> {
    const cacheKey = hashPayload({
      fragments: request.fragments,
      context: request.context,
      category: baseline.category,
    });

    const hit = this.cache.get(cacheKey);
    if (hit) {
      return { ...hit, cached: true };
    }

    const fresh = await this.inner.analyze(request, baseline);
    if (fresh.insight !== null || !this.aiEnabled) {
      this.cache.set(cacheKey, fresh);
    }
    return fresh;
  }
}
