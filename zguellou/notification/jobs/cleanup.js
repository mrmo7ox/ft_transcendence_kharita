const cron = require('node-cron');
const pool = require('../db');
const logger = require('../utils/logger');

function startCleanupJob() {
  // 03:15 every day
  cron.schedule('15 3 * * *', async () => {
    try {
      const { rowCount } = await pool.query(
        `DELETE FROM notifications
         WHERE read_at IS NOT NULL
           AND read_at < now() - interval '90 days'`
      );
      logger.info(`Cleanup: deleted ${rowCount} old notifications`);
    } catch (e) {
      logger.error(`Notification cleanup failed: ${e.message}`);
    }
  });
  logger.info('Notification cleanup job scheduled');
}

module.exports = { startCleanupJob };