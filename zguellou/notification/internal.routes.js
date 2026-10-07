const express = require('express');
const { disconnectUserSockets } = require('./socket');
const logger = require('./utils/logger');
const getLocale = require('./utils/locale');
const crypto = require('crypto');

const router = express.Router();

function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) 
        return false;
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ab.length !== bb.length) 
        return false;   // timingSafeEqual throws on length mismatch
    return crypto.timingSafeEqual(ab, bb);
}

function requireInternalSecret(req, res, next) {
  if (!safeEqual(req.headers['x-internal-secret'], process.env.NOTIF_INTERNAL_SECRET)) {
    return res.status(401).json({ error: getMessage('auth/unauthorized', getLocale(req))});
  }
  next();
}

router.post('/disconnect/:userId', requireInternalSecret, (req, res) => {
  const { userId } = req.params;
  disconnectUserSockets(userId);
  logger.info(`Force-disconnected sockets for user ${userId}`);
  res.json({ ok: true });
});

module.exports = router;