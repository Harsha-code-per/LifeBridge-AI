/**
 * @module App
 * Root LIFEBridge AI application rendering the Swiss editorial workbench, HowItWorksSection, and footer.
 */

import { useEffect, useRef } from 'react';
import { ActionBridgeView } from './components/ActionBridgeView.js';
import { FragmentInputPanel } from './components/FragmentInputPanel.js';
import { Header } from './components/Header.js';
import { HowItWorksSection } from './components/HowItWorksSection.js';
import { UI_COPY } from './config/labels.js';
import { useCrisisTriage } from './hooks/useCrisisTriage.js';

export function App() {
  const triage = useCrisisTriage();
  const resultHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const copy = UI_COPY[triage.context.language];

  useEffect(() => {
    document.documentElement.lang = triage.context.language;
  }, [triage.context.language]);

  const handleSubmit = async () => {
    const succeeded = await triage.submitTriage();
    if (succeeded) {
      resultHeadingRef.current?.focus();
    }
  };

  return (
    <>
      <a className="skip-link" href="#main-workbench">
        {copy.skipLink}
      </a>

      <Header language={triage.context.language} onSelectLanguage={triage.setLanguage} />

      <main id="main-workbench" tabIndex={-1}>
        <section className="hero-strip">
          <div className="container hero-flex">
            <h1 className="hero-title">{copy.heroTitle}</h1>
            <p className="hero-lead">{copy.heroLead}</p>
          </div>
        </section>

        <div className="container workbench-grid">
          <FragmentInputPanel
            fragments={triage.fragments}
            activeFragmentId={triage.activeFragmentId}
            context={triage.context}
            activePreset={triage.activePreset}
            status={triage.status}
            errors={triage.errors}
            onSelectFragment={triage.setActiveFragmentId}
            onApplyPreset={triage.applyPreset}
            onAddFragment={triage.addFragment}
            onRemoveFragment={triage.removeFragment}
            onUpdateFragment={triage.updateFragment}
            onUpdateContext={triage.setContext}
            onSubmit={handleSubmit}
          />

          <ActionBridgeView
            result={triage.result}
            status={triage.status}
            language={triage.context.language}
            serverError={triage.serverError}
            headingRef={resultHeadingRef}
          />
        </div>

        <HowItWorksSection language={triage.context.language} />
      </main>

      <footer className="site-footer no-print">
        <div className="container">{copy.footerPrivacy}</div>
      </footer>
    </>
  );
}
