/**
 * @module components/BriefSummarySection
 * Displays the priority stamp, human impact metric, severity meter, headline, distinct summary, and Who/Where/When ledger.
 */

import type { RefObject } from 'react';
import { CATEGORY_LABELS, UI_COPY } from '../config/labels.js';
import type { ActionBridgeResult, SupportedLanguage } from '../types/crisis.js';

interface BriefSummarySectionProps {
  result: ActionBridgeResult;
  language: SupportedLanguage;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

export function BriefSummarySection({ result, language, headingRef }: BriefSummarySectionProps) {
  const copy = UI_COPY[language];

  return (
    <>
      <div className="verdict-banner">
        <span className={`priority-stamp priority-${result.priority}`}>
          {result.priority} · {CATEGORY_LABELS[language][result.category]}
        </span>
        <span className="provenance-pill">
          {copy.severityLabel}: {result.severityScore}/100
        </span>
      </div>

      <div className="impact-strip">{result.humanImpactMetric}</div>

      <div className="severity-row">
        <label htmlFor="severity-meter">{copy.severityLabel}</label>
        <meter
          id="severity-meter"
          min={0}
          max={100}
          low={35}
          high={80}
          optimum={10}
          value={result.severityScore}
        >
          {result.severityScore} {copy.meterUnitLabel}
        </meter>
      </div>

      <h3 ref={headingRef} tabIndex={-1} className="brief-heading">
        {result.situationBrief.headline}
      </h3>
      {result.situationBrief.summary !== result.situationBrief.headline && (
        <p className="brief-summary-text">{result.situationBrief.summary}</p>
      )}

      <dl className="meta-ledger">
        <div className="meta-cell">
          <dt>{copy.whoLabel}</dt>
          <dd>{result.situationBrief.who}</dd>
        </div>
        <div className="meta-cell">
          <dt>{copy.whereLabel}</dt>
          <dd>{result.situationBrief.where}</dd>
        </div>
        <div className="meta-cell">
          <dt>{copy.whenLabel}</dt>
          <dd>{result.situationBrief.when}</dd>
        </div>
      </dl>
    </>
  );
}
