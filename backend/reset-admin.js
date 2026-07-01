require('dotenv').config();
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');

const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: process.env.DB_PORT || 5432,
  database: process.env.DB_NAME || 'kpi_db',
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || '',
});

async function run() {
  const hash = bcrypt.hashSync('admin123', 10);
  await pool.query('DELETE FROM users WHERE username = $1', ['admin']);
  await pool.query(
    'INSERT INTO users (username, password, full_name, role) VALUES ($1,$2,$3,$4)',
    ['admin', hash, 'Administrator', 'admin']
  );
  console.log('Admin muvaffaqiyatli yaratildi: admin / admin123');
  pool.end();
}

run().catch(e => {
  console.error('Xato:', e.message, '| Code:', e.code, '| Detail:', e.detail);
  console.error('DB sozlamalar:', {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
  });
  pool.end();
});
