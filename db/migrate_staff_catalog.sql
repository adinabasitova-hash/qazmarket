-- Adds the columns needed by product management, staff roles and the two-language search.
-- Safe to run many times, no data is deleted. Run:  npm run db:migrate
ALTER TABLE employees  ADD COLUMN IF NOT EXISTS password_hash  VARCHAR(255);
ALTER TABLE categories ADD COLUMN IF NOT EXISTS name_ru        VARCHAR(60);
ALTER TABLE products   ADD COLUMN IF NOT EXISTS name_ru        VARCHAR(150);
ALTER TABLE products   ADD COLUMN IF NOT EXISTS description_ru TEXT;
ALTER TABLE products   ADD COLUMN IF NOT EXISTS image_url      VARCHAR(500);
