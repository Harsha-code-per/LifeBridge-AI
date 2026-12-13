# Accessibility (WCAG 2.2 AA)

## Built-In Accessibility Guarantees

1. **Landmarks & Heading Hierarchy:** Skip link (`#main-workbench`), `<header>`, `<main>`, `<footer>`, single `<h1>`, and structured `<h2>`–`<h4>` headings with semantic lists (`<ul>`, `<ol>`, `<dl>`).
2. **Native Controls & 44 px+ Touch Targets:** `<fieldset>`/`<legend>` groupings, native `<select>`, `<button>`, `<a href="tel:...">`, and minimum `44px` interactive height ([src/styles/global.css](src/styles/global.css)).
3. **Focus Management & Live Regions:**
   - Submitting a crisis triage moves keyboard focus programmatically to the Action Bridge result heading (`ref` with `tabIndex={-1}` and visible `3px solid #1d4ed8` `:focus-visible` ring).
   - Result panel uses `aria-live="polite"`; form validation errors render a linked `role="alert"` summary with `aria-invalid` and `aria-describedby`.
4. **Never Color Alone:** Priority stamps render text codes (`P0–P3`) + category names; severity renders numeric score + native `<meter>`; no animated card drops opacity below `1` (verified mid-frame via `@axe-core/playwright`).
5. **Multilingual Support (`lang` attributes):** Switching between English (`en`), Hindi (`hi`), and Kannada (`kn`) updates `<html lang="...">` and translates every UI label, action step, gap question, and helpline card.
6. **Reduced Motion & Reflow:** `@media (prefers-reduced-motion: reduce)` disables animations/transitions; `overflow-x: clip` prevents horizontal overflow on `320 px` and `390 px` mobile viewports.

## Automated Verification

- `e2e/triage.spec.ts` runs `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag22aa`) on both Desktop (`1440x900`) and Mobile (`Pixel 7`) across initial load, post-submission Action Bridge, and Hindi language switch with **0 violations**.
