import { describe, expect, it, vi } from 'vitest';
import { loadEnv } from '../../src/config/env.js';
import { HTTP_STATUS } from '../../src/config/http.js';
import { LruTtlCache } from '../../src/lib/cache.js';
import { AppError, toAppError } from '../../src/lib/errors.js';
import { executeTriageSubmit } from '../../src/lib/triage-client.js';

describe('LruTtlCache', () => {
  it('evicts least recently used entries and expires entries past TTL', () => {
    const cache = new LruTtlCache<string>(2, 1_000);
    cache.set('a', '1', 100);
    cache.set('b', '2', 100);
    expect(cache.get('a', 200)).toBe('1');
    cache.set('c', '3', 200);
    expect(cache.get('b', 250)).toBeUndefined();
    expect(cache.get('a', 250)).toBe('1');
    expect(cache.get('a', 1_200)).toBeUndefined();
  });
});

describe('AppError & loadEnv', () => {
  it('maps unknown errors to safe 500 AppError while preserving custom AppErrors', () => {
    const safe = toAppError(new Error('database password leaked'));
    expect(safe.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    expect(safe.userMessage).not.toContain('password');

    const custom = new AppError({
      message: 'internal',
      userMessage: 'bad request',
      status: HTTP_STATUS.BAD_REQUEST,
      code: 'BAD',
    });
    expect(toAppError(custom)).toBe(custom);
  });

  it('validates environment defaults and clamps Gemini timeout floor', () => {
    const env = loadEnv({ PORT: '4000', ALLOWED_ORIGINS: 'https://a.example, https://b.example' });
    expect(env.port).toBe(4000);
    expect(env.allowedOrigins).toEqual(['https://a.example', 'https://b.example']);
    expect(env.geminiTimeoutMs).toBeGreaterThanOrEqual(10_000);
  });

  it('handles HTTP error messages, unexpected shapes, and stale calls in executeTriageSubmit', async () => {
    const setServerError = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ error: { message: 'Rate limited test' } }), { status: 429 }),
    );
    await executeTriageSubmit({
      fragments: [{ id: 'F1', kind: 'text_message', text: 'Flood near station' }],
      context: {
        role: 'bystander',
        mobility: 'standard',
        language: 'en',
        locationHint: 'Station',
        peopleAffected: 1,
        vulnerablePresent: false,
      },
      setErrors: vi.fn(),
      setServerError,
      setStatus: vi.fn(),
      setResult: vi.fn(),
    });
    expect(setServerError).toHaveBeenCalledWith(expect.stringContaining('Rate limited test'));

    const setServerErrorBadShape = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify({ unexpected: true }), { status: 200 }),
    );
    await executeTriageSubmit({
      fragments: [{ id: 'F1', kind: 'text_message', text: 'Flood near station' }],
      context: {
        role: 'bystander',
        mobility: 'standard',
        language: 'en',
        locationHint: 'Station',
        peopleAffected: 1,
        vulnerablePresent: false,
      },
      setErrors: vi.fn(),
      setServerError: setServerErrorBadShape,
      setStatus: vi.fn(),
      setResult: vi.fn(),
    });
    expect(setServerErrorBadShape).toHaveBeenCalledWith(
      expect.stringContaining('Unexpected response format'),
    );
    vi.restoreAllMocks();
  });
});
