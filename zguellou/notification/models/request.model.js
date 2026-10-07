const pool = require('../db');

async function createRequest({ userId, title, content }) {
  const { rows } = await pool.query(
    `INSERT INTO requests (user_id, title, content)
     VALUES ($1, $2, $3)
     RETURNING *`,
    [userId, title, content]
  );
  return rows[0];
}

async function listUnfulfilled() {
  const { rows } = await pool.query(
    `SELECT r.*, u.first_name, u.last_name
     FROM requests r
     JOIN users u ON u.id = r.user_id
     WHERE r.fulfilled = FALSE
     ORDER BY r.created_at ASC`
  );
  return rows;
}

// Atomic: returns null if already fulfilled by someone else.
async function fulfillRequest({ requestId, adminId, status, adminMessage }) {
  const { rows } = await pool.query(
    `UPDATE requests
     SET fulfilled = TRUE,
         status = $3,
         fulfilled_by = $2,
         admin_message = $4,
         fulfilled_at = now()
     WHERE id = $1 AND fulfilled = FALSE
     RETURNING *`,
    [requestId, adminId, status, adminMessage]
  );
  return rows[0] || null;
}

module.exports = { createRequest, listUnfulfilled, fulfillRequest };