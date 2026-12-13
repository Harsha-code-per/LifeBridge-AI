/**
 * @module types/crisis
 * Core domain types derived from Zod schemas plus service/provider port interfaces.
 */

import type { z } from 'zod';
import type {
  actionHorizonSchema,
  crisisCategorySchema,
  crisisFragmentSchema,
  fragmentKindSchema,
  geminiInsightSchema,
  languageSchema,
  mobilitySchema,
  priorityLevelSchema,
  triageRequestSchema,
  userContextSchema,
  userRoleSchema,
} from '../features/crisis-triage/schemas.js';

export type CrisisCategory = z.infer<typeof crisisCategorySchema>;
export type FragmentKind = z.infer<typeof fragmentKindSchema>;
export type UserRole = z.infer<typeof userRoleSchema>;
export type MobilityMode = z.infer<typeof mobilitySchema>;
export type SupportedLanguage = z.infer<typeof languageSchema>;
export type PriorityLevel = z.infer<typeof priorityLevelSchema>;
export type ActionHorizon = z.infer<typeof actionHorizonSchema>;
export type CrisisFragment = z.infer<typeof crisisFragmentSchema>;
export type UserContext = z.infer<typeof userContextSchema>;
export type TriageRequest = z.infer<typeof triageRequestSchema>;
export type GeminiInsight = z.infer<typeof geminiInsightSchema>;

export interface VerbatimQuote {
  fragmentId: string;
  quote: string;
}

export interface MissingFact {
  id: string;
  question: string;
  whyItMatters: string;
}

export interface ActionStep {
  id: string;
  horizon: ActionHorizon;
  title: string;
  instruction: string;
  reason: string;
  sourceTag: 'rules' | 'gemini';
}

export interface MatchedResource {
  id: string;
  name: string;
  category: string;
  contact: string;
  actionType: 'call' | 'prepare' | 'coordinate';
  rationale: string;
  priority: PriorityLevel;
}

export interface DeterministicAssessment {
  category: CrisisCategory;
  categoryConfidence: number;
  baseSeverityScore: number;
  priority: PriorityLevel;
  urgencyWindowMinutes: number;
  extractedWho: string;
  extractedWhere: string;
  extractedWhen: string;
  headline: string;
  summary: string;
  missingFacts: readonly MissingFact[];
  contradictions: readonly string[];
  baseSteps: readonly ActionStep[];
  matchedSignals: readonly string[];
}

export interface TriageProvenance {
  mode: 'gemini_plus_rules' | 'rules_fallback';
  modelUsed: string | null;
  cached: boolean;
  analyzedAt: string;
  fragmentCount: number;
}

export interface ActionBridgeResult {
  category: CrisisCategory;
  severityScore: number;
  priority: PriorityLevel;
  urgencyWindowMinutes: number;
  humanImpactMetric: string;
  situationBrief: {
    headline: string;
    who: string;
    where: string;
    when: string;
    summary: string;
    extractedFacts: readonly string[];
    verbatimQuotes: readonly VerbatimQuote[];
  };
  missingFacts: readonly MissingFact[];
  contradictions: readonly string[];
  actionSteps: readonly ActionStep[];
  resources: readonly MatchedResource[];
  handoffSummary: string;
  provenance: TriageProvenance;
}

export interface AiFusionResult {
  insight: GeminiInsight | null;
  modelUsed: string | null;
  cached: boolean;
}

/** Port implemented by Gemini live, cached, and rules-fallback providers. */
export interface AiFusionProvider {
  readonly name: string;
  analyze(request: TriageRequest, baseline: DeterministicAssessment): Promise<AiFusionResult>;
}
