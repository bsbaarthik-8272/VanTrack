import type { AppError } from './AppError';

/**
 * Safe diagnostic information that can be logged in development.
 *
 * Intentionally excludes the full error object and arbitrary details
 * because those values may contain sensitive backend information.
 */
interface SafeErrorLog {
  type: AppError['type'];
  statusCode?: number;
  code?: string;
  message: string;
}

/**
 * Creates a sanitized representation of an AppError for diagnostics.
 *
 * Only known, non-sensitive error metadata is included.
 * Arbitrary `details` are intentionally excluded.
 */
const toSafeErrorLog = (error: AppError): SafeErrorLog => ({
  type: error.type,
  ...(error.statusCode !== undefined && {
    statusCode: error.statusCode,
  }),
  ...(error.code !== undefined && {
    code: error.code,
  }),
  message: error.message,
});

/**
 * Logs an application-level error for developer diagnostics.
 *
 * Logging is intentionally development-only. Production does not emit
 * application error diagnostics to the JavaScript console.
 *
 * Sensitive or arbitrary error details are never logged.
 */
export const logAppError = (error: AppError): void => {
  if (!__DEV__) {
    return;
  }

  const safeError = toSafeErrorLog(error);

  // Development-only application error diagnostics.

  console.error('[App Error]', safeError);
};
