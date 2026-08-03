const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const pool = require('../db');


const { JWT_SECRET, PENDING_2FA_SECRET } = process.env;
const JWT_EXPIRES_IN = parseInt(process.env.JWT_EXPIRES_IN) || 900;
const REFRESH_TOKEN_BYTES = 32;

function generateRefreshToken() {
  return crypto.randomBytes(REFRESH_TOKEN_BYTES).toString('hex');
}

function hashRefreshToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generateAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function verifyAccessToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

function verifyPendingToken(pending_token) {
  try {
    return jwt.verify(pending_token, PENDING_2FA_SECRET);
  } catch {
    return null;
  }
}

function getDeviceFingerprint(req) {
  const userAgent = req.headers['user-agent'] || '';
  const ip = req.ip || (req.connection && req.connection.remoteAddress) || '';
  const raw = `${userAgent}|${ip}`;
  return crypto.createHash('sha256').update(raw).digest('hex');
}

async function blacklistAccessToken(token) {
  const decoded = jwt.decode(token);
  if (!decoded || !decoded.exp) {
    return { success: false };
  }
  const expiresAt = new Date(decoded.exp * 1000);
  const effectiveUserId = decoded.id;
  await pool.query(
    `INSERT INTO blacklisted_tokens (token, user_id, expires_at)
     VALUES ($1, $2, $3)
     ON CONFLICT (token) DO NOTHING`,
    [token, effectiveUserId, expiresAt]
  );
  return { success: true };
}

function generateResetToken() {
  return crypto.randomBytes(32).toString('hex');   // 64-char hex string
}

function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

function generatePendingToken(userId, deviceId = null) {
  return jwt.sign(
    { id: userId, deviceId },
    PENDING_2FA_SECRET,
    { expiresIn: process.env.PENDING_2FA_EXPIRES_IN }
  );
}

function decodeToken(token) {
  return jwt.decode(token);
}

function generateDeviceIdentifier() {
  return crypto.randomBytes(REFRESH_TOKEN_BYTES).toString('hex');
}

function hashDeviceIdentifier(deviceId) {
  return crypto.createHash('sha256').update(deviceId).digest('hex');
}

function generateRevokeToken(userId, deviceId) {
  return jwt.sign(
    { id: userId, deviceId },
    PENDING_2FA_SECRET,
    { expiresIn: '7d' } // Long expiry for email links
  );
}

function generateRandomHex(bytes = 16) {
  return crypto.randomBytes(bytes).toString('hex');
}


module.exports = {
  generateRefreshToken,
  hashRefreshToken,
  generateAccessToken,
  verifyAccessToken,
  getDeviceFingerprint,
  blacklistAccessToken,
  generateResetToken,
  hashResetToken,
  verifyPendingToken,
  generatePendingToken,
  decodeToken,
  generateDeviceIdentifier,
  hashDeviceIdentifier,
  generateRevokeToken,
  generateRandomHex
};