const rateLimit = require('express-rate-limit');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');

function handler(req, res) {
  const locale = getLocale(req);
  res.status(429).json({
    error: getMessage('auth/too_many_requests', locale),
  });
}

// L1: Two users behind the same NAT have different emails → no collision.
const loginRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,   // 15 min
  max: 5,                     // 5 attempts env, use it also flogin controller
  keyGenerator: (req) => {
    const email = (req.body?.email || '').toString().toLowerCase().trim();
    return email ? `${req.ip}:${email}` : `ip:${req.ip}`;
  },
  skipSuccessfulRequests: true, // successful logins don't count
  standardHeaders: true,
  legacyHeaders: false,
  handler,
});

// L2: Per email
const loginEmailRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 20,
  keyGenerator: (req) => {
    const email = (req.body?.email || '').toString().toLowerCase().trim();
    return email ? `email:${email}` : `ip:${req.ip}`;
  },
  skipSuccessfulRequests: true,
  standardHeaders: false,
  legacyHeaders: false,
  handler,
});

// L3: NAT pain.
const loginIpRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 200,       
  keyGenerator: (req) => `ip:${req.ip}`,
  standardHeaders: false,
  legacyHeaders: false,
  handler,
});

// Register / forgot‑password limiters (stricter, per IP)
const registerRateLimit = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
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
  loginRateLimit,
  loginEmailRateLimit,
  loginIpRateLimit,
  registerRateLimit,
  forgotPasswordRateLimit,
};