const logger = require('../utils/logger');

const notFound = (req, res) => {
  res.status(404).json({ message: `Route ${req.method} ${req.originalUrl} not found` });
};

// Express recognises an error handler by its four arguments.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  const status = err.statusCode || err.status || 500;

  if (status >= 500) {
    logger.error({ err, path: req.originalUrl }, 'Unhandled error');
  } else {
    logger.warn({ status, path: req.originalUrl }, err.message);
  }

  const message = status >= 500 ? 'Something went wrong. Please try again.' : err.message;
  res.status(status).json({ message });
};

module.exports = { notFound, errorHandler };
