# Code Quality Audit

## Standards Enforced

- **TypeScript Strictness:** `strict: true`, `noUncheckedIndexedAccess: true`, `exactOptionalPropertyTypes: true`, `noUnusedLocals: true`.
- **ESLint Rules (`eslint.config.js`):** `@typescript-eslint/strict-type-checked`, `stylistic-type-checked`, `eslint-plugin-jsx-a11y/strict`, `eslint-plugin-sonarjs` (`cognitive-complexity <= 15`), `complexity <= 8`, `max-depth <= 3`, `max-params <= 3`, `max-lines <= 200`, `max-lines-per-function <= 35` (`<= 60` for `.tsx` components).
- **Zero-Suppression Policy:** Zero `any`, zero `@ts-expect-error`, zero `eslint-disable`, zero `eval`, zero `innerHTML`.
- **Single Composition Root:** [src/services/triage-runtime.ts](src/services/triage-runtime.ts) is the sole module wiring runtime dependencies.

## Measured Repository Audit

| Metric                         | Measured Value                                                                           | Command                 |
| ------------------------------ | ---------------------------------------------------------------------------------------- | ----------------------- |
| TypeScript check               | 0 errors                                                                                 | `npm run typecheck`     |
| ESLint (`--max-warnings 0`)    | 0 errors, 0 warnings                                                                     | `npm run lint`          |
| Dead-code check (`knip`)       | 0 unused files, 0 unused exports                                                         | `npm run deadcode`      |
| Source files (`src/` + `api/`) | 52 files                                                                                 | `find src api -type f`  |
| Longest logic file             | [src/features/crisis-triage/engine.ts](src/features/crisis-triage/engine.ts) (195 lines) | `wc -l`                 |
| Longest component file         | [src/components/ActionBridgeView.tsx](src/components/ActionBridgeView.tsx) (85 lines)    | `wc -l`                 |
| Unit & UI test suite           | 8 files (25 declarations / 30 executed cases)                                            | `npm run test:coverage` |
| Line / Function coverage       | 97.06% lines / 94.07% functions                                                          | `npm run test:coverage` |
| Playwright E2E suite           | 4/4 passed (Desktop + Pixel 7)                                                           | `npm run test:e2e`      |
