const express = require('express');
const notifModel = require('../../models/notif.model');
const { getIo } = require('../../socket');
const { requireInternalSecret } = require('../../middleware/internalAuth');
const { getMessage } = require('../../errors/messages');
const getLocale = require('../../utils/locale');
const logger = require('../../utils/logger');

const router = express.Router();
const ALLOWED_INTERNAL_TYPES = ['submission_approved', 'submission_rejected'];

router.post('/', requireInternalSecret(process.env.NOTIF_INTERNAL_SECRET), async (req, res) => {
  const locale = getLocale(req);
  const { recipient_user_id, type, title, content } = req.body || {};

  if (typeof recipient_user_id !== 'string' || !recipient_user_id) {
    return res.status(400).json({ error: getMessage('validation/recipient_required', locale) });
  }
  if (!ALLOWED_INTERNAL_TYPES.includes(type)) {
    return res.status(400).json({ error: getMessage('validation/invalid_notification_type', locale) });
  }
  if (typeof title !== 'string' || !title.trim() || title.length > 255) {
    return res.status(400).json({ error: getMessage('validation/invalid_title', locale) });
  }
  if (typeof content !== 'string' || content.length > 5000) {
    return res.status(400).json({ error: getMessage('validation/invalid_content', locale) });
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
    return res.status(500).json({ error: getMessage('internal/notify_failed', locale) });
  }
});

module.exports = router;