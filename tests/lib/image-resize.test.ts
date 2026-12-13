import { afterEach, describe, expect, it, vi } from 'vitest';
import { compressImageToBase64, encodeAudioFileToBase64 } from '../../src/lib/image-resize.js';

describe('compressImageToBase64', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('scales image via canvas, strips EXIF, and outputs JPEG base64', async () => {
    Object.defineProperty(URL, 'createObjectURL', {
      value: vi.fn(() => 'blob:mock'),
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      value: vi.fn(() => undefined),
      configurable: true,
    });

    class MockImage {
      width = 1920;
      height = 1080;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_v: string) {
        queueMicrotask(() => {
          this.onload?.();
        });
      }
    }
    vi.stubGlobal('Image', MockImage);

    const drawImage = vi.fn();
    vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
      if (tag === 'canvas') {
        return {
          width: 0,
          height: 0,
          getContext: () => ({ drawImage }),
          toDataURL: () => 'data:image/jpeg;base64,ZmFrZUJhc2U2NA==',
        } as unknown as HTMLCanvasElement;
      }
      return document.createElement(tag);
    });

    const file = new File(['abc'], 'scene.jpg', { type: 'image/jpeg' });
    const encoded = await compressImageToBase64(file);
    expect(drawImage).toHaveBeenCalledTimes(1);
    expect(encoded.mediaMimeType).toBe('image/jpeg');
    expect(encoded.mediaBase64).toBe('ZmFrZUJhc2U2NA==');
  });

  it('rejects unreadable image files while still revoking object URLs', async () => {
    const revokeSpy = vi.fn();
    Object.defineProperty(URL, 'createObjectURL', {
      value: vi.fn(() => 'blob:bad'),
      configurable: true,
    });
    Object.defineProperty(URL, 'revokeObjectURL', { value: revokeSpy, configurable: true });
    class FailingImage {
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_v: string) {
        queueMicrotask(() => {
          this.onerror?.();
        });
      }
    }
    vi.stubGlobal('Image', FailingImage);

    await expect(
      compressImageToBase64(new File(['bad'], 'bad.jpg', { type: 'image/jpeg' })),
    ).rejects.toThrow('Could not decode attached image');
    expect(revokeSpy).toHaveBeenCalledWith('blob:bad');
  });

  it('encodes supported audio clips to base64 and rejects unsupported MIME types', async () => {
    const audioFile = {
      type: 'audio/mp3; codecs=mp3',
      arrayBuffer: () => Promise.resolve(new Uint8Array([72, 105]).buffer),
    } as unknown as File;
    const encoded = await encodeAudioFileToBase64(audioFile);
    expect(encoded.mediaMimeType).toBe('audio/mp3');
    expect(encoded.mediaBase64).toBe('SGk=');

    const unsupported = {
      type: 'video/mp4',
      arrayBuffer: () => Promise.resolve(new ArrayBuffer(4)),
    } as unknown as File;
    await expect(encodeAudioFileToBase64(unsupported)).rejects.toThrow('Unsupported audio format');
  });
});
