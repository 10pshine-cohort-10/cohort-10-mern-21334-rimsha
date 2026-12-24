const db = require('../config/db');

async function findAllByUser(userId, search = '') {
  const term = `%${search}%`;
  return db.query(
    `SELECT id, user_id, title, content, created_at, updated_at
     FROM notes
     WHERE user_id = ?
       AND (? = '' OR title LIKE ? OR content LIKE ?)
     ORDER BY updated_at DESC`,
    [userId, search, term, term]
  );
}

async function findByIdForUser(noteId, userId) {
  const rows = await db.query(
    `SELECT id, user_id, title, content, created_at, updated_at
     FROM notes
     WHERE id = ? AND user_id = ?
     LIMIT 1`,
    [noteId, userId]
  );
  return rows[0] || null;
}

async function create({ userId, title, content }) {
  const result = await db.query(
    'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
    [userId, title, content]
  );
  return findByIdForUser(result.insertId, userId);
}

async function update({ noteId, userId, title, content }) {
  await db.query(
    'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
    [title, content, noteId, userId]
  );
  return findByIdForUser(noteId, userId);
}

async function remove(noteId, userId) {
  const result = await db.query('DELETE FROM notes WHERE id = ? AND user_id = ?', [
    noteId,
    userId,
  ]);
  return result.affectedRows > 0;
}

module.exports = {
  findAllByUser,
  findByIdForUser,
  create,
  update,
  remove,
};
