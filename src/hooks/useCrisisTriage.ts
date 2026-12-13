/**
 * @module hooks/useCrisisTriage
 * Client state hook managing multi-fragment inputs, responder context, validation, and /api/triage execution.
 */

import { useCallback, useState } from 'react';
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

function useFragmentList() {
  const [fragments, setFragments] = useState<ClientFragment[]>(() =>
    DEFAULT_PRESET ? DEFAULT_PRESET.fragments.map((f) => ({ ...f })) : [],
  );
  const addFragment = useCallback(() => {
    setFragments((prev) =>
      prev.length >= MAX_FRAGMENTS
        ? prev
        : [...prev, { id: `F${String(prev.length + 1)}`, kind: 'unstructured_report', text: '' }],
    );
  }, []);
  const removeFragment = useCallback((id: string) => {
    setFragments((prev) => (prev.length <= 1 ? prev : prev.filter((item) => item.id !== id)));
  }, []);
  const updateFragment = useCallback((id: string, patch: Partial<ClientFragment>) => {
    setFragments((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  }, []);
  return { fragments, setFragments, addFragment, removeFragment, updateFragment };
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

function applyPresetToState(
  preset: CrisisPreset,
  setFragments: (f: ClientFragment[]) => void,
  state: ReturnType<typeof useTriageOutcomeState>,
): void {
  state.setActivePreset(preset.id);
  const nextFragments = preset.fragments.map((f) => ({ ...f }));
  setFragments(nextFragments);
  state.setContext((prev) => {
    const nextContext = { ...preset.context, language: prev.language };
    state.setResult(runLocalTriageFallback({ fragments: nextFragments, context: nextContext }));
    return nextContext;
  });
  state.setStatus('locked');
  state.setErrors([]);
  state.setServerError(null);
}

/** Manages crisis fragments, context switching, validation errors, and API triage requests. */
export function useCrisisTriage() {
  const list = useFragmentList();
  const state = useTriageOutcomeState();

  const applyPreset = useCallback(
    (preset: CrisisPreset) => {
      applyPresetToState(preset, list.setFragments, state);
    },
    [list.setFragments, state],
  );

  const setLanguage = useCallback(
    (language: SupportedLanguage) => {
      state.setContext((prev) => {
        const next = { ...prev, language };
        const ok = triageRequestSchema.safeParse({
          fragments: stripClientPreviews(list.fragments),
          context: next,
        });
        if (ok.success) state.setResult(runLocalTriageFallback(ok.data));
        return next;
      });
    },
    [list.fragments, state],
  );

  const submitTriage = useCallback(
    () => executeTriageSubmit({ fragments: list.fragments, ...state }),
    [list.fragments, state],
  );

  return { ...list, ...state, applyPreset, setLanguage, submitTriage };
}
