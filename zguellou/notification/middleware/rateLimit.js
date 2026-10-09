const rateLimit = require('express-rate-limit');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');

function handler(req, res) {
  const locale = getLocale(req);
  res.status(429).json({ error: getMessage('auth/too_many_requests', locale) });
}

const submitRequestLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => `req-submit:${req.user.id}`,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const fulfillLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 200,
  keyGenerator: (req) => `req-fulfill:${req.user.id}`,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const announcementLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  keyGenerator: (req) => `announce:${req.user.id}`,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const reportSubmitLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 15,
  keyGenerator: (req) => `report:${req.ip}`,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

module.exports = { submitRequestLimit, fulfillLimit, announcementLimit, reportSubmitLimit};