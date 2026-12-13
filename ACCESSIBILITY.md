# Accessibility (WCAG 2.2 AA)

## Built-In Accessibility Guarantees

1. **Landmarks & Heading Hierarchy:** Skip link (`#main-workbench`), `<header>`, `<main>`, `<footer>`, single `<h1>`, and structured `<h2>`–`<h4>` headings with semantic lists (`<ul>`, `<ol>`, `<dl>`).
2. **Native Controls & 44 px+ Touch Targets:** `<fieldset>`/`<legend>` groupings, native `<select>`, `<button>`, `<a href="tel:...">`, and minimum `44px` interactive height ([src/styles/global.css](src/styles/global.css)).
3. **Roving Tabindex, Keyboard Focus & Live Announcements:**
   - `SignalDockTabs`, `BridgeTabBar`, and all segmented `radiogroup` pill controls implement full WAI-ARIA roving `tabIndex` with `ArrowLeft`/`ArrowRight`/`ArrowUp`/`ArrowDown`/`Home`/`End` focus movement ([src/lib/roving-focus.ts](src/lib/roving-focus.ts)).
   - Submitting a valid crisis triage moves focus programmatically to the Action Bridge result heading; failed validation focuses the `role="alert"` error summary (`tabIndex={-1}`). A concise `sr-only` `aria-live="polite"` status region announces loading and lock outcomes cleanly.
4. **Never Color Alone & Multimodal Equivalence:** Priority stamps render text codes (`P0–P3`) + category names; severity renders numeric score + native `<meter>`; browsers lacking Web Speech dictation expose text input plus MP3/WAV/OGG/WebM audio clip upload.
5. **Full Multilingual Accessibility (`EN`, `HI`, `KN`):** Bundled `Noto Sans Devanagari` and `Noto Sans Kannada` fonts plus complete translation of every visible string and every `aria-label` across English, Hindi, and Kannada.
6. **Reduced Motion & Reflow:** `@media (prefers-reduced-motion: reduce)` disables animations/transitions; `overflow-x: clip` prevents horizontal overflow on `320 px` and `390 px` mobile viewports.

## Automated Verification

- `e2e/triage.spec.ts` runs `@axe-core/playwright` (`wcag2a`, `wcag2aa`, `wcag22aa`) across Desktop (`1440x900`) and Mobile (`Pixel 7`) covering initial load, roving tab keyboard progression, mocked Gemini AI mode, Hindi (`hi`) localized UI, and `prefers-reduced-motion: reduce` with **0 violations**.
