/**
 * @module components/HandoffCard
 * Shareable plain-text dispatch summary with copy, offline .txt download, and print actions.
 */

import { Check, Copy, Download, Printer } from 'lucide-react';
import { useState } from 'react';
import { UI_COPY } from '../config/labels.js';
import type { ActionBridgeResult, SupportedLanguage } from '../types/crisis.js';

interface HandoffCardProps {
  result: ActionBridgeResult;
  language: SupportedLanguage;
}

export function HandoffCard({ result, language }: HandoffCardProps) {
  const copy = UI_COPY[language];
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(result.handoffSummary);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
    }, 2000);
  };

  const handleDownload = () => {
    const blob = new Blob([result.handoffSummary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifebridge-${result.category}-${result.priority}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="section-block">
      <h4 className="section-title">{copy.handoffHeading}</h4>
      <pre className="handoff-pre">{result.handoffSummary}</pre>
      <div className="fragment-actions no-print">
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            void handleCopy();
          }}
        >
          {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
          {copied ? copy.copiedHandoff : copy.copyHandoff}
        </button>
        <button type="button" className="btn-secondary" onClick={handleDownload}>
          <Download size={16} aria-hidden="true" />
          {copy.downloadCard}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={() => {
            window.print();
          }}
        >
          <Printer size={16} aria-hidden="true" />
          {copy.printCard}
        </button>
      </div>
    </div>
  );
}
