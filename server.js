// QazMarket - online shop server
// Start: npm start  ->  http://localhost:3000
require('dotenv').config();
const app = require('./src/app');
const pool = require('./src/db');
const { startKaspiBot } = require('./src/kaspiBot');

const PORT = process.env.PORT || 3000;

// check the database first, then start
pool.query('SELECT COUNT(name_ru) FROM products')
  .then(() => {
    app.listen(PORT, () => console.log(`QazMarket is running: http://localhost:${PORT}`));
    startKaspiBot(); // Telegram bot for Kaspi payments
  })
  .catch((err) => {
    console.error('Cannot use the database:', err.message);
    console.error('1) Is PostgreSQL running?  sudo service postgresql start');
    console.error('2) Is DATABASE_URL in .env correct?');
    console.error('3) Did you create the tables?  npm run db:setup');
    console.error('4) Old database after git pull?  npm run db:migrate  (keeps your data)');
    process.exit(1);
  });
