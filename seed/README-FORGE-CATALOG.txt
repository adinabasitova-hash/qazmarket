FORGE Athletics catalog replacement

This bundle replaces the original electronics catalog with 30 fictional FORGE Athletics sports products.
Sample prices are in KZT. Sample product reviews are fictional demo content, not verified customer feedback.

Files changed:
- seed/seed.sql: six categories, one supplier/brand, 30 products and inventory
- seed/seed_orders.sql: updated demo order fixtures and sample reviews
- db/setup.js: adds fictional demo reviewer accounts for the seeded reviews
- public/app.js: sport category icons and product image URL mapping

To apply:
1. Back up your current database first.
2. Copy these files into the root of your existing QazMarket project, preserving folders and overwriting files.
3. Ensure PostgreSQL is running and your .env DATABASE_URL is correct.
4. Run: npm run db:setup
5. Run: npm run dev

IMPORTANT: db:setup executes db/schema.sql, which drops and recreates the project's tables. It removes existing customers, orders, reviews, and other database records as well as the old products. Use only for a demo/reset database. The new catalog will then be seeded from scratch.

Demo customer login remains: demo@qazmarket.kz / demo1234
The demo reviewer accounts are fixture data; they use the same hashed demo password but are not intended as real users.
