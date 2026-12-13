# Efficiency & Resource Optimization

## Strategies

1. **Deterministic Rules First, AI Once per Unique Request:**
   - [src/features/crisis-triage/engine.ts](src/features/crisis-triage/engine.ts) executes pure synchronous classification, severity scoring, and gap detection in `< 1 ms` before any external AI call.
   - [src/features/crisis-triage/providers/cached.ts](src/features/crisis-triage/providers/cached.ts) computes a SHA-256 digest of `{ fragments, context, category }` and serves repeat requests from an O(1) Map-based `LruTtlCache` ([src/lib/cache.ts](src/lib/cache.ts), max 128 entries, 15-minute TTL). Degraded fallback results are never cached when AI is configured.
2. **Low-Latency Model Chain & Bounded Prompts:**
   - [src/features/crisis-triage/providers/gemini.ts](src/features/crisis-triage/providers/gemini.ts) queries `gemini-3.5-flash-lite` first (with `temperature: 0.2`, `ThinkingLevel.LOW`, structured JSON schema, and `AbortSignal.timeout >= 10,000 ms`), falling back to `gemini-2.5-flash` / `gemini-2.5-flash-lite` only if invalid/unavailable.
3. **Client Photo Downscaling:**
   - [src/lib/image-resize.ts](src/lib/image-resize.ts) scales attached photos to `<= 960 px` JPEG (`0.78` quality) on-device before transmission, cutting payload size and multimodal token cost.
4. **Zero Heavy UI / Chart / Animation Libraries:**
   - All motion is CSS transitions and `@keyframes` ([src/styles/global.css](src/styles/global.css)); severity visualization uses native HTML `<meter>`; icons tree-shake via `lucide-react`.
   - Production gzipped CSS is `8.78 kB` and main app JS is `131.16 kB` (including self-hosted Noto Sans Devanagari and Kannada fonts for strict CSP).
5. **Immutable Asset Caching & Compression:**
   - Hono enables response compression (`hono/compress`) in [src/app.ts](src/app.ts); `/assets/*` receives `Cache-Control: public, max-age=31536000, immutable` in [vercel.json](vercel.json) and [src/server.ts](src/server.ts).
