const db = require('../config/db');

async function findByEmail(email) {
  const rows = await db.query(
    'SELECT id, name, email, password_hash, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );
  return rows[0] || null;
}

async function findById(id) {
  const rows = await db.query(
    'SELECT id, name, email, created_at FROM users WHERE id = ? LIMIT 1',
    [id]
  );
  return rows[0] || null;
}

async function create({ name, email, passwordHash }) {
  const result = await db.query(
    'INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)',
    [name, email, passwordHash]
  );

  return findById(result.insertId);
}

module.exports = {
  findByEmail,
  findById,
  create,
};
