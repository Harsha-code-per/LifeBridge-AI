/**
 * @module components/ActionBridgeView
 * Result-first tabbed Action Bridge displaying overview, actions & helplines, gaps & citations, and handoff card.
 */

import { type KeyboardEvent, type RefObject, useState } from 'react';
import { UI_COPY } from '../config/labels.js';
import type { ActionBridgeResult, SupportedLanguage } from '../types/crisis.js';
import { ActionStepsSection } from './ActionStepsSection.js';
import { BriefSummarySection } from './BriefSummarySection.js';
import { FindingsSection } from './FindingsSection.js';
import { HandoffCard } from './HandoffCard.js';
import { ResourceListSection } from './ResourceListSection.js';
import { SignalLockRail } from './SignalLockRail.js';

type BridgeTab = 'actions' | 'gaps' | 'handoff';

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

function BridgeTabBar({
  activeTab,
  result,
  language,
  onSelectTab,
}: {
  activeTab: BridgeTab;
  result: ActionBridgeResult;
  language: SupportedLanguage;
  onSelectTab: (tab: BridgeTab) => void;
}) {
  const copy = UI_COPY[language];
  const gapCount =
    result.missingFacts.length +
    result.contradictions.length +
    result.situationBrief.verbatimQuotes.length;
  const tabs: readonly { id: BridgeTab; label: string }[] = [
    { id: 'actions', label: copy.tabActions },
    { id: 'gaps', label: `${copy.tabGaps} (${String(gapCount)})` },
    { id: 'handoff', label: copy.tabHandoff },
  ];

  const handleKeyDown = (idx: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = tabs[(idx + step + tabs.length) % tabs.length];
    if (next) onSelectTab(next.id);
  };

  return (
    <div className="bridge-tablist" role="tablist" aria-label={copy.bridgeHeading}>
      {tabs.map((tab, idx) => (
        <button
          key={tab.id}
          id={`bridge-tab-${tab.id}`}
          type="button"
          role="tab"
          aria-selected={activeTab === tab.id}
          aria-controls={`bridge-panel-${tab.id}`}
          className="bridge-tab"
          onKeyDown={(e) => {
            handleKeyDown(idx, e);
          }}
          onClick={() => {
            onSelectTab(tab.id);
          }}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function BridgeTabPanel({
  activeTab,
  result,
  language,
}: {
  activeTab: BridgeTab;
  result: ActionBridgeResult;
  language: SupportedLanguage;
}) {
  if (activeTab === 'gaps') {
    return (
      <div id="bridge-panel-gaps" role="tabpanel" aria-labelledby="bridge-tab-gaps">
        <FindingsSection result={result} language={language} />
      </div>
    );
  }
  if (activeTab === 'handoff') {
    return (
      <div id="bridge-panel-handoff" role="tabpanel" aria-labelledby="bridge-tab-handoff">
        <HandoffCard result={result} language={language} />
      </div>
    );
  }
  return (
    <div id="bridge-panel-actions" role="tabpanel" aria-labelledby="bridge-tab-actions">
      <ActionStepsSection steps={result.actionSteps} language={language} />
      <ResourceListSection resources={result.resources} language={language} />
    </div>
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
  const [activeTab, setActiveTab] = useState<BridgeTab>('actions');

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
          <BridgeTabBar
            activeTab={activeTab}
            result={result}
            language={language}
            onSelectTab={setActiveTab}
          />
          <BridgeTabPanel activeTab={activeTab} result={result} language={language} />
        </div>
      )}
    </section>
  );
}
