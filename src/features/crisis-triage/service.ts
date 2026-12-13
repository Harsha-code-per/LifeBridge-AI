/**
 * @module features/crisis-triage/service
 * Orchestrates deterministic crisis triage, cached/live AI fusion, and Action Bridge assembly.
 */

import type { ActionBridgeResult, AiFusionProvider, TriageRequest } from '../../types/crisis.js';
import { buildActionBridge } from '../action-bridge/planner.js';
import { assessCrisisDeterministically } from './engine.js';

export class CrisisTriageService {
  private readonly provider: AiFusionProvider;

  constructor(provider: AiFusionProvider) {
    this.provider = provider;
  }

  /** Executes deterministic rules first, enriches via AI provider, and builds the final Action Bridge. */
  async triage(request: TriageRequest): Promise<ActionBridgeResult> {
    const baseline = assessCrisisDeterministically(request);
    const fusion = await this.provider.analyze(request, baseline);
    return buildActionBridge(request, baseline, fusion);
  }
}
