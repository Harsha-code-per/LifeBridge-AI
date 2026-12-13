/**
 * @module components/ActionStepsSection
 * Ordered timeline of emergency actions grouped by urgency horizon with rule/Gemini attribution.
 */

import { HORIZON_LABELS, UI_COPY } from '../config/labels.js';
import type { ActionStep, SupportedLanguage } from '../types/crisis.js';

interface ActionStepsSectionProps {
  steps: readonly ActionStep[];
  language: SupportedLanguage;
}

export function ActionStepsSection({ steps, language }: ActionStepsSectionProps) {
  const copy = UI_COPY[language];

  return (
    <div className="section-block">
      <h4 className="section-title">{copy.stepsHeading}</h4>
      <ol className="step-list">
        {steps.map((step) => (
          <li key={step.id} className="step-card">
            <div className="step-meta">
              <span>{HORIZON_LABELS[language][step.horizon]}</span>
              <span>
                {step.sourceTag === 'gemini' ? copy.sourceTagGemini : copy.sourceTagRules}
              </span>
            </div>
            <strong>{step.title}</strong>
            <div>{step.instruction}</div>
            <small>{step.reason}</small>
          </li>
        ))}
      </ol>
    </div>
  );
}
