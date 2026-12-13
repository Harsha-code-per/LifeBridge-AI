/**
 * @module components/FragmentCard
 * Individual scattered crisis fragment editor composing FragmentToolbar and FragmentMediaControls.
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

export function FragmentCard({
  fragment,
  language,
  canRemove,
  hasInvalidText,
  errorMessage,
  voice,
  onRemove,
  onUpdate,
}: FragmentCardProps) {
  const copy = UI_COPY[language];
  const handleToggleVoice = () => {
    voice.toggleRecording(fragment.id, language, (spoken) => {
      const existing = fragment.text?.trim() ?? '';
      onUpdate(fragment.id, {
        kind: 'voice_transcript',
        text: existing ? `${existing} ${spoken}` : spoken,
      });
    });
  };

  return (
    <div className="fragment-card">
      <FragmentToolbar
        fragmentId={fragment.id}
        kind={fragment.kind}
        language={language}
        canRemove={canRemove}
        onChangeKind={(kind) => {
          onUpdate(fragment.id, { kind });
        }}
        onRemove={() => {
          onRemove(fragment.id);
        }}
      />
      <FragmentTextarea
        fragment={fragment}
        placeholder={copy.fragmentPlaceholder}
        hasInvalidText={hasInvalidText}
        errorMessage={errorMessage}
        onChange={(text) => {
          onUpdate(fragment.id, { text });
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
          onUpdate(fragment.id, { kind: 'photo', ...payload });
        }}
      />
    </div>
  );
}
