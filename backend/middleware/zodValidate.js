const { sendError } = require('../utils/apiResponse');

function formatZodError(zodError) {
  return zodError.issues
    .map((i) => {
      const path = i.path.length ? `${i.path.join('.')}: ` : '';
      return `${path}${i.message}`;
    })
    .join('; ');
}

/** Express middleware: validates req.body with a Zod schema and sets req.validatedBody */
function validateBody(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      return sendError(res, 400, formatZodError(result.error), 'VALIDATION_ERROR');
    }
    req.validatedBody = result.data;
    return next();
  };
}

module.exports = { validateBody, formatZodError };
