/**
 * @module app
 * Hono application factory shared across local Node execution, HTTP tests, and Vercel serverless deployment.
 */

import { Hono } from 'hono';
import { compress } from 'hono/compress';
import type { AppEnv } from './config/env.js';
import { HTTP_STATUS } from './config/http.js';
import { BODY_LIMIT_BYTES } from './config/limits.js';
import { createTriageRoutes } from './features/crisis-triage/routes.js';
import {
  bodySizeLimitMiddleware,
  handleAppError,
  rateLimitMiddleware,
  sameOriginMiddleware,
  securityHeadersMiddleware,
} from './middleware/security.js';
import { createTriageRuntime, type TriageRuntime } from './services/triage-runtime.js';

interface CreateAppOptions {
  env: AppEnv;
  runtime?: TriageRuntime;
}

/** Builds a hardened Hono instance with security middleware, rate limiting, and API routes. */
export function createApp(options: CreateAppOptions): Hono {
  const app = new Hono();
  const runtime = options.runtime ?? createTriageRuntime(options.env);

  app.use('*', compress());
  app.use('*', securityHeadersMiddleware());
  app.use('/api/*', sameOriginMiddleware(options.env.allowedOrigins));
  app.use('/api/*', bodySizeLimitMiddleware(BODY_LIMIT_BYTES));
  app.use(
    '/api/triage',
    rateLimitMiddleware(options.env.rateLimitWindowMs, options.env.rateLimitMaxRequests),
  );

  app.route('/api', createTriageRoutes(runtime));

  app.notFound((c) => {
    return c.json(
      {
        error: {
          code: 'NOT_FOUND',
          message: 'Requested endpoint does not exist.',
        },
      },
      HTTP_STATUS.NOT_FOUND,
    );
  });

  app.onError(handleAppError);

  return app;
}
