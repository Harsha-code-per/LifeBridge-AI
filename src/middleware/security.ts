/**
 * @module middleware/security
 * HTTP security headers, same-origin verification, payload bounds, IP rate limiting, and error handler.
 */

import type { Context, MiddlewareHandler } from 'hono';
import { HTTP_STATUS } from '../config/http.js';
import { BODY_LIMIT_BYTES } from '../config/limits.js';
import { API_CACHE_CONTROL, SECURITY_HEADERS } from '../config/security-policy.js';
import { AppError, toAppError } from '../lib/errors.js';
import { logger } from '../lib/logger.js';

interface RateBucket {
  timestamps: number[];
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
    throw new AppError({
      message: 'Malformed Origin header',
      userMessage: 'Cross-site request rejected.',
      status: HTTP_STATUS.FORBIDDEN,
      code: 'INVALID_ORIGIN',
    });
  }

  const isSameHost = Boolean(requestHost && parsedOrigin.host === requestHost);
  const isAllowlisted = allowedOrigins.includes(parsedOrigin.origin);
  if (!isSameHost && !isAllowlisted) {
    logger.warn('Rejected disallowed cross-origin request', {
      origin: parsedOrigin.origin,
      requestHost: requestHost ?? 'none',
    });
    throw new AppError({
      message: 'Origin not allowed',
      userMessage: 'Cross-site request rejected.',
      status: HTTP_STATUS.FORBIDDEN,
      code: 'ORIGIN_FORBIDDEN',
    });
  }
}

/** Validates Origin/Host on state-changing routes so cross-site POST requests get 403, never 500. */
export function sameOriginMiddleware(allowedOrigins: readonly string[]): MiddlewareHandler {
  return async (c, next) => {
    const isReadOnly =
      c.req.method === 'GET' || c.req.method === 'HEAD' || c.req.method === 'OPTIONS';
    const originHeader = c.req.header('origin');
    if (!isReadOnly && originHeader) {
      const requestHost = c.req.header('x-forwarded-host') ?? c.req.header('host');
      verifyOriginHeader(originHeader, requestHost, allowedOrigins);
    }
    await next();
  };
}

/** Rejects oversized request bodies early using Content-Length before JSON parsing. */
export function bodySizeLimitMiddleware(maxBytes = BODY_LIMIT_BYTES): MiddlewareHandler {
  return async (c, next) => {
    const contentLength = c.req.header('content-length');
    if (contentLength !== undefined) {
      const bytes = Number(contentLength);
      if (Number.isFinite(bytes) && bytes > maxBytes) {
        throw new AppError({
          message: `Payload size ${String(bytes)} exceeds limit ${String(maxBytes)}`,
          userMessage: 'Submitted fragments exceed the maximum allowed upload size.',
          status: HTTP_STATUS.PAYLOAD_TOO_LARGE,
          code: 'PAYLOAD_TOO_LARGE',
        });
      }
    }
    await next();
  };
}

/** Enforces a sliding-window per-IP request limit on API routes. */
export function rateLimitMiddleware(windowMs: number, maxRequests: number): MiddlewareHandler {
  const buckets = new Map<string, RateBucket>();

  return async (c, next) => {
    const now = Date.now();
    const clientIp = extractClientIp(c);
    const existing = buckets.get(clientIp) ?? { timestamps: [] };
    const recent = existing.timestamps.filter((ts) => now - ts < windowMs);

    if (recent.length >= maxRequests) {
      logger.warn('Rate limit exceeded', { clientIp, count: recent.length });
      throw new AppError({
        message: 'Rate limit exceeded',
        userMessage: 'Too many triage requests in a short window. Please wait a minute.',
        status: HTTP_STATUS.TOO_MANY_REQUESTS,
        code: 'RATE_LIMITED',
      });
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
