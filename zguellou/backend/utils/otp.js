const crypto = require('crypto');

function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function hashOTP(otp) {
  return crypto.createHash('sha256').update(otp).digest('hex');
}

function verifyOTP(otp, hash) {
  const hashInput = hashOTP(otp);
  return crypto.timingSafeEqual( 
    Buffer.from(hashInput, 'utf8'),
    Buffer.from(hash, 'utf8')
  );
}

module.exports = { generateOTP, hashOTP, verifyOTP };