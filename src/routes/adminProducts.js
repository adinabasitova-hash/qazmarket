// Staff panel: create, read, update and delete products.
// Mounted in admin.js, so the staff login and the role are already checked.
const router = require('express').Router();
const pool = require('../db');
const { ah, httpError } = require('../helpers');

const text = (value) => String(value ?? '').trim();

// check the form and return clean values
function readProduct(body) {
  const p = {
    sku: text(body.sku).toUpperCase(),
    name: text(body.name),
    name_ru: text(body.name_ru) || null,
    description: text(body.description) || null,
    description_ru: text(body.description_ru) || null,
    image_url: text(body.image_url) || null,
    category_id: Number(body.category_id),
    supplier_id: Number(body.supplier_id),
    price: Number(body.price),
    qty_on_hand: Number(body.qty_on_hand),
    reorder_level: Number(body.reorder_level ?? 5),
    is_active: body.is_active !== false,
  };
  if (!p.sku || !p.name) throw httpError(400, 'SKU and name are required');
  if (p.sku.length > 30 || p.name.length > 150 || (p.name_ru || '').length > 150) throw httpError(400, 'SKU or name is too long');
  if (!(p.price > 0 && p.price < 1e8)) throw httpError(400, 'Price must be a positive number');
  for (const n of [p.qty_on_hand, p.reorder_level]) {
    if (!Number.isInteger(n) || n < 0 || n > 1e6) throw httpError(400, 'Stock must be a whole number, 0 or more');
  }
  if (!Number.isInteger(p.category_id) || !Number.isInteger(p.supplier_id)) throw httpError(400, 'Choose a category and a supplier');
  if (p.image_url && (!/^https?:\/\//i.test(p.image_url) || p.image_url.length > 500)) {
    throw httpError(400, 'Image must be a link that starts with http:// or https://');
  }
  return p;
}

// products and inventory are two tables: change both or none of them
async function inTransaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (e) {
    await client.query('ROLLBACK');
    // PostgreSQL error codes -> messages a person understands
    if (e.code === '23505') throw httpError(409, 'A product with this SKU already exists');
    if (e.code === '23503') throw httpError(400, 'Choose a category and a supplier');
    if (e.code === '23514') throw httpError(400, 'Stock cannot be lower than the reserved quantity');
    throw e;
  } finally {
    client.release();
  }
}

const fields = (p) => [p.category_id, p.supplier_id, p.sku, p.name, p.name_ru, p.description, p.description_ru, p.image_url, p.price, p.is_active];

// READ: all products (hidden ones too) + lists for the form
router.get('/', ah(async (req, res) => {
  const [products, categories, suppliers] = await Promise.all([
    pool.query(
      `SELECT p.*, c.name AS category, c.name_ru AS category_ru, i.qty_on_hand, i.qty_reserved, i.reorder_level
         FROM products p JOIN categories c USING (category_id) JOIN inventory i USING (product_id)
        ORDER BY p.is_active DESC, p.product_id DESC`
    ),
    pool.query('SELECT category_id, name, name_ru FROM categories ORDER BY category_id'),
    pool.query('SELECT supplier_id, company_name FROM suppliers ORDER BY supplier_id'),
  ]);
  res.json({ products: products.rows, categories: categories.rows, suppliers: suppliers.rows });
}));

// CREATE
router.post('/', ah(async (req, res) => {
  const p = readProduct(req.body);
  const id = await inTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO products (category_id, supplier_id, sku, name, name_ru, description, description_ru, image_url, price, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING product_id`,
      fields(p)
    );
    await client.query(
      'INSERT INTO inventory (product_id, qty_on_hand, reorder_level) VALUES ($1, $2, $3)',
      [rows[0].product_id, p.qty_on_hand, p.reorder_level]
    );
    return rows[0].product_id;
  });
  res.status(201).json({ product_id: id });
}));

// UPDATE
router.put('/:id', ah(async (req, res) => {
  const id = Number(req.params.id);
  const p = readProduct(req.body);
  await inTransaction(async (client) => {
    const { rowCount } = await client.query(
      `UPDATE products SET category_id = $1, supplier_id = $2, sku = $3, name = $4, name_ru = $5, description = $6,
              description_ru = $7, image_url = $8, price = $9, is_active = $10 WHERE product_id = $11`,
      [...fields(p), id]
    );
    if (!rowCount) throw httpError(404, 'Product not found');
    await client.query(
      'UPDATE inventory SET qty_on_hand = $2, reorder_level = $3, updated_at = NOW() WHERE product_id = $1',
      [id, p.qty_on_hand, p.reorder_level]
    );
  });
  res.json({ ok: true });
}));

// DELETE: a product that was already sold, reviewed or ordered from a supplier is only hidden,
// otherwise old orders would lose their items. A product without history is removed completely.
router.delete('/:id', ah(async (req, res) => {
  const id = Number(req.params.id);
  const result = await inTransaction(async (client) => {
    const { rows } = await client.query(
      `SELECT EXISTS (SELECT 1 FROM order_items WHERE product_id = $1)
           OR EXISTS (SELECT 1 FROM purchase_orders WHERE product_id = $1)
           OR EXISTS (SELECT 1 FROM reviews WHERE product_id = $1) AS has_history
         FROM products WHERE product_id = $1 FOR UPDATE`,
      [id]
    );
    if (!rows.length) throw httpError(404, 'Product not found');
    if (rows[0].has_history) {
      await client.query('UPDATE products SET is_active = FALSE WHERE product_id = $1', [id]);
      return 'hidden';
    }
    await client.query('DELETE FROM inventory WHERE product_id = $1', [id]);
    await client.query('DELETE FROM products WHERE product_id = $1', [id]);
    return 'deleted';
  });
  res.json({ result });
}));

module.exports = router;
