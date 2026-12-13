/**
 * @module hooks/useVoiceCapture
 * Browser SpeechRecognition hook supporting English (en-IN), Hindi (hi-IN), and Kannada (kn-IN).
 */

import { useCallback, useRef, useState } from 'react';
import { logger } from '../lib/logger.js';
import type { SupportedLanguage } from '../types/crisis.js';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  readonly isFinal: boolean;
  [index: number]: SpeechRecognitionAlternativeLike | undefined;
}

interface SpeechRecognitionEventLike {
  readonly results: ArrayLike<SpeechRecognitionResultLike | undefined>;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

const SPEECH_LOCALE_MAP: Record<SupportedLanguage, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  kn: 'kn-IN',
};

function getSpeechConstructor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') {
    return null;
  }
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

function collectFinalTranscript(event: SpeechRecognitionEventLike): string {
  const chunks: string[] = [];
  for (const item of Array.from(event.results)) {
    const text = item?.[0]?.transcript.trim();
    if (item?.isFinal && text) {
      chunks.push(text);
    }
  }
  return chunks.join(' ');
}

function startSpeechSession(options: {
  Ctor: SpeechRecognitionCtor;
  language: SupportedLanguage;
  onTranscript: (text: string) => void;
  onError: () => void;
  onStop: () => void;
}): SpeechRecognitionLike {
  const recognition = new options.Ctor();
  recognition.lang = SPEECH_LOCALE_MAP[options.language];
  recognition.continuous = true;
  recognition.interimResults = false;
  recognition.onresult = (event) => {
    const text = collectFinalTranscript(event);
    if (text) {
      options.onTranscript(text);
    }
  };
  recognition.onerror = () => {
    options.onError();
    options.onStop();
  };
  recognition.onend = options.onStop;
  recognition.start();
  return recognition;
}

export interface VoiceCaptureState {
  supported: boolean;
  listeningFragmentId: string | null;
  hasVoiceError: boolean;
  clearVoiceError: () => void;
  toggleRecording: (
    fragmentId: string,
    language: SupportedLanguage,
    onTranscript: (text: string) => void,
  ) => void;
}

function attemptStartRecognition(options: {
  fragmentId: string;
  language: SupportedLanguage;
  onTranscript: (text: string) => void;
  setListening: (id: string | null) => void;
  setError: (val: boolean) => void;
}): SpeechRecognitionLike | null {
  const Ctor = getSpeechConstructor();
  if (!Ctor) return null;
  options.setListening(options.fragmentId);
  try {
    return startSpeechSession({
      Ctor,
      language: options.language,
      onTranscript: options.onTranscript,
      onError: () => {
        options.setError(true);
      },
      onStop: () => {
        options.setListening(null);
      },
    });
  } catch (error) {
    logger.warn('Speech recognition startup failed', { error: String(error) });
    options.setError(true);
    options.setListening(null);
    return null;
  }
}

/** Provides one-tap live voice dictation into any crisis fragment card. */
export function useVoiceCapture(): VoiceCaptureState {
  const [listeningFragmentId, setListeningFragmentId] = useState<string | null>(null);
  const [hasVoiceError, setHasVoiceError] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const supported = getSpeechConstructor() !== null;

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListeningFragmentId(null);
  }, []);

  const clearVoiceError = useCallback(() => {
    setHasVoiceError(false);
  }, []);

  const toggleRecording = useCallback(
    (fragmentId: string, language: SupportedLanguage, onTranscript: (text: string) => void) => {
      if (listeningFragmentId === fragmentId) {
        stop();
        return;
      }
      stop();
      setHasVoiceError(false);
      recognitionRef.current = attemptStartRecognition({
        fragmentId,
        language,
        onTranscript,
        setListening: setListeningFragmentId,
        setError: setHasVoiceError,
      });
    },
    [listeningFragmentId, stop],
  );

  return { supported, listeningFragmentId, hasVoiceError, clearVoiceError, toggleRecording };
}
