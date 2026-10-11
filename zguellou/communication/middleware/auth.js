const { verifyAccessToken } = require('../utils/tokens');
const { getMessage } = require('../errors/messages');
const getLocale = require('../utils/locale');

function authenticate(req, res, next) {
  const locale = getLocale(req);
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: getMessage('auth/unauthorized', locale) });
  }
  const decoded = verifyAccessToken(header.slice(7));
  if (!decoded) {
    return res.status(401).json({ error: getMessage('auth/invalid_token', locale) });
  }
  req.user = decoded; // { id, role }
  next();
}

function authorize(...roles) {
  return (req, res, next) => {
    const locale = getLocale(req);
    if (!req.user) 
        return res.status(401).json({ error: getMessage('auth/unauthorized', locale) });
    if (!roles.includes(req.user.role))
      return res.status(403).json({ error: getMessage('auth/forbidden', locale) });
    next();
  };
}

function optionalAuthenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    req.user = null;
    return next();
  }
  const decoded = verifyAccessToken(header.slice(7));
  req.user = decoded || null;
  next();
}

module.exports = { authenticate, authorize, optionalAuthenticate };