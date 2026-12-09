// Run:  npm run db:kaspi   -> adds the Kaspi order status without deleting data
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const pool = require('../src/db');

pool.query(fs.readFileSync(path.join(__dirname, 'migrate_kaspi.sql'), 'utf8'))
  .then(() => console.log('Done: orders can now have status "awaiting_payment"'))
  .catch((err) => { console.error('Migration failed:', err.message); process.exitCode = 1; })
  .finally(() => pool.end());
