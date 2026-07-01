require('dotenv').config();
const bcrypt = require('bcryptjs');

// PostgreSQL yoki SQLite — .env da DB_TYPE=postgres bo'lsa PG, aks holda SQLite
const DB_TYPE = process.env.DB_TYPE || 'sqlite';

let db;

if (DB_TYPE === 'postgres') {
  const { Pool } = require('pg');
  db = new Pool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'kpi_db',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  });
  db.type = 'postgres';
} else {
  const sqlite3 = require('sqlite3').verbose();
  const path = require('path');
  const sqliteDb = new sqlite3.Database(path.join(__dirname, 'kpi.db'));
  // pg-style query wrapper
  db = {
    type: 'sqlite',
    query: (sql, params = []) => new Promise((resolve, reject) => {
      // SELECT
      const trimmed = sql.trim().toUpperCase();
      if (trimmed.startsWith('SELECT') || trimmed.startsWith('WITH')) {
        // pg $1,$2 -> ? ga o'tkazish
        const converted = sql.replace(/\$\d+/g, '?');
        sqliteDb.all(converted, params, (err, rows) => {
          if (err) return reject(err);
          resolve({ rows });
        });
      } else {
        // RETURNING ni olib tashlaymiz (SQLite qo'llab-quvvatlamaydi)
        const noReturning = sql.replace(/RETURNING\s+\w+/gi, '');
        const converted = noReturning.replace(/\$\d+/g, '?');
        sqliteDb.run(converted, params, function(err) {
          if (err) return reject(err);
          // lastID ni rows ga solamiz (INSERT uchun)
          resolve({ rows: [{ id: this.lastID }], rowCount: this.changes, lastID: this.lastID });
        });
      }
    })
  };
}

async function init() {
  if (DB_TYPE === 'sqlite') {
    // SQLite jadvallar
    await db.query(`CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      full_name TEXT NOT NULL,
      role TEXT DEFAULT 'admin',
      employee_id INTEGER DEFAULT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    // employee_id ustunini mavjud jadvalga qo'shish (migration)
    try { await db.query(`ALTER TABLE users ADD COLUMN employee_id INTEGER DEFAULT NULL`); } catch(e) {}
    await db.query(`CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      position TEXT NOT NULL,
      department TEXT DEFAULT 'Raqamlashtirish bo''limi',
      phone TEXT, email TEXT, hired_date TEXT,
      work_type TEXT DEFAULT 'A',
      work_load REAL DEFAULT 1.0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )`);
    await db.query(`CREATE TABLE IF NOT EXISTS kpi_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
      period TEXT NOT NULL,
      period_type TEXT DEFAULT 'quarterly',
      uptime_score REAL DEFAULT 0, server_stability_score REAL DEFAULT 0, issue_resolution_score REAL DEFAULT 0,
      digitization_ratio_score REAL DEFAULT 0, new_it_services_score REAL DEFAULT 0, paper_reduction_score REAL DEFAULT 0,
      user_growth_score REAL DEFAULT 0, user_satisfaction_score REAL DEFAULT 0, request_speed_score REAL DEFAULT 0,
      new_projects_score REAL DEFAULT 0, new_technologies_score REAL DEFAULT 0, initiatives_score REAL DEFAULT 0,
      security_incidents_score REAL DEFAULT 0, data_protection_score REAL DEFAULT 0, backup_score REAL DEFAULT 0,
      discipline_score REAL DEFAULT 0, training_score REAL DEFAULT 0, teamwork_score REAL DEFAULT 0,
      total_score REAL DEFAULT 0, grade TEXT DEFAULT '', notes TEXT DEFAULT '',
      created_by INTEGER, created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(employee_id, period)
    )`);
  } else {
    // PostgreSQL jadvallar
    await db.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY, username VARCHAR(100) UNIQUE NOT NULL,
        password TEXT NOT NULL, full_name VARCHAR(200) NOT NULL,
        role VARCHAR(50) DEFAULT 'admin', created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS employees (
        id SERIAL PRIMARY KEY, full_name VARCHAR(200) NOT NULL,
        position VARCHAR(200) NOT NULL, department VARCHAR(200) DEFAULT 'Raqamlashtirish bo''limi',
        phone VARCHAR(50), email VARCHAR(100), hired_date DATE,
        is_active INTEGER DEFAULT 1, created_at TIMESTAMP DEFAULT NOW()
      );
      CREATE TABLE IF NOT EXISTS kpi_records (
        id SERIAL PRIMARY KEY,
        employee_id INTEGER NOT NULL REFERENCES employees(id) ON DELETE CASCADE,
        period VARCHAR(50) NOT NULL, period_type VARCHAR(20) DEFAULT 'quarterly',
        uptime_score NUMERIC DEFAULT 0, server_stability_score NUMERIC DEFAULT 0, issue_resolution_score NUMERIC DEFAULT 0,
        digitization_ratio_score NUMERIC DEFAULT 0, new_it_services_score NUMERIC DEFAULT 0, paper_reduction_score NUMERIC DEFAULT 0,
        user_growth_score NUMERIC DEFAULT 0, user_satisfaction_score NUMERIC DEFAULT 0, request_speed_score NUMERIC DEFAULT 0,
        new_projects_score NUMERIC DEFAULT 0, new_technologies_score NUMERIC DEFAULT 0, initiatives_score NUMERIC DEFAULT 0,
        security_incidents_score NUMERIC DEFAULT 0, data_protection_score NUMERIC DEFAULT 0, backup_score NUMERIC DEFAULT 0,
        discipline_score NUMERIC DEFAULT 0, training_score NUMERIC DEFAULT 0, teamwork_score NUMERIC DEFAULT 0,
        total_score NUMERIC DEFAULT 0, grade VARCHAR(5) DEFAULT '', notes TEXT DEFAULT '',
        created_by INTEGER, created_at TIMESTAMP DEFAULT NOW(),
        UNIQUE(employee_id, period)
      );
    `);
  }

  // Default admin
  const { rows } = await db.query('SELECT id FROM users WHERE username = $1', ['admin']);
  if (rows.length === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    await db.query(
      'INSERT INTO users (username, password, full_name, role) VALUES ($1,$2,$3,$4)',
      ['admin', hash, 'Administrator', 'admin']
    );
    console.log('✅ Default admin yaratildi: admin / admin123');
  }
  console.log(`✅ DB (${DB_TYPE}) tayyor`);
}

init().catch(err => {
  console.error('❌ DB xatolik:', err.message);
  process.exit(1);
});

module.exports = db;
