/**
 * @module components/FragmentInputPanel
 * Compact interactive Signal Lock intake combining scenario chips, Signal Dock fragment tabs, and ContextFieldset.
 */

import { Plus, ShieldAlert } from 'lucide-react';
import type { KeyboardEvent, SyntheticEvent } from 'react';
import { CATEGORY_LABELS, FRAGMENT_KIND_LABELS, UI_COPY } from '../config/labels.js';
import { MAX_FRAGMENTS } from '../config/limits.js';
import { CRISIS_PRESETS, type CrisisPreset } from '../config/presets.js';
import type { ClientFragment, ValidationIssue } from '../hooks/useCrisisTriage.js';
import { useVoiceCapture } from '../hooks/useVoiceCapture.js';
import type { CrisisCategory, SupportedLanguage, UserContext } from '../types/crisis.js';
import { ContextFieldset } from './ContextFieldset.js';
import { FragmentCard } from './FragmentCard.js';

interface FragmentInputPanelProps {
  fragments: readonly ClientFragment[];
  activeFragmentId: string;
  context: UserContext;
  activePreset: CrisisCategory | null;
  status: 'idle' | 'locking' | 'locked';
  errors: readonly ValidationIssue[];
  onSelectFragment: (id: string) => void;
  onApplyPreset: (preset: CrisisPreset) => void;
  onAddFragment: () => void;
  onRemoveFragment: (id: string) => void;
  onUpdateFragment: (id: string, patch: Partial<ClientFragment>) => void;
  onUpdateContext: (updater: (prev: UserContext) => UserContext) => void;
  onSubmit: () => Promise<void>;
}

function PresetSelector({
  language,
  activePreset,
  onApplyPreset,
}: {
  language: SupportedLanguage;
  activePreset: CrisisCategory | null;
  onApplyPreset: (preset: CrisisPreset) => void;
}) {
  const copy = UI_COPY[language];
  return (
    <div className="preset-strip">
      <span className="field-label">{copy.presetPrompt}</span>
      <div className="preset-grid" role="group" aria-label={copy.presetPrompt}>
        {CRISIS_PRESETS.map((preset) => (
          <button
            key={preset.id}
            type="button"
            className="preset-chip"
            aria-pressed={activePreset === preset.id}
            onClick={() => {
              onApplyPreset(preset);
            }}
          >
            {CATEGORY_LABELS[language][preset.id]}
          </button>
        ))}
      </div>
    </div>
  );
}

function SignalDockTabs({
  fragments,
  activeFragmentId,
  language,
  onSelectFragment,
  onAddFragment,
}: {
  fragments: readonly ClientFragment[];
  activeFragmentId: string;
  language: SupportedLanguage;
  onSelectFragment: (id: string) => void;
  onAddFragment: () => void;
}) {
  const copy = UI_COPY[language];
  const handleKeyDown = (idx: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const step = event.key === 'ArrowRight' ? 1 : -1;
    const next = fragments[(idx + step + fragments.length) % fragments.length];
    if (next) onSelectFragment(next.id);
  };

  return (
    <div className="signal-dock-bar">
      <div className="signal-tabs" role="tablist" aria-label={copy.fragmentsLegend}>
        {fragments.map((fragment, idx) => {
          const isSelected = fragment.id === activeFragmentId;
          const kindName = FRAGMENT_KIND_LABELS[language][fragment.kind];
          return (
            <button
              key={fragment.id}
              id={`signal-tab-${fragment.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`signal-panel-${fragment.id}`}
              className="signal-tab"
              onKeyDown={(e) => {
                handleKeyDown(idx, e);
              }}
              onClick={() => {
                onSelectFragment(fragment.id);
              }}
            >
              <span className="tab-id">{fragment.id}</span>
              <span>{kindName}</span>
            </button>
          );
        })}
      </div>
      {fragments.length < MAX_FRAGMENTS && (
        <button type="button" className="btn-add-signal" onClick={onAddFragment}>
          <Plus size={15} aria-hidden="true" />
          <span>{copy.addFragment}</span>
        </button>
      )}
    </div>
  );
}

function ValidationErrorSummary({
  prefix,
  errors,
}: {
  prefix: string;
  errors: readonly ValidationIssue[];
}) {
  if (errors.length === 0) return null;
  return (
    <div className="error-summary" role="alert">
      <strong>{prefix}</strong>{' '}
      {errors.map((issue) => (
        <a key={issue.fieldId + issue.message} href={`#${issue.fieldId}`}>
          {issue.message}
        </a>
      ))}
    </div>
  );
}

export function FragmentInputPanel(props: FragmentInputPanelProps) {
  const { fragments, activeFragmentId, context, activePreset, status, errors } = props;
  const copy = UI_COPY[context.language];
  const voice = useVoiceCapture();
  const activeFragment = fragments.find((f) => f.id === activeFragmentId) ?? fragments[0];
  const firstError = errors[0];

  const handleFormSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    void props.onSubmit();
  };

  return (
    <section className="panel no-print" aria-labelledby="intake-heading">
      <div className="panel-header">
        <h2 id="intake-heading" className="panel-eyebrow">
          {copy.intakeHeading}
        </h2>
        <span className="provenance-pill">
          {String(fragments.length)}/{String(MAX_FRAGMENTS)}
        </span>
      </div>

      <PresetSelector
        language={context.language}
        activePreset={activePreset}
        onApplyPreset={props.onApplyPreset}
      />
      <ValidationErrorSummary prefix={copy.errorPrefix} errors={errors} />

      <form noValidate onSubmit={handleFormSubmit}>
        <fieldset className="fieldset-box compact-fieldset">
          <legend className="fieldset-legend">{copy.fragmentsLegend}</legend>
          <SignalDockTabs
            fragments={fragments}
            activeFragmentId={activeFragment?.id ?? 'F1'}
            language={context.language}
            onSelectFragment={props.onSelectFragment}
            onAddFragment={props.onAddFragment}
          />
          {activeFragment && (
            <FragmentCard
              fragment={activeFragment}
              language={context.language}
              canRemove={fragments.length > 1}
              hasInvalidText={Boolean(firstError)}
              errorMessage={firstError?.message}
              voice={voice}
              onRemove={props.onRemoveFragment}
              onUpdate={props.onUpdateFragment}
            />
          )}
        </fieldset>

        <ContextFieldset context={context} onUpdateContext={props.onUpdateContext} />

        <button type="submit" className="btn-primary" disabled={status === 'locking'}>
          <ShieldAlert size={20} aria-hidden="true" />
          {status === 'locking' ? copy.analyzingButton : copy.analyzeButton}
        </button>
      </form>
    </section>
  );
}
