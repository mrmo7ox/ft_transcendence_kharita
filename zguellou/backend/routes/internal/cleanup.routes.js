const express = require('express');
const logger = require('../../utils/logger');
const { requireInternalSecret } = require('../../middleware/internalAuth');
const { runAllCleanup } = require('../../models/cleanup.model');

const router = express.Router();

router.post('/all', requireInternalSecret(process.env.CRON_INTERNAL_SECRET), async (req, res, next) => {
  try {
    const result = await runAllCleanup();
    logger.info(`Cleanup: ${JSON.stringify(result)}`);
    res.json({ ok: true, ...result });
  } catch (error) {
    next(error);
  }
});

module.exports = router;