/**
 * @module lib/image-resize
 * Client-side image downscaling and EXIF stripping via Canvas before encoding to base64.
 * Protects privacy (strips GPS EXIF tags) and keeps payloads compact for free-tier serverless limits.
 */

import {
  IMAGE_JPEG_QUALITY,
  IMAGE_MAX_DIMENSION,
  MAX_AUDIO_BASE64_LENGTH,
} from '../config/limits.js';

type SupportedAudioMime = 'audio/webm' | 'audio/mp3' | 'audio/mpeg' | 'audio/wav' | 'audio/ogg';

const ALLOWED_AUDIO_MIMES: readonly SupportedAudioMime[] = [
  'audio/webm',
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
];

interface EncodedImage {
  mediaBase64: string;
  mediaMimeType: 'image/jpeg';
  previewUrl: string;
}

interface EncodedAudio {
  mediaBase64: string;
  mediaMimeType: SupportedAudioMime;
}

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const element = new Image();
    element.onload = () => {
      resolve(element);
    };
    element.onerror = () => {
      reject(new Error('Could not decode attached image'));
    };
    element.src = objectUrl;
  });
}

/** Resizes a user-selected image file to <= 960px JPEG and returns raw base64 without data URL header. */
export async function compressImageToBase64(file: File): Promise<EncodedImage> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    const scale = Math.min(1, IMAGE_MAX_DIMENSION / Math.max(img.width, img.height, 1));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('Canvas 2D context unavailable');
    }
    ctx.drawImage(img, 0, 0, width, height);
    const dataUrl = canvas.toDataURL('image/jpeg', IMAGE_JPEG_QUALITY);
    const base64 = dataUrl.split(',')[1] ?? '';
    return {
      mediaBase64: base64,
      mediaMimeType: 'image/jpeg',
      previewUrl: dataUrl,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

function normalizeAudioMime(rawType: string): SupportedAudioMime {
  const baseMime = rawType.split(';')[0]?.trim().toLowerCase() ?? '';
  const match = ALLOWED_AUDIO_MIMES.find((mime) => mime === baseMime);
  if (!match) {
    throw new Error('Unsupported audio format. Use MP3, WAV, OGG, or WebM.');
  }
  return match;
}

/** Encodes a short voice clip into raw base64 validated against MAX_AUDIO_BASE64_LENGTH. */
export async function encodeAudioFileToBase64(file: File): Promise<EncodedAudio> {
  const mediaMimeType = normalizeAudioMime(file.type);
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  const mediaBase64 = btoa(binary);
  if (mediaBase64.length > MAX_AUDIO_BASE64_LENGTH) {
    throw new Error('Audio clip exceeds 525 KB upload limit — please upload a shorter clip.');
  }
  return { mediaBase64, mediaMimeType };
}
