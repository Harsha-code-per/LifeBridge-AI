/**
 * @module api/index
 * Vercel Web-standard serverless entrypoint exporting GET and POST handlers for /api/* routes.
 */

import { handle } from '@hono/vercel';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

const app = createApp({ env: loadEnv() });
const handler = handle(app);

export const GET = handler;
export const POST = handler;
