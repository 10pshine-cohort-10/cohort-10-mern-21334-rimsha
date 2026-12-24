const pino = require('pino');
const env = require('../config/env');

const isTest = env.nodeEnv === 'test' || process.env.LOG_LEVEL === 'silent';
const isPretty = env.nodeEnv === 'development' && !isTest;

const logger = pino({
  level: isTest ? 'silent' : env.logLevel,
  transport: isPretty
    ? {
        target: 'pino-pretty',
        options: { colorize: true, translateTime: 'SYS:standard' },
      }
    : undefined,
});

module.exports = logger;
