/**
 * @module lib/roving-focus
 * Shared WAI-ARIA roving tabindex keyboard resolver for tabs and segmented radio groups.
 */

import type { KeyboardEvent } from 'react';

const PREV_KEYS = new Set(['ArrowLeft', 'ArrowUp']);
const NEXT_KEYS = new Set(['ArrowRight', 'ArrowDown']);

function resolveRovingIndex(currentIndex: number, key: string, length: number): number | null {
  if (length <= 0) {
    return null;
  }
  if (PREV_KEYS.has(key)) {
    return (currentIndex - 1 + length) % length;
  }
  if (NEXT_KEYS.has(key)) {
    return (currentIndex + 1) % length;
  }
  if (key === 'Home') {
    return 0;
  }
  if (key === 'End') {
    return length - 1;
  }
  return null;
}

/** Handles roving keyboard selection and shifts DOM focus to the newly active item button. */
export function handleRovingKeyDown<T>(options: {
  event: KeyboardEvent<HTMLButtonElement>;
  index: number;
  items: readonly T[];
  getKey: (item: T) => string;
  refs: Record<string, HTMLButtonElement | null>;
  onSelect: (item: T) => void;
}): void {
  const nextIndex = resolveRovingIndex(options.index, options.event.key, options.items.length);
  if (nextIndex === null) {
    return;
  }
  const target = options.items[nextIndex];
  if (!target) {
    return;
  }
  options.event.preventDefault();
  options.onSelect(target);
  options.refs[options.getKey(target)]?.focus();
}
