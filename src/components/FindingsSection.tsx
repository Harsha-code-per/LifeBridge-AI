/**
 * @module components/FindingsSection
 * Displays verbatim source citations, cross-fragment contradictions, and missing critical fact prompts.
 */

import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { UI_COPY } from '../config/labels.js';
import type { ActionBridgeResult, SupportedLanguage } from '../types/crisis.js';

interface FindingsSectionProps {
  result: ActionBridgeResult;
  language: SupportedLanguage;
}

export function FindingsSection({ result, language }: FindingsSectionProps) {
  const copy = UI_COPY[language];
  const hasAnyFinding =
    result.situationBrief.verbatimQuotes.length > 0 ||
    result.contradictions.length > 0 ||
    result.missingFacts.length > 0;

  if (!hasAnyFinding) {
    return (
      <div className="section-block">
        <div className="gap-card verified-card">
          <CheckCircle2 size={18} aria-hidden="true" />
          <span>{copy.noGapsMessage}</span>
        </div>
      </div>
    );
  }

  return (
    <>
      {result.situationBrief.verbatimQuotes.length > 0 && (
        <div className="section-block">
          <h4 className="section-title">Verified Signal Citations</h4>
          <ul className="gap-list">
            {result.situationBrief.verbatimQuotes.map((item) => (
              <li key={`${item.fragmentId}-${item.quote}`} className="gap-card">
                <span className="fragment-badge">{item.fragmentId}</span> “{item.quote}”
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.contradictions.length > 0 && (
        <div className="section-block" role="status">
          <h4 className="section-title">
            <AlertTriangle size={16} aria-hidden="true" /> {copy.conflictsHeading}
          </h4>
          <ul className="gap-list">
            {result.contradictions.map((conflict) => (
              <li key={conflict} className="gap-card">
                {conflict}
              </li>
            ))}
          </ul>
        </div>
      )}

      {result.missingFacts.length > 0 && (
        <div className="section-block">
          <h4 className="section-title">{copy.gapsHeading}</h4>
          <ul className="gap-list">
            {result.missingFacts.map((gap) => (
              <li key={gap.id} className="gap-card">
                <strong>{gap.question}</strong>
                <div>{gap.whyItMatters}</div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
