# Testing & Quality Verification

## Commands

```bash
npm run test:coverage   # Unit, HTTP, hook, and React Testing Library suites with v8 coverage
npm run test:e2e        # Playwright + @axe-core/playwright against production server (Desktop + Pixel 7)
```

## Test Suite Inventory

| Test File                                                                                              | What It Proves                                                                                                                                                                                                                                 |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [tests/features/crisis-triage/engine.test.ts](tests/features/crisis-triage/engine.test.ts)             | All 6 emergency strategy classifications, P0–P3 severity boundaries, missing-fact detection in EN/HI/KN, cross-fragment contradiction detection, and benign low-context handling                                                               |
| [tests/features/crisis-triage/eval-harness.test.ts](tests/features/crisis-triage/eval-harness.test.ts) | Golden scenario evaluation across EN/HI/KN, word-boundary signal accuracy, multilingual contradictions, horizon ordering, and prompt-injection XML escaping tests                                                                              |
| [tests/features/crisis-triage/gemini.test.ts](tests/features/crisis-triage/gemini.test.ts)             | XML prompt fencing, multimodal `inlineData` attachment, all user context fields, `createGoogleGenAIRunner` model gating (`gemini-3*` vs `gemini-2.5*`), fallback chain, LRU cache skip on degraded AI responses                                |
| [tests/features/action-bridge/planner.test.ts](tests/features/action-bridge/planner.test.ts)           | Monotonic severity invariant (AI cannot downgrade engine severity), verbatim quote verification, role/language-aware resource matching, localized handoff summary formatting                                                                   |
| [tests/lib/cache.test.ts](tests/lib/cache.test.ts)                                                     | O(1) LRU eviction order, TTL expiration, `AppError` normalization, `loadEnv` config validation, `executeTriageSubmit` HTTP error and response-shape guards                                                                                     |
| [tests/lib/image-resize.test.ts](tests/lib/image-resize.test.ts)                                       | Client canvas image downscaling, EXIF stripping, JPEG base64 output, unreadable image cleanup, and `encodeAudioFileToBase64` audio MIME validation                                                                                             |
| [tests/hooks/useVoiceCapture.test.ts](tests/hooks/useVoiceCapture.test.ts)                             | Browser `SpeechRecognition` start/stop toggling, Hindi transcription, permission error surfacing, and error state clearing                                                                                                                     |
| [tests/app.test.ts](tests/app.test.ts)                                                                 | HTTP status coverage (`200`, `400`, `403`, `404`, `413`, `415`, `429`, `500`), security headers, `Sec-Fetch-Site` / `Referer` / JSON checks, streamed byte limit, bounded rate buckets, media base64 schema                                    |
| [tests/components/App.test.tsx](tests/components/App.test.tsx)                                         | First-screen Action Bridge render, preset & language (`EN`/`HI`/`KN`) switching, roving keyboard tab/radio focus, monotonic fragment IDs, audio/photo controls, validation focus, copy/download/print actions                                  |
| [e2e/triage.spec.ts](e2e/triage.spec.ts)                                                               | Desktop (`1440x900`) and Mobile (`Pixel 7`) verifying 0 axe WCAG 2.2 AA violations, keyboard tablist focus progression, mocked Gemini AI fusion mode, `prefers-reduced-motion: reduce`, 0 CSP/console errors, and `403` cross-origin rejection |

## Coverage Summary

- **Unit & UI Suites:** 9 test files (48 executed cases) — **100% passing**
- **V8 Coverage (`vitest.config.ts`, thresholds 95/93/90/95):** **98.40%** lines, **97.50%** functions, **90.52%** branches
- **E2E (`playwright.config.ts`):** 1 spec file (6 browser runs passed across Desktop + Pixel 7) — **100% passing**
