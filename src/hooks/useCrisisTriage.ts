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

export type { ClientFragment, ValidationIssue };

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

function useFragmentDock() {
  const [fragments, setFragments] = useState<ClientFragment[]>(() =>
    DEFAULT_PRESET ? DEFAULT_PRESET.fragments.map((f) => ({ ...f })) : [],
  );
  const [activeFragmentId, setActiveFragmentId] = useState<string>(
    DEFAULT_PRESET?.fragments[0]?.id ?? 'F1',
  );
  const addFragment = useCallback(() => {
    setFragments((prev) => {
      if (prev.length >= MAX_FRAGMENTS) return prev;
      const nextId = `F${String(prev.length + 1)}`;
      setActiveFragmentId(nextId);
      return [...prev, { id: nextId, kind: 'unstructured_report', text: '' }];
    });
  }, []);
  const removeFragment = useCallback((id: string) => {
    setFragments((prev) => {
      const remaining = prev.length <= 1 ? prev : prev.filter((item) => item.id !== id);
      setActiveFragmentId((curr) => (curr === id ? (remaining[0]?.id ?? 'F1') : curr));
      return remaining;
    });
  }, []);
  const updateFragment = useCallback((id: string, patch: Partial<ClientFragment>) => {
    setFragments((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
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
): void {
  const next = { ...state.context, language };
  state.setContext(next);
  const ok = triageRequestSchema.safeParse({
    fragments: stripClientPreviews(fragments),
    context: next,
  });
  if (ok.success) state.setResult(runLocalTriageFallback(ok.data));
}

/** Manages crisis fragments, Signal Dock focus, context switching, and /api/triage requests. */
export function useCrisisTriage() {
  const list = useFragmentDock();
  const state = useTriageOutcomeState();
  const seqRef = useRef(0);

  const applyPreset = useCallback(
    (preset: CrisisPreset) => {
      const snap = applyPresetSnapshot(preset, list, state);
      const mySeq = ++seqRef.current;
      void executeTriageSubmit({
        ...state,
        fragments: snap.nextFragments,
        context: snap.nextContext,
        isStale: () => seqRef.current !== mySeq,
      });
    },
    [list, state],
  );

  const setLanguage = useCallback(
    (language: SupportedLanguage) => {
      seqRef.current += 1;
      applyLanguageSnapshot(language, list.fragments, state);
    },
    [list.fragments, state],
  );

  const submitTriage = useCallback(() => {
    const mySeq = ++seqRef.current;
    return executeTriageSubmit({
      ...state,
      fragments: list.fragments,
      isStale: () => seqRef.current !== mySeq,
    });
  }, [list.fragments, state]);

  return { ...list, ...state, applyPreset, setLanguage, submitTriage };
}
