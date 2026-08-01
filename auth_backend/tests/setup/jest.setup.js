const pool = require('../../db');

beforeEach(async () => {
  await pool.query('TRUNCATE users, refresh_tokens, user_devices RESTART IDENTITY CASCADE');
});

afterAll(async () => {
  await pool.end();
});