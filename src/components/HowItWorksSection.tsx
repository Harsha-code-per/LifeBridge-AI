/**
 * @module components/HowItWorksSection
 * Three-step explanation of LIFEBridge AI's deterministic, multimodal Gemini, and context-aware pipeline.
 */

export function HowItWorksSection({ title }: { title: string }) {
  return (
    <section className="how-section no-print" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="section-title">
          {title}
        </h2>
        <div className="how-grid">
          <article className="how-card">
            <h3>1. Deterministic Safety Rules</h3>
            <p>
              Pure domain rules classify all 6 crisis types, compute P0–P3 severity and response
              windows in code, and detect missing facts or contradictions first.
            </p>
          </article>
          <article className="how-card">
            <h3>2. Gemini Multimodal Fusion</h3>
            <p>
              Fenced text, live voice transcripts, and EXIF-stripped photos are fused via
              schema-validated Gemini JSON output with verbatim source citations.
            </p>
          </article>
          <article className="how-card">
            <h3>3. Context-Aware Action Bridge</h3>
            <p>
              Outputs adapt to your role, mobility, vulnerable dependents, and language (EN / HI /
              KN), ready for one-tap 112/108 dialing and WhatsApp handoff.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
