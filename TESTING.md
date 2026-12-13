# Testing & Quality Verification

## Commands

```bash
npm run test:coverage   # Unit, HTTP, hook, and React Testing Library suites with v8 coverage
npm run test:e2e        # Playwright + @axe-core/playwright against production server (Desktop + Pixel 7)
```

## Test Suite Inventory

| Test File                                                                                    | What It Proves                                                                                                                                                                                                            |
| -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [tests/features/crisis-triage/engine.test.ts](tests/features/crisis-triage/engine.test.ts)   | All 6 emergency strategy classifications, P0–P3 severity boundaries, missing-fact detection in EN/HI/KN, cross-fragment contradiction detection, and benign low-context handling                                          |
| [tests/features/crisis-triage/gemini.test.ts](tests/features/crisis-triage/gemini.test.ts)   | XML prompt fencing, multimodal `inlineData` attachment, all user context fields in prompt, `>= 10s` timeout floor, multi-model fallback on empty/malformed/schema-invalid output, LRU cache skip on degraded AI responses |
| [tests/features/action-bridge/planner.test.ts](tests/features/action-bridge/planner.test.ts) | Monotonic severity invariant (AI cannot downgrade engine severity), verbatim quote verification, role/language-aware resource matching, handoff summary formatting                                                        |
| [tests/lib/cache.test.ts](tests/lib/cache.test.ts)                                           | O(1) LRU eviction order, TTL expiration, `AppError` safe error normalization, `loadEnv` config validation                                                                                                                 |
| [tests/lib/image-resize.test.ts](tests/lib/image-resize.test.ts)                             | Client canvas image downscaling, EXIF stripping, and JPEG base64 output                                                                                                                                                   |
| [tests/hooks/useVoiceCapture.test.ts](tests/hooks/useVoiceCapture.test.ts)                   | Browser `SpeechRecognition` start/stop toggling and final transcript capture in Hindi                                                                                                                                     |
| [tests/app.test.ts](tests/app.test.ts)                                                       | HTTP status coverage (`200`, `400`, `403`, `404`, `413`, `429`, `500`), strict security headers, `x-forwarded-for` extraction, media schema validation                                                                    |
| [tests/components/App.test.tsx](tests/components/App.test.tsx)                               | First-screen Action Bridge render, preset & language (`EN`/`HI`/`KN`) switching, accessible validation errors, `/api/triage` submit with focus moved to result heading, copy/download/print actions, offline fallback     |
| [e2e/triage.spec.ts](e2e/triage.spec.ts)                                                     | Full browser flow on Desktop (`1440x900`) and Mobile (`Pixel 7`) verifying 0 axe WCAG 2.2 AA violations, 0 CSP violations, 0 console/page errors, 0 horizontal overflow, and `403` on cross-origin POST                   |

## Coverage Summary

- **Unit & UI Suites:** 8 test files (25 test declarations, 30 executed cases) — **100% passing**
- **V8 Coverage (`vitest.config.ts`):** **97.06%** lines, **94.07%** functions, **89.56%** branches
- **E2E (`playwright.config.ts`):** 1 spec file (2 declarations, 4 browser runs across Desktop + Pixel 7) — **100% passing**
