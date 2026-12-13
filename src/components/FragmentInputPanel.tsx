/**
 * @module components/FragmentInputPanel
 * Compact interactive Signal Lock intake combining scenario chips, Signal Dock fragment tabs, and ContextFieldset.
 */

import { ShieldAlert } from 'lucide-react';
import { type RefObject, type SyntheticEvent, useEffect, useRef } from 'react';
import { CATEGORY_LABELS, UI_COPY } from '../config/labels.js';
import { MAX_FRAGMENTS } from '../config/limits.js';
import { CRISIS_PRESETS, type CrisisPreset } from '../config/presets.js';
import type {
  ClientFragment,
  ClientFragmentPatch,
  ValidationIssue,
} from '../hooks/useCrisisTriage.js';
import { useVoiceCapture } from '../hooks/useVoiceCapture.js';
import type { CrisisCategory, SupportedLanguage, UserContext } from '../types/crisis.js';
import { ContextFieldset } from './ContextFieldset.js';
import { FragmentCard } from './FragmentCard.js';
import { SignalDockTabs } from './SignalDockTabs.js';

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
  onUpdateFragment: (id: string, patch: ClientFragmentPatch) => void;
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

function ValidationErrorSummary({
  prefix,
  errors,
  summaryRef,
}: {
  prefix: string;
  errors: readonly ValidationIssue[];
  summaryRef: RefObject<HTMLDivElement | null>;
}) {
  if (errors.length === 0) return null;
  return (
    <div ref={summaryRef} tabIndex={-1} className="error-summary" role="alert">
      <strong>{prefix}</strong>{' '}
      {errors.map((issue) => (
        <a key={issue.fieldId + issue.message} href={`#${issue.fieldId}`}>
          {issue.message}
        </a>
      ))}
    </div>
  );
}

function FragmentsFieldset({
  props,
  voice,
  firstError,
}: {
  props: FragmentInputPanelProps;
  voice: ReturnType<typeof useVoiceCapture>;
  firstError: ValidationIssue | undefined;
}) {
  const { fragments, activeFragmentId, context } = props;
  const copy = UI_COPY[context.language];
  const activeFragment = fragments.find((f) => f.id === activeFragmentId) ?? fragments[0];
  return (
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
  );
}

function TriageIntakeForm({
  props,
  voice,
  firstError,
  errorSummaryRef,
}: {
  props: FragmentInputPanelProps;
  voice: ReturnType<typeof useVoiceCapture>;
  firstError: ValidationIssue | undefined;
  errorSummaryRef: RefObject<HTMLDivElement | null>;
}) {
  const { fragments, context, activePreset, status, errors } = props;
  const copy = UI_COPY[context.language];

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
      <ValidationErrorSummary
        prefix={copy.errorPrefix}
        errors={errors}
        summaryRef={errorSummaryRef}
      />
      <form
        noValidate
        onSubmit={(event: SyntheticEvent<HTMLFormElement>) => {
          event.preventDefault();
          void props.onSubmit();
        }}
      >
        <FragmentsFieldset props={props} voice={voice} firstError={firstError} />
        <ContextFieldset context={context} onUpdateContext={props.onUpdateContext} />
        <button type="submit" className="btn-primary" disabled={status === 'locking'}>
          <ShieldAlert size={20} aria-hidden="true" />
          {status === 'locking' ? copy.analyzingButton : copy.analyzeButton}
        </button>
      </form>
    </section>
  );
}

export function FragmentInputPanel(props: FragmentInputPanelProps) {
  const voice = useVoiceCapture();
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (props.errors.length > 0) {
      errorSummaryRef.current?.focus();
    }
  }, [props.errors]);

  return (
    <TriageIntakeForm
      props={props}
      voice={voice}
      firstError={props.errors[0]}
      errorSummaryRef={errorSummaryRef}
    />
  );
}
