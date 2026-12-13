/**
 * @module features/action-bridge/planner
 * Merges deterministic engine assessments with schema-validated Gemini insights and context priorities.
 * Enforces safety invariants: AI may never downgrade deterministic severity or invent unverified quotes.
 */

import {
  MAX_CRITICAL_FACTS,
  MAX_SEVERITY_SCORE,
  MAX_STEP_TEXT_LENGTH,
  MAX_SUMMARY_LENGTH,
} from '../../config/limits.js';
import type {
  ActionBridgeResult,
  ActionStep,
  AiFusionResult,
  CrisisFragment,
  DeterministicAssessment,
  GeminiInsight,
  MissingFact,
  TriageRequest,
  VerbatimQuote,
} from '../../types/crisis.js';
import { priorityToUrgencyMinutes, scoreToPriority } from '../crisis-triage/engine.js';
import { matchResourcesForCrisis } from '../resource-directory/matcher.js';
import { formatHandoffSummary } from './handoff.js';

function clampText(text: string, maxLength: number): string {
  const trimmed = text.trim();
  return trimmed.length <= maxLength ? trimmed : `${trimmed.slice(0, maxLength - 1)}…`;
}

function verifyQuotesAgainstFragments(
  quotes: readonly VerbatimQuote[],
  fragments: readonly CrisisFragment[],
): VerbatimQuote[] {
  const fragmentMap = new Map(fragments.map((f) => [f.id, f.text ?? '']));
  return quotes
    .filter((item) => {
      const sourceText = fragmentMap.get(item.fragmentId);
      if (!sourceText || item.quote.trim().length < 4) {
        return false;
      }
      return sourceText.toLowerCase().includes(item.quote.trim().toLowerCase());
    })
    .slice(0, 4);
}

const HORIZON_ORDER: Record<ActionStep['horizon'], number> = {
  now: 0,
  next_15m: 1,
  follow_up: 2,
};

function mergeActionSteps(
  baselineSteps: readonly ActionStep[],
  aiSteps: readonly Omit<ActionStep, 'id' | 'sourceTag'>[] | undefined,
): ActionStep[] {
  if (!aiSteps || aiSteps.length === 0) {
    return [...baselineSteps];
  }
  const normalizedAiSteps: ActionStep[] = aiSteps.slice(0, 4).map((step, idx) => ({
    id: `ai-step-${String(idx + 1)}`,
    horizon: step.horizon,
    title: clampText(step.title, 90),
    instruction: clampText(step.instruction, MAX_STEP_TEXT_LENGTH),
    reason: clampText(step.reason, MAX_STEP_TEXT_LENGTH),
    sourceTag: 'gemini',
  }));
  const firstRuleStep = baselineSteps[0];
  const combined = firstRuleStep ? [firstRuleStep, ...normalizedAiSteps] : normalizedAiSteps;
  return combined.sort((a, b) => HORIZON_ORDER[a.horizon] - HORIZON_ORDER[b.horizon]);
}

function mergeMissingFacts(
  baselineMissing: readonly MissingFact[],
  aiQuestions: readonly { question: string; whyItMatters: string }[] | undefined,
): MissingFact[] {
  if (!aiQuestions || aiQuestions.length === 0) {
    return [...baselineMissing];
  }
  const extra: MissingFact[] = aiQuestions.slice(0, 3).map((item, idx) => ({
    id: `ai-gap-${String(idx + 1)}`,
    question: clampText(item.question, 160),
    whyItMatters: clampText(item.whyItMatters, 180),
  }));
  const seen = new Set(baselineMissing.map((m) => m.question.toLowerCase()));
  const merged = [...baselineMissing];
  for (const item of extra) {
    if (!seen.has(item.question.toLowerCase())) {
      merged.push(item);
      seen.add(item.question.toLowerCase());
    }
  }
  return merged.slice(0, MAX_CRITICAL_FACTS);
}

function buildHumanImpactMetric(params: {
  urgencyWindowMinutes: number;
  gapCount: number;
  resourceCount: number;
  language: TriageRequest['context']['language'];
}): string {
  const mins = String(params.urgencyWindowMinutes);
  const gaps = String(params.gapCount);
  const resources = String(params.resourceCount);
  if (params.language === 'hi') {
    return `${mins} मिनट सुनहरी खिड़की · ${gaps} मुख्य प्रश्न · ${resources} संसाधन`;
  }
  if (params.language === 'kn') {
    return `${mins} ನಿಮಿಷ ತುರ್ತು ಅವಧಿ · ${gaps} ಅಗತ್ಯ ಪ್ರಶ್ನೆಗಳು · ${resources} ಸಂಪನ್ಮೂಲಗಳು`;
  }
  return `${mins}-min response window · ${gaps} critical gaps · ${resources} resources matched`;
}

function buildSituationBrief(
  insight: GeminiInsight | null,
  baseline: DeterministicAssessment,
  fragments: readonly CrisisFragment[],
): ActionBridgeResult['situationBrief'] {
  if (!insight) {
    return {
      headline: clampText(baseline.headline, 140),
      who: clampText(baseline.extractedWho, 140),
      where: clampText(baseline.extractedWhere, 160),
      when: clampText(baseline.extractedWhen, 100),
      summary: clampText(baseline.summary, MAX_SUMMARY_LENGTH),
      extractedFacts: [...baseline.matchedSignals],
      verbatimQuotes: [],
    };
  }
  return {
    headline: clampText(insight.headline, 140),
    who: clampText(insight.who, 140),
    where: clampText(insight.where, 160),
    when: clampText(insight.when, 100),
    summary: clampText(insight.summary, MAX_SUMMARY_LENGTH),
    extractedFacts: insight.extractedTranscriptOrVisualFacts.slice(0, 5),
    verbatimQuotes: verifyQuotesAgainstFragments(insight.verbatimQuotes, fragments),
  };
}

function resolveSeverityAndPriority(baseScore: number, insight: GeminiInsight | null) {
  const positiveBoost = insight ? Math.max(0, Math.min(20, Math.round(insight.severityBoost))) : 0;
  const severityScore = Math.min(MAX_SEVERITY_SCORE, baseScore + positiveBoost);
  const priority = scoreToPriority(severityScore);
  return { severityScore, priority, urgencyWindowMinutes: priorityToUrgencyMinutes(priority) };
}

function resolveContradictions(
  insight: GeminiInsight | null,
  baseline: DeterministicAssessment,
): string[] {
  return insight && insight.contradictions.length > 0
    ? insight.contradictions.slice(0, 3)
    : [...baseline.contradictions];
}

function buildProvenance(fusion: AiFusionResult, fragmentCount: number) {
  return {
    mode: fusion.insight ? ('gemini_plus_rules' as const) : ('rules_fallback' as const),
    modelUsed: fusion.modelUsed,
    cached: fusion.cached,
    analyzedAt: new Date().toISOString(),
    fragmentCount,
  };
}

/** Synthesizes the final ActionBridgeResult from deterministic rules, optional AI insights, and user context. */
export function buildActionBridge(
  request: TriageRequest,
  baseline: DeterministicAssessment,
  fusion: AiFusionResult,
): ActionBridgeResult {
  const insight = fusion.insight;
  const metrics = resolveSeverityAndPriority(baseline.baseSeverityScore, insight);
  const category = insight?.detectedCategory ?? baseline.category;
  const missingFacts = mergeMissingFacts(baseline.missingFacts, insight?.missingQuestions);
  const resources = matchResourcesForCrisis(category, request.context);
  const partial = {
    category,
    ...metrics,
    situationBrief: buildSituationBrief(insight, baseline, request.fragments),
    resources,
    actionSteps: mergeActionSteps(baseline.baseSteps, insight?.enrichedSteps),
  };

  return {
    ...partial,
    humanImpactMetric: buildHumanImpactMetric({
      urgencyWindowMinutes: metrics.urgencyWindowMinutes,
      gapCount: missingFacts.length,
      resourceCount: resources.length,
      language: request.context.language,
    }),
    missingFacts,
    contradictions: resolveContradictions(insight, baseline),
    handoffSummary: formatHandoffSummary(partial, request.context.language),
    provenance: buildProvenance(fusion, request.fragments.length),
  };
}
