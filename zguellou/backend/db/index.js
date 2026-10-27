const { Pool } = require('pg');
const path = require('path');

let envPath;
if (process.env.NODE_ENV === 'test') {
  envPath = path.join(__dirname, '..', '.env.test');
} else {
  envPath = path.join(__dirname, '..', '..', '.env');
}
require('dotenv').config({ path: envPath });

if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL is not defined in environment variables');
  process.exit(1);
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

const connectWithRetry = async () => {
  while (true) {
    try {
      const client = await pool.connect();

      console.log('✅ Database connected successfully');
      client.release();

      break;
    } catch (err) {
      console.error('❌ Error connecting to the database:', err.message);

      await new Promise(resolve => setTimeout(resolve, 1000));
    }
  }
};

connectWithRetry();

module.exports = pool;

