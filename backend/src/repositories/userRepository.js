const pool = require('../config/db');

const findByEmail = async (email) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email, password_hash FROM users WHERE email = ?',
    [email],
  );
  return rows[0] || null;
};

const findById = async (id) => {
  const [rows] = await pool.execute(
    'SELECT id, name, email, created_at FROM users WHERE id = ?',
    [id],
  );
  return rows[0] || null;
};

const create = async ({ name, email, passwordHash }) => {
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash],
  );
  return { id: result.insertId, name, email };
};

module.exports = { findByEmail, findById, create };
