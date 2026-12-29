const app = require('./app');
const env = require('./config/env');
const logger = require('./utils/logger');

if (!env.jwtSecret) {
  logger.fatal('JWT_SECRET is not set. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

process.on('unhandledRejection', (err) => {
  logger.fatal({ err }, 'Unhandled promise rejection');
  process.exit(1);
});

app.listen(env.port, () => logger.info(`API listening on port ${env.port}`));
