/**
 * @module features/crisis-triage/engine
 * Pure deterministic crisis triage engine (zero I/O, 100% unit-tested).
 * Classifies fragmented multimodal reports, computes severity and golden-hour urgency,
 * and delegates gap/contradiction scanning to detectors.
 */

import {
  GOLDEN_HOUR_MINUTES_CRITICAL,
  GOLDEN_HOUR_MINUTES_HIGH,
  GOLDEN_HOUR_MINUTES_LOW,
  GOLDEN_HOUR_MINUTES_MODERATE,
  MAX_SEVERITY_SCORE,
  SEVERITY_CRITICAL_THRESHOLD,
  SEVERITY_HIGH_THRESHOLD,
  SEVERITY_MODERATE_THRESHOLD,
} from '../../config/limits.js';
import type {
  ActionStep,
  CrisisFragment,
  DeterministicAssessment,
  PriorityLevel,
  SupportedLanguage,
  TriageRequest,
  UserContext,
} from '../../types/crisis.js';
import {
  detectContradictions,
  detectMissingFacts,
  extractLocation,
  extractTime,
  formatAffectedWho,
} from './detectors.js';
import { getCrisisStrategy, listCrisisStrategies } from './strategies/registry.js';
import type { CrisisStrategy } from './strategies/types.js';

interface StrategyScore {
  strategy: CrisisStrategy;
  score: number;
  matches: string[];
}

function combineFragmentText(fragments: readonly CrisisFragment[], locationHint: string): string {
  const parts = fragments
    .map((fragment) => fragment.text?.trim() ?? '')
    .filter((text) => text.length > 0);
  if (locationHint.trim().length > 0) {
    parts.push(locationHint.trim());
  }
  return parts.join(' \n ');
}

const SHORT_WORD_MAX = 4;

function hasSignalKeyword(normalizedText: string, keyword: string): boolean {
  if (/[^a-z0-9\s-]/.test(keyword)) return normalizedText.includes(keyword);
  const escaped = keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const boundary = keyword.length <= SHORT_WORD_MAX || keyword.includes(' ') ? '\\b' : '';
  return new RegExp(`\\b${escaped}${boundary}`, 'i').test(normalizedText);
}

function scoreStrategy(strategy: CrisisStrategy, normalizedText: string): StrategyScore {
  const matches = strategy.keywords.filter((kw) => hasSignalKeyword(normalizedText, kw));
  const escalationHits = strategy.escalationKeywords.filter((kw) =>
    hasSignalKeyword(normalizedText, kw),
  );
  return {
    strategy,
    score: matches.length * 10 + escalationHits.length * 12,
    matches: [...new Set([...matches, ...escalationHits])],
  };
}

function selectBestStrategy(normalizedText: string): StrategyScore {
  const scored = listCrisisStrategies().map((strategy) => scoreStrategy(strategy, normalizedText));
  scored.sort((a, b) => b.score - a.score);
  const top = scored[0];
  if (top && top.score > 0) {
    return top;
  }
  return { strategy: getCrisisStrategy('medical_emergency'), score: 0, matches: [] };
}

/** Converts a 0–100 severity score into an operational triage priority tier. */
export function scoreToPriority(severityScore: number): PriorityLevel {
  if (severityScore >= SEVERITY_CRITICAL_THRESHOLD) {
    return 'P0';
  }
  if (severityScore >= SEVERITY_HIGH_THRESHOLD) {
    return 'P1';
  }
  if (severityScore >= SEVERITY_MODERATE_THRESHOLD) {
    return 'P2';
  }
  return 'P3';
}

/** Maps a triage priority tier to a human-scale response window in minutes. */
export function priorityToUrgencyMinutes(priority: PriorityLevel): number {
  const windowMap: Record<PriorityLevel, number> = {
    P0: GOLDEN_HOUR_MINUTES_CRITICAL,
    P1: GOLDEN_HOUR_MINUTES_HIGH,
    P2: GOLDEN_HOUR_MINUTES_MODERATE,
    P3: GOLDEN_HOUR_MINUTES_LOW,
  };
  return windowMap[priority];
}

function computeSeverityScore(
  strategy: CrisisStrategy,
  normalizedText: string,
  context: UserContext,
): number {
  const escalationHits = strategy.escalationKeywords.filter((kw) =>
    hasSignalKeyword(normalizedText, kw),
  ).length;
  const peopleBonus = context.peopleAffected >= 5 ? 10 : context.peopleAffected > 1 ? 5 : 0;
  const vulnerableBonus = context.vulnerablePresent ? 10 : 0;
  const trappedBonus = context.mobility === 'trapped' ? 12 : 0;
  const rawScore =
    strategy.baseSeverity +
    Math.min(18, escalationHits * 6) +
    peopleBonus +
    vulnerableBonus +
    trappedBonus;
  return Math.max(10, Math.min(MAX_SEVERITY_SCORE, rawScore));
}

function buildBaseSteps(strategy: CrisisStrategy, language: SupportedLanguage): ActionStep[] {
  return strategy.steps.map((s) => ({
    id: s.id,
    horizon: s.horizon,
    title: s.title[language],
    instruction: s.instruction[language],
    reason: s.reason[language],
    sourceTag: 'rules',
  }));
}

function buildDistinctSummary(options: {
  fragmentCount: number;
  matches: readonly string[];
  language: SupportedLanguage;
  headline: string;
}): string {
  const count = String(options.fragmentCount);
  const topSignals = options.matches.slice(0, 4).join(', ');
  if (options.language === 'hi') {
    return topSignals
      ? `${count} संकट अंशों से संकलित · पहचाने गए संकेत: ${topSignals}।`
      : `${count} संकट अंशों से सुरक्षा नियमों द्वारा संकलित।`;
  }
  if (options.language === 'kn') {
    return topSignals
      ? `${count} ತುರ್ತು ತುಣುಕುಗಳಿಂದ ಸಂಗ್ರಹಿಸಲಾಗಿದೆ · ಪತ್ತೆಯಾದ ಅಂಶಗಳು: ${topSignals}.`
      : `${count} ತುರ್ತು ತುಣುಕುಗಳಿಂದ ಸುರಕ್ಷತಾ ನಿಯಮಗಳ ಆಧಾರದ ಮೇಲೆ ಸಿದ್ಧಪಡಿಸಲಾಗಿದೆ.`;
  }
  return topSignals
    ? `Fused ${count} scattered signal(s) · detected keywords: ${topSignals}.`
    : options.headline;
}

/** Runs pure deterministic crisis classification, severity scoring, and gap detection. */
export function assessCrisisDeterministically(request: TriageRequest): DeterministicAssessment {
  const combinedText = combineFragmentText(request.fragments, request.context.locationHint);
  const normalizedText = combinedText.toLowerCase();
  const { strategy, score, matches } = selectBestStrategy(normalizedText);
  const baseSeverityScore = computeSeverityScore(strategy, normalizedText, request.context);
  const priority = scoreToPriority(baseSeverityScore);
  const language = request.context.language;
  return {
    category: strategy.category,
    categoryConfidence: Math.min(100, 40 + score),
    baseSeverityScore,
    priority,
    urgencyWindowMinutes: priorityToUrgencyMinutes(priority),
    extractedWho: formatAffectedWho(request.context),
    extractedWhere: extractLocation(combinedText, request.context.locationHint, language),
    extractedWhen: extractTime(request.fragments, combinedText, language),
    headline: strategy.defaultHeadline[language],
    summary: buildDistinctSummary({
      fragmentCount: request.fragments.length,
      matches,
      language,
      headline: strategy.defaultHeadline[language],
    }),
    missingFacts: detectMissingFacts({
      strategy,
      combinedText,
      locationHint: request.context.locationHint,
      language,
    }),
    contradictions: detectContradictions(request.fragments, language),
    baseSteps: buildBaseSteps(strategy, language),
    matchedSignals: matches,
  };
}
