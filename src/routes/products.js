
const router = require('express').Router();
const pool = require('../db');
const { ah, requireCustomer, likePattern } = require('../helpers');

const PRODUCT_SELECT = `
  SELECT p.product_id, p.sku, p.name, p.name_ru, p.description, p.description_ru, p.image_url, p.price, p.category_id,
         c.name AS category, c.name_ru AS category_ru,
         GREATEST(i.qty_on_hand - i.qty_reserved, 0) AS available,
         ROUND(AVG(r.rating), 1) AS rating,
         COUNT(r.review_id) AS reviews_count
    FROM products p
    JOIN categories c USING (category_id)
    JOIN inventory i USING (product_id)
    LEFT JOIN reviews r USING (product_id)`;


// GET /api/products/categories
router.get('/categories', ah(async (req, res) => {
  const { rows } = await pool.query(`
    SELECT c.category_id, c.name, c.name_ru
    FROM categories c
    JOIN products p USING (category_id)
    WHERE p.is_active = TRUE
    GROUP BY c.category_id
    ORDER BY c.category_id
  `);
  res.json(rows);
}));


// GET /api/products?q=phone&category=1&sort=price-asc&minRating=4
router.get('/', ah(async (req, res) => {
  const where = ['p.is_active'];
  const params = [];

  // Search: product name, description, SKU or category, in English and Russian
  if (req.query.q) {
    params.push(likePattern(req.query.q));
    where.push(
      `concat_ws(' | ', p.name, p.name_ru, p.description, p.description_ru, p.sku, c.name, c.name_ru) ILIKE $${params.length}`
    );
  }

  // Category filter
  if (req.query.category) {
    params.push(Number(req.query.category));
    where.push(`p.category_id = $${params.length}`);
  }

  // Minimum rating filter
  let having = '';
  const minRating = Number(req.query.minRating);

  if (req.query.minRating && minRating >= 1 && minRating <= 5) {
    params.push(minRating);
    having = `HAVING AVG(r.rating) >= $${params.length}`;
  }

  // Sorting
  const sortOptions = {
    'price-asc': 'p.price ASC',
    'price-desc': 'p.price DESC',
    'rating': 'rating DESC NULLS LAST',
    'popular': 'reviews_count DESC',
    'recommended': 'p.category_id, p.product_id'
  };

  const orderBy = sortOptions[req.query.sort] || sortOptions.recommended;

  const { rows } = await pool.query(
    `${PRODUCT_SELECT}
     WHERE ${where.join(' AND ')}
     GROUP BY p.product_id, c.category_id, i.qty_on_hand, i.qty_reserved
     ${having}
     ORDER BY ${orderBy}`,
    params
  );

  res.json(rows);
}));

// GET /api/products/:id -> product + reviews
router.get('/:id', ah(async (req, res) => {
  const { rows } = await pool.query(
    `${PRODUCT_SELECT}
     WHERE p.product_id = $1 AND p.is_active
     GROUP BY p.product_id, c.category_id, i.qty_on_hand, i.qty_reserved`,
    [Number(req.params.id)]
  );

  if (!rows.length) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const reviews = await pool.query(
    `SELECT r.rating, r.comment, r.created_at, cu.full_name
       FROM reviews r
       JOIN customers cu USING (customer_id)
      WHERE r.product_id = $1
      ORDER BY r.created_at DESC`,
    [Number(req.params.id)]
  );

  res.json({ ...rows[0], reviews: reviews.rows });
}));

// POST /api/products/:id/reviews
// Only customers who received this product can leave a review
router.post('/:id/reviews', requireCustomer, ah(async (req, res) => {
  const productId = Number(req.params.id);
  const rating = Number(req.body.rating);

  if (!(rating >= 1 && rating <= 5)) {
    return res.status(400).json({ error: 'Rating must be 1-5' });
  }

  const bought = await pool.query(
    `SELECT 1
       FROM orders o
       JOIN order_items oi USING (order_id)
      WHERE o.customer_id = $1
        AND oi.product_id = $2
        AND o.status = 'delivered'
      LIMIT 1`,
    [req.user.id, productId]
  );

  if (!bought.rowCount) {
    return res.status(403).json({
      error: 'You can review a product only after it is delivered to you'
    });
  }

  await pool.query(
    `INSERT INTO reviews (customer_id, product_id, rating, comment)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (customer_id, product_id)
     DO UPDATE SET
       rating = EXCLUDED.rating,
       comment = EXCLUDED.comment,
       created_at = NOW()`,
    [
      req.user.id,
      productId,
      rating,
      (req.body.comment || '').trim() || null
    ]
  );

  res.status(201).json({ ok: true });
}));

module.exports = router;
