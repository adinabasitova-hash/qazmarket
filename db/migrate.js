// Run:  npm run db:migrate   -> updates an EXISTING database, nothing is deleted
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

const read = (...parts) => fs.readFileSync(path.join(__dirname, ...parts), 'utf8');

async function run() {
  await pool.query(read('migrate_kaspi.sql'));
  await pool.query(read('migrate_staff_catalog.sql'));
  await pool.query(read('..', 'seed', 'seed_ru.sql'));
  // demo password only for the demo employees who do not have one yet
  await pool.query(
    `UPDATE employees SET password_hash = $1
      WHERE password_hash IS NULL AND role <> 'admin' AND email LIKE '%@qazmarket.kz'`,
    [await bcrypt.hash('staff1234', 10)]
  );
  console.log('Done: the database is up to date');
}

run()
  .catch((err) => { console.error('Migration failed:', err.message); process.exitCode = 1; })
  .finally(() => pool.end());
