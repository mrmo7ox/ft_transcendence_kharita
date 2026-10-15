const express = require('express');
const { disconnectUserSockets } = require('../../socket');
const { requireInternalSecret } = require('../../middleware/internalAuth');
const logger = require('../../utils/logger');

const router = express.Router();

router.post('/:userId', requireInternalSecret(process.env.AUTH_SERVICE_INTERNAL_SECRET), (req, res) => {
  const { userId } = req.params;
  disconnectUserSockets(userId);
  logger.info(`Force-disconnected sockets for user ${userId}`);
  res.json({ ok: true });
});

module.exports = router;