import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { useVoiceCapture } from '../../src/hooks/useVoiceCapture.js';

interface MockInstance {
  onresult: ((e: unknown) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

describe('useVoiceCapture', () => {
  afterEach(() => {
    delete (window as unknown as { SpeechRecognition?: unknown }).SpeechRecognition;
    vi.restoreAllMocks();
  });

  it('captures final speech transcripts and toggles recording cleanly', () => {
    let instance: MockInstance | null = null;

    function MockSpeechRecognition() {
      const created: MockInstance = {
        onresult: null,
        onend: null,
        start: vi.fn(),
        stop: vi.fn(),
      };
      instance = created;
      return created;
    }

    (window as unknown as { SpeechRecognition: unknown }).SpeechRecognition = MockSpeechRecognition;
    const onTranscript = vi.fn();
    const { result } = renderHook(() => useVoiceCapture());
    expect(result.current.supported).toBe(true);

    act(() => {
      result.current.toggleRecording('F1', 'hi', onTranscript);
    });
    expect(result.current.listeningFragmentId).toBe('F1');

    act(() => {
      instance?.onresult?.({
        results: [{ isFinal: true, 0: { transcript: '  बाढ़ का पानी बढ़ रहा है  ' } }],
      });
    });
    expect(onTranscript).toHaveBeenCalledWith('बाढ़ का पानी बढ़ रहा है');

    act(() => {
      result.current.toggleRecording('F1', 'hi', onTranscript);
    });
    expect(result.current.listeningFragmentId).toBeNull();
  });
});
