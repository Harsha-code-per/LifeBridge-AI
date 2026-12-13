/**
 * @module components/HowItWorksSection
 * Localized three-step explanation of LIFEBridge AI's deterministic, multimodal Gemini, and context-aware pipeline.
 */

import { UI_COPY } from '../config/labels.js';
import type { SupportedLanguage } from '../types/crisis.js';

export function HowItWorksSection({ language }: { language: SupportedLanguage }) {
  const copy = UI_COPY[language];

  return (
    <section className="how-section no-print" aria-labelledby="how-title">
      <div className="container">
        <h2 id="how-title" className="section-title">
          {copy.howItWorksTitle}
        </h2>
        <div className="how-grid">
          {copy.howCards.map((card) => (
            <article key={card.title} className="how-card">
              <h3>{card.title}</h3>
              <p>{card.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
