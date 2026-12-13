/**
 * @module features/crisis-triage/detectors
 * Pure deterministic detectors for missing critical emergency facts and cross-fragment contradictions.
 */

import { ROLE_LABELS } from '../../config/labels.js';
import type {
  CrisisFragment,
  MissingFact,
  SupportedLanguage,
  UserRole,
} from '../../types/crisis.js';
import type { CrisisStrategy } from './strategies/types.js';

const LOCATION_PATTERNS = [
  /\b(?:near|at|opposite|behind|beside|on)\s+([A-Za-z0-9\s,'-]{4,55})/i,
  /\b(NH-?\d+[A-Za-z0-9\s,-]{0,35})/i,
  /\b([A-Za-z]+\s+(?:Station|Flyover|Hospital|Highway|Bridge|Nagar|Colony|Market|Road|Sector\s+\d+))/i,
];

const TIME_PATTERN =
  /\b(\d{1,2}:\d{2}\s*(?:am|pm|ist)?|\d+\s*(?:min|mins|minutes|hr|hrs|hours)\s*ago|just now|today|tonight|morning|evening)\b/i;

/** Extracts the clearest geographic anchor from explicit context hint or crisis fragments. */
export function extractLocation(
  combinedText: string,
  locationHint: string,
  language: SupportedLanguage,
): string {
  if (locationHint.trim().length > 0) return locationHint.trim();
  for (const pattern of LOCATION_PATTERNS) {
    const candidate = pattern.exec(combinedText)?.[1]?.trim();
    if (candidate) return candidate;
  }
  const unknownLabels: Record<SupportedLanguage, string> = {
    en: 'Location unclear — confirm landmark',
    hi: 'स्थान अस्पष्ट — सटीक लैंडमार्क पूछें',
    kn: 'ಸ್ಥಳ ಸ್ಪಷ್ಟವಾಗಿಲ್ಲ — ನಿಖರ ಗುರುತು ದೃಢಪಡಿಸಿ',
  };
  return unknownLabels[language];
}

/** Extracts an incident time expression or fragment timestamp localized for fallback display. */
export function extractTime(
  fragments: readonly CrisisFragment[],
  combinedText: string,
  language: SupportedLanguage,
): string {
  const match = TIME_PATTERN.exec(combinedText);
  if (match?.[1]) return match[1];
  const captured = fragments.find((f) => Boolean(f.capturedAt))?.capturedAt;
  if (captured) return captured;
  const labels: Record<SupportedLanguage, string> = {
    en: 'Ongoing / just reported',
    hi: 'अभी की सूचना / जारी',
    kn: 'ಪ್ರಸ್ತುತ / ಈಗಷ್ಟೇ ವರದಿಯಾಗಿದೆ',
  };
  return labels[language];
}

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

const CONTRADICTION_COPY: Record<
  SupportedLanguage,
  { injuryConflict: string; headcountPrefix: string; headcountSuffix: string }
> = {
  en: {
    injuryConflict:
      'Fragments conflict on casualty status (one note says safe while another reports injury/trapped persons). Verify direct visual status.',
    headcountPrefix: 'Headcount differs across fragments',
    headcountSuffix: 'Confirm exact count before ambulance dispatch.',
  },
  hi: {
    injuryConflict:
      'संदेशों में विरोधाभास है (एक संदेश सुरक्षित बताता है और दूसरा घायल/फंसे होने की बात करता है)। प्रत्यक्ष स्थिति जांचें।',
    headcountPrefix: 'प्रभावित लोगों की संख्या में अंतर है',
    headcountSuffix: 'एम्बुलेंस भेजने से पहले सही संख्या पक्की करें।',
  },
  kn: {
    injuryConflict:
      'ಸಂದೇಶಗಳಲ್ಲಿ ವಿರೋಧಾಭಾಸವಿದೆ (ಒಂದು ಸುರಕ್ಷಿತವೆಂದೂ ಮತ್ತೊಂದು ಗಾಯ/ಸಿಲುಕಿರುವುದೆಂದೂ ಹೇಳುತ್ತದೆ). ನೇರ ಸ್ಥಿತಿ ಖಚಿತಪಡಿಸಿ.',
    headcountPrefix: 'ತುಣುಕುಗಳಲ್ಲಿ ಜನರ ಸಂಖ್ಯೆ ಭಿನ್ನವಾಗಿದೆ',
    headcountSuffix: 'ಆಂಬ್ಯುಲೆನ್ಸ್ ಕಳುಹಿಸುವ ಮೊದಲು ನಿಖರ ಸಂಖ್ಯೆ ದೃಢಪಡಿಸಿ.',
  },
};

const SAFE_CLAIM_PATTERN =
  /\b(everyone safe|no injuries|nobody hurt|all fine)\b|सब ठीक|सुरक्षित|ಎಲ್ಲರೂ ಸುರಕ್ಷಿತ/i;
const INJURY_CLAIM_PATTERN =
  /\b(bleeding|unconscious|injured|critical|trapped)\b|घायल|फंसे|बेहोश|ಗಾಯ|ಸಿಲುಕಿದ್ದಾರೆ|ಪ್ರಜ್ಞಾಹೀನ/i;

/** Detects conflicting casualty status or headcount claims across multiple scattered fragments. */
export function detectContradictions(
  fragments: readonly CrisisFragment[],
  language: SupportedLanguage = 'en',
): string[] {
  const texts = fragments.map((f) => f.text?.toLowerCase() ?? '').filter((t) => t.length > 0);
  if (texts.length < 2) {
    return [];
  }

  const copy = CONTRADICTION_COPY[language];
  const contradictions: string[] = [];
  const saysSafe = texts.some((t) => SAFE_CLAIM_PATTERN.test(t));
  const saysInjured = texts.some((t) => INJURY_CLAIM_PATTERN.test(t));
  if (saysSafe && saysInjured) {
    contradictions.push(copy.injuryConflict);
  }

  const counts = texts
    .map(
      (t) =>
        /\b(\d+)\s+(?:people|injured|victims|missing|trapped|लोग|घायल|ಜನರು|ಗಾಯಾಳು)\b/.exec(t)?.[1],
    )
    .filter((value): value is string => Boolean(value));
  const uniqueCounts = [...new Set(counts)];
  if (uniqueCounts.length > 1) {
    contradictions.push(
      `${copy.headcountPrefix} (${uniqueCounts.join(' vs ')}). ${copy.headcountSuffix}`,
    );
  }
  return contradictions;
}

/** Formats a localized summary of affected people and reporter role. */
export function formatAffectedWho(context: {
  peopleAffected: number;
  role: UserRole;
  language: SupportedLanguage;
  vulnerablePresent: boolean;
}): string {
  const n = String(context.peopleAffected);
  const roleLabel = ROLE_LABELS[context.language][context.role];
  if (context.language === 'hi') {
    const vuln = context.vulnerablePresent ? ' (संवेदनशील व्यक्ति शामिल)' : '';
    return `${n} व्यक्ति प्रभावित · भूमिका: ${roleLabel}${vuln}`;
  }
  if (context.language === 'kn') {
    const vuln = context.vulnerablePresent ? ' (ಮಕ್ಕಳು/ವೃದ್ಧರು ಇದ್ದಾರೆ)' : '';
    return `${n} ಜನರು ಪ್ರಭಾವಿತರು · ಪಾತ್ರ: ${roleLabel}${vuln}`;
  }
  const countLabel = `${n} ${context.peopleAffected === 1 ? 'person' : 'people'}`;
  const vulnSuffix = context.vulnerablePresent ? ' (vulnerable dependents present)' : '';
  return `${countLabel} affected · reported by ${roleLabel}${vulnSuffix}`;
}
