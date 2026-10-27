function getLocale(req) {
  const raw = req.cookies?.locale || req.query?.locale || 'en';

  if (typeof raw !== 'string')
    return 'en';

  const normalized = raw.trim().toLowerCase();
  return ['en', 'fr', 'ar'].includes(normalized) ? normalized : 'en';
}

module.exports = getLocale;