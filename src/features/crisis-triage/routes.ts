/**
 * @module features/crisis-triage/routes
 * Hono HTTP endpoints for crisis triage synthesis and health diagnostics.
 */

import type { Context } from 'hono';
import { Hono } from 'hono';
import { HTTP_STATUS } from '../../config/http.js';
import { AppError } from '../../lib/errors.js';
import { logger } from '../../lib/logger.js';
import type { TriageRuntime } from '../../services/triage-runtime.js';
import type { TriageRequest } from '../../types/crisis.js';
import { triageRequestSchema } from './schemas.js';

async function parseTriageBody(c: Context): Promise<TriageRequest> {
  let rawBody: unknown;
  try {
    rawBody = await c.req.json();
  } catch (error) {
    logger.warn('Malformed JSON body on /api/triage', { error: String(error) });
    throw new AppError({
      message: 'Invalid JSON request body',
      userMessage: 'Request body must be valid JSON.',
      status: HTTP_STATUS.BAD_REQUEST,
      code: 'INVALID_JSON',
    });
  }

  const parsed = triageRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    throw new AppError({
      message: parsed.error.issues.map((i) => i.message).join('; '),
      userMessage: parsed.error.issues[0]?.message ?? 'Invalid crisis report payload.',
      status: HTTP_STATUS.BAD_REQUEST,
      code: 'VALIDATION_ERROR',
    });
  }
  return parsed.data;
}

/** Mounts health and crisis-triage endpoints onto a Hono router. */
export function createTriageRoutes(runtime: TriageRuntime): Hono {
  const routes = new Hono();

  routes.get('/health', (c) => {
    return c.json(
      { status: 'ok', aiConfigured: runtime.aiConfigured, models: runtime.models },
      HTTP_STATUS.OK,
    );
  });

  routes.post('/triage', async (c) => {
    const payload = await parseTriageBody(c);
    const result = await runtime.service.triage(payload);
    return c.json(result, HTTP_STATUS.OK);
  });

  return routes;
}
