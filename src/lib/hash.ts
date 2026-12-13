/**
 * @module lib/hash
 * Deterministic SHA-256 hashing and prompt-fence sanitization helpers.
 */

import { createHash } from 'node:crypto';

/** Produces a stable hex digest for any JSON-serializable payload. */
export function hashPayload(value: unknown): string {
  return createHash('sha256').update(JSON.stringify(value)).digest('hex');
}

/** Escapes XML meta-characters and quotes so untrusted text cannot break prompt tags or attributes. */
export function escapePromptFence(input: string): string {
  return input
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
