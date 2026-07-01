require('dotenv').config();
const db = require('./db');

// MRDI — Raqamli ta'lim texnologiyalari markazi xodimlari
const employees = [
  { full_name: 'Ahamadjanov Bahodirjon Baxtiyor o\'g\'li', position: 'Kompyuter zal mudiri',              work_type: 'A', work_load: 0.5 },
  { full_name: 'Ahamadjanov Bahodirjon Baxtiyor o\'g\'li', position: 'Tarmoq administratori',             work_type: 'B', work_load: 1.0 },
  { full_name: 'Jumayev Taylonbek To\'lqinovich',          position: 'RTT Markaz boshlig\'i',             work_type: 'A', work_load: 1.0 },
  { full_name: 'Jumayev Taylonbek To\'lqinovich',          position: 'Veb dizayner',                      work_type: 'B', work_load: 0.5 },
  { full_name: 'Rixsitillayev Abdumalik Raxmatulla o\'g\'li', position: 'Axborot xavfsizligi bo\'lim boshlig\'i', work_type: 'A', work_load: 1.0 },
  { full_name: 'Rixsitillayev Abdumalik Raxmatulla o\'g\'li', position: 'Veb dizayner',                   work_type: 'B', work_load: 0.5 },
  { full_name: 'Yunusaliyev Jamshid Rashidovich',           position: 'Tarmoq administratori',             work_type: 'A', work_load: 1.0 },
  { full_name: 'Rustamov Muhammadjon Mominjon o\'g\'li',   position: '1-toifali muhandis dasturlovchi',   work_type: 'A', work_load: 1.0 },
  { full_name: 'Axmadov Behruzbek Ulug\'bek o\'g\'li',     position: 'Tarmoq administratori',             work_type: 'A', work_load: 0.5 },
  { full_name: 'Muaffarov Dilshod Dilmurodjon o\'g\'li',   position: 'Tarmoq administratori',             work_type: 'A', work_load: 0.5 },
];

// Demo KPI balllar (2025-Q1 uchun)
const kpiScores = [
  // Ahamadjanov (Kompyuter zal mudiri)
  { uptime: 8, server: 4, issue: 8, digit: 7, it: 3, paper: 3, ugrowth: 4, usat: 4, ureq: 4, proj: 3, tech: 3, init: 3, sec: 4, data: 4, backup: 4, disc: 3, train: 3, team: 3 },
  // Ahamadjanov (Tarmoq administratori)
  { uptime: 9, server: 4, issue: 9, digit: 8, it: 4, paper: 3, ugrowth: 4, usat: 4, ureq: 4, proj: 3, tech: 3, init: 3, sec: 4, data: 4, backup: 5, disc: 3, train: 3, team: 3 },
  // Jumayev (Markaz boshlig'i)
  { uptime: 10, server: 5, issue: 10, digit: 10, it: 5, paper: 5, ugrowth: 5, usat: 5, ureq: 5, proj: 5, tech: 5, init: 5, sec: 5, data: 5, backup: 5, disc: 3, train: 4, team: 3 },
  // Jumayev (Veb dizayner)
  { uptime: 8, server: 4, issue: 8, digit: 9, it: 4, paper: 4, ugrowth: 4, usat: 5, ureq: 4, proj: 4, tech: 4, init: 4, sec: 4, data: 4, backup: 4, disc: 3, train: 3, team: 3 },
  // Rixsitillayev (Xavfsizlik boshlig'i)
  { uptime: 9, server: 5, issue: 9, digit: 8, it: 4, paper: 4, ugrowth: 4, usat: 4, ureq: 4, proj: 4, tech: 4, init: 4, sec: 5, data: 5, backup: 5, disc: 3, train: 4, team: 3 },
  // Rixsitillayev (Veb dizayner)
  { uptime: 7, server: 3, issue: 7, digit: 8, it: 4, paper: 3, ugrowth: 4, usat: 4, ureq: 3, proj: 4, tech: 4, init: 3, sec: 4, data: 4, backup: 4, disc: 2, train: 3, team: 2 },
  // Yunusaliyev
  { uptime: 9, server: 4, issue: 8, digit: 7, it: 3, paper: 3, ugrowth: 4, usat: 4, ureq: 4, proj: 3, tech: 3, init: 3, sec: 4, data: 4, backup: 5, disc: 3, train: 3, team: 3 },
  // Rustamov
  { uptime: 8, server: 4, issue: 8, digit: 8, it: 4, paper: 3, ugrowth: 4, usat: 4, ureq: 4, proj: 4, tech: 4, init: 3, sec: 4, data: 4, backup: 4, disc: 3, train: 3, team: 3 },
  // Axmadov
  { uptime: 7, server: 3, issue: 7, digit: 6, it: 3, paper: 3, ugrowth: 3, usat: 3, ureq: 3, proj: 3, tech: 3, init: 2, sec: 3, data: 3, backup: 4, disc: 2, train: 2, team: 2 },
  // Muaffarov
  { uptime: 7, server: 3, issue: 7, digit: 6, it: 3, paper: 3, ugrowth: 3, usat: 3, ureq: 3, proj: 3, tech: 2, init: 2, sec: 3, data: 3, backup: 3, disc: 2, train: 2, team: 2 },
];

function calcGrade(t) {
  if (t >= 90) return 'A+';
  if (t >= 75) return 'A';
  if (t >= 60) return 'B';
  return 'C';
}

async function seed() {
  try {
    await db.query(`ALTER TABLE employees ADD COLUMN work_type TEXT DEFAULT 'A'`);
    await db.query(`ALTER TABLE employees ADD COLUMN work_load REAL DEFAULT 1.0`);
  } catch (e) { /* allaqachon bor */ }

  await db.query(`DELETE FROM kpi_records`);
  await db.query(`DELETE FROM employees`);

  console.log('MRDI — Demo xodimlar kiritilmoqda...');

  for (let i = 0; i < employees.length; i++) {
    const e = employees[i];
    const { rows } = await db.query(
      `INSERT INTO employees (full_name, position, work_type, work_load, is_active) VALUES ($1,$2,$3,$4,1) RETURNING id`,
      [e.full_name, e.position, e.work_type, e.work_load]
    );
    const empId = rows[0].id;

    const s = kpiScores[i];
    const total = s.uptime + s.server + s.issue + s.digit + s.it + s.paper +
      s.ugrowth + s.usat + s.ureq + s.proj + s.tech + s.init +
      s.sec + s.data + s.backup + s.disc + s.train + s.team;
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
      ) VALUES ($1,'2025-Q1','quarterly',$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,'',1)
    `, [empId, s.uptime, s.server, s.issue, s.digit, s.it, s.paper,
        s.ugrowth, s.usat, s.ureq, s.proj, s.tech, s.init,
        s.sec, s.data, s.backup, s.disc, s.train, s.team, total, grade]);

    console.log(`✅ ${e.full_name} (${e.position}) — ${total} ball (${grade})`);
  }

  console.log('\n🎉 MRDI demo ma\'lumotlari muvaffaqiyatli kiritildi!');
  process.exit(0);
}

seed().catch(e => { console.error('Xato:', e.message); process.exit(1); });
