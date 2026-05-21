const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendError } = require('../utils/apiResponse');

function getTokenFromHeader(req) {
  const auth = req.headers.authorization;
  if (!auth || typeof auth !== 'string') return null;
  const [type, token] = auth.split(' ');
  if (type !== 'Bearer' || !token) return null;
  return token;
}

async function protect(req, res, next) {
  try {
    const token = getTokenFromHeader(req);
    if (!token) return sendError(res, 401, 'Not authorized', 'UNAUTHORIZED');

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return sendError(res, 500, 'Server misconfigured: JWT_SECRET not set', 'MISCONFIGURED');
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) return sendError(res, 401, 'Not authorized', 'UNAUTHORIZED');

    req.user = user;
    return next();
  } catch (err) {
    return sendError(res, 401, 'Not authorized', 'UNAUTHORIZED');
  }
}

function adminOnly(req, res, next) {
  if (req.user && req.user.isAdmin) return next();
  return sendError(res, 403, 'Admin only', 'FORBIDDEN');
}

module.exports = { protect, adminOnly };
