const pool = require('../config/db');

const COLUMNS = 'id, title, content, created_at, updated_at';
const escapeLike = (text) => text.replace(/[\\%_]/g, '\\$&');

// Every query filters by user_id so users can only reach their own notes.
const findAllByUser = async (userId, search = '') => {
  let sql = `SELECT ${COLUMNS} FROM notes WHERE user_id = ?`;
  const params = [userId];
  if (search) {
    const pattern = `%${escapeLike(search)}%`;
    sql += ' AND (title LIKE ? OR content LIKE ?)';
    params.push(pattern, pattern);
  }
  const [rows] = await pool.execute(`${sql} ORDER BY updated_at DESC, id DESC`, params);
  return rows;
};

const findById = async (id, userId) => {
  const [rows] = await pool.execute(
    `SELECT ${COLUMNS} FROM notes WHERE id = ? AND user_id = ?`,
    [id, userId],
  );
  return rows[0] || null;
};

const create = async (userId, { title, content }) => {
  const [result] = await pool.execute(
    'INSERT INTO notes (user_id, title, content) VALUES (?, ?, ?)',
    [userId, title, content],
  );
  return result.insertId;
};

const update = async (id, userId, { title, content }) => {
  const [result] = await pool.execute(
    'UPDATE notes SET title = ?, content = ? WHERE id = ? AND user_id = ?',
    [title, content, id, userId],
  );
  return result.affectedRows > 0;
};

const remove = async (id, userId) => {
  const [result] = await pool.execute('DELETE FROM notes WHERE id = ? AND user_id = ?', [id, userId]);
  return result.affectedRows > 0;
};

module.exports = { findAllByUser, findById, create, update, remove };
