/**
 * @module lib/triage-client
 * Browser triage HTTP client with deterministic offline fallback when the server is unreachable.
 */

import { UI_COPY } from '../config/labels.js';
import {
  BODY_LIMIT_BYTES,
  DEFAULT_GEMINI_MODELS,
  DEFAULT_GEMINI_TIMEOUT_MS,
} from '../config/limits.js';
import { buildActionBridge } from '../features/action-bridge/planner.js';
import { assessCrisisDeterministically } from '../features/crisis-triage/engine.js';
import { triageRequestSchema } from '../features/crisis-triage/schemas.js';
import type {
  ActionBridgeResult,
  CrisisFragment,
  TriageRequest,
  UserContext,
} from '../types/crisis.js';
import { logger } from './logger.js';

export interface ClientFragment extends CrisisFragment {
  previewUrl?: string | undefined;
}

export type ClientFragmentPatch = Partial<
  Omit<ClientFragment, 'mediaBase64' | 'mediaMimeType' | 'previewUrl'>
> & {
  mediaBase64?: string | undefined;
  mediaMimeType?: CrisisFragment['mediaMimeType'] | undefined;
  previewUrl?: string | undefined;
};

export interface ValidationIssue {
  fieldId: string;
  message: string;
}

interface SubmitTriageOptions {
  fragments: readonly ClientFragment[];
  context: UserContext;
  isStale?: () => boolean;
  setErrors: (issues: ValidationIssue[]) => void;
  setServerError: (msg: string | null) => void;
  setStatus: (s: 'idle' | 'locking' | 'locked') => void;
  setResult: (res: ActionBridgeResult) => void;
}

/** Strips client-only image preview URLs before sending fragments to the server schema. */
export function stripClientPreviews(fragments: readonly ClientFragment[]): CrisisFragment[] {
  return fragments.map(({ previewUrl: _p, ...rest }) => rest);
}

/** Computes a local deterministic Action Bridge when the server is unreachable or during instant preset switches. */
export function runLocalTriageFallback(payload: TriageRequest): ActionBridgeResult {
  const baseline = assessCrisisDeterministically(payload);
  return buildActionBridge(payload, baseline, {
    insight: null,
    modelUsed: null,
    cached: false,
  });
}

const REQUIRED_BRIDGE_FIELDS = [
  'category',
  'priority',
  'severityScore',
  'situationBrief',
  'actionSteps',
  'resources',
  'provenance',
] as const;

function isActionBridgeResult(value: unknown): value is ActionBridgeResult {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  return REQUIRED_BRIDGE_FIELDS.every((key) => key in value);
}

async function fetchTriageResult(payload: TriageRequest): Promise<ActionBridgeResult> {
  const response = await fetch('/api/triage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(
      DEFAULT_GEMINI_TIMEOUT_MS * Math.max(1, DEFAULT_GEMINI_MODELS.length) + 5_000,
    ),
  });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as {
      error?: { message?: string };
    } | null;
    throw new Error(body?.error?.message ?? `Server responded with ${String(response.status)}`);
  }
  const parsed: unknown = await response.json();
  if (!isActionBridgeResult(parsed)) {
    throw new Error('Unexpected response format from triage service');
  }
  return parsed;
}

function applySubmitFailure(
  error: unknown,
  payload: TriageRequest,
  options: SubmitTriageOptions,
): void {
  if (options.isStale?.()) {
    return;
  }
  const suffix = UI_COPY[payload.context.language].offlineRulesSuffix;
  options.setResult(runLocalTriageFallback(payload));
  options.setServerError(error instanceof Error ? `${error.message} ${suffix}` : null);
}

function validateSubmitPayload(options: SubmitTriageOptions): TriageRequest | null {
  const parsed = triageRequestSchema.safeParse({
    fragments: stripClientPreviews(options.fragments),
    context: options.context,
  });
  const firstId = options.fragments[0]?.id ?? 'F1';
  if (!parsed.success) {
    options.setErrors(
      parsed.error.issues.map((i) => ({ fieldId: `fragment-text-${firstId}`, message: i.message })),
    );
    return null;
  }
  if (JSON.stringify(parsed.data).length > BODY_LIMIT_BYTES) {
    options.setErrors([
      {
        fieldId: `fragment-text-${firstId}`,
        message: UI_COPY[parsed.data.context.language].payloadTooLargeClient,
      },
    ]);
    return null;
  }
  return parsed.data;
}

/** Validates input fragments/context and posts to /api/triage with transparent offline fallback. */
export async function executeTriageSubmit(options: SubmitTriageOptions): Promise<boolean> {
  const payload = validateSubmitPayload(options);
  if (!payload) return false;
  const staleCheck = options.isStale ?? (() => false);
  options.setErrors([]);
  options.setServerError(null);
  options.setStatus('locking');
  try {
    const live = await fetchTriageResult(payload);
    if (!staleCheck()) options.setResult(live);
  } catch (error) {
    logger.warn('Falling back to deterministic triage after API error', { error: String(error) });
    applySubmitFailure(error, payload, options);
  }
  if (!staleCheck()) options.setStatus('locked');
  return true;
}
