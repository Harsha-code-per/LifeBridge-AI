/**
 * @module components/FragmentToolbar
 * Compact signal-type segmented pill selector and fragment removal button.
 */

import { Camera, FileText, MessageSquare, Mic, Trash2 } from 'lucide-react';
import { useRef } from 'react';
import { FRAGMENT_KIND_LABELS, UI_COPY } from '../config/labels.js';
import { handleRovingKeyDown } from '../lib/roving-focus.js';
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

function KindRadioOption({
  option,
  selected,
  label,
  buttonRef,
  onSelect,
  onKeyDown,
}: {
  option: { kind: FragmentKind; icon: typeof MessageSquare };
  selected: boolean;
  label: string;
  buttonRef: (el: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (event: React.KeyboardEvent<HTMLButtonElement>) => void;
}) {
  const Icon = option.icon;
  return (
    <button
      ref={buttonRef}
      type="button"
      role="radio"
      aria-checked={selected}
      tabIndex={selected ? 0 : -1}
      className="pill-radio"
      onKeyDown={onKeyDown}
      onClick={onSelect}
    >
      <Icon size={14} aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export function FragmentToolbar({
  fragmentId,
  kind,
  language,
  canRemove,
  onChangeKind,
  onRemove,
}: FragmentToolbarProps) {
  const copy = UI_COPY[language];
  const radioRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  return (
    <div className="fragment-toolbar">
      <div
        className="pill-group"
        role="radiogroup"
        aria-label={`${fragmentId} ${copy.signalTypeGroupLabel}`}
      >
        {FRAGMENT_OPTIONS.map((opt, idx) => (
          <KindRadioOption
            key={opt.kind}
            option={opt}
            selected={kind === opt.kind}
            label={FRAGMENT_KIND_LABELS[language][opt.kind]}
            buttonRef={(el) => {
              radioRefs.current[opt.kind] = el;
            }}
            onSelect={() => {
              onChangeKind(opt.kind);
            }}
            onKeyDown={(event) => {
              handleRovingKeyDown({
                event,
                index: idx,
                items: FRAGMENT_OPTIONS,
                getKey: (item) => item.kind,
                refs: radioRefs.current,
                onSelect: (item) => {
                  onChangeKind(item.kind);
                },
              });
            }}
          />
        ))}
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
