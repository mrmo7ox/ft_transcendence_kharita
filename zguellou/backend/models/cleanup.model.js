const pool = require('../db');

async function runAllCleanup() {
  const [blacklisted, resetTokens, refreshTokens, notifications] = await Promise.all([
    pool.query('DELETE FROM blacklisted_tokens WHERE expires_at < NOW()'),
    pool.query(`DELETE FROM password_reset_tokens WHERE expires_at < NOW() OR used_at IS NOT NULL`),
    pool.query(`DELETE FROM refresh_tokens WHERE expires_at < NOW() OR revoked_at IS NOT NULL`),
    pool.query(`DELETE FROM notifications WHERE read_at IS NOT NULL AND read_at < now() - interval '90 days'`),
  ]);

  return {
    blacklisted_deleted: blacklisted.rowCount,
    reset_tokens_deleted: resetTokens.rowCount,
    refresh_tokens_deleted: refreshTokens.rowCount,
    notifications_deleted: notifications.rowCount,
  };
}

module.exports = { runAllCleanup };