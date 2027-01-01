const mysql = require('mysql2/promise');
const env = require('./env');

// Connections are opened lazily, on the first query.
const pool = mysql.createPool({ ...env.db, connectionLimit: 10 });

module.exports = pool;
