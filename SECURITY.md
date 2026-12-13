# Security Architecture

## Controls Implemented

1. **Strict Content-Security-Policy (Zero `eval`, Zero External CDNs):**
   - Defined identically in [src/config/security-policy.ts](src/config/security-policy.ts) and [vercel.json](vercel.json): `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'`.
   - Fonts (`@fontsource-variable/*`, `@fontsource/noto-sans-devanagari`) are bundled locally in `dist/assets/`.
   - Zod v4 runs with `z.config({ jitless: true })` in [src/features/crisis-triage/schemas.ts](src/features/crisis-triage/schemas.ts) and [src/config/env.ts](src/config/env.ts) so runtime validation never invokes `eval`.
2. **Same-Origin Enforcement (`403` on Cross-Site or Malformed Origin):**
   - `sameOriginMiddleware` in [src/middleware/security.ts](src/middleware/security.ts) validates `Origin` against the request `Host` and `ALLOWED_ORIGINS`. Malformed or disallowed `Origin` headers return HTTP `403`, never `500`.
3. **Payload Bounds & Schema Validation (`400` / `413`):**
   - `bodySizeLimitMiddleware` rejects payloads over `1,500,000` bytes (`413`).
   - `parseTriageBody` in [src/features/crisis-triage/routes.ts](src/features/crisis-triage/routes.ts) validates JSON and Zod schemas cleanly (`400` on invalid input).
4. **Per-IP Sliding Window Rate Limiting (`429`):**
   - `rateLimitMiddleware` uses `x-real-ip` or the rightmost trusted proxy hop of `x-forwarded-for`.
5. **Prompt-Injection Defence:**
   - All user fragment strings and `locationHint` are escaped via `escapePromptFence` in [src/lib/hash.ts](src/lib/hash.ts) (`<` → `&lt;`, `>` → `&gt;`) and wrapped inside `<untrusted_fragment>` tags in [src/features/crisis-triage/providers/gemini.ts](src/features/crisis-triage/providers/gemini.ts).
   - Output is schema-validated, AI may never reduce deterministic severity, and verbatim quotes are accepted only when substring-verified against actual fragments in [src/features/action-bridge/planner.ts](src/features/action-bridge/planner.ts).
6. **Client Image Privacy (EXIF Stripping):**
   - [src/lib/image-resize.ts](src/lib/image-resize.ts) re-encodes attached photos through `<canvas>` before upload, stripping EXIF GPS metadata.
7. **Secrets & Dependency Supply Chain:**
   - `GEMINI_API_KEY` stays strictly server-side; `npm audit --omit=dev` reports **0** vulnerabilities; GitHub CodeQL runs on every push ([.github/workflows/codeql.yml](.github/workflows/codeql.yml)).
