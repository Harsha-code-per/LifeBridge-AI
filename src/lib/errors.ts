/**
 * @module lib/errors
 * Typed application error class separating safe user-facing messages from internal diagnostics.
 */

import { HTTP_STATUS, type HttpStatusCode } from '../config/http.js';

export class AppError extends Error {
  readonly status: HttpStatusCode;
  readonly code: string;
  readonly userMessage: string;

  constructor(options: {
    message: string;
    userMessage: string;
    status?: HttpStatusCode;
    code?: string;
  }) {
    super(options.message);
    this.name = 'AppError';
    this.status = options.status ?? HTTP_STATUS.INTERNAL_SERVER_ERROR;
    this.code = options.code ?? 'INTERNAL_ERROR';
    this.userMessage = options.userMessage;
  }
}

/** Converts an unknown thrown value into a safe user-facing AppError without leaking internals. */
export function toAppError(error: unknown): AppError {
  if (error instanceof AppError) {
    return error;
  }
  const message = error instanceof Error ? error.message : 'Unexpected failure';
  return new AppError({
    message,
    userMessage: 'Something went wrong while analyzing the crisis report. Please try again.',
    status: HTTP_STATUS.INTERNAL_SERVER_ERROR,
    code: 'UNEXPECTED_ERROR',
  });
}
