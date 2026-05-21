const crypto = require('crypto');
const { sendError } = require('../utils/apiResponse');

function adminKey(req, res, next) {
    const expected = process.env.ADMIN_API_KEY;
    if (!expected) return sendError(res, 500, 'Server misconfigured: ADMIN_API_KEY not set', 'MISCONFIGURED');

    const provided = req.header('X-Admin-Key');
    if (!provided) return sendError(res, 401, 'Unauthorized', 'UNAUTHORIZED');

    if (provided.length !== expected.length) {
        return sendError(res, 401, 'Unauthorized', 'UNAUTHORIZED');
    }

    if (!crypto.timingSafeEqual(Buffer.from(provided), Buffer.from(expected))) {
        return sendError(res, 401, 'Unauthorized', 'UNAUTHORIZED');
    }

    return next();
}

module.exports = adminKey;
