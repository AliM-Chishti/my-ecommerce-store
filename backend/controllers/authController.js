const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendSuccess, sendError } = require('../utils/apiResponse');

function signToken(user) {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    const err = new Error('Server misconfigured: JWT_SECRET not set');
    err.statusCode = 500;
    throw err;
  }
  return jwt.sign(
    { id: user._id.toString(), isAdmin: Boolean(user.isAdmin) },
    secret,
    { expiresIn: '30d' }
  );
}

function sanitizeUser(user) {
  return {
    _id: user._id,
    name: user.name,
    email: user.email,
    isAdmin: user.isAdmin,
  };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password } = req.validatedBody;

    const normalizedEmail = email.trim().toLowerCase();
    const exists = await User.findOne({ email: normalizedEmail });
    if (exists) return sendError(res, 409, 'User already exists', 'DUPLICATE_USER');

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = signToken(user);
    return sendSuccess(res, 201, { token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.validatedBody;

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) return sendError(res, 401, 'Invalid credentials', 'INVALID_CREDENTIALS');

    const ok = await user.matchPassword(password);
    if (!ok) return sendError(res, 401, 'Invalid credentials', 'INVALID_CREDENTIALS');

    const token = signToken(user);
    return sendSuccess(res, 200, { token, user: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
};
