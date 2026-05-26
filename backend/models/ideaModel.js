const db = require('../db');

exports.getAll = async () => {
  const [rows] = await db.query('SELECT * FROM ideas ORDER BY created_at DESC');
  return rows;
};

exports.getAllByUser = async (userId) => {
  const [rows] = await db.query('SELECT * FROM ideas WHERE user_id = ? ORDER BY created_at DESC', [userId]);
  return rows;
};

exports.getAllOthers = async (userId) => {
  const [rows] = await db.query('SELECT * FROM ideas WHERE user_id != ? ORDER BY created_at DESC', [userId]);
  return rows;
};

exports.getById = async (id) => {
  const [rows] = await db.query('SELECT * FROM ideas WHERE id = ?', [id]);
  return rows[0];
};

exports.create = async ({ userId, title, description, category }) => {
  const [result] = await db.query(
    'INSERT INTO ideas (user_id, project_title, description, category) VALUES (?, ?, ?, ?)',
    [userId, title, description, category]
  );
  return exports.getById(result.insertId);
};

exports.update = async (id, { title, description, category }) => {
  const [result] = await db.query(
    'UPDATE ideas SET project_title = ?, description = ?, category = ? WHERE id = ?',
    [title, description, category, id]
  );
  if (result.affectedRows === 0) return null;
  return exports.getById(id);
};

exports.delete = async (id) => {
  const [result] = await db.query('DELETE FROM ideas WHERE id = ?', [id]);
  return result.affectedRows > 0;
};
