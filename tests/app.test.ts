import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GET, POST } from '../api/index.js';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';
import { HTTP_STATUS } from '../src/config/http.js';
import {
  BODY_LIMIT_BYTES,
  MAX_AUDIO_BASE64_LENGTH,
  MAX_RATE_LIMIT_BUCKETS,
} from '../src/config/limits.js';
import { SECURITY_HEADERS } from '../src/config/security-policy.js';
import { crisisFragmentSchema } from '../src/features/crisis-triage/schemas.js';
import { CrisisTriageService } from '../src/features/crisis-triage/service.js';
import { getCrisisStrategy } from '../src/features/crisis-triage/strategies/registry.js';
import { logger } from '../src/lib/logger.js';
import { createTriageRuntime } from '../src/services/triage-runtime.js';

const BASE_ENV = loadEnv({
  NODE_ENV: 'test',
  ALLOWED_ORIGINS: 'http://localhost:5173',
  RATE_LIMIT_MAX_REQUESTS: '2',
  RATE_LIMIT_WINDOW_MS: '60000',
});

const VALID_BODY = JSON.stringify({
  fragments: [{ id: 'F1', kind: 'text_message', text: 'Flood water rising near Indiranagar' }],
  context: {
    role: 'family',
    mobility: 'trapped',
    language: 'en',
    locationHint: 'Indiranagar',
    peopleAffected: 3,
    vulnerablePresent: true,
  },
});

describe('Hono HTTP app security and routes', () => {
  it('returns 200 and hardened security headers on /api/health', async () => {
    const app = createApp({ env: BASE_ENV });
    const res = await app.request('/api/health');
    expect(res.status).toBe(HTTP_STATUS.OK);
    expect(res.headers.get('content-security-policy')).toContain("object-src 'none'");
    expect(res.headers.get('cross-origin-opener-policy')).toBe('same-origin');
    expect(res.headers.get('x-content-type-options')).toBe('nosniff');
    expect(res.headers.get('cache-control')).toBe('no-store');
  });

  it('returns 200 on valid /api/triage and 400 on invalid JSON or validation error', async () => {
    const app = createApp({ env: { ...BASE_ENV, rateLimitMaxRequests: 10 } });

    const okRes = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' },
      body: VALID_BODY,
    });
    expect(okRes.status).toBe(HTTP_STATUS.OK);

    const badJson = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' },
      body: '{bad',
    });
    expect(badJson.status).toBe(HTTP_STATUS.BAD_REQUEST);

    const badSchema = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' },
      body: JSON.stringify({ fragments: [], context: {} }),
    });
    expect(badSchema.status).toBe(HTTP_STATUS.BAD_REQUEST);
  });

  it('rejects cross-origin and malformed Origin headers with 403, never 500', async () => {
    const app = createApp({ env: BASE_ENV });

    const evilRes = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'https://evil.example' },
      body: VALID_BODY,
    });
    expect(evilRes.status).toBe(HTTP_STATUS.FORBIDDEN);

    const malformedOrigin = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'not a valid url' },
      body: VALID_BODY,
    });
    expect(malformedOrigin.status).toBe(HTTP_STATUS.FORBIDDEN);

    const crossSiteFetch = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Sec-Fetch-Site': 'cross-site' },
      body: VALID_BODY,
    });
    expect(crossSiteFetch.status).toBe(HTTP_STATUS.FORBIDDEN);

    const evilReferer = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Referer: 'https://evil.example/form' },
      body: VALID_BODY,
    });
    expect(evilReferer.status).toBe(HTTP_STATUS.FORBIDDEN);

    const wrongType = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain', Origin: 'http://localhost:5173' },
      body: VALID_BODY,
    });
    expect(wrongType.status).toBe(HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE);
  });

  it('enforces 413 payload size limit, 429 rate limit, 404 unknown routes, and safe 500 handler', async () => {
    const app = createApp({ env: BASE_ENV });

    const tooLarge = await app.request('/api/triage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': String(BODY_LIMIT_BYTES + 10),
      },
      body: VALID_BODY,
    });
    expect(tooLarge.status).toBe(HTTP_STATUS.PAYLOAD_TOO_LARGE);

    const notFound = await app.request('/api/nonexistent');
    expect(notFound.status).toBe(HTTP_STATUS.NOT_FOUND);

    await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-real-ip': '203.0.113.9' },
      body: VALID_BODY,
    });
    await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-real-ip': '203.0.113.9' },
      body: VALID_BODY,
    });
    const throttled = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-real-ip': '203.0.113.9' },
      body: VALID_BODY,
    });
    expect(throttled.status).toBe(HTTP_STATUS.TOO_MANY_REQUESTS);

    const crashingApp = createApp({
      env: BASE_ENV,
      runtime: {
        aiConfigured: false,
        models: [],
        service: new CrisisTriageService({
          name: 'crash',
          analyze: () => Promise.reject(new Error('secret internal crash')),
        }),
      },
    });
    const errRes = await crashingApp.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: VALID_BODY,
    });
    expect(errRes.status).toBe(HTTP_STATUS.INTERNAL_SERVER_ERROR);
    const errJson = (await errRes.json()) as { error: { message: string } };
    expect(errJson.error.message).not.toContain('secret internal crash');
  });

  it('validates media schema bounds, x-forwarded-for proxy parsing, runtime wiring, and logger', async () => {
    const missingMime = crisisFragmentSchema.safeParse({
      id: 'F1',
      kind: 'photo',
      mediaBase64: 'AAAA',
    });
    expect(missingMime.success).toBe(false);

    const oversizedAudio = crisisFragmentSchema.safeParse({
      id: 'F1',
      kind: 'voice_transcript',
      mediaMimeType: 'audio/mp3',
      mediaBase64: 'A'.repeat(MAX_AUDIO_BASE64_LENGTH + 5),
    });
    expect(oversizedAudio.success).toBe(false);

    const badBase64 = crisisFragmentSchema.safeParse({
      id: 'F1',
      kind: 'photo',
      mediaMimeType: 'image/jpeg',
      mediaBase64: '!!not-valid-base64!!',
    });
    expect(badBase64.success).toBe(false);

    const aiRuntime = createTriageRuntime(loadEnv({ GEMINI_API_KEY: 'test-only-placeholder' }));
    expect(aiRuntime.aiConfigured).toBe(true);
    expect(getCrisisStrategy('flood').category).toBe('flood');

    const app = createApp({ env: BASE_ENV });
    const proxyRes = await app.request('/api/triage', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '10.0.0.1, 198.51.100.7',
      },
      body: VALID_BODY,
    });
    expect(proxyRes.status).toBe(HTTP_STATUS.OK);

    const streamedTooLarge = await app.request('/api/triage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Origin: 'http://localhost:5173' },
      body: JSON.stringify({
        fragments: [{ id: 'F1', kind: 'text_message', text: 'x'.repeat(BODY_LIMIT_BYTES + 20) }],
        context: { role: 'bystander', mobility: 'standard', language: 'en' },
      }),
    });
    expect(streamedTooLarge.status).toBe(HTTP_STATUS.PAYLOAD_TOO_LARGE);

    logger.debug('Test diagnostic complete');
  });

  it('bounds in-memory rate limit buckets across many unique client IPs', async () => {
    const app = createApp({ env: { ...BASE_ENV, rateLimitMaxRequests: 5 } });
    for (let i = 0; i <= MAX_RATE_LIMIT_BUCKETS; i += 1) {
      const ip = `198.51.${String(Math.floor(i / 250))}.${String(i % 250)}`;
      const res = await app.request('/api/triage', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-real-ip': ip },
        body: VALID_BODY,
      });
      expect(res.status).toBe(HTTP_STATUS.OK);
    }
  });

  it('keeps vercel.json headers synchronized with SECURITY_HEADERS and exports Vercel HTTP handlers', async () => {
    const vercelConfig = JSON.parse(readFileSync('vercel.json', 'utf-8')) as {
      headers: { source: string; headers: { key: string; value: string }[] }[];
    };
    const rootRule = vercelConfig.headers.find((entry) => entry.source === '/(.*)');
    expect(rootRule).toBeDefined();
    const headerMap = Object.fromEntries((rootRule?.headers ?? []).map((h) => [h.key, h.value]));
    expect(headerMap).toEqual(SECURITY_HEADERS);
    expect(typeof GET).toBe('function');
    expect(typeof POST).toBe('function');
    const healthRes = await GET(new Request('https://lifebridge.local/api/health'));
    expect(healthRes.status).toBe(HTTP_STATUS.OK);
  });
});
