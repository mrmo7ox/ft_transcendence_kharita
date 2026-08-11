const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
}

const MIGRATION_ORDER = [
  '00_enums.sql',

  'categories.sql',
  'category_translations.sql',

  'cities.sql',
  'city_translations.sql',

  'universities.sql',
  'university_translations.sql',
  'university_locations.sql',

  // Diplomas must exist before programs
  'diplomas.sql',
  'diploma_translations.sql',

  'fields.sql',
  'field_translations.sql',
  'diploma_fields.sql',
  'job_titles.sql',
  
  // Now programs can reference diplomas
  'programs.sql',
  'program_translations.sql',
  'program_job_titles.sql',
  'program_requirements.sql',

  'users.sql',
  'user_devices.sql',
  'refresh_tokens.sql',

  'user_diplomas.sql',
  'user_diploma_fields.sql',
  'notifications.sql',
  'user_interested_categories.sql',
  'favoris.sql',
  'blacklisted_tokens.sql',
  'password_reset_tokens.sql',
];

const MIGRATIONS_DIR = path.join(__dirname, 'migrations');

async function run() {
  if (!process.env.DATABASE_URL) {
    console.error('DATABASE_URL is not set. Add it to your .env file at the project root.');
    process.exit(1);
  }

  const client = new Client({
    connectionString: process.env.DATABASE_URL,
  });

  await client.connect();
  console.log('Connected to database.');

  try {
    await client.query('BEGIN');

    for (const file of MIGRATION_ORDER) {
      const filePath = path.join(MIGRATIONS_DIR, file);

      if (!fs.existsSync(filePath)) {
        console.warn(`  ! Skipping missing migration file: ${file}`);
        continue;
      }

      const sql = fs.readFileSync(filePath, 'utf8');
      process.stdout.write(`  -> Running migration: ${file} ... `);
      await client.query(sql);
      console.log('✅OK');
    }

    await client.query('COMMIT');
    console.log('All migrations applied successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('⛔Migration failed, transaction rolled back.');
    console.error(err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

run();
