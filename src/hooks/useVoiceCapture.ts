/**
 * @module hooks/useVoiceCapture
 * Browser SpeechRecognition hook supporting English (en-IN), Hindi (hi-IN), and Kannada (kn-IN).
 */

import { useCallback, useRef, useState } from 'react';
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
  recognition.onerror = options.onStop;
  recognition.onend = options.onStop;
  recognition.start();
  return recognition;
}

export interface VoiceCaptureState {
  supported: boolean;
  listeningFragmentId: string | null;
  toggleRecording: (
    fragmentId: string,
    language: SupportedLanguage,
    onTranscript: (text: string) => void,
  ) => void;
}

/** Provides one-tap live voice dictation into any crisis fragment card. */
export function useVoiceCapture(): VoiceCaptureState {
  const [listeningFragmentId, setListeningFragmentId] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const supported = getSpeechConstructor() !== null;

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    recognitionRef.current = null;
    setListeningFragmentId(null);
  }, []);

  const toggleRecording = useCallback(
    (fragmentId: string, language: SupportedLanguage, onTranscript: (text: string) => void) => {
      if (listeningFragmentId === fragmentId) {
        stop();
        return;
      }
      stop();
      const Ctor = getSpeechConstructor();
      if (!Ctor) {
        return;
      }
      setListeningFragmentId(fragmentId);
      recognitionRef.current = startSpeechSession({
        Ctor,
        language,
        onTranscript,
        onStop: () => {
          setListeningFragmentId(null);
        },
      });
    },
    [listeningFragmentId, stop],
  );

  return { supported, listeningFragmentId, toggleRecording };
}
