require('dotenv').config();

const { Client } = require('pg');

console.log('ENV loaded:', !!process.env.DATABASE_URL);

const client = new Client({
  connectionString: process.env.DATABASE_URL
});

client.connect()
  .then(() => {
    console.log('DATABASE CONNECTION SUCCESS');
    return client.end();
  })
  .catch(err => {
    console.log('ERROR CODE:', err.code);
    console.log('ERROR MESSAGE:', err.message);
  });
