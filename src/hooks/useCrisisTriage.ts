/**
 * @module hooks/useCrisisTriage
 * Client state hook managing multi-fragment Signal Dock tabs, responder context, validation, and /api/triage execution.
 */

import { useCallback, useRef, useState } from 'react';
import { MAX_FRAGMENTS } from '../config/limits.js';
import { CRISIS_PRESETS, type CrisisPreset } from '../config/presets.js';
import { triageRequestSchema } from '../features/crisis-triage/schemas.js';
import {
  type ClientFragment,
  type ClientFragmentPatch,
  type ValidationIssue,
  executeTriageSubmit,
  runLocalTriageFallback,
  stripClientPreviews,
} from '../lib/triage-client.js';
import type {
  ActionBridgeResult,
  CrisisCategory,
  SupportedLanguage,
  UserContext,
} from '../types/crisis.js';

export type { ClientFragment, ClientFragmentPatch, ValidationIssue };

const DEFAULT_PRESET = CRISIS_PRESETS[0];

function buildInitialContext(): UserContext {
  return DEFAULT_PRESET
    ? { ...DEFAULT_PRESET.context }
    : {
        role: 'bystander',
        mobility: 'standard',
        language: 'en',
        locationHint: '',
        peopleAffected: 1,
        vulnerablePresent: false,
      };
}

function buildDefaultResult(): ActionBridgeResult | null {
  return DEFAULT_PRESET
    ? runLocalTriageFallback({
        fragments: [...DEFAULT_PRESET.fragments],
        context: { ...DEFAULT_PRESET.context },
      })
    : null;
}

function getNextFragmentId(existing: readonly ClientFragment[]): string {
  const highestIndex = existing.reduce((max, item) => {
    const numericSuffix = Number.parseInt(item.id.replace(/\D+/g, ''), 10);
    return Number.isFinite(numericSuffix) && numericSuffix > max ? numericSuffix : max;
  }, 0);
  return `F${String(highestIndex + 1)}`;
}

function mergeFragmentPatch(item: ClientFragment, patch: ClientFragmentPatch): ClientFragment {
  const next: ClientFragment = { ...item, ...patch };
  if (patch.mediaBase64 === undefined && 'mediaBase64' in patch) delete next.mediaBase64;
  if (patch.mediaMimeType === undefined && 'mediaMimeType' in patch) delete next.mediaMimeType;
  if (patch.previewUrl === undefined && 'previewUrl' in patch) delete next.previewUrl;
  return next;
}

function appendBlankFragment(
  prev: readonly ClientFragment[],
  setActive: (id: string) => void,
): ClientFragment[] {
  if (prev.length >= MAX_FRAGMENTS) return [...prev];
  const nextId = getNextFragmentId(prev);
  setActive(nextId);
  return [...prev, { id: nextId, kind: 'unstructured_report', text: '' }];
}

function dropFragment(
  prev: readonly ClientFragment[],
  id: string,
  setActive: (updater: (curr: string) => string) => void,
): ClientFragment[] {
  const remaining = prev.length <= 1 ? [...prev] : prev.filter((item) => item.id !== id);
  setActive((curr) => (curr === id ? (remaining[0]?.id ?? 'F1') : curr));
  return remaining;
}

function useFragmentDock() {
  const [fragments, setFragments] = useState<ClientFragment[]>(() =>
    DEFAULT_PRESET ? DEFAULT_PRESET.fragments.map((f) => ({ ...f })) : [],
  );
  const [activeFragmentId, setActiveFragmentId] = useState<string>(
    DEFAULT_PRESET?.fragments[0]?.id ?? 'F1',
  );
  const addFragment = useCallback(() => {
    setFragments((prev) => appendBlankFragment(prev, setActiveFragmentId));
  }, []);
  const removeFragment = useCallback((id: string) => {
    setFragments((prev) => dropFragment(prev, id, setActiveFragmentId));
  }, []);
  const updateFragment = useCallback((id: string, patch: ClientFragmentPatch) => {
    setFragments((prev) =>
      prev.map((item) => (item.id === id ? mergeFragmentPatch(item, patch) : item)),
    );
  }, []);
  return {
    fragments,
    setFragments,
    activeFragmentId,
    setActiveFragmentId,
    addFragment,
    removeFragment,
    updateFragment,
  };
}

function useTriageOutcomeState() {
  const [context, setContext] = useState<UserContext>(buildInitialContext);
  const [activePreset, setActivePreset] = useState<CrisisCategory | null>(
    DEFAULT_PRESET?.id ?? null,
  );
  const [result, setResult] = useState<ActionBridgeResult | null>(buildDefaultResult);
  const [status, setStatus] = useState<'idle' | 'locking' | 'locked'>('locked');
  const [errors, setErrors] = useState<ValidationIssue[]>([]);
  const [serverError, setServerError] = useState<string | null>(null);
  return {
    context,
    setContext,
    activePreset,
    setActivePreset,
    result,
    setResult,
    status,
    setStatus,
    errors,
    setErrors,
    serverError,
    setServerError,
  };
}

function applyPresetSnapshot(
  preset: CrisisPreset,
  list: ReturnType<typeof useFragmentDock>,
  state: ReturnType<typeof useTriageOutcomeState>,
): { nextFragments: ClientFragment[]; nextContext: UserContext } {
  const nextFragments = preset.fragments.map((f) => ({ ...f }));
  const nextContext = { ...preset.context, language: state.context.language };
  state.setActivePreset(preset.id);
  list.setFragments(nextFragments);
  list.setActiveFragmentId(nextFragments[0]?.id ?? 'F1');
  state.setContext(nextContext);
  state.setResult(runLocalTriageFallback({ fragments: nextFragments, context: nextContext }));
  return { nextFragments, nextContext };
}

function applyLanguageSnapshot(
  language: SupportedLanguage,
  fragments: readonly ClientFragment[],
  state: ReturnType<typeof useTriageOutcomeState>,
): UserContext | null {
  const next = { ...state.context, language };
  state.setContext(next);
  const ok = triageRequestSchema.safeParse({
    fragments: stripClientPreviews(fragments),
    context: next,
  });
  if (!ok.success) {
    return null;
  }
  state.setResult(runLocalTriageFallback(ok.data));
  return next;
}

function dispatchSubmit(options: {
  seqRef: { current: number };
  state: ReturnType<typeof useTriageOutcomeState>;
  fragments: readonly ClientFragment[];
  context?: UserContext;
}): Promise<boolean> {
  const mySeq = ++options.seqRef.current;
  return executeTriageSubmit({
    ...options.state,
    fragments: options.fragments,
    context: options.context ?? options.state.context,
    isStale: () => options.seqRef.current !== mySeq,
  });
}

/** Manages crisis fragments, Signal Dock focus, context switching, and /api/triage requests. */
export function useCrisisTriage() {
  const list = useFragmentDock();
  const state = useTriageOutcomeState();
  const seqRef = useRef(0);

  const applyPreset = useCallback(
    (preset: CrisisPreset) => {
      const snap = applyPresetSnapshot(preset, list, state);
      void dispatchSubmit({
        seqRef,
        state,
        fragments: snap.nextFragments,
        context: snap.nextContext,
      });
    },
    [list, state],
  );

  const setLanguage = useCallback(
    (language: SupportedLanguage) => {
      const nextContext = applyLanguageSnapshot(language, list.fragments, state);
      if (nextContext)
        void dispatchSubmit({ seqRef, state, fragments: list.fragments, context: nextContext });
    },
    [list.fragments, state],
  );

  const submitTriage = useCallback(
    () => dispatchSubmit({ seqRef, state, fragments: list.fragments }),
    [list.fragments, state],
  );

  return { ...list, ...state, applyPreset, setLanguage, submitTriage };
}
