/**
 * @module components/FragmentMediaControls
 * Voice dictation and photo upload buttons plus safe photo thumbnail preview for a crisis fragment.
 */

import { Camera, Mic, MicOff } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { UI_COPY } from '../config/labels.js';
import { compressImageToBase64 } from '../lib/image-resize.js';
import type { SupportedLanguage } from '../types/crisis.js';

interface FragmentMediaControlsProps {
  fragmentId: string;
  language: SupportedLanguage;
  voiceSupported: boolean;
  isListening: boolean;
  previewUrl: string | undefined;
  onToggleVoice: () => void;
  onAttachPhoto: (payload: {
    mediaBase64: string;
    mediaMimeType: 'image/jpeg';
    previewUrl: string;
  }) => void;
}

export function FragmentMediaControls({
  fragmentId,
  language,
  voiceSupported,
  isListening,
  previewUrl,
  onToggleVoice,
  onAttachPhoto,
}: FragmentMediaControlsProps) {
  const copy = UI_COPY[language];

  const handlePhotoSelect = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    onAttachPhoto(await compressImageToBase64(file));
  };

  return (
    <>
      <div className="fragment-actions">
        <button
          type="button"
          className="btn-secondary"
          aria-pressed={isListening}
          disabled={!voiceSupported}
          title={voiceSupported ? copy.recordVoice : copy.voiceUnsupported}
          onClick={onToggleVoice}
        >
          {isListening ? (
            <MicOff size={16} aria-hidden="true" />
          ) : (
            <Mic size={16} aria-hidden="true" />
          )}
          {isListening ? copy.stopVoice : copy.recordVoice}
        </button>

        <label className="btn-secondary">
          <Camera size={16} aria-hidden="true" />
          {copy.attachPhoto}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              void handlePhotoSelect(event);
            }}
          />
        </label>
      </div>

      {previewUrl && (
        <div className="photo-preview">
          <img src={previewUrl} alt={`Attached scene evidence for ${fragmentId}`} />
          <span>{fragmentId} photo ready for Gemini vision</span>
        </div>
      )}
    </>
  );
}
