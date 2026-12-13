/**
 * @module components/FragmentToolbar
 * Header toolbar inside each FragmentCard for fragment ID badge, kind selector, and removal.
 */

import { Trash2 } from 'lucide-react';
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

const FRAGMENT_KINDS: readonly FragmentKind[] = [
  'text_message',
  'voice_transcript',
  'photo',
  'unstructured_report',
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
  const kindId = `fragment-kind-${fragmentId}`;

  return (
    <div className="fragment-toolbar">
      <span className="fragment-badge">{fragmentId}</span>
      <label htmlFor={kindId} className="sr-only">
        Fragment type
      </label>
      <select
        id={kindId}
        className="select-input compact-select"
        value={kind}
        onChange={(event) => {
          onChangeKind(event.target.value as FragmentKind);
        }}
      >
        {FRAGMENT_KINDS.map((option) => (
          <option key={option} value={option}>
            {FRAGMENT_KIND_LABELS[language][option]}
          </option>
        ))}
      </select>
      {canRemove && (
        <button
          type="button"
          className="btn-secondary"
          aria-label={`${copy.removeFragment} ${fragmentId}`}
          onClick={onRemove}
        >
          <Trash2 size={16} aria-hidden="true" />
          {copy.removeFragment}
        </button>
      )}
    </div>
  );
}
