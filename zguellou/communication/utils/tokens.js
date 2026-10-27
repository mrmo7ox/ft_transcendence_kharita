const jwt = require('jsonwebtoken');
const { JWT_SECRET } = process.env;

function verifyAccessToken(token) {
  try { 
    return jwt.verify(token, JWT_SECRET);
  }
  catch { 
    return null; 
  }
}

module.exports = { verifyAccessToken };