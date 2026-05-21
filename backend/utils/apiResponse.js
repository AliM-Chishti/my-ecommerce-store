/**
 * Consistent JSON envelope for API responses.
 * Success: { success: true, data, message? }
 * Error:   { success: false, message, error? }
 */

function sendSuccess(res, statusCode, data, message) {
  const body = { success: true, data };
  if (message) body.message = message;
  return res.status(statusCode).json(body);
}

function sendError(res, statusCode, message, errorCode) {
  const body = { success: false, message };
  if (errorCode) body.error = errorCode;
  return res.status(statusCode).json(body);
}

module.exports = { sendSuccess, sendError };
