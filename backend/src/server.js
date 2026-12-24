const { createApp } = require('./app');
const env = require('./config/env');
const { waitForDatabase, initSchema } = require('./config/db');
const logger = require('./utils/logger');

async function start() {
  try {
    await waitForDatabase();
    await initSchema();

    const app = createApp();
    app.listen(env.port, () => {
      logger.info({ port: env.port }, 'Notes API started');
    });
  } catch (error) {
    logger.fatal({ err: error }, 'Failed to start server');
    process.exit(1);
  }
}

start();
