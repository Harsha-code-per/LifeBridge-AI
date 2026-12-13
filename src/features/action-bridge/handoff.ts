/**
 * @module features/action-bridge/handoff
 * Formats a concise, bandwidth-friendly structured incident handoff card for WhatsApp, SMS, or 112 calls.
 */

import { CATEGORY_LABELS, UI_COPY } from '../../config/labels.js';
import type { ActionBridgeResult, SupportedLanguage } from '../../types/crisis.js';

const HANDOFF_LABELS: Record<
  SupportedLanguage,
  {
    situation: string;
    urgencyWindow: string;
    immediateStep: string;
    primaryContact: string;
    minutesUnit: string;
  }
> = {
  en: {
    situation: 'Situation',
    urgencyWindow: 'Urgency Window',
    immediateStep: 'Immediate Step',
    primaryContact: 'Primary Contact',
    minutesUnit: 'min',
  },
  hi: {
    situation: 'स्थिति',
    urgencyWindow: 'त्वरित अवधि',
    immediateStep: 'पहला कदम',
    primaryContact: 'मुख्य संपर्क',
    minutesUnit: 'मिनट',
  },
  kn: {
    situation: 'ಪರಿಸ್ಥಿತಿ',
    urgencyWindow: 'ತುರ್ತು ಅವಧಿ',
    immediateStep: 'ಮೊದಲ ಕ್ರಮ',
    primaryContact: 'ಮುಖ್ಯ ಸಂಪರ್ಕ',
    minutesUnit: 'ನಿಮಿಷ',
  },
};

/** Builds a plain-text emergency dispatch summary ready to copy or share via messaging apps. */
export function formatHandoffSummary(
  result: Pick<
    ActionBridgeResult,
    | 'category'
    | 'priority'
    | 'severityScore'
    | 'urgencyWindowMinutes'
    | 'situationBrief'
    | 'resources'
    | 'actionSteps'
  >,
  language: SupportedLanguage = 'en',
): string {
  const ui = UI_COPY[language];
  const labels = HANDOFF_LABELS[language];
  const categoryName = CATEGORY_LABELS[language][result.category];
  const topResource = result.resources[0];
  const topStep = result.actionSteps[0];
  const lines = [
    `[LIFEBridge ${result.priority} | ${categoryName} | ${ui.severityLabel} ${String(result.severityScore)}/100]`,
    `${labels.situation}: ${result.situationBrief.headline}`,
    `${ui.whoLabel}: ${result.situationBrief.who}`,
    `${ui.whereLabel}: ${result.situationBrief.where}`,
    `${ui.whenLabel}: ${result.situationBrief.when}`,
    `${labels.urgencyWindow}: ${String(result.urgencyWindowMinutes)} ${labels.minutesUnit}`,
    topStep ? `${labels.immediateStep}: ${topStep.title} — ${topStep.instruction}` : '',
    topResource ? `${labels.primaryContact}: ${topResource.name} (${topResource.contact})` : '',
  ].filter((line) => line.length > 0);

  return lines.join('\n');
}
