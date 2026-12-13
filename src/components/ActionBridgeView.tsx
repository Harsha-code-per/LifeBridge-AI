/**
 * @module components/ActionBridgeView
 * Result-first crisis action bridge orchestrating BriefSummarySection, ActionStepsSection, ResourceListSection, and HandoffCard.
 */

import type { RefObject } from 'react';
import { UI_COPY } from '../config/labels.js';
import type { ActionBridgeResult, SupportedLanguage } from '../types/crisis.js';
import { ActionStepsSection } from './ActionStepsSection.js';
import { BriefSummarySection } from './BriefSummarySection.js';
import { HandoffCard } from './HandoffCard.js';
import { ResourceListSection } from './ResourceListSection.js';
import { SignalLockRail } from './SignalLockRail.js';

interface ActionBridgeViewProps {
  result: ActionBridgeResult | null;
  status: 'idle' | 'locking' | 'locked';
  language: SupportedLanguage;
  serverError: string | null;
  headingRef: RefObject<HTMLHeadingElement | null>;
}

function ProvenanceTag({
  result,
  language,
}: {
  result: ActionBridgeResult;
  language: SupportedLanguage;
}) {
  const copy = UI_COPY[language];
  const label =
    result.provenance.mode === 'gemini_plus_rules'
      ? `${copy.provenanceAi} (${result.provenance.modelUsed ?? 'Gemini'})`
      : copy.provenanceRules;
  return (
    <span className="provenance-pill">
      {label}
      {result.provenance.cached ? ` · ${copy.cachedTag}` : ''}
    </span>
  );
}

export function ActionBridgeView({
  result,
  status,
  language,
  serverError,
  headingRef,
}: ActionBridgeViewProps) {
  const copy = UI_COPY[language];

  return (
    <section className="panel" aria-labelledby="bridge-heading" aria-live="polite">
      <div className="panel-header">
        <h2 id="bridge-heading" className="panel-eyebrow">
          {copy.bridgeHeading}
        </h2>
        {result && <ProvenanceTag result={result} language={language} />}
      </div>

      <SignalLockRail status={status} fragmentCount={result?.provenance.fragmentCount ?? 0} />

      {serverError && (
        <div role="status" className="error-summary">
          {serverError}
        </div>
      )}

      {!result ? (
        <div>
          <h3>{copy.emptyTitle}</h3>
          <p>{copy.emptyBody}</p>
        </div>
      ) : (
        <div>
          <BriefSummarySection result={result} language={language} headingRef={headingRef} />
          <ActionStepsSection steps={result.actionSteps} language={language} />
          <ResourceListSection resources={result.resources} language={language} />
          <HandoffCard result={result} language={language} />
        </div>
      )}
    </section>
  );
}
