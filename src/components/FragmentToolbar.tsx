/**
 * @module components/FragmentToolbar
 * Compact signal-type segmented pill selector and fragment removal button.
 */

import { Camera, FileText, MessageSquare, Mic, Trash2 } from 'lucide-react';
import { FRAGMENT_KIND_LABELS, UI_COPY } from '../config/labels.js';
import type { FragmentKind, SupportedLanguage } from '../types/crisis.js';

interface FragmentToolbarProps {
  fragmentId: string;
  kind: FragmentKind;
  language: SupportedLanguage;
  canRemove: boolean;
  onChangeKind: (kind: FragmentKind) => void;
  onRemove: () => void;
}

const FRAGMENT_OPTIONS: readonly { kind: FragmentKind; icon: typeof MessageSquare }[] = [
  { kind: 'text_message', icon: MessageSquare },
  { kind: 'voice_transcript', icon: Mic },
  { kind: 'photo', icon: Camera },
  { kind: 'unstructured_report', icon: FileText },
];

export function FragmentToolbar({
  fragmentId,
  kind,
  language,
  canRemove,
  onChangeKind,
  onRemove,
}: FragmentToolbarProps) {
  const copy = UI_COPY[language];

  return (
    <div className="fragment-toolbar">
      <div className="pill-group" role="radiogroup" aria-label={`${fragmentId} signal type`}>
        {FRAGMENT_OPTIONS.map((opt) => {
          const Icon = opt.icon;
          const selected = kind === opt.kind;
          return (
            <button
              key={opt.kind}
              type="button"
              role="radio"
              aria-checked={selected}
              className="pill-radio"
              onClick={() => {
                onChangeKind(opt.kind);
              }}
            >
              <Icon size={14} aria-hidden="true" />
              <span>{FRAGMENT_KIND_LABELS[language][opt.kind]}</span>
            </button>
          );
        })}
      </div>

      {canRemove && (
        <button
          type="button"
          className="btn-ghost-danger"
          aria-label={`${copy.removeFragment} ${fragmentId}`}
          onClick={onRemove}
        >
          <Trash2 size={15} aria-hidden="true" />
          <span>{copy.removeFragment}</span>
        </button>
      )}
    </div>
  );
}
