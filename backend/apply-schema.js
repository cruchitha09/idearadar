const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

(async () => {
  try {
    const conn = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: 'Ruchitha@7680',
      port: 3306,
      multipleStatements: true,
    });

    console.log('Connected to MySQL.');
    await conn.query('CREATE DATABASE IF NOT EXISTS idearadar CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
    console.log('Database idearadar ensured.');
    await conn.query('USE idearadar; DROP TABLE IF EXISTS ideas; DROP TABLE IF EXISTS users;');
    console.log('Dropped existing tables if present.');

    const sqlPath = path.resolve(__dirname, '..', 'sql', 'schema.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');
    await conn.query(sql);
    console.log('Schema applied.');

    const [rows] = await conn.query("SHOW TABLES IN idearadar LIKE 'users';");
    console.log('Users table exists:', rows.length > 0);
    await conn.end();
  } catch (err) {
    console.error('ERROR', err.message);
    process.exit(1);
  }
})();
