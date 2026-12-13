# LIFEBridge AI — Turning Real-World Crises into Action

[![CI](https://img.shields.io/badge/CI-Vitest_%2B_Playwright_%2B_ESLint-0b5d56)](.github/workflows/ci.yml)
[![CodeQL](https://img.shields.io/badge/CodeQL-Enabled-111315)](.github/workflows/codeql.yml)
[![Coverage](https://img.shields.io/badge/Coverage-98.40%25_lines-0b5d56)](TESTING.md)
[![Accessibility](https://img.shields.io/badge/WCAG_2.2_AA-axe_0_violations-0b5d56)](ACCESSIBILITY.md)

**Fuse scattered crisis voice messages, photographs, text messages, and unstructured reports into one verified, context-aware Action Bridge.**

- **Live App:** [lifebridge-ai-topaz.vercel.app](https://lifebridge-ai-topaz.vercel.app)
- **Repository:** [Harsha-code-per/LifeBridge-AI](https://github.com/Harsha-code-per/LifeBridge-AI)
- **Stack:** TypeScript end-to-end · React 19 + Vite · Hono API (Node + Vercel Serverless) · `@google/genai` · Zod v4 (`jitless`) · Vitest · Playwright + `@axe-core/playwright`

---

## Contents

1. [Chosen Vertical & Brief-to-Product Map](#chosen-vertical--brief-to-product-map)
2. [Approach & Logic](#approach--logic)
3. [How the Solution Works](#how-the-solution-works)
4. [Google Services Used](#google-services-used)
5. [Assumptions](#assumptions)
6. [Evaluation Map](#evaluation-map)
7. [Engineering Principles](#engineering-principles)
8. [Run Locally & Verification Checks](#run-locally--verification-checks)
9. [Deploy Commands](#deploy-commands)
10. [Project Layout](#project-layout)
11. [Sources & License](#sources--license)

---

## Chosen Vertical & Brief-to-Product Map

Everyday emergencies fail not from lack of effort, but because vital facts arrive fragmented across panicked WhatsApp forwards, voice clips, photos, and partial witness calls. **LIFEBridge AI** transforms those scattered signals into a structured, verifiable Action Bridge within seconds—usable on low-end phones, in English, Hindi, or Kannada, and resilient even when AI or connectivity degrades.

| Problem Brief Phrase                                                                                       | Delivered Product Feature                                                                                                                                                                                 | Code Location                                                                                                                                                                                                              | Verification                                                                                       |
| ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| _"road accidents, floods, medical emergencies, missing persons, food shortages and public safety threats"_ | Six dedicated emergency domain rule strategies, official helplines, and one-tap realistic scenarios                                                                                                       | [strategies/data.ts](src/features/crisis-triage/strategies/data.ts), [presets.ts](src/config/presets.ts)                                                                                                                   | `tests/features/crisis-triage/engine.test.ts`                                                      |
| _"scattered across voice messages, photographs, text messages and unstructured reports"_                   | Multi-fragment composer supporting up to 6 mixed fragments: text, live speech dictation (`en-IN`/`hi-IN`/`kn-IN`), MP3/WAV/OGG/WebM audio clip upload, EXIF-stripped photo upload, and unstructured notes | [FragmentCard.tsx](src/components/FragmentCard.tsx), [FragmentMediaControls.tsx](src/components/FragmentMediaControls.tsx), [useVoiceCapture.ts](src/hooks/useVoiceCapture.ts), [image-resize.ts](src/lib/image-resize.ts) | `tests/hooks/useVoiceCapture.test.ts`, `tests/lib/image-resize.test.ts`                            |
| _"understand situations"_                                                                                  | Structured Who/Where/When brief, deterministic `P0–P3` severity `<meter>`, verbatim source citations `[F1]`, missing-fact detector, and multilingual cross-fragment contradiction scanner                 | [engine.ts](src/features/crisis-triage/engine.ts), [detectors.ts](src/features/crisis-triage/detectors.ts), [BriefSummarySection.tsx](src/components/BriefSummarySection.tsx)                                              | `tests/features/crisis-triage/engine.test.ts`, `tests/features/crisis-triage/eval-harness.test.ts` |
| _"identify the right resources"_                                                                           | Context-aware matcher ranking national Indian helplines (`112`, `108`, `1078`, `1033`, `101`, `1098`, `139`, `1967`, `1091`, `104`) + role-specific field kits                                            | [helplines.ts](src/features/resource-directory/data/helplines.ts), [matcher.ts](src/features/resource-directory/matcher.ts)                                                                                                | `tests/features/action-bridge/planner.test.ts`                                                     |
| _"take timely action"_                                                                                     | Horizon-ordered `Do Now` / `Next 15 min` / `Follow-Up` timeline, one-tap `tel:` dialing, localized copyable WhatsApp/SMS Handoff Card, offline `.txt` export, and print view                              | [planner.ts](src/features/action-bridge/planner.ts), [handoff.ts](src/features/action-bridge/handoff.ts), [HandoffCard.tsx](src/components/HandoffCard.tsx)                                                                | `tests/components/App.test.tsx`, `e2e/triage.spec.ts`                                              |
| _"Gemini-powered AI application"_                                                                          | `@google/genai` multimodal structured JSON chain (`gemini-3.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.5-flash-lite`) with SHA-256 LRU+TTL cache and automatic rules fallback                         | [gemini.ts](src/features/crisis-triage/providers/gemini.ts), [cached.ts](src/features/crisis-triage/providers/cached.ts)                                                                                                   | `tests/features/crisis-triage/gemini.test.ts`                                                      |

---

## Approach & Logic

```mermaid
flowchart LR
  A["Scattered Fragments<br/>(Text, Voice, Photo, Report) + Context"] --> B["Zod v4 Schema Validation<br/>(jitless, 1.5 MB limit)"]
  B --> C["Deterministic Crisis Engine<br/>(6 Strategies, P0-P3, Gaps, Conflicts)"]
  C --> D["Gemini Multimodal Fusion<br/>(XML-Fenced, JSON Schema, LRU Cache)"]
  D -->|Success| E["Action Bridge Planner<br/>(Monotonic Severity + Verbatim Quotes)"]
  D -->|Timeout / Offline| F["Localised Safety Rules Fallback"]
  E --> G["Action Bridge UI + 1-Tap Handoff"]
  F --> G
```

1. **Validation Layer (`schemas.ts`):** Validates fragments, MIME types, payload bounds, and responder context (`role`, `mobility`, `language`, `peopleAffected`, `vulnerablePresent`) with Zod v4 (`jitless: true`, zero `eval`).
2. **Deterministic Engine (`engine.ts`, `detectors.ts`):** Pure, zero-I/O TypeScript classifies the emergency across all 6 strategies, computes base severity (`0–100`), assigns priority (`P0–P3`) and golden-hour response window (`20–360` minutes), and scans for missing critical facts and cross-fragment contradictions.
3. **Gemini Multimodal Layer (`providers/gemini.ts`, `providers/cached.ts`):** Escapes and XML-fences all untrusted user text and attributes, attaches EXIF-stripped images and audio clips, calls `@google/genai` with a strict JSON response schema and `>= 10s` timeout across `gemini-3.5-flash-lite` → `gemini-2.5-flash` → `gemini-2.5-flash-lite`, and caches valid insights in a bounded SHA-256 LRU+TTL cache.
4. **Action Bridge & Safety Invariants (`planner.ts`):** AI may only raise (never downgrade) deterministic severity, verbatim quotes are kept only if verified word-for-word inside source fragments, and helplines always come from the verified directory.

---

## How the Solution Works

| Step                 | File                                                            | What Happens                                                                                                                                                              |
| -------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Intake & Presets  | [FragmentInputPanel.tsx](src/components/FragmentInputPanel.tsx) | User picks a one-tap scenario or adds text, live speech (`useVoiceCapture`), and compressed JPEG photos (`compressImageToBase64`).                                        |
| 2. Context Selection | [ContextFieldset.tsx](src/components/ContextFieldset.tsx)       | Responder selects Role, Mobility (`trapped`, `low_bandwidth`, etc.), People Affected, Vulnerable Dependents, and Language (`EN`/`HI`/`KN`).                               |
| 3. Security Gate     | [security.ts](src/middleware/security.ts)                       | Hono enforces strict CSP, HSTS, `nosniff`, same-origin check (`403` on cross-site/malformed `Origin`), `413` body bound, and per-IP `429` rate limiting.                  |
| 4. Triage Synthesis  | [service.ts](src/features/crisis-triage/service.ts)             | Runs deterministic rules, queries cached/live Gemini provider, and builds the `ActionBridgeResult` with transparent provenance (`gemini_plus_rules` vs `rules_fallback`). |
| 5. Action & Handoff  | [ActionBridgeView.tsx](src/components/ActionBridgeView.tsx)     | Displays severity `<meter>`, human-unit window, gap questions, timeline steps, `tel:` emergency dials, and one-tap WhatsApp/SMS `.txt`/print handoff.                     |

---

## Google Services Used

| Service                                 | Usage                                                                                                        | Integration File                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| **Google Gemini API (`@google/genai`)** | Multimodal structured JSON fusion of scattered text, voice transcripts, and photos with model-chain fallback | [src/features/crisis-triage/providers/gemini.ts](src/features/crisis-triage/providers/gemini.ts) |
| **Web Speech API (Chrome / Android)**   | Zero-cost on-device speech-to-text dictation in `en-IN`, `hi-IN`, and `kn-IN`                                | [src/hooks/useVoiceCapture.ts](src/hooks/useVoiceCapture.ts)                                     |

---

## Assumptions

- Target primary audience is bystanders, families, community volunteers, and local coordinators in India; therefore verified national Indian emergency numbers (`112`, `108`, `1078`, `1033`, `101`, `1098`, `139`, `1967`, `1091`, `104`) and `EN`/`HI`/`KN` localization are built in.
- Privacy first: zero crisis messages or photos are persisted on any database; server processing is stateless in memory with a bounded ephemeral LRU cache.
- When `GEMINI_API_KEY` is unset or upstream quotas expire, the application transparently falls back to deterministic multilingual safety rules rather than failing.

---

## Evaluation Map

| Criterion                  | Documentation                                | Key Files                                                                                                                                            |
| -------------------------- | -------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Code Quality**           | [CODE_QUALITY.md](CODE_QUALITY.md)           | [eslint.config.js](eslint.config.js), [src/services/triage-runtime.ts](src/services/triage-runtime.ts)                                               |
| **Security**               | [SECURITY.md](SECURITY.md)                   | [src/middleware/security.ts](src/middleware/security.ts), [src/config/security-policy.ts](src/config/security-policy.ts), [vercel.json](vercel.json) |
| **Efficiency**             | [EFFICIENCY.md](EFFICIENCY.md)               | [src/lib/cache.ts](src/lib/cache.ts), [src/features/crisis-triage/providers/cached.ts](src/features/crisis-triage/providers/cached.ts)               |
| **Testing**                | [TESTING.md](TESTING.md)                     | [tests/](tests/), [e2e/triage.spec.ts](e2e/triage.spec.ts)                                                                                           |
| **Accessibility**          | [ACCESSIBILITY.md](ACCESSIBILITY.md)         | [src/styles/tokens.css](src/styles/tokens.css), [src/components/](src/components/)                                                                   |
| **Problem Alignment**      | [PROBLEM_ALIGNMENT.md](PROBLEM_ALIGNMENT.md) | [src/features/crisis-triage/](src/features/crisis-triage/), [src/features/action-bridge/](src/features/action-bridge/)                               |
| **AI Pipeline**            | [AI_PIPELINE.md](AI_PIPELINE.md)             | [gemini.ts](src/features/crisis-triage/providers/gemini.ts), [eval-harness.test.ts](tests/features/crisis-triage/eval-harness.test.ts)               |
| **Architecture Decisions** | [docs/DECISIONS.md](docs/DECISIONS.md)       | ADRs 001–006                                                                                                                                         |

---

## Engineering Principles

| Principle                  | Implementation in Code                                                                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Single Source of Truth** | All schemas & types derive from Zod contracts in [schemas.ts](src/features/crisis-triage/schemas.ts); all limits/thresholds live in [limits.ts](src/config/limits.ts).                                                                                                                |
| **Dependency Inversion**   | External AI is abstracted behind `AiFusionProvider` in [crisis.ts](src/types/crisis.ts) with live (`GeminiFusionProvider`), cached (`CachedFusionProvider`), and offline (`RulesFallbackProvider`) implementations wired once in [triage-runtime.ts](src/services/triage-runtime.ts). |
| **Data Over Branches**     | All 6 emergency domains and 10 national helplines live in typed data tables ([strategies/data.ts](src/features/crisis-triage/strategies/data.ts), [helplines.ts](src/features/resource-directory/data/helplines.ts)).                                                                 |
| **Fail-Safe by Design**    | Deterministic engine runs first; AI outages trigger `rules_fallback` without breaking triage.                                                                                                                                                                                         |
| **KISS / Zero Dead Code**  | Verified zero unused exports or dead files via `knip` and strict ESLint complexity caps (`complexity <= 8`, `sonarjs/cognitive-complexity <= 15`).                                                                                                                                    |

---

## Run Locally & Verification Checks

```bash
npm install
cp .env.example .env   # Optional: add GEMINI_API_KEY for live Gemini fusion
npm run dev            # Web on http://localhost:5173, API on http://localhost:3001
```

| Check                      | Command                 | Result                                                      |
| -------------------------- | ----------------------- | ----------------------------------------------------------- |
| Type check                 | `npm run typecheck`     | 0 errors                                                    |
| Lint                       | `npm run lint`          | 0 warnings, 0 errors                                        |
| Dead code                  | `npm run deadcode`      | 0 unused files or exports                                   |
| Prod vulnerabilities       | `npm run audit:prod`    | 0 vulnerabilities                                           |
| Unit & UI tests + coverage | `npm run test:coverage` | 9 files (48 executed cases), 98.40% lines / 90.52% branches |
| E2E + axe WCAG 2.2 AA      | `npm run test:e2e`      | 6/6 passed (Desktop 1440px + Pixel 7)                       |

---

## Deploy Commands (Zero-Cost Vercel Free Tier)

```bash
npm run build
npx vercel deploy --prod --yes
# Set GEMINI_API_KEY in Vercel Project Settings -> Environment Variables (Sensitive)
```

---

## Project Layout

```text
api/index.ts                          Vercel serverless adapter (@hono/vercel)
src/
  app.ts                              Shared Hono factory (middleware + routes + errors)
  server.ts                           Local Node server + static dist serving
  config/                             env, limits, http, security-policy, labels, presets
  types/                              Derived TypeScript domain contracts & provider ports
  lib/                                AppError, structured logger, LRU+TTL cache, SHA-256/fence, image resize
  middleware/                         CSP/HSTS headers, same-origin check, body limit, IP rate limit
  services/                           Single composition root (triage-runtime.ts)
  features/
    crisis-triage/                    schemas, engine, detectors, strategies/, providers/, service, routes
    resource-directory/               helplines directory + context-aware matcher
    action-bridge/                    planner + WhatsApp/SMS handoff formatter
  hooks/                              useCrisisTriage, useVoiceCapture
  components/                         Signal Lock UI components
tests/                                Unit, HTTP, hook, and React Testing Library suites
e2e/                                  Playwright + @axe-core/playwright desktop & mobile tests
docs/DECISIONS.md                     Architecture Decision Records
```

---

## Sources & License

- Emergency Helpline Standards: India ERSS `112`, National Ambulance Service `108`, NDMA/NDRF Disaster Control `1078`, NHAI Highway Helpline `1033`, Childline `1098`, Railway Helpline `139`, Consumer/Food `1967`, Women Helpline `1091`, State Health `104`, Fire `101`.
- License: [MIT](LICENSE)
