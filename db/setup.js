// Creates all tables and fills them with demo data.
// Run:  npm run db:setup      (WARNING: deletes old data in these tables)
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const pool = require('../src/db');

const read = (file) => fs.readFileSync(path.join(__dirname, file), 'utf8');
const readSeed = (file) => read(path.join('..', 'seed', file));

async function run() {
  const client = await pool.connect();
  try {
    console.log('1/4  Creating 15 tables (schema.sql) ...');
    await client.query(read('schema.sql'));

    console.log('2/4  Catalog, suppliers, couriers, staff, stock (seed.sql) ...');
    await client.query(readSeed('seed.sql'));

    await client.query(readSeed('seed_ru.sql'));
    // the admin signs in with ADMIN_PASSWORD, the other employees with their own password
    await client.query(
      `UPDATE employees SET password_hash = $1 WHERE role <> 'admin'`, [await bcrypt.hash('staff1234', 10)]
    );

    console.log('3/4  Demo customers ...');
    const hash = await bcrypt.hash('demo1234', 10);
    await client.query(
      `INSERT INTO customers (full_name, email, phone, password_hash) VALUES
         ('Adina Bassitova', 'demo@qazmarket.kz', '+77011234567', $1),
         ('Daniyar Omarov', 'daniyar@qazmarket.kz', '+77017654321', $1),
         ('Demo Reviewer 03', 'review03@qazmarket.example', '+77000000003', $1),
         ('Demo Reviewer 04', 'review04@qazmarket.example', '+77000000004', $1),
         ('Demo Reviewer 05', 'review05@qazmarket.example', '+77000000005', $1),
         ('Demo Reviewer 06', 'review06@qazmarket.example', '+77000000006', $1),
         ('Demo Reviewer 07', 'review07@qazmarket.example', '+77000000007', $1),
         ('Demo Reviewer 08', 'review08@qazmarket.example', '+77000000008', $1),
         ('Demo Reviewer 09', 'review09@qazmarket.example', '+77000000009', $1),
         ('Demo Reviewer 10', 'review10@qazmarket.example', '+77000000010', $1)`,
      [hash]
    );

    console.log('4/4  Sample orders, reviews, tickets (seed_orders.sql) ...');
    await client.query(readSeed('seed_orders.sql'));

    const { rows } = await client.query(
      `SELECT (SELECT COUNT(*) FROM products) AS products,
              (SELECT COUNT(*) FROM orders)   AS orders,
              (SELECT COUNT(*) FROM customers) AS customers`
    );
    console.log(`\nDone! products: ${rows[0].products}, orders: ${rows[0].orders}, customers: ${rows[0].customers}`);
    console.log('Customer login: demo@qazmarket.kz / demo1234');
    console.log('Staff login:    sales@ / warehouse@ / support@ / finance@qazmarket.kz / staff1234');
    console.log(process.env.ADMIN_PASSWORD ? 'Admin password: the ADMIN_PASSWORD value from .env' : 'Set ADMIN_PASSWORD in .env to turn on the admin login');
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error('\nSetup failed:', err.message);
  console.error('Check that PostgreSQL is running and DATABASE_URL in .env is correct.');
  process.exit(1);
});
