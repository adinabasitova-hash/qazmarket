const router = require('express').Router();
const pool = require('../db');
const { ah, readSession, likePattern } = require('../helpers');

// GET /api/search?q=...  -> categories + my own orders that match the text
// (products come from GET /api/products?q=..., because there they can also be filtered and sorted)
// Without a customer login the list of orders is always empty.
router.get('/', ah(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2 && !/^\d+$/.test(q)) return res.json({ categories: [], orders: [] });
  const pattern = likePattern(q);

  const categories = await pool.query(
    `SELECT c.category_id, c.name, c.name_ru, COUNT(*) AS products
       FROM categories c JOIN products p USING (category_id)
      WHERE p.is_active AND concat_ws(' | ', c.name, c.name_ru) ILIKE $1
      GROUP BY c.category_id ORDER BY c.category_id`,
    [pattern]
  );

  const session = readSession(req);
  if (!session || session.type !== 'customer') return res.json({ categories: categories.rows, orders: [] });

  // by order number ("3" or "#3"), tracking number or product inside the order
  const orders = await pool.query(
    `SELECT o.order_id, o.status, o.order_date, o.total_amount
       FROM orders o
       LEFT JOIN deliveries d ON d.order_id = o.order_id
       LEFT JOIN payments pay ON pay.order_id = o.order_id
      WHERE o.customer_id = $1
        AND NOT (COALESCE(pay.method, '') = 'qr' AND pay.status IN ('pending', 'failed'))
        AND (o.order_id::text = $3 OR d.tracking_number ILIKE $2 OR EXISTS (
              SELECT 1 FROM order_items oi JOIN products p USING (product_id)
               WHERE oi.order_id = o.order_id AND concat_ws(' | ', p.name, p.name_ru) ILIKE $2))
      ORDER BY o.order_date DESC LIMIT 5`,
    [session.id, pattern, q.replace(/^#/, '')]
  );
  res.json({ categories: categories.rows, orders: orders.rows });
}));

module.exports = router;
