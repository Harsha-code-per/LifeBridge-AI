/**
 * @module services/triage-runtime
 * Single composition root wiring validated environment, LRU cache, Gemini/fallback provider, and CrisisTriageService.
 */

import type { AppEnv } from '../config/env.js';
import { CACHE_MAX_ENTRIES, CACHE_TTL_MS } from '../config/limits.js';
import { CachedFusionProvider } from '../features/crisis-triage/providers/cached.js';
import { RulesFallbackProvider } from '../features/crisis-triage/providers/fallback.js';
import {
  GeminiFusionProvider,
  createGoogleGenAIRunner,
} from '../features/crisis-triage/providers/gemini.js';
import { CrisisTriageService } from '../features/crisis-triage/service.js';
import { LruTtlCache } from '../lib/cache.js';
import type { AiFusionResult } from '../types/crisis.js';

export interface TriageRuntime {
  service: CrisisTriageService;
  aiConfigured: boolean;
  models: readonly string[];
}

/** Instantiates the CrisisTriageService and its provider chain from AppEnv. */
export function createTriageRuntime(env: AppEnv): TriageRuntime {
  const aiConfigured = env.geminiApiKey.length > 0;
  const baseProvider = aiConfigured
    ? new GeminiFusionProvider({
        models: env.geminiModels,
        timeoutMs: env.geminiTimeoutMs,
        runModel: createGoogleGenAIRunner(env.geminiApiKey),
      })
    : new RulesFallbackProvider();

  const cache = new LruTtlCache<AiFusionResult>(CACHE_MAX_ENTRIES, CACHE_TTL_MS);
  const cachedProvider = new CachedFusionProvider({
    inner: baseProvider,
    cache,
    aiEnabled: aiConfigured,
  });

  return {
    service: new CrisisTriageService(cachedProvider),
    aiConfigured,
    models: env.geminiModels,
  };
}
