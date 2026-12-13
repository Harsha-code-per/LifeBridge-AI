# Architecture Decision Records

## ADR-001: Deterministic Engine First, Gemini AI Second

- **Context:** Real-world crises happen under spotty connectivity or API rate limits, and LLMs must never hallucinate severity downgrades or fake helpline numbers.
- **Decision:** Run pure synchronous crisis rules (`engine.ts`, `detectors.ts`) before calling Gemini (`providers/gemini.ts`), and constrain `planner.ts` so AI may only add clarity, multimodal extraction, verbatim quotes, or positive severity boosts.
- **Consequences:** 100% deterministic baseline behavior offline/in fallback mode, and 100% unit-testable safety logic.

## ADR-002: Single Zod v4 Contract (`jitless: true`)

- **Context:** Strict CSP (`script-src 'self'`) prohibits `eval`/`new Function`.
- **Decision:** Configure `z.config({ jitless: true })` in `schemas.ts` and `env.ts`, deriving TypeScript types and Gemini JSON Schema from one contract.
- **Consequences:** Zero CSP violations in production and zero schema drift between browser, API, and Gemini.

## ADR-003: Multi-Fragment Fusion Over Single-Prompt Chat

- **Context:** The brief highlights information scattered across voice, photos, texts, and unstructured reports.
- **Decision:** Model input as an ordered array of typed `CrisisFragment` items (`F1`–`F6`) with source-ID tracking and cross-fragment contradiction checks.
- **Consequences:** Responders can combine a WhatsApp text, a spoken update, and a scene photo into one verified Action Bridge with `[F1]` source attribution.

## ADR-004: Client-Side EXIF Stripping & Downscaling

- **Context:** Emergency photos carry embedded GPS/device EXIF metadata and large mobile file sizes.
- **Decision:** Re-encode attached photos via `<canvas>` (`<= 960 px`, JPEG `0.78`) in `image-resize.ts` before base64 upload.
- **Consequences:** Strips EXIF metadata for privacy and keeps serverless payloads under Vercel's free-tier limits.

## ADR-005: Bounded SHA-256 LRU+TTL Cache Skipping Degraded Fallbacks

- **Context:** Repeated clicks or identical preset submissions waste Gemini quota.
- **Decision:** Cache valid AI responses by SHA-256 hash of `{ fragments, context, category }` in `LruTtlCache`, skipping cache writes when AI returns `null` while configured.
- **Consequences:** Instant repeat responses without poisoning the cache during transient upstream outages.

## ADR-006: Single-Origin Hono Server + Vercel Serverless Adapter

- **Context:** Splitting frontend and backend domains adds CORS complexity and extra hosting setup.
- **Decision:** Share one Hono `createApp` factory across local Node (`src/server.ts`) and Vercel (`api/index.ts`), enforcing `sameOriginMiddleware` and unified `SECURITY_HEADERS`.
- **Consequences:** Zero-cost free-tier deployment with identical security enforcement in local tests and production.
