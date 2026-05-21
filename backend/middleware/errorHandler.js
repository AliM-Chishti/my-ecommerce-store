const { sendError } = require('../utils/apiResponse');

function notFound(req, res) {
  return sendError(res, 404, 'Resource not found', 'NOT_FOUND');
}

function errorHandler(err, req, res, next) {
  let statusCode = Number(err.statusCode || res.statusCode) || 500;
  if (statusCode < 400) statusCode = 500;

  if (err?.code === 11000) {
    return sendError(res, 409, 'A record with this value already exists', 'DUPLICATE_KEY');
  }

  if (err?.name === 'CastError') {
    return sendError(res, 400, 'Invalid id', 'CAST_ERROR');
  }
  if (err?.name === 'ValidationError') {
    return sendError(res, 400, err.message, 'VALIDATION_ERROR');
  }
  if (err?.name === 'JsonWebTokenError' || err?.name === 'TokenExpiredError') {
    return sendError(res, 401, 'Not authorized', 'INVALID_TOKEN');
  }

  const message = typeof err?.message === 'string' ? err.message : 'Server error';
  const code = typeof err?.code === 'string' && err.code !== '11000' ? err.code : 'SERVER_ERROR';

  if (statusCode >= 500) {
    const publicMessage =
      process.env.NODE_ENV === 'production' ? 'An unexpected error occurred. Please try again later.' : message;
    return sendError(res, statusCode, publicMessage, code);
  }

  return sendError(res, statusCode, message, code);
}

module.exports = { notFound, errorHandler };
