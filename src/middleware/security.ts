/**
 * @module middleware/security
 * HTTP security headers, same-origin verification, payload bounds, IP rate limiting, and error handler.
 */

import type { Context, MiddlewareHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { BODY_LIMIT_BYTES, MAX_RATE_LIMIT_BUCKETS } from '../config/limits.js';
import { API_CACHE_CONTROL, SECURITY_HEADERS } from '../config/security-policy.js';
import { AppError, toAppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

interface RateBucket {
  timestamps: number[];
}

function isReadOnlyMethod(method: string): boolean {
  return method === 'GET' || method === 'HEAD' || method === 'OPTIONS';
}

/** Extracts the client IP from trusted proxy headers without trusting spoofed left-hand hops. */
function extractClientIp(c: Context): string {
  const vercelIp = c.req.header('x-real-ip')?.trim();
  if (vercelIp) {
    return vercelIp;
  }
  const forwarded = c.req.header('x-forwarded-for');
  if (forwarded) {
    const parts = forwarded
      .split(',')
      .map((part) => part.trim())
      .filter((part) => part.length > 0);
    const lastHop = parts[parts.length - 1];
    if (lastHop) {
      return lastHop;
    }
  }
  return 'unknown';
}

/** Applies hardened security headers and disables caching on dynamic API responses. */
export function securityHeadersMiddleware(): MiddlewareHandler {
  return async (c, next) => {
    await next();
    for (const [headerName, headerValue] of Object.entries(SECURITY_HEADERS)) {
      c.header(headerName, headerValue);
    }
    if (c.req.path.startsWith('/api/')) {
      c.header('Cache-Control', API_CACHE_CONTROL);
    }
  };
}

function rejectForbiddenOrigin(message: string, code: string): never {
  throw new AppError({
    message,
    userMessage: 'Cross-site request rejected.',
    status: HTTP_STATUS.FORBIDDEN,
    code,
  });
}

function verifyOriginHeader(
  originHeader: string,
  requestHost: string | undefined,
  allowedOrigins: readonly string[],
): void {
  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
  } catch (error) {
    logger.warn('Rejected malformed Origin header', { originHeader, error: String(error) });
    rejectForbiddenOrigin('Malformed Origin header', 'INVALID_ORIGIN');
  }

  const isSameHost = Boolean(requestHost && parsedOrigin.host === requestHost);
  const isAllowlisted = allowedOrigins.includes(parsedOrigin.origin);
  if (!isSameHost && !isAllowlisted) {
    logger.warn('Rejected disallowed cross-origin request', {
      origin: parsedOrigin.origin,
      requestHost: requestHost ?? 'none',
    });
    rejectForbiddenOrigin('Origin not allowed', 'ORIGIN_FORBIDDEN');
  }
}

function verifyJsonContentType(contentType: string | undefined): void {
  if (!contentType?.toLowerCase().includes('application/json')) {
    throw new AppError({
      message: `Unsupported Content-Type: ${contentType ?? 'none'}`,
      userMessage: 'Requests must use application/json content type.',
      status: HTTP_STATUS.UNSUPPORTED_MEDIA_TYPE,
      code: 'UNSUPPORTED_MEDIA_TYPE',
    });
  }
}

/** Validates Origin/Referer/Sec-Fetch-Site and JSON Content-Type on state-changing routes. */
export function sameOriginMiddleware(allowedOrigins: readonly string[]): MiddlewareHandler {
  return async (c, next) => {
    if (!isReadOnlyMethod(c.req.method)) {
      if (c.req.header('sec-fetch-site') === 'cross-site') {
        rejectForbiddenOrigin('Cross-site fetch rejected', 'ORIGIN_FORBIDDEN');
      }
      const requestHost = c.req.header('x-forwarded-host') ?? c.req.header('host');
      const originHeader = c.req.header('origin');
      const refererHeader = c.req.header('referer');
      if (originHeader) {
        verifyOriginHeader(originHeader, requestHost, allowedOrigins);
      } else if (refererHeader) {
        verifyOriginHeader(refererHeader, requestHost, allowedOrigins);
      }
      verifyJsonContentType(c.req.header('content-type'));
    }
    await next();
  };
}

function throwPayloadTooLarge(bytes: number, maxBytes: number): never {
  throw new AppError({
    message: `Payload size ${String(bytes)} exceeds limit ${String(maxBytes)}`,
    userMessage: 'Submitted fragments exceed the maximum allowed upload size.',
    status: HTTP_STATUS.PAYLOAD_TOO_LARGE,
    code: 'PAYLOAD_TOO_LARGE',
  });
}

/** Rejects oversized request bodies via Content-Length fast path and streamed byte count check. */
export function bodySizeLimitMiddleware(maxBytes = BODY_LIMIT_BYTES): MiddlewareHandler {
  return async (c, next) => {
    const contentLength = c.req.header('content-length');
    if (contentLength !== undefined) {
      const bytes = Number(contentLength);
      if (Number.isFinite(bytes) && bytes > maxBytes) {
        throwPayloadTooLarge(bytes, maxBytes);
      }
    }
    if (!isReadOnlyMethod(c.req.method) && c.req.raw.body) {
      const actualBytes = (await c.req.raw.clone().arrayBuffer()).byteLength;
      if (actualBytes > maxBytes) {
        throwPayloadTooLarge(actualBytes, maxBytes);
      }
    }
    await next();
  };
}

function pruneBuckets(buckets: Map<string, RateBucket>, now: number, windowMs: number): void {
  for (const [key, bucket] of buckets.entries()) {
    if (!bucket.timestamps.some((ts) => now - ts < windowMs)) {
      buckets.delete(key);
    }
  }
  while (buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
    const oldestKey = buckets.keys().next().value;
    if (!oldestKey) {
      break;
    }
    buckets.delete(oldestKey);
  }
}

/** Enforces a bounded sliding-window per-IP request limit on API routes. */
export function rateLimitMiddleware(windowMs: number, maxRequests: number): MiddlewareHandler {
  const buckets = new Map<string, RateBucket>();

  return async (c, next) => {
    const now = Date.now();
    const clientIp = extractClientIp(c);
    const existing = buckets.get(clientIp);
    const recent = (existing?.timestamps ?? []).filter((ts) => now - ts < windowMs);

    if (recent.length >= maxRequests) {
      logger.warn('Rate limit exceeded', { clientIp, count: recent.length });
      throw new AppError({
        message: 'Rate limit exceeded',
        userMessage: 'Too many triage requests in a short window. Please wait a minute.',
        status: HTTP_STATUS.TOO_MANY_REQUESTS,
        code: 'RATE_LIMITED',
      });
    }

    if (!existing && buckets.size >= MAX_RATE_LIMIT_BUCKETS) {
      pruneBuckets(buckets, now, windowMs);
    }
    recent.push(now);
    buckets.set(clientIp, { timestamps: recent });
    await next();
  };
}

/** Central Hono error handler returning structured safe JSON responses. */
export function handleAppError(error: unknown, c: Context): Response {
  const appError = toAppError(error);
  logger.error('Request failed', {
    code: appError.code,
    status: appError.status,
    message: appError.message,
  });
  return c.json(
    {
      error: {
        code: appError.code,
        message: appError.userMessage,
      },
    },
    appError.status,
  );
}
