const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config({ path: path.join(__dirname, '..', '.env') });
}

const SEED_ORDER = [
  'categories.sql',
  'category_translations.sql',

  'cities.sql',
  'city_translations.sql',

  'diplomas.sql',
  'diploma_translations.sql',

  'fields.sql',
  'field_translations.sql',
  'diploma_fields.sql',

  'universities.sql',
  'university_translations.sql',
  'university_locations.sql',

  'programs.sql',
  'program_translations.sql',

  'job_titles.sql',
  'program_job_titles.sql',
  'program_requirements.sql',

  'users.sql',
  'user_diplomas.sql',
  'user_diploma_fields.sql',

  'user_devices.sql',
  'notifications.sql',
  'user_interested_categories.sql',
  'favoris.sql',
];

const SEEDS_DIR = path.join(__dirname, 'seeds');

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

    for (const file of SEED_ORDER) {
      const filePath = path.join(SEEDS_DIR, file);

      if (!fs.existsSync(filePath)) {
        console.warn(`  ! Skipping missing seed file: ${file}`);
        continue;
      }

      const sql = fs.readFileSync(filePath, 'utf8');
      process.stdout.write(`  -> Seeding: ${file} ... `);
      await client.query(sql);
      console.log('✅OK');
    }

    await client.query('COMMIT');
    console.log('All seeds applied successfully.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('⛔Seeding failed, transaction rolled back.');
    console.error(err);
    process.exitCode = 1;
  } finally {
    await client.end();
  }
}

run();
