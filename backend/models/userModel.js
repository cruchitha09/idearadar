const db = require('../db');

exports.findByUsername = async (username) => {
  const [rows] = await db.query('SELECT * FROM users WHERE username = ?', [username]);
  return rows[0];
};

exports.create = async ({ username, passwordHash }) => {
  const [result] = await db.query(
    'INSERT INTO users (username, password_hash) VALUES (?, ?)',
    [username, passwordHash]
  );
  return exports.findById(result.insertId);
};

exports.findById = async (id) => {
  const [rows] = await db.query('SELECT id, username, created_at FROM users WHERE id = ?', [id]);
  return rows[0];
};