const logger = require("./logger");

async function disconnectUserSockets(userId) {
  try {
    await fetch(`${process.env.NOTIF_SERVICE_URL}/internal/disconnect/${userId}`, {
      method: 'POST',
      headers: { 'x-internal-secret': process.env.NOTIF_INTERNAL_SECRET },
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) {
    logger.error(`Notif service unreachable (disconnect ${userId}): ${e.message}`);
  }
}

module.exports = { disconnectUserSockets };