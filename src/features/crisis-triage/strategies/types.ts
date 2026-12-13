/**
 * @module features/crisis-triage/strategies/types
 * Strategy contract for each emergency domain supported by the deterministic triage engine.
 */

import type { ActionHorizon, CrisisCategory, SupportedLanguage } from '../../../types/crisis.js';

export interface LocalizedStepTemplate {
  id: string;
  horizon: ActionHorizon;
  title: Record<SupportedLanguage, string>;
  instruction: Record<SupportedLanguage, string>;
  reason: Record<SupportedLanguage, string>;
}

export interface LocalizedMissingProbe {
  id: string;
  signalRegex: RegExp;
  question: Record<SupportedLanguage, string>;
  whyItMatters: Record<SupportedLanguage, string>;
}

export interface CrisisStrategy {
  readonly category: CrisisCategory;
  readonly baseSeverity: number;
  readonly keywords: readonly string[];
  readonly escalationKeywords: readonly string[];
  readonly label: Record<SupportedLanguage, string>;
  readonly defaultHeadline: Record<SupportedLanguage, string>;
  readonly missingProbes: readonly LocalizedMissingProbe[];
  readonly steps: readonly LocalizedStepTemplate[];
}
