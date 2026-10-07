const pool = require('../db');

async function createNotification({ userId, type, title, content, payload = {} }) {
  const { rows } = await pool.query(
    `INSERT INTO notifications (user_id, type, title, content, payload)
     VALUES ($1, $2, $3, $4, $5::jsonb)
     RETURNING *`,
    [userId, type, title, content, JSON.stringify(payload)]
  );
  return rows[0];
}

async function listForUser(userId, { unreadOnly = false, limit = 50 } = {}) {
  const { rows } = await pool.query(
    `SELECT * FROM notifications
     WHERE user_id = $1 ${unreadOnly ? 'AND read_at IS NULL' : ''}
     ORDER BY created_at DESC
     LIMIT $2`,
    [userId, limit]
  );
  return rows;
}

async function unreadCount(userId) {
  const { rows } = await pool.query(
    `SELECT COUNT(*)::int AS n FROM notifications
     WHERE user_id = $1 AND read_at IS NULL`,
    [userId]
  );
  return rows[0].n;
}

async function markRead(userId, notifId) {
  const { rows } = await pool.query(
    `UPDATE notifications SET read_at = now()
     WHERE id = $1 AND user_id = $2 AND read_at IS NULL
     RETURNING id`,
    [notifId, userId]
  );
  return rows[0] || null;
}

async function markAllRead(userId) {
  await pool.query(
    `UPDATE notifications SET read_at = now()
     WHERE user_id = $1 AND read_at IS NULL`,
    [userId]
  );
}

// Batched announcement fan-out - one round trip regardless of user count.
async function createAnnouncementForAllUsers({ title, content, payload = {} }) {
  const { rows, rowCount } = await pool.query(
    `INSERT INTO notifications (user_id, type, title, content, payload)
     SELECT id, 'announcement', $1, $2, $3::jsonb FROM users
     RETURNING created_at`,
    [title, content, JSON.stringify(payload)]
  );
  return { count: rowCount, createdAt: rows[0]?.created_at ?? new Date() };
}

module.exports = {
  createNotification,
  listForUser,
  unreadCount,
  markRead,
  markAllRead,
  createAnnouncementForAllUsers,
};