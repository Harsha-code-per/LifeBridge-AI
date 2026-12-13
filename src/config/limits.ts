/**
 * @module config/limits
 * Centralized numeric bounds, timeouts, and severity thresholds shared across server, engine, and UI.
 * Keeping every limit in one module prevents drift between validation, scoring, and UI meters.
 */

export const BODY_LIMIT_BYTES = 1_500_000;
export const MAX_FRAGMENTS = 6;
export const MAX_FRAGMENT_TEXT_LENGTH = 2_000;
export const MAX_IMAGE_BASE64_LENGTH = 900_000;
export const MAX_AUDIO_BASE64_LENGTH = 700_000;
export const MAX_LOCATION_HINT_LENGTH = 160;
export const MAX_SUMMARY_LENGTH = 420;
export const MAX_STEP_TEXT_LENGTH = 240;

export const DEFAULT_GEMINI_TIMEOUT_MS = 20_000;
export const MIN_GEMINI_TIMEOUT_MS = 10_000;
export const GEMINI_TEMPERATURE = 0.2;
export const GEMINI_MAX_OUTPUT_TOKENS = 1_200;

export const CACHE_MAX_ENTRIES = 128;
export const CACHE_TTL_MS = 15 * 60 * 1_000;

export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
export const DEFAULT_RATE_LIMIT_MAX_REQUESTS = 30;
export const MAX_RATE_LIMIT_BUCKETS = 1_000;
export const DEFAULT_SERVER_PORT = 3_001;

export const SEVERITY_CRITICAL_THRESHOLD = 80;
export const SEVERITY_HIGH_THRESHOLD = 60;
export const SEVERITY_MODERATE_THRESHOLD = 35;
export const MAX_SEVERITY_SCORE = 100;

export const GOLDEN_HOUR_MINUTES_CRITICAL = 20;
export const GOLDEN_HOUR_MINUTES_HIGH = 45;
export const GOLDEN_HOUR_MINUTES_MODERATE = 120;
export const GOLDEN_HOUR_MINUTES_LOW = 360;

export const IMAGE_MAX_DIMENSION = 960;
export const IMAGE_JPEG_QUALITY = 0.78;
export const MAX_CRITICAL_FACTS = 5;
export const DEFAULT_DEV_ORIGIN = 'http://localhost:5173';
export const DEFAULT_LOCAL_HOST_ORIGIN = 'http://127.0.0.1:5173';
/** Ordered Gemini model chain (primary Gemini 3 Lite verified live in production; 2.5 Flash fallbacks). */
export const DEFAULT_GEMINI_MODELS = [
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash',
  'gemini-2.5-flash-lite',
] as const;
