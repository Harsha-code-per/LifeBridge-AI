/**
 * @module lib/hash
 * Deterministic SHA-256 hashing and prompt-fence sanitization helpers.
 */

import { createHash } from 'node:crypto';

/** Produces a stable hex digest for any JSON-serializable payload. */
export function hashPayload(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

/** Escapes angle brackets so untrusted user text cannot break XML prompt fences. */
export function escapePromptFence(input: string): string {
  return input.replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}
