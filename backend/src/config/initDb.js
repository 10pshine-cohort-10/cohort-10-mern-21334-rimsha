const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('./env');
const logger = require('../utils/logger');

const initDb = async () => {
  const { database, ...server } = env.db;
  const connection = await mysql.createConnection({ ...server, multipleStatements: true });
  try {
    const name = mysql.escapeId(database);
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${name}; USE ${name};`);
    await connection.query(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'));
    logger.info(`Database "${database}" is ready`);
  } finally {
    await connection.end();
  }
};

initDb().catch((err) => {
  logger.error({ err }, 'Database initialisation failed');
  process.exitCode = 1;
});
