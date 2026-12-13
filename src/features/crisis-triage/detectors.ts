/**
 * @module features/crisis-triage/detectors
 * Pure deterministic detectors for missing critical emergency facts and cross-fragment contradictions.
 */

import type { CrisisFragment, MissingFact, SupportedLanguage } from '../../types/crisis.js';
import type { CrisisStrategy } from './strategies/types.js';

export const LOCATION_PATTERNS = [
  /\b(?:near|at|opposite|behind|beside|on)\s+([A-Za-z0-9\s,'-]{4,55})/i,
  /\b(NH-?\d+[A-Za-z0-9\s,-]{0,35})/i,
  /\b([A-Za-z]+\s+(?:Station|Flyover|Hospital|Highway|Bridge|Nagar|Colony|Market|Road|Sector\s+\d+))/i,
];

const MISSING_LOCATION_COPY: Record<SupportedLanguage, { q: string; why: string }> = {
  en: {
    q: 'What is the exact street, PIN code, or landmark?',
    why: 'Responders cannot dispatch without a verifiable geographic anchor.',
  },
  hi: {
    q: 'सटीक गली, पिन कोड या प्रसिद्ध लैंडमार्क क्या है?',
    why: 'सटीक स्थान के बिना बचाव दल सही पते पर नहीं पहुंच सकता।',
  },
  kn: {
    q: 'ನಿಖರವಾದ ರಸ್ತೆ, ಪಿನ್ ಕೋಡ್ ಅಥವಾ ಗುರುತು ಸ್ಥಳ ಯಾವುದು?',
    why: 'ನಿಖರ ಸ್ಥಳವಿಲ್ಲದೆ ರಕ್ಷಣಾ ತಂಡ ತಲುಪಲು ಸಾಧ್ಯವಿಲ್ಲ.',
  },
};

interface MissingFactOptions {
  strategy: CrisisStrategy;
  combinedText: string;
  locationHint: string;
  language: SupportedLanguage;
}

/** Identifies critical unprovided location or clinical/hazard facts responders must ask immediately. */
export function detectMissingFacts(options: MissingFactOptions): MissingFact[] {
  const gaps: MissingFact[] = [];
  const hasAnyLocation =
    options.locationHint.trim().length > 0 ||
    LOCATION_PATTERNS.some((pattern) => pattern.test(options.combinedText));

  if (!hasAnyLocation) {
    const loc = MISSING_LOCATION_COPY[options.language];
    gaps.push({ id: 'missing-location', question: loc.q, whyItMatters: loc.why });
  }

  for (const probe of options.strategy.missingProbes) {
    if (!probe.signalRegex.test(options.combinedText)) {
      gaps.push({
        id: probe.id,
        question: probe.question[options.language],
        whyItMatters: probe.whyItMatters[options.language],
      });
    }
  }
  return gaps;
}

/** Detects conflicting casualty status or headcount claims across multiple scattered fragments. */
export function detectContradictions(fragments: readonly CrisisFragment[]): string[] {
  const texts = fragments.map((f) => f.text?.toLowerCase() ?? '').filter((t) => t.length > 0);
  if (texts.length < 2) {
    return [];
  }

  const contradictions: string[] = [];
  const saysSafe = texts.some((t) =>
    /\b(everyone safe|no injuries|nobody hurt|all fine)\b/.test(t),
  );
  const saysInjured = texts.some((t) =>
    /\b(bleeding|unconscious|injured|critical|trapped)\b/.test(t),
  );
  if (saysSafe && saysInjured) {
    contradictions.push(
      'Fragments conflict on casualty status (one note says safe while another reports injury/trapped persons). Verify direct visual status.',
    );
  }

  const counts = texts
    .map((t) => /\b(\d+)\s+(?:people|injured|victims|missing|trapped)\b/.exec(t)?.[1])
    .filter((value): value is string => Boolean(value));
  const uniqueCounts = [...new Set(counts)];
  if (uniqueCounts.length > 1) {
    contradictions.push(
      `Headcount differs across fragments (${uniqueCounts.join(' vs ')}). Confirm exact count before ambulance dispatch.`,
    );
  }
  return contradictions;
}

/** Formats a localized summary of affected people and reporter role. */
export function formatAffectedWho(context: {
  peopleAffected: number;
  role: string;
  language: SupportedLanguage;
  vulnerablePresent: boolean;
}): string {
  const n = String(context.peopleAffected);
  if (context.language === 'hi') {
    const vuln = context.vulnerablePresent ? ' (संवेदनशील व्यक्ति शामिल)' : '';
    return `${n} व्यक्ति प्रभावित · भूमिका: ${context.role}${vuln}`;
  }
  if (context.language === 'kn') {
    const vuln = context.vulnerablePresent ? ' (ಮಕ್ಕಳು/ವೃದ್ಧರು ಇದ್ದಾರೆ)' : '';
    return `${n} ಜನರು ಪ್ರಭಾವಿತರು · ಪಾತ್ರ: ${context.role}${vuln}`;
  }
  const countLabel = `${n} ${context.peopleAffected === 1 ? 'person' : 'people'}`;
  const vulnSuffix = context.vulnerablePresent ? ' (vulnerable dependents present)' : '';
  return `${countLabel} affected · reported by ${context.role}${vulnSuffix}`;
}
