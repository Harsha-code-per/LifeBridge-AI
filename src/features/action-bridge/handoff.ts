/**
 * @module features/action-bridge/handoff
 * Formats a concise, bandwidth-friendly structured incident handoff card for WhatsApp, SMS, or 112 calls.
 */

import type { ActionBridgeResult } from '../../types/crisis.js';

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
): string {
  const topResource = result.resources[0];
  const topStep = result.actionSteps[0];
  const lines = [
    `[LIFEBridge ${result.priority} | ${result.category.toUpperCase()} | Severity ${String(result.severityScore)}/100]`,
    `Situation: ${result.situationBrief.headline}`,
    `Who: ${result.situationBrief.who}`,
    `Where: ${result.situationBrief.where}`,
    `When: ${result.situationBrief.when}`,
    `Urgency Window: ${String(result.urgencyWindowMinutes)} min`,
    topStep ? `Immediate Step: ${topStep.title} — ${topStep.instruction}` : '',
    topResource ? `Primary Contact: ${topResource.name} (${topResource.contact})` : '',
  ].filter((line) => line.length > 0);

  return lines.join('\n');
}
