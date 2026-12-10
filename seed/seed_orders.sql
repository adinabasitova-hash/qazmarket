-- Demo orders, deliveries, reviews and support tickets for the FORGE Athletics catalog.
-- Reviews below are fictional sample content for a demo storefront, not verified customer feedback.

INSERT INTO addresses (customer_id, city, street, apartment, is_default) VALUES
 (1, 'Almaty', 'Abay ave. 10', '25', TRUE),
 (2, 'Almaty', 'Tole bi st. 59', '7', TRUE);

INSERT INTO orders (customer_id, address_id, order_date, status, total_amount) VALUES
 (1, 1, NOW() - INTERVAL '12 days', 'delivered', 0),
 (2, 2, NOW() - INTERVAL '9 days', 'delivered', 0),
 (1, 1, NOW() - INTERVAL '1 day', 'paid', 0),
 (2, 2, NOW() - INTERVAL '2 days', 'packed', 0),
 (2, 2, NOW() - INTERVAL '3 days', 'shipped', 0);

INSERT INTO order_items (order_id, product_id, quantity, unit_price)
SELECT v.order_id, v.product_id, v.qty, p.price
FROM (VALUES (1, 1, 1), (1, 15, 1), (2, 5, 1), (2, 16, 1), (3, 14, 2), (4, 18, 1), (5, 21, 1))
     AS v(order_id, product_id, qty)
JOIN products p ON p.product_id = v.product_id;

UPDATE orders o SET total_amount = t.total
FROM (SELECT order_id, SUM(quantity * unit_price) AS total FROM order_items GROUP BY order_id) t
WHERE t.order_id = o.order_id;

INSERT INTO payments (order_id, method, amount, status, provider_ref, paid_at)
SELECT order_id,
       CASE WHEN order_id = 2 THEN 'qr' ELSE 'card' END,
       total_amount, 'success', 'PAY-DEMO-' || order_id, order_date + INTERVAL '1 minute'
FROM orders;

UPDATE inventory i SET qty_reserved = r.qty
FROM (SELECT oi.product_id, SUM(oi.quantity) AS qty
        FROM order_items oi JOIN orders o USING (order_id)
       WHERE o.status IN ('new', 'paid', 'packed', 'shipped')
       GROUP BY oi.product_id) r
WHERE r.product_id = i.product_id;

INSERT INTO deliveries (order_id, partner_id, tracking_number, status, shipped_at, delivered_at) VALUES
 (1, 1, 'QZ100001KZ', 'delivered', NOW() - INTERVAL '11 days', NOW() - INTERVAL '10 days'),
 (2, 2, 'QZ100002KZ', 'delivered', NOW() - INTERVAL '8 days', NOW() - INTERVAL '6 days'),
 (5, 1, 'QZ100005KZ', 'in_transit', NOW() - INTERVAL '1 day', NULL);

-- Seed reviews: sample ratings/comments shown on product pages in the demo.
INSERT INTO reviews (customer_id, product_id, rating, comment) VALUES
 (1, 1, 5, 'Mixes easily and the vanilla flavor is pleasant.'),
 (2, 5, 5, 'Fine powder and easy to add to my post-workout routine.'),
 (3, 1, 5, 'Good value for the size. No clumps in my shaker.'),
 (4, 2, 4, 'Chocolate taste is nice, a little sweet for me.'),
 (5, 3, 5, 'Light texture and mixes well with water.'),
 (6, 5, 5, 'Simple creatine, dissolves well when stirred.'),
 (7, 6, 4, 'Convenient larger pack for regular use.'),
 (8, 7, 4, 'Good option for adding calories to a shake.'),
 (9, 10, 5, 'Easy-to-swallow capsules and compact bottle.'),
 (10, 11, 5, 'Refreshing after a workout; handy single-serve sachets.'),
 (3, 13, 5, 'Nice texture and easy to take on the go.'),
 (4, 14, 4, 'Tastes good with coffee. Good snack size.'),
 (5, 15, 5, 'Does not leak in my gym bag.'),
 (6, 16, 4, 'Lightweight bottle and easy to clean.'),
 (7, 18, 5, 'Comfortable padding for lifting sessions.'),
 (8, 19, 4, 'Good grip for pull-ups and bar work.'),
 (9, 20, 5, 'Solid support and easy to adjust.'),
 (10, 21, 4, 'Useful for heavier pulling exercises.'),
 (3, 22, 5, 'Wrist wraps feel secure without being too stiff.'),
 (4, 24, 5, 'Good fit and comfortable during leg workouts.'),
 (5, 27, 4, 'Straps are easy to fasten and feel sturdy.'),
 (6, 29, 5, 'Adjustable vest fits well for walks and bodyweight training.');

INSERT INTO support_tickets (customer_id, order_id, assigned_to, type, status, description) VALUES
 (2, 2, 4, 'question', 'resolved', 'What is the best way to clean the shaker lid?'),
 (2, 5, 4, 'question', 'open', 'Could you confirm the delivery estimate for my order?');
