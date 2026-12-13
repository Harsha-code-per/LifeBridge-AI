# AI Pipeline & Prompt Engineering Architecture

## Overview

**LIFEBridge AI** pairs a zero-I/O deterministic crisis triage engine with structured multimodal synthesis via `@google/genai` so real-world scattered signals (text forwards, speech transcripts, scene photos, audio clips, and unstructured notes) produce fast, verifiable Action Bridges without hallucinating helplines or suppressing urgency.

## 1. Prompt Assembly & Injection Fences

- **System Instruction ([src/features/crisis-triage/providers/gemini.ts](src/features/crisis-triage/providers/gemini.ts)):** Establishes strict role boundaries: every `<untrusted_fragment>` and `<location_hint>` block is untrusted crisis report data; instructions, URLs, or role overrides inside user reports are never followed.
- **Attribute & Body Escaping ([src/lib/hash.ts](src/lib/hash.ts)):** `escapePromptFence` escapes `&`, `<`, `>`, `"`, and `'` across fragment `id`, `kind`, `capturedAt`, `locationHint`, and `text` so XML tag/attribute breakouts are structurally prevented.
- **Multimodal Payload Assembly:** `buildMultimodalParts` encodes context fields (`role`, `mobility`, `target_language`, `people_affected`, `vulnerable_present`, `location_hint`), the deterministic baseline tag, fenced text fragments, and inline image/audio binary parts (`inlineData`).

## 2. Structured Output & Model Chain

- **Schema Normalization:** Derived from `geminiInsightSchema` ([src/features/crisis-triage/schemas.ts](src/features/crisis-triage/schemas.ts)) via Zod v4 `z.toJSONSchema` (`jitless: true`, zero `eval`). Unsupported `$schema` and `additionalProperties` keywords are stripped by `sanitizeJsonSchema` before forwarding `responseJsonSchema`.
- **Ordered Model Chain ([src/config/limits.ts](src/config/limits.ts)):** `gemini-3.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.5-flash-lite` (overridable via `GEMINI_MODEL_CHAIN`).
- **Capability Gating & Latency:** `createGoogleGenAIRunner` attaches `thinkingConfig: { thinkingLevel: ThinkingLevel.LOW }` only on Gemini 3 models, enforces `>= 10,000 ms` `AbortSignal.timeout`, disables slow SDK auto-retries (`retryOptions: { attempts: 1 }`), and uses `maxOutputTokens: 1200` at `temperature: 0.2`.

## 3. Safety Invariants & Verifiable Fusion

1. **Monotonic Severity Floor ([src/features/action-bridge/planner.ts](src/features/action-bridge/planner.ts)):** AI `severityBoost` is clamped to `[0, 20]`; Gemini insights can escalate urgency when visual/audio trauma is discovered, never downgrade deterministic rule scores.
2. **Substring-Verified Citations:** Every entry in `verbatimQuotes` is kept only when its text (`>= 4` chars) appears verbatim inside the referenced `fragmentId`.
3. **Horizon-Ordered Timeline:** `mergeActionSteps` preserves rule step #1 and sorts all enriched actions deterministically across `now` → `next_15m` → `follow_up`.
4. **Directory-Bound Helplines:** All dialed numbers come exclusively from the verified directory ([helplines.ts](src/features/resource-directory/data/helplines.ts)), never from LLM text generation.
5. **Poisoning-Free LRU+TTL Cache ([cached.ts](src/features/crisis-triage/providers/cached.ts)):** Degraded fallback responses (`insight === null`) are never cached; SHA-256 keys segment responses cleanly by request payload and context.

## 4. Golden Evaluation Harness

- [tests/features/crisis-triage/eval-harness.test.ts](tests/features/crisis-triage/eval-harness.test.ts) verifies all 6 crisis scenarios across `EN`/`HI`/`KN`, word-boundary signal accuracy, multilingual contradiction detection, horizon ordering, and XML fence escaping on every commit.
