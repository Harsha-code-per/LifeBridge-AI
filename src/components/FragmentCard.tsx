/**
 * @module components/FragmentCard
 * Active scattered crisis fragment editor rendered inside a Signal Dock tabpanel.
 */

import { UI_COPY } from '../config/labels.js';
import type { ClientFragment } from '../hooks/useCrisisTriage.js';
import type { VoiceCaptureState } from '../hooks/useVoiceCapture.js';
import type { SupportedLanguage } from '../types/crisis.js';
import { FragmentMediaControls } from './FragmentMediaControls.js';
import { FragmentToolbar } from './FragmentToolbar.js';

interface FragmentCardProps {
  fragment: ClientFragment;
  language: SupportedLanguage;
  canRemove: boolean;
  hasInvalidText: boolean;
  errorMessage: string | undefined;
  voice: VoiceCaptureState;
  onRemove: (id: string) => void;
  onUpdate: (id: string, patch: Partial<ClientFragment>) => void;
}

function FragmentTextarea({
  fragment,
  placeholder,
  hasInvalidText,
  errorMessage,
  onChange,
}: {
  fragment: ClientFragment;
  placeholder: string;
  hasInvalidText: boolean;
  errorMessage: string | undefined;
  onChange: (value: string) => void;
}) {
  const textId = `fragment-text-${fragment.id}`;
  return (
    <>
      <label htmlFor={textId} className="sr-only">
        {fragment.id} report text
      </label>
      <textarea
        id={textId}
        className="textarea-input"
        rows={3}
        value={fragment.text ?? ''}
        placeholder={placeholder}
        aria-invalid={hasInvalidText}
        aria-describedby={hasInvalidText ? 'fragment-hint-err' : undefined}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
      {hasInvalidText && errorMessage && (
        <span id="fragment-hint-err" className="sr-only">
          {errorMessage}
        </span>
      )}
    </>
  );
}

function mergeVoiceText(existing: string | undefined, spoken: string): string {
  const trimmed = existing?.trim() ?? '';
  return trimmed ? `${trimmed} ${spoken}` : spoken;
}

export function FragmentCard(props: FragmentCardProps) {
  const { fragment, language, voice } = props;
  const copy = UI_COPY[language];
  const handleToggleVoice = () => {
    voice.toggleRecording(fragment.id, language, (spoken) => {
      props.onUpdate(fragment.id, {
        kind: 'voice_transcript',
        text: mergeVoiceText(fragment.text, spoken),
      });
    });
  };

  return (
    <div
      id={`signal-panel-${fragment.id}`}
      role="tabpanel"
      aria-labelledby={`signal-tab-${fragment.id}`}
      className="fragment-card"
    >
      <FragmentToolbar
        fragmentId={fragment.id}
        kind={fragment.kind}
        language={language}
        canRemove={props.canRemove}
        onChangeKind={(kind) => {
          props.onUpdate(fragment.id, { kind });
        }}
        onRemove={() => {
          props.onRemove(fragment.id);
        }}
      />
      <FragmentTextarea
        fragment={fragment}
        placeholder={copy.fragmentPlaceholder}
        hasInvalidText={props.hasInvalidText}
        errorMessage={props.errorMessage}
        onChange={(text) => {
          props.onUpdate(fragment.id, { text });
        }}
      />
      <FragmentMediaControls
        fragmentId={fragment.id}
        language={language}
        voiceSupported={voice.supported}
        isListening={voice.listeningFragmentId === fragment.id}
        previewUrl={fragment.previewUrl}
        onToggleVoice={handleToggleVoice}
        onAttachPhoto={(payload) => {
          props.onUpdate(fragment.id, { kind: 'photo', ...payload });
        }}
      />
    </div>
  );
}
