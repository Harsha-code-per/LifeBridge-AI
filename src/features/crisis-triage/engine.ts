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
  CrisisCategory,
  CrisisFragment,
  DeterministicAssessment,
  PriorityLevel,
  SupportedLanguage,
  TriageRequest,
  UserContext,
} from '../../types/crisis.js';
import {
  LOCATION_PATTERNS,
  detectContradictions,
  detectMissingFacts,
  formatAffectedWho,
} from './detectors.js';
import { getCrisisStrategy, listCrisisStrategies } from './strategies/registry.js';
import type { CrisisStrategy } from './strategies/types.js';

interface StrategyScore {
  strategy: CrisisStrategy;
  score: number;
  matches: string[];
}

const TIME_PATTERN =
  /\b(\d{1,2}:\d{2}\s*(?:am|pm|ist)?|\d+\s*(?:min|mins|minutes|hr|hrs|hours)\s*ago|just now|today|tonight|morning|evening)\b/i;

function combineFragmentText(fragments: readonly CrisisFragment[], locationHint: string): string {
  const parts = fragments
    .map((fragment) => fragment.text?.trim() ?? '')
    .filter((text) => text.length > 0);
  if (locationHint.trim().length > 0) {
    parts.push(locationHint.trim());
  }
  return parts.join(' \n ');
}

function scoreStrategy(strategy: CrisisStrategy, normalizedText: string): StrategyScore {
  const matches = strategy.keywords.filter((kw) => normalizedText.includes(kw));
  const escalationHits = strategy.escalationKeywords.filter((kw) => normalizedText.includes(kw));
  const score = matches.length * 10 + escalationHits.length * 12;
  return { strategy, score, matches: [...new Set([...matches, ...escalationHits])] };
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
    normalizedText.includes(kw),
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

function extractLocation(
  combinedText: string,
  locationHint: string,
  language: SupportedLanguage,
): string {
  if (locationHint.trim().length > 0) {
    return locationHint.trim();
  }
  for (const pattern of LOCATION_PATTERNS) {
    const candidate = pattern.exec(combinedText)?.[1]?.trim();
    if (candidate) {
      return candidate;
    }
  }
  const unknownLabels: Record<SupportedLanguage, string> = {
    en: 'Location unclear — confirm landmark',
    hi: 'स्थान अस्पष्ट — सटीक लैंडमार्क पूछें',
    kn: 'ಸ್ಥಳ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ — ನಿಖರ ಗುರುತು ದೃಢಪಡಿಸಿ',
  };
  return unknownLabels[language];
}

function extractTime(fragments: readonly CrisisFragment[], combinedText: string): string {
  const match = TIME_PATTERN.exec(combinedText);
  if (match?.[1]) {
    return match[1];
  }
  const timestamped = fragments.find((fragment) => Boolean(fragment.capturedAt));
  return timestamped?.capturedAt ?? 'Ongoing / just reported';
}

function buildBaseSteps(strategy: CrisisStrategy, language: SupportedLanguage): ActionStep[] {
  return strategy.steps.map((step) => ({
    id: step.id,
    horizon: step.horizon,
    title: step.title[language],
    instruction: step.instruction[language],
    reason: step.reason[language],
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
  const category: CrisisCategory = strategy.category;
  const baseSeverityScore = computeSeverityScore(strategy, normalizedText, request.context);
  const priority = scoreToPriority(baseSeverityScore);
  const language = request.context.language;

  return {
    category,
    categoryConfidence: Math.min(100, 40 + score),
    baseSeverityScore,
    priority,
    urgencyWindowMinutes: priorityToUrgencyMinutes(priority),
    extractedWho: formatAffectedWho(request.context),
    extractedWhere: extractLocation(combinedText, request.context.locationHint, language),
    extractedWhen: extractTime(request.fragments, combinedText),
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
    contradictions: detectContradictions(request.fragments),
    baseSteps: buildBaseSteps(strategy, language),
    matchedSignals: matches,
  };
}
