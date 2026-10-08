const express = require('express');
const crypto = require('crypto');
const { sendEmail } = require('./utils/email');
const logger = require('./utils/logger');
const { getMessage } = require('./errors/messages');
const getLocale = require('./utils/locale');
const email = require('./utils/email');

const router = express.Router();

function safeEqual(a, b) {
    if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) 
        return false;
    const ab = Buffer.from(a);
    const bb = Buffer.from(b);
    if (ab.length !== bb.length) 
        return false;
    return crypto.timingSafeEqual(ab, bb);
}

function requireInternalSecret(req, res, next) {
  if (!safeEqual(req.headers['x-internal-secret'] || '', process.env.AUTH_INTERNAL_SECRET || '')) {
    return res.status(401).json({ error: getMessage('auth/unauthorized', getLocale(req)) });
  }
  next();
}

const TEMPLATE_MAP = {
  report_fixed: email.sendReportClosedEmail,
};

router.post('/send-email', requireInternalSecret, async (req, res) => {
  const { to, template, locale, data } = req.body || {};
  if (!to || typeof to !== 'string') {
    return res.status(400).json({ error: 'to required' });
  }
  const fn = TEMPLATE_MAP[template];
  if (!fn) {
    return res.status(400).json({ error: 'unknown template' });
  }

  try {
    await fn({ to, locale: locale || 'en', ...(data || {}) });
    res.json({ ok: true });
  } catch (e) {
    logger.error(`send-email failed (${template} → ${to}): ${e.message}`);
    res.status(500).json({ error: 'send failed' });
  }
});

module.exports = router;