/**
 * @module components/SignalLockRail
 * Signature Signal Lock progress indicator showing scattered-to-structured triage state.
 */

import { UI_COPY } from '../config/labels.js';
import type { SupportedLanguage } from '../types/crisis.js';

interface SignalLockRailProps {
  status: 'idle' | 'locking' | 'locked';
  fragmentCount: number;
  language: SupportedLanguage;
}

export function SignalLockRail({ status, fragmentCount, language }: SignalLockRailProps) {
  const copy = UI_COPY[language];
  const base = status === 'locking' ? copy.railLocking : copy.railLocked;
  const description = `${base} (${String(fragmentCount)})`;

  return (
    <div className="signal-rail" data-state={status} role="img" aria-label={description}>
      <div className="signal-rail-fill" aria-hidden="true" />
    </div>
  );
}
