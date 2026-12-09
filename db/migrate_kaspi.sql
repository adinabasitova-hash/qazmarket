-- Kaspi payment: adds the 'awaiting_payment' order status to an EXISTING database
-- (no data is deleted). Run once:  npm run db:kaspi
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_status_check;
ALTER TABLE orders ADD CONSTRAINT orders_status_check
    CHECK (status IN ('awaiting_payment','new','paid','packed','shipped','delivered','cancelled','returned'));
