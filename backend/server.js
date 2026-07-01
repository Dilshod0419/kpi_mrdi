require('dotenv').config();
const express = require('express');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('./db');

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'kpi_secret_2024';

app.use(cors());
app.use(express.json());

function auth(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Token kerak' });
  try { req.user = jwt.verify(token, JWT_SECRET); next(); }
  catch { res.status(401).json({ message: "Token noto'g'ri" }); }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') return res.status(403).json({ message: 'Faqat admin uchun' });
  next();
}

function calcGrade(total) {
  if (total >= 90) return 'A+';
  if (total >= 75) return 'A';
  if (total >= 60) return 'B';
  return 'C';
}

// ===== AUTH =====
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const { rows } = await db.query('SELECT * FROM users WHERE username = $1', [username]);
    const user = rows[0];
    if (!user || !bcrypt.compareSync(password, user.password))
      return res.status(401).json({ message: "Login yoki parol noto'g'ri" });
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, employee_id: user.employee_id || null },
      JWT_SECRET, { expiresIn: '8h' }
    );
    res.json({ token, user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role, employee_id: user.employee_id || null } });
  } catch (e) {
    console.error('Login xato:', e.message);
    res.status(500).json({ message: e.message });
  }
});

// ===== CHANGE PASSWORD =====
app.post('/api/change-password', auth, async (req, res) => {
  try {
    const { old_password, new_password } = req.body;
    const { rows } = await db.query('SELECT * FROM users WHERE id = $1', [req.user.id]);
    const user = rows[0];
    if (!user || !bcrypt.compareSync(old_password, user.password))
      return res.status(400).json({ message: "Joriy parol noto'g'ri" });
    const hash = bcrypt.hashSync(new_password, 10);
    await db.query('UPDATE users SET password = $1 WHERE id = $2', [hash, req.user.id]);
    res.json({ message: "Parol o'zgartirildi" });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ===== EMPLOYEE USER MANAGEMENT (admin only) =====
app.post('/api/employees/:id/create-user', auth, adminOnly, async (req, res) => {
  try {
    const { username, password } = req.body;
    const empId = req.params.id;
    if (!username || !password) return res.status(400).json({ message: 'Login va parol majburiy' });
    if (password.length < 4) return res.status(400).json({ message: 'Parol kamida 4 ta belgi' });
    const { rows: empRows } = await db.query('SELECT * FROM employees WHERE id = $1', [empId]);
    if (!empRows[0]) return res.status(404).json({ message: 'Xodim topilmadi' });
    // Login band emasmi (boshqa xodimda)?
    const { rows: existing } = await db.query('SELECT id FROM users WHERE username = $1 AND (employee_id != $2 OR employee_id IS NULL)', [username, empId]);
    if (existing[0]) return res.status(400).json({ message: 'Bu login band, boshqa tanlang' });
    const hash = bcrypt.hashSync(password, 10);
    // Mavjud bo'lsa yangilash, yo'q bo'lsa yaratish
    const { rows: oldUser } = await db.query('SELECT id FROM users WHERE employee_id = $1', [empId]);
    if (oldUser[0]) {
      await db.query('UPDATE users SET username=$1, password=$2, full_name=$3 WHERE employee_id=$4',
        [username, hash, empRows[0].full_name, empId]);
      return res.json({ message: 'Login yangilandi', username });
    }
    await db.query(
      'INSERT INTO users (username, password, full_name, role, employee_id) VALUES ($1,$2,$3,$4,$5)',
      [username, hash, empRows[0].full_name, 'employee', empId]
    );
    res.json({ message: 'Login yaratildi', username });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.get('/api/employees/:id/user', auth, adminOnly, async (req, res) => {
  try {
    const { rows } = await db.query('SELECT id, username, created_at FROM users WHERE employee_id = $1', [req.params.id]);
    res.json(rows[0] || null);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.delete('/api/employees/:id/user', auth, adminOnly, async (req, res) => {
  try {
    await db.query("DELETE FROM users WHERE employee_id = $1 AND role = 'employee'", [req.params.id]);
    res.json({ message: "Login o'chirildi" });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ===== EMPLOYEES =====
app.get('/api/employees', auth, async (req, res) => {
  try {
    // Employee faqat o'zini ko'radi
    if (req.user.role === 'employee') {
      const { rows } = await db.query('SELECT * FROM employees WHERE id = $1', [req.user.employee_id]);
      return res.json(rows);
    }
    const { rows } = await db.query('SELECT * FROM employees ORDER BY full_name');
    res.json(rows);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.post('/api/employees', auth, adminOnly, async (req, res) => {
  try {
    const { full_name, position, phone, email, hired_date, work_type, work_load } = req.body;
    if (!full_name || !position) return res.status(400).json({ message: 'Ism va lavozim majburiy' });
    const { rows } = await db.query(
      'INSERT INTO employees (full_name, position, phone, email, hired_date, work_type, work_load) VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id',
      [full_name, position, phone || '', email || '', hired_date || null, work_type || 'A', work_load || 1.0]
    );
    res.json({ id: rows[0]?.id, message: "Xodim qo'shildi" });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.put('/api/employees/:id', auth, adminOnly, async (req, res) => {
  try {
    const { full_name, position, phone, email, hired_date, is_active, work_type, work_load } = req.body;
    await db.query(
      'UPDATE employees SET full_name=$1, position=$2, phone=$3, email=$4, hired_date=$5, is_active=$6, work_type=$7, work_load=$8 WHERE id=$9',
      [full_name, position, phone || '', email || '', hired_date || null, is_active ?? 1, work_type || 'A', work_load || 1.0, req.params.id]
    );
    res.json({ message: 'Yangilandi' });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.delete('/api/employees/:id', auth, adminOnly, async (req, res) => {
  try {
    await db.query('DELETE FROM employees WHERE id = $1', [req.params.id]);
    res.json({ message: "O'chirildi" });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ===== KPI =====
app.get('/api/kpi', auth, async (req, res) => {
  try {
    const { employee_id, period } = req.query;
    let query = `SELECT k.*, e.full_name, e.position FROM kpi_records k JOIN employees e ON k.employee_id = e.id WHERE 1=1`;
    const params = [];
    if (req.user.role === 'employee') {
      params.push(req.user.employee_id);
      query += ` AND k.employee_id = ?`;
    } else if (employee_id) {
      params.push(employee_id);
      query += ` AND k.employee_id = ?`;
    }
    if (period) { params.push(period); query += ` AND k.period = ?`; }
    query += ' ORDER BY k.created_at DESC';
    // pg style params
    let i = 1;
    const pgQuery = query.replace(/\?/g, () => `$${i++}`);
    const { rows } = await db.query(pgQuery, params);
    res.json(rows);
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.post('/api/kpi', auth, adminOnly, async (req, res) => {
  try {
    const d = req.body;
    const total =
      (+d.uptime_score||0) + (+d.server_stability_score||0) + (+d.issue_resolution_score||0) +
      (+d.digitization_ratio_score||0) + (+d.new_it_services_score||0) + (+d.paper_reduction_score||0) +
      (+d.user_growth_score||0) + (+d.user_satisfaction_score||0) + (+d.request_speed_score||0) +
      (+d.new_projects_score||0) + (+d.new_technologies_score||0) + (+d.initiatives_score||0) +
      (+d.security_incidents_score||0) + (+d.data_protection_score||0) + (+d.backup_score||0) +
      (+d.discipline_score||0) + (+d.training_score||0) + (+d.teamwork_score||0);
    const grade = calcGrade(total);

    await db.query(`
      INSERT INTO kpi_records (
        employee_id, period, period_type,
        uptime_score, server_stability_score, issue_resolution_score,
        digitization_ratio_score, new_it_services_score, paper_reduction_score,
        user_growth_score, user_satisfaction_score, request_speed_score,
        new_projects_score, new_technologies_score, initiatives_score,
        security_incidents_score, data_protection_score, backup_score,
        discipline_score, training_score, teamwork_score,
        total_score, grade, notes, created_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25)
      ON CONFLICT (employee_id, period) DO UPDATE SET
        uptime_score=$4, server_stability_score=$5, issue_resolution_score=$6,
        digitization_ratio_score=$7, new_it_services_score=$8, paper_reduction_score=$9,
        user_growth_score=$10, user_satisfaction_score=$11, request_speed_score=$12,
        new_projects_score=$13, new_technologies_score=$14, initiatives_score=$15,
        security_incidents_score=$16, data_protection_score=$17, backup_score=$18,
        discipline_score=$19, training_score=$20, teamwork_score=$21,
        total_score=$22, grade=$23, notes=$24, created_by=$25
    `, [
      d.employee_id, d.period, d.period_type || 'quarterly',
      d.uptime_score||0, d.server_stability_score||0, d.issue_resolution_score||0,
      d.digitization_ratio_score||0, d.new_it_services_score||0, d.paper_reduction_score||0,
      d.user_growth_score||0, d.user_satisfaction_score||0, d.request_speed_score||0,
      d.new_projects_score||0, d.new_technologies_score||0, d.initiatives_score||0,
      d.security_incidents_score||0, d.data_protection_score||0, d.backup_score||0,
      d.discipline_score||0, d.training_score||0, d.teamwork_score||0,
      total, grade, d.notes || '', req.user.id
    ]);
    res.json({ message: 'KPI saqlandi', total, grade });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.delete('/api/kpi/:id', auth, adminOnly, async (req, res) => {
  try {
    await db.query('DELETE FROM kpi_records WHERE id = $1', [req.params.id]);
    res.json({ message: "O'chirildi" });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ===== STATS =====
app.get('/api/stats', auth, async (req, res) => {
  try {
    const { period } = req.query;
    let where = ''; let params = [];
    if (req.user.role === 'employee') {
      where = period ? 'WHERE employee_id = $1 AND period = $2' : 'WHERE employee_id = $1';
      params = period ? [req.user.employee_id, period] : [req.user.employee_id];
    } else {
      where = period ? 'WHERE period = $1' : '';
      params = period ? [period] : [];
    }
    const total_employees = (await db.query('SELECT COUNT(*) as count FROM employees WHERE is_active=1')).rows[0].count;
    const evaluated = (await db.query(`SELECT COUNT(DISTINCT employee_id) as count FROM kpi_records ${where}`, params)).rows[0].count;
    const avgRow = (await db.query(`SELECT AVG(total_score) as avg FROM kpi_records ${where}`, params)).rows[0];
    const avg_score = avgRow.avg || 0;
    const grades = (await db.query(`SELECT grade, COUNT(*) as c FROM kpi_records ${where} GROUP BY grade`, params)).rows;
    res.json({ total_employees, evaluated, avg_score: Number(avg_score).toFixed(1), grades });
  } catch (e) { res.status(500).json({ message: e.message }); }
});

// ===== PERIODS =====
app.get('/api/periods', auth, async (req, res) => {
  try {
    let rows;
    if (req.user.role === 'employee') {
      ({ rows } = await db.query('SELECT DISTINCT period FROM kpi_records WHERE employee_id = $1 ORDER BY period DESC', [req.user.employee_id]));
    } else {
      ({ rows } = await db.query('SELECT DISTINCT period FROM kpi_records ORDER BY period DESC'));
    }
    res.json(rows.map(r => r.period));
  } catch (e) { res.status(500).json({ message: e.message }); }
});

app.listen(PORT, () => console.log(`Server http://localhost:${PORT} da ishlamoqda`));
