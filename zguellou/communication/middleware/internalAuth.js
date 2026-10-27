const crypto = require('crypto');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');

function safeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length === 0 || b.length === 0) {
    return false;
  }
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ab.length !== bb.length) 
    return false;

  return crypto.timingSafeEqual(ab, bb);
}

function requireInternalSecret(expectedSecret) {
  return (req, res, next) => {

    if (!safeEqual(req.headers['x-internal-secret'] || '', expectedSecret || '')) {
      return res.status(401).json({ error: getMessage('auth/unauthorized', getLocale(req)) });
    }
    next();
  };
}

module.exports = { safeEqual, requireInternalSecret };