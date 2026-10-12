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

//////////////////////////////

const notifModel = require('./models/notif.model');
const { getIo } = require('./socket');

const ALLOWED_INTERNAL_TYPES = ['submission_approved', 'submission_rejected'];

router.post('/notify', requireInternalSecret, async (req, res) => {
  console.log("zbi")
  const { recipient_user_id, type, title, content } = req.body || {};

  if (typeof recipient_user_id !== 'string' || !recipient_user_id) {
    return res.status(400).json({ error: 'recipient_user_id required' });
  }
  if (!ALLOWED_INTERNAL_TYPES.includes(type)) {
    return res.status(400).json({ error: 'invalid type' });
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 255) {
    return res.status(400).json({ error: 'invalid title' });
  }
  if (typeof content !== 'string' || content.length > 5000) {
    return res.status(400).json({ error: 'invalid content' });
  }

  try {
    const notif = await notifModel.createNotification({
      userId: recipient_user_id,
      type,
      title: title.trim(),
      content: content.trim(),
    });

    getIo().to(`user:${recipient_user_id}`).emit('notification:new', notif);

    return res.json({ ok: true, notification_id: notif.id });
  } catch (e) {
    logger.error(`internal/notify failed: ${e.message}`);
    return res.status(500).json({ error: 'insert failed' });
  }
});

module.exports = router;