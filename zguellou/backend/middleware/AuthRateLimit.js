const rateLimit = require('express-rate-limit');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');

const GOOGLE_REDIRECT_MAX_ATTEMPTS = parseInt(process.env.GOOGLE_REDIRECT_RATE_LIMIT_MAX) || 30;
const GOOGLE_CALLBACK_MAX_ATTEMPTS = parseInt(process.env.GOOGLE_CALLBACK_RATE_LIMIT_MAX) || 15;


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
  max: 15,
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

const googleRedirectRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: GOOGLE_REDIRECT_MAX_ATTEMPTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

const googleCallbackRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: GOOGLE_CALLBACK_MAX_ATTEMPTS,
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

module.exports = {
  loginIpRateLimit,
  registerIpRateLimit,
  forgotPasswordRateLimit,
  googleRedirectRateLimit,
  googleCallbackRateLimit
};