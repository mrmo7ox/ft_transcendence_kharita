const pool = require('../db');

async function createReport({ reporterUserId, email, title, content, category = 'other', sourceUrl = null, userAgent = null, }) {
  const { rows } = await pool.query(
    `INSERT INTO reports
       (reporter_user_id, email, title, content, category, source_url, user_agent)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [reporterUserId || null, email || null, title, content, category, sourceUrl, userAgent]
  );
  return rows[0];
}

async function listReports({ status, limit = 200 } = {}) {
  const params = [];
  let where = '';
  if (status && Array.isArray(status) && status.length > 0) {
    params.push(status);
    where = `WHERE r.status = ANY($1::text[])`;
  }
  params.push(limit);

  const { rows } = await pool.query(
    `SELECT r.*,
            u.first_name AS reporter_first_name,
            u.last_name  AS reporter_last_name,
            a.first_name AS admin_first_name,
            a.last_name  AS admin_last_name
     FROM reports r
     LEFT JOIN users u ON u.id = r.reporter_user_id
     LEFT JOIN users a ON a.id = r.assigned_admin_id
     ${where}
     ORDER BY
       CASE r.status WHEN 'new' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END,
       r.created_at ASC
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

async function deleteReport(reportId) {
  const { rowCount } = await pool.query(
    `DELETE FROM reports WHERE id = $1`,
    [reportId]
  );
  return rowCount > 0;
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
  deleteReport,
  openCount,
};