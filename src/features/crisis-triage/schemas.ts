/**
 * @module features/crisis-triage/schemas
 * Single Zod v4 schema contract shared by client validation, API routes, deterministic engine, and Gemini structured output.
 * Configured in jitless mode so runtime schema checks never invoke eval under strict CSP.
 */

import { z } from 'zod';
import {
  MAX_AUDIO_BASE64_LENGTH,
  MAX_FRAGMENTS,
  MAX_FRAGMENT_TEXT_LENGTH,
  MAX_IMAGE_BASE64_LENGTH,
  MAX_LOCATION_HINT_LENGTH,
} from '../../config/limits.js';

z.config({ jitless: true });

export const crisisCategorySchema = z.enum([
  'road_accident',
  'flood',
  'medical_emergency',
  'missing_person',
  'food_shortage',
  'public_safety',
]);

export const fragmentKindSchema = z.enum([
  'text_message',
  'voice_transcript',
  'photo',
  'unstructured_report',
]);

const allowedMediaMimeSchema = z.enum([
  'image/jpeg',
  'image/png',
  'image/webp',
  'audio/webm',
  'audio/mp3',
  'audio/mpeg',
  'audio/wav',
  'audio/ogg',
]);

export const userRoleSchema = z.enum(['bystander', 'family', 'volunteer', 'dispatcher']);
export const mobilitySchema = z.enum([
  'standard',
  'on_foot',
  'vehicle',
  'trapped',
  'low_bandwidth',
]);
export const languageSchema = z.enum(['en', 'hi', 'kn']);
export const priorityLevelSchema = z.enum(['P0', 'P1', 'P2', 'P3']);
export const actionHorizonSchema = z.enum(['now', 'next_15m', 'follow_up']);

function hasValidAttachmentContent(fragment: {
  text?: string | undefined;
  mediaBase64?: string | undefined;
  mediaMimeType?: string | undefined;
}): boolean {
  return (
    Boolean(fragment.text && fragment.text.length > 0) ||
    Boolean(fragment.mediaBase64 && fragment.mediaMimeType)
  );
}

function isAudioOversized(
  mediaMimeType: string | undefined,
  mediaBase64: string | undefined,
): boolean {
  return Boolean(
    mediaMimeType?.startsWith('audio/') &&
    mediaBase64 &&
    mediaBase64.length > MAX_AUDIO_BASE64_LENGTH,
  );
}

function validateFragmentMedia(
  fragment: {
    text?: string | undefined;
    mediaBase64?: string | undefined;
    mediaMimeType?: string | undefined;
  },
  ctx: z.RefinementCtx,
): void {
  if (!hasValidAttachmentContent(fragment)) {
    ctx.addIssue({
      code: 'custom',
      message: 'Each fragment must include text or a supported photo/audio attachment.',
    });
  }
  if (fragment.mediaBase64 && !fragment.mediaMimeType) {
    ctx.addIssue({
      code: 'custom',
      message: 'Media MIME type is required when mediaBase64 is provided.',
    });
  }
  if (isAudioOversized(fragment.mediaMimeType, fragment.mediaBase64)) {
    ctx.addIssue({ code: 'custom', message: 'Audio payload exceeds maximum allowed size.' });
  }
}

export const crisisFragmentSchema = z
  .object({
    id: z.string().trim().min(1).max(24),
    kind: fragmentKindSchema,
    text: z.string().trim().max(MAX_FRAGMENT_TEXT_LENGTH).optional(),
    mediaBase64: z.string().trim().max(MAX_IMAGE_BASE64_LENGTH).optional(),
    mediaMimeType: allowedMediaMimeSchema.optional(),
    capturedAt: z.string().trim().max(40).optional(),
  })
  .superRefine(validateFragmentMedia);

export const userContextSchema = z.object({
  role: userRoleSchema.default('bystander'),
  mobility: mobilitySchema.default('standard'),
  language: languageSchema.default('en'),
  locationHint: z.string().trim().max(MAX_LOCATION_HINT_LENGTH).optional().default(''),
  peopleAffected: z.coerce.number().int().min(1).max(500).default(1),
  vulnerablePresent: z.boolean().default(false),
});

export const triageRequestSchema = z.object({
  fragments: z.array(crisisFragmentSchema).min(1).max(MAX_FRAGMENTS),
  context: userContextSchema,
});

/**
 * Response schema passed to Gemini structured JSON generation.
 * Intentionally omits maxLength/maxItems so Gemini never rejects or truncates schema validation;
 * lengths are normalized in TypeScript after parsing.
 */
export const geminiInsightSchema = z.object({
  detectedCategory: crisisCategorySchema,
  severityBoost: z.number(),
  headline: z.string(),
  who: z.string(),
  where: z.string(),
  when: z.string(),
  summary: z.string(),
  extractedTranscriptOrVisualFacts: z.array(z.string()),
  verbatimQuotes: z.array(
    z.object({
      fragmentId: z.string(),
      quote: z.string(),
    }),
  ),
  missingQuestions: z.array(
    z.object({
      question: z.string(),
      whyItMatters: z.string(),
    }),
  ),
  contradictions: z.array(z.string()),
  enrichedSteps: z.array(
    z.object({
      horizon: actionHorizonSchema,
      title: z.string(),
      instruction: z.string(),
      reason: z.string(),
    }),
  ),
});
