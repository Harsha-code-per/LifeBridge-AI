/**
 * @module lib/logger
 * Structured JSON logger with severity levels; the sole module permitted to write to stdout/stderr.
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogEntry {
  level: LogLevel;
  message: string;
  timestamp: string;
  context?: Record<string, unknown>;
}

function writeLog(level: LogLevel, message: string, context?: Record<string, unknown>): void {
  const entry: LogEntry = {
    level,
    message,
    timestamp: new Date().toISOString(),
    ...(context !== undefined ? { context } : {}),
  };
  const serialized = JSON.stringify(entry);
  if (level === 'error') {
    console.error(serialized);
    return;
  }
  if (level === 'warn') {
    console.warn(serialized);
    return;
  }
  console.info(serialized);
}

export const logger = {
  debug: (message: string, context?: Record<string, unknown>): void => {
    writeLog('debug', message, context);
  },
  info: (message: string, context?: Record<string, unknown>): void => {
    writeLog('info', message, context);
  },
  warn: (message: string, context?: Record<string, unknown>): void => {
    writeLog('warn', message, context);
  },
  error: (message: string, context?: Record<string, unknown>): void => {
    writeLog('error', message, context);
  },
};
