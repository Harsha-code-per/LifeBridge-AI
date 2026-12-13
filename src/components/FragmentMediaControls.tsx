/**
 * @module components/FragmentMediaControls
 * Voice dictation and photo upload buttons plus safe photo thumbnail preview for a crisis fragment.
 */

import { Camera, FileAudio, Mic, MicOff, X } from 'lucide-react';
import { type ChangeEvent, useState } from 'react';
import { UI_COPY } from '../config/labels.js';
import { compressImageToBase64, encodeAudioFileToBase64 } from '../lib/image-resize.js';
import { logger } from '../lib/logger.js';
import type { SupportedLanguage } from '../types/crisis.js';

interface FragmentMediaControlsProps {
  fragmentId: string;
  language: SupportedLanguage;
  voiceSupported: boolean;
  hasVoiceError: boolean;
  isListening: boolean;
  previewUrl: string | undefined;
  mediaMimeType: string | undefined;
  hasMedia: boolean;
  onToggleVoice: () => void;
  onAttachPhoto: (payload: {
    mediaBase64: string;
    mediaMimeType: 'image/jpeg';
    previewUrl: string;
  }) => void;
  onAttachAudio: (payload: {
    mediaBase64: string;
    mediaMimeType: 'audio/webm' | 'audio/mp3' | 'audio/mpeg' | 'audio/wav' | 'audio/ogg';
  }) => void;
  onClearMedia: () => void;
  onClearVoiceError: () => void;
}

function MediaPreviewBanner({
  fragmentId,
  language,
  previewUrl,
  mediaMimeType,
  onClearMedia,
}: {
  fragmentId: string;
  language: SupportedLanguage;
  previewUrl: string | undefined;
  mediaMimeType: string | undefined;
  onClearMedia: () => void;
}) {
  const copy = UI_COPY[language];
  return (
    <div className="photo-preview">
      {previewUrl ? (
        <>
          <img src={previewUrl} alt={`${copy.photoAltPrefix} ${fragmentId}`} />
          <span>
            {fragmentId} {copy.photoReadyLabel}
          </span>
        </>
      ) : (
        <span>
          {fragmentId} {copy.audioReadyLabel} ({mediaMimeType})
        </span>
      )}
      <button
        type="button"
        className="btn-ghost-danger"
        aria-label={`${copy.removeAttachment} ${fragmentId}`}
        onClick={onClearMedia}
      >
        <X size={14} aria-hidden="true" />
        <span>{copy.removeAttachment}</span>
      </button>
    </div>
  );
}

function MediaButtonRow(props: {
  fragmentId: string;
  language: SupportedLanguage;
  voiceSupported: boolean;
  isListening: boolean;
  onToggleVoice: () => void;
  onSelectPhoto: (event: ChangeEvent<HTMLInputElement>) => void;
  onSelectAudio: (event: ChangeEvent<HTMLInputElement>) => void;
}) {
  const {
    fragmentId,
    language,
    voiceSupported,
    isListening,
    onToggleVoice,
    onSelectPhoto,
    onSelectAudio,
  } = props;
  const copy = UI_COPY[language];
  const MicIcon = isListening ? MicOff : Mic;
  return (
    <div className="fragment-actions">
      <button
        type="button"
        className="btn-secondary"
        aria-pressed={isListening}
        aria-describedby={!voiceSupported ? `voice-hint-${fragmentId}` : undefined}
        disabled={!voiceSupported}
        onClick={onToggleVoice}
      >
        <MicIcon size={16} aria-hidden="true" />
        {isListening ? copy.stopVoice : copy.recordVoice}
      </button>
      <label className="btn-secondary">
        <Camera size={16} aria-hidden="true" />
        {copy.attachPhoto}
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="sr-only"
          onChange={onSelectPhoto}
        />
      </label>
      <label className="btn-secondary">
        <FileAudio size={16} aria-hidden="true" />
        {copy.attachAudio}
        <input
          type="file"
          accept="audio/webm,audio/mp3,audio/mpeg,audio/wav,audio/ogg"
          className="sr-only"
          onChange={onSelectAudio}
        />
      </label>
    </div>
  );
}

async function handleFileAction(options: {
  event: ChangeEvent<HTMLInputElement>;
  action: (file: File) => Promise<void>;
  setMediaError: (err: string | null) => void;
  clearVoiceError: () => void;
  fallbackMsg: string;
}): Promise<void> {
  const file = options.event.target.files?.[0];
  options.event.target.value = '';
  if (!file) return;
  options.clearVoiceError();
  options.setMediaError(null);
  try {
    await options.action(file);
  } catch (error) {
    logger.warn('Media attachment encoding failed', { error: String(error) });
    options.setMediaError(error instanceof Error ? error.message : options.fallbackMsg);
  }
}

export function FragmentMediaControls(props: FragmentMediaControlsProps) {
  const copy = UI_COPY[props.language];
  const [mediaError, setMediaError] = useState<string | null>(null);
  const activeError = mediaError ?? (props.hasVoiceError ? copy.voiceError : null);

  return (
    <>
      <MediaButtonRow
        fragmentId={props.fragmentId}
        language={props.language}
        voiceSupported={props.voiceSupported}
        isListening={props.isListening}
        onToggleVoice={props.onToggleVoice}
        onSelectPhoto={(event) => {
          void handleFileAction({
            event,
            action: async (file) => {
              props.onAttachPhoto(await compressImageToBase64(file));
            },
            setMediaError,
            clearVoiceError: props.onClearVoiceError,
            fallbackMsg: 'Could not process image file.',
          });
        }}
        onSelectAudio={(event) => {
          void handleFileAction({
            event,
            action: async (file) => {
              props.onAttachAudio(await encodeAudioFileToBase64(file));
            },
            setMediaError,
            clearVoiceError: props.onClearVoiceError,
            fallbackMsg: 'Could not read audio clip.',
          });
        }}
      />
      {!props.voiceSupported && (
        <span id={`voice-hint-${props.fragmentId}`} className="sr-only">
          {copy.voiceUnsupported}
        </span>
      )}
      {activeError && (
        <div role="alert" className="error-summary">
          {activeError}
        </div>
      )}
      {props.hasMedia && (
        <MediaPreviewBanner
          fragmentId={props.fragmentId}
          language={props.language}
          previewUrl={props.previewUrl}
          mediaMimeType={props.mediaMimeType}
          onClearMedia={props.onClearMedia}
        />
      )}
    </>
  );
}
