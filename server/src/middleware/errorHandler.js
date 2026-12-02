import { isProduction } from '../config/env.js';

/**
 * Global error handler — always returns JSON.
 */
export function errorHandler(err, _req, res, _next) {
  const statusCode = err.statusCode ?? 500;
  const code = err.code ?? 'INTERNAL_ERROR';

  const message = err.message ?? 'An unexpected error occurred';

  const body = {
    success: false,
    message,
    error: {
      message,
      code,
    },
  };

  if (err.details) {
    body.error.details = err.details;
  }

  if (!isProduction && err.stack) {
    body.error.stack = err.stack;
  }

  if (statusCode >= 500) {
    console.error(`[error] ${code}:`, err.message);
    if (!isProduction && err.stack) console.error(err.stack);
  }

  return res.status(statusCode).json(body);
}

/**
 * 404 handler for undefined routes.
 */
export function notFoundHandler(req, res) {
  return res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.originalUrl} not found`,
      code: 'NOT_FOUND',
    },
  });
}

/**
 * Parse JSON body errors gracefully.
 */
export function jsonParseErrorHandler(err, _req, res, next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid JSON in request body',
        code: 'INVALID_JSON',
      },
    });
  }
  return next(err);
}
