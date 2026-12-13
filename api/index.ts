/**
 * @module api/index
 * Vercel serverless entrypoint delegating all /api/* traffic to the shared Hono app.
 */

import { handle } from '@hono/vercel';
import { createApp } from '../src/app.js';
import { loadEnv } from '../src/config/env.js';

const app = createApp({ env: loadEnv() });

export default handle(app);
