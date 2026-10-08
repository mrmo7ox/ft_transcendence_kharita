const pool = require('../db');

async function createReport({ reporterUserId, email, title, content }) {
  const { rows } = await pool.query(
    `INSERT INTO reports (reporter_user_id, email, title, content)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [reporterUserId || null, email || null, title, content]
  );
  return rows[0];
}

async function listReports({ status, limit = 100 } = {}) {
  const params = [];
  let where = '';
  if (status && Array.isArray(status) && status.length > 0) {
    params.push(status);
    where = `WHERE r.status = ANY($1::text[])`;
  }
  params.push(limit);
  const { rows } = await pool.query(
    `SELECT r.*, u.first_name, u.last_name
     FROM reports r
     LEFT JOIN users u ON u.id = r.reporter_user_id
     ${where}
     ORDER BY r.created_at ASC
     LIMIT $${params.length}`,
    params
  );
  return rows;
}

async function getReport(id) {
  const { rows } = await pool.query(`SELECT * FROM reports WHERE id = $1`, [id]);
  return rows[0] || null;
}

// Atomic claim: only succeeds if status is 'new'
async function claimReport({ reportId, adminId }) {
  const { rows } = await pool.query(
    `UPDATE reports
     SET status = 'in_progress', assigned_admin_id = $2
     WHERE id = $1 AND status = 'new'
     RETURNING *`,
    [reportId, adminId]
  );
  return rows[0] || null;
}

// Release: only the assigned admin (or superadmin, enforced in controller) can release
async function releaseReport({ reportId, adminId }) {
  const { rows } = await pool.query(
    `UPDATE reports
     SET status = 'new', assigned_admin_id = NULL
     WHERE id = $1 AND status = 'in_progress' AND assigned_admin_id = $2
     RETURNING *`,
    [reportId, adminId]
  );
  return rows[0] || null;
}

async function closeReport({ reportId, adminId, resolutionNote }) {
  const { rows } = await pool.query(
    `UPDATE reports
     SET status = 'fixed',
         resolution_note = $3,
         resolved_at = now()
     WHERE id = $1 AND status = 'in_progress' AND assigned_admin_id = $2
     RETURNING *`,
    [reportId, adminId, resolutionNote]
  );
  return rows[0] || null;
}

async function openCount() {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS n FROM reports WHERE status IN ('new','in_progress')`
  );
  return rows[0].n;
}

module.exports = {
  createReport,
  listReports,
  getReport,
  claimReport,
  releaseReport,
  closeReport,
  openCount,
};