const pino = require('pino');
const env = require('../config/env');

const logger = pino({
  level: env.logLevel,
  redact: ['req.headers.authorization', 'req.headers.cookie'],
  transport: env.nodeEnv === 'development' ? { target: 'pino-pretty' } : undefined,
});

module.exports = logger;
