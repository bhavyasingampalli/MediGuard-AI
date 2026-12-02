export function success(res, data, statusCode = 200, meta = null) {
  const body = {
    success: true,
    data,
  };

  if (meta) {
    body.meta = meta;
  }

  return res.status(statusCode).json(body);
}

export function error(res, err) {
  const statusCode = err.statusCode ?? 500;
  const body = {
    success: false,
    error: {
      message: err.message ?? 'An unexpected error occurred',
      code: err.code ?? 'INTERNAL_ERROR',
    },
  };

  if (err.details) {
    body.error.details = err.details;
  }

  return res.status(statusCode).json(body);
}
