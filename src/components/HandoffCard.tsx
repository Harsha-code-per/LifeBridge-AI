/**
 * @module components/HandoffCard
 * Shareable plain-text dispatch summary with copy, offline .txt download, and print actions.
 */

import { Check, Copy, Download, Printer } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { UI_COPY } from '../config/labels.js';
import { logger } from '../lib/logger.js';
import type { ActionBridgeResult, SupportedLanguage } from '../types/crisis.js';

interface HandoffCardProps {
  result: ActionBridgeResult;
  language: SupportedLanguage;
}

function HandoffActionButtons({
  language,
  copied,
  onCopy,
  onDownload,
}: {
  language: SupportedLanguage;
  copied: boolean;
  onCopy: () => void;
  onDownload: () => void;
}) {
  const copy = UI_COPY[language];
  return (
    <div className="fragment-actions no-print">
      <button type="button" className="btn-secondary" onClick={onCopy}>
        {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
        {copied ? copy.copiedHandoff : copy.copyHandoff}
      </button>
      <button type="button" className="btn-secondary" onClick={onDownload}>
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
  );
}

export function HandoffCard({ result, language }: HandoffCardProps) {
  const copy = UI_COPY[language];
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) clearTimeout(timerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    setCopyError(null);
    try {
      await navigator.clipboard.writeText(result.handoffSummary);
      setCopied(true);
      if (timerRef.current !== null) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch (error) {
      logger.warn('Clipboard copy failed', { error: String(error) });
      setCopied(false);
      setCopyError(copy.copyFailed);
    }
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
      {copyError && (
        <div role="alert" className="error-summary">
          {copyError}
        </div>
      )}
      <HandoffActionButtons
        language={language}
        copied={copied}
        onCopy={() => {
          void handleCopy();
        }}
        onDownload={handleDownload}
      />
    </div>
  );
}
