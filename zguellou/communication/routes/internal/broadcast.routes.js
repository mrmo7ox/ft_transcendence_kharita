const express = require('express');
const { requireInternalSecret } = require('../../middleware/internalAuth');
const { getMessage } = require('../../errors/messages');
const getLocale = require('../../utils/locale');
const { broadcastToAdmins, ALLOWED_BROADCAST_EVENTS } = require('../../utils/broadcast');

const router = express.Router();

router.post('/', requireInternalSecret(process.env.BROADCAST_INTERNAL_SECRET), (req, res) => {
  const locale = getLocale(req);
  const { event, id } = req.body || {};

  if (!ALLOWED_BROADCAST_EVENTS.includes(event)) {
    return res.status(400).json({ error: getMessage('validation/invalid_broadcast_event', locale) });
  }
  if (typeof id !== 'string' || !id) {
    return res.status(400).json({ error: getMessage('validation/invalid_resource_id', locale) });
  }

  broadcastToAdmins(event, { id });

  res.json({ ok: true });
});

module.exports = router;