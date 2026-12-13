/**
 * @module config/env
 * Validated runtime environment configuration read once at startup by the composition root.
 * Ensures defaults stay safe and no raw process.env lookups scatter across the codebase.
 */

import { z } from 'zod';
import {
  DEFAULT_DEV_ORIGIN,
  DEFAULT_GEMINI_MODELS,
  DEFAULT_GEMINI_TIMEOUT_MS,
  DEFAULT_LOCAL_HOST_ORIGIN,
  DEFAULT_RATE_LIMIT_MAX_REQUESTS,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  DEFAULT_SERVER_PORT,
  MIN_GEMINI_TIMEOUT_MS,
} from './limits.js';

z.config({ jitless: true });

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(DEFAULT_SERVER_PORT),
  ALLOWED_ORIGINS: z.string().default(`${DEFAULT_DEV_ORIGIN},${DEFAULT_LOCAL_HOST_ORIGIN}`),
  GEMINI_API_KEY: z.string().trim().optional().default(''),
  GEMINI_MODEL_CHAIN: z.string().default(DEFAULT_GEMINI_MODELS.join(',')),
  GEMINI_TIMEOUT_MS: z.coerce
    .number()
    .int()
    .min(MIN_GEMINI_TIMEOUT_MS)
    .default(DEFAULT_GEMINI_TIMEOUT_MS),
  RATE_LIMIT_WINDOW_MS: z.coerce.number().int().positive().default(DEFAULT_RATE_LIMIT_WINDOW_MS),
  RATE_LIMIT_MAX_REQUESTS: z.coerce
    .number()
    .int()
    .positive()
    .default(DEFAULT_RATE_LIMIT_MAX_REQUESTS),
});

export interface AppEnv {
  nodeEnv: 'development' | 'test' | 'production';
  port: number;
  allowedOrigins: readonly string[];
  geminiApiKey: string;
  geminiModels: readonly string[];
  geminiTimeoutMs: number;
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

/** Parses and validates process environment values into a typed AppEnv contract. */
export function loadEnv(source: Record<string, string | undefined> = process.env): AppEnv {
  const parsed = envSchema.parse(source);
  const allowedOrigins = parsed.ALLOWED_ORIGINS.split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);
  const geminiModels = parsed.GEMINI_MODEL_CHAIN.split(',')
    .map((item) => item.trim())
    .filter((item) => item.length > 0);

  return {
    nodeEnv: parsed.NODE_ENV,
    port: parsed.PORT,
    allowedOrigins,
    geminiApiKey: parsed.GEMINI_API_KEY,
    geminiModels: geminiModels.length > 0 ? geminiModels : [...DEFAULT_GEMINI_MODELS],
    geminiTimeoutMs: parsed.GEMINI_TIMEOUT_MS,
    rateLimitWindowMs: parsed.RATE_LIMIT_WINDOW_MS,
    rateLimitMaxRequests: parsed.RATE_LIMIT_MAX_REQUESTS,
  };
}
