/**
 * @module components/SignalDockTabs
 * Compact WAI-ARIA tablist for switching between and adding scattered crisis fragments.
 */

import { Plus } from 'lucide-react';
import { useRef } from 'react';
import { FRAGMENT_KIND_LABELS, UI_COPY } from '../config/labels.js';
import { MAX_FRAGMENTS } from '../config/limits.js';
import type { ClientFragment } from '../hooks/useCrisisTriage.js';
import { handleRovingKeyDown } from '../lib/roving-focus.js';
import type { SupportedLanguage } from '../types/crisis.js';

interface SignalDockTabsProps {
  fragments: readonly ClientFragment[];
  activeFragmentId: string;
  language: SupportedLanguage;
  onSelectFragment: (id: string) => void;
  onAddFragment: () => void;
}

export function SignalDockTabs({
  fragments,
  activeFragmentId,
  language,
  onSelectFragment,
  onAddFragment,
}: SignalDockTabsProps) {
  const copy = UI_COPY[language];
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <div className="signal-dock-bar">
      <div className="signal-tabs" role="tablist" aria-label={copy.fragmentsLegend}>
        {fragments.map((fragment, idx) => {
          const selected = fragment.id === activeFragmentId;
          return (
            <button
              key={fragment.id}
              ref={(el) => {
                tabRefs.current[fragment.id] = el;
              }}
              id={`signal-tab-${fragment.id}`}
              type="button"
              role="tab"
              aria-selected={selected}
              tabIndex={selected ? 0 : -1}
              aria-controls={`signal-panel-${fragment.id}`}
              className="signal-tab"
              onKeyDown={(event) => {
                handleRovingKeyDown({
                  event,
                  index: idx,
                  items: fragments,
                  getKey: (item) => item.id,
                  refs: tabRefs.current,
                  onSelect: (item) => {
                    onSelectFragment(item.id);
                  },
                });
              }}
              onClick={() => {
                onSelectFragment(fragment.id);
              }}
            >
              <span className="tab-id">{fragment.id}</span>
              <span>{FRAGMENT_KIND_LABELS[language][fragment.kind]}</span>
            </button>
          );
        })}
      </div>
      {fragments.length < MAX_FRAGMENTS && (
        <button type="button" className="btn-add-signal" onClick={onAddFragment}>
          <Plus size={15} aria-hidden="true" />
          <span>{copy.addFragment}</span>
        </button>
      )}
    </div>
  );
}
