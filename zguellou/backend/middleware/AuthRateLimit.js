const rateLimit = require('express-rate-limit');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');

const LOGIN_MAX_ATTEMPTS = parseInt(process.env.LOGIN_MAX_ATTEMPTS) || 5;
const LOGIN_LOCKOUT_MINUTES = parseInt(process.env.LOGIN_LOCKOUT_MINUTES) || 15;

function handler(req, res) {
  const locale = getLocale(req);
  res.status(429).json({
    error: getMessage('auth/too_many_requests', locale),
  });
}

const loginIpRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 200,       
  keyGenerator: (req) => `ip:${req.ip}`,
  standardHeaders: false,
  legacyHeaders: false,
  handler,
});

const registerIpRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const forgotPasswordRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

module.exports = {
  loginIpRateLimit,
  registerIpRateLimit,
  forgotPasswordRateLimit,
};