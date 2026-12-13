/**
 * @module server
 * Local Node HTTP server serving the Hono API and, in production mode, the built Vite frontend.
 */

import { existsSync } from 'node:fs';
import { serve } from '@hono/node-server';
import { serveStatic } from '@hono/node-server/serve-static';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { ASSET_CACHE_CONTROL } from './config/security-policy.js';
import { logger } from './lib/logger.js';

const env = loadEnv();
const app = createApp({ env });

if (existsSync('dist/index.html')) {
  app.use('/assets/*', async (c, next) => {
    await next();
    c.header('Cache-Control', ASSET_CACHE_CONTROL);
  });
  app.use('/*', serveStatic({ root: './dist' }));
  app.get('*', serveStatic({ path: './dist/index.html' }));
}

serve(
  {
    fetch: app.fetch,
    port: env.port,
  },
  () => {
    logger.info('LIFEBridge server listening', {
      port: env.port,
      nodeEnv: env.nodeEnv,
      aiConfigured: env.geminiApiKey.length > 0,
    });
  },
);
