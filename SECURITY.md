# Security Architecture

## Controls Implemented

1. **Strict Content-Security-Policy & Cross-Origin Isolation Headers:**
   - Defined identically in [src/config/security-policy.ts](src/config/security-policy.ts) and [vercel.json](vercel.json): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; media-src 'self' blob:; object-src 'none'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`, alongside `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Resource-Policy: same-origin`.
   - Fonts (`@fontsource-variable/*`, `@fontsource/noto-sans-devanagari`, `@fontsource/noto-sans-kannada`) are bundled locally in `dist/assets/`.
   - Zod v4 runs with `z.config({ jitless: true })` in [src/features/crisis-triage/schemas.ts](src/features/crisis-triage/schemas.ts) and [src/config/env.ts](src/config/env.ts) so runtime validation never invokes `eval`.
2. **Same-Origin, Fetch Metadata & Content-Type Enforcement (`403` / `415`):**
   - `sameOriginMiddleware` in [src/middleware/security.ts](src/middleware/security.ts) rejects `Sec-Fetch-Site: cross-site`, validates `Origin` (or fallback `Referer`) against request `Host` and `ALLOWED_ORIGINS` (`403`), and requires `application/json` on mutating endpoints (`415`).
3. **Streamed Payload Bounds & Base64 Schema Validation (`400` / `413`):**
   - `bodySizeLimitMiddleware` enforces `1,500,000` bytes on both `Content-Length` and cloned request body bytes (`413`).
   - `parseTriageBody` in [src/features/crisis-triage/routes.ts](src/features/crisis-triage/routes.ts) validates JSON, fragment IDs, MIME allowlists, and strict base64 payloads (`400` on invalid input).
4. **Bounded Per-IP Sliding Window Rate Limiting (`429`):**
   - `rateLimitMiddleware` uses `x-real-ip` or the rightmost trusted proxy hop of `x-forwarded-for`, pruning stale/oldest buckets above `MAX_RATE_LIMIT_BUCKETS` (`1,000`) to prevent unbounded memory growth.
5. **Prompt-Injection Defence:**
   - All user fragment text, `capturedAt` attributes, IDs, and `locationHint` are escaped via `escapePromptFence` in [src/lib/hash.ts](src/lib/hash.ts) (`&`, `<`, `>`, `"`, `'`) inside `<untrusted_fragment>` tags in [src/features/crisis-triage/providers/gemini.ts](src/features/crisis-triage/providers/gemini.ts).
   - Output is schema-validated, AI may never reduce deterministic severity, and verbatim quotes are accepted only when substring-verified against actual fragments in [src/features/action-bridge/planner.ts](src/features/action-bridge/planner.ts).
6. **Client Image Privacy (EXIF Stripping):**
   - [src/lib/image-resize.ts](src/lib/image-resize.ts) re-encodes attached photos through `<canvas>` before upload, stripping EXIF GPS metadata.
7. **Secrets & Dependency Supply Chain:**
   - `GEMINI_API_KEY` stays strictly server-side; `npm audit --omit=dev` reports **0** vulnerabilities; GitHub CodeQL runs on every push ([.github/workflows/codeql.yml](.github/workflows/codeql.yml)).
