const jwt = require('jsonwebtoken');
const env = require('../config/env');
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

function authenticate(req, _res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    logger.warn({ path: req.originalUrl }, 'Missing or invalid auth header');
    return next(new AppError('Please log in to continue', 401));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: payload.id, email: payload.email };
    return next();
  } catch (error) {
    logger.warn({ err: error.message }, 'Invalid or expired token');
    return next(new AppError('Your session has expired. Please log in again.', 401));
  }
}

module.exports = { authenticate };
