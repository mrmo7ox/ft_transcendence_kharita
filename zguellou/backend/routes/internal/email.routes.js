const express = require('express');
const logger = require('../../utils/logger');
const { getMessage } = require('../../errors/messages');
const getLocale = require('../../utils/locale');
const { requireInternalSecret } = require('../../middleware/internalAuth');
const email = require('../../utils/email');

const router = express.Router();

const TEMPLATE_MAP = {
  report_fixed: email.sendReportClosedEmail,
};

router.post('/send', requireInternalSecret(process.env.EMAIL_INTERNAL_SECRET), async (req, res) => {
  const locale = getLocale(req);
  const { to, template, locale: targetLocale, data } = req.body || {};

  if (!to || typeof to !== 'string') {
    return res.status(400).json({ error: getMessage('validation/email_to_required', locale) });
  }

  const fn = TEMPLATE_MAP[template];
  if (!fn) {
    return res.status(400).json({ error: getMessage('validation/unknown_email_template', locale) });
  }

  try {
    await fn({ to, locale: targetLocale || 'en', ...(data || {}) });
    res.json({ ok: true });
  } catch (e) {
    logger.error(`send-email failed (${template} -> ${to}): ${e.message}`);
    res.status(500).json({ error: getMessage('internal/email_send_failed', locale) });
  }
});

module.exports = router;