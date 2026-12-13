/**
 * @module components/FragmentInputPanel
 * Multi-fragment intake column pairing one-tap presets, FragmentCard list, and ContextFieldset.
 */

import { Plus, ShieldAlert } from 'lucide-react';
import type { SyntheticEvent } from 'react';
import { CATEGORY_LABELS, UI_COPY } from '../config/labels.js';
import { MAX_FRAGMENTS } from '../config/limits.js';
import { CRISIS_PRESETS, type CrisisPreset } from '../config/presets.js';
import type { ClientFragment, ValidationIssue } from '../hooks/useCrisisTriage.js';
import { useVoiceCapture } from '../hooks/useVoiceCapture.js';
import type { CrisisCategory, UserContext } from '../types/crisis.js';
import { ContextFieldset } from './ContextFieldset.js';
import { FragmentCard } from './FragmentCard.js';

interface FragmentInputPanelProps {
  fragments: readonly ClientFragment[];
  context: UserContext;
  activePreset: CrisisCategory | null;
  status: 'idle' | 'locking' | 'locked';
  errors: readonly ValidationIssue[];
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
  language: UserContext['language'];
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

function ValidationErrorSummary({
  prefix,
  errors,
}: {
  prefix: string;
  errors: readonly ValidationIssue[];
}) {
  if (errors.length === 0) {
    return null;
  }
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
  const { fragments, context, activePreset, status, errors } = props;
  const copy = UI_COPY[context.language];
  const voice = useVoiceCapture();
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
      </div>
      <PresetSelector
        language={context.language}
        activePreset={activePreset}
        onApplyPreset={props.onApplyPreset}
      />
      <ValidationErrorSummary prefix={copy.errorPrefix} errors={errors} />
      <form noValidate onSubmit={handleFormSubmit}>
        <fieldset className="fieldset-box">
          <legend className="fieldset-legend">{copy.fragmentsLegend}</legend>
          {fragments.map((fragment, idx) => (
            <FragmentCard
              key={fragment.id}
              fragment={fragment}
              language={context.language}
              canRemove={fragments.length > 1}
              hasInvalidText={Boolean(firstError && idx === 0)}
              errorMessage={firstError?.message}
              voice={voice}
              onRemove={props.onRemoveFragment}
              onUpdate={props.onUpdateFragment}
            />
          ))}
          {fragments.length < MAX_FRAGMENTS && (
            <button type="button" className="btn-secondary" onClick={props.onAddFragment}>
              <Plus size={16} aria-hidden="true" />
              {copy.addFragment}
            </button>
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
