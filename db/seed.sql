-- QazMarket demo catalog: all products are from the single fictional brand FORGE Athletics.
-- Prices are sample KZT prices for a student/demo storefront.

INSERT INTO categories (name) VALUES
 ('Protein & Supplements'),
 ('Hydration'),
 ('Protein Bars'),
 ('Bottles & Shakers'),
 ('Training Gear'),
 ('Supports & Weights');

INSERT INTO suppliers (company_name, contact_name, phone, email, lead_time_days) VALUES
 ('FORGE Athletics Supply', 'Demo Sales Team', '+77000000000', 'demo@forge-athletics.example', 7);

INSERT INTO delivery_partners (name, phone, avg_days) VALUES
 ('FastCourier Almaty', '+77001112233', 1),
 ('KazPost Express',    '+77003334455', 3);

INSERT INTO employees (full_name, email, role) VALUES
 ('Aigerim Nurlanova', 'admin@qazmarket.kz',     'admin'),
 ('Timur Bekov',       'sales@qazmarket.kz',     'sales_manager'),
 ('Ruslan Akhmetov',   'warehouse@qazmarket.kz', 'warehouse'),
 ('Madina Seitkali',  'support@qazmarket.kz',   'support'),
 ('Olga Kim',         'finance@qazmarket.kz',   'finance');

INSERT INTO products (category_id, supplier_id, sku, name, description, price) VALUES
 (1, 1, 'SUP-WHEY-900', 'FORGE Whey Protein 900 g', 'Brand: FORGE Athletics. Whey protein powder, vanilla flavor, 900 g tub.', 16990),
 (1, 1, 'SUP-WHEY-CHOC', 'FORGE Whey Protein 900 g — Chocolate', 'Brand: FORGE Athletics. Whey protein powder, chocolate flavor, 900 g tub.', 17490),
 (1, 1, 'SUP-ISO-700', 'FORGE Whey Isolate 700 g', 'Brand: FORGE Athletics. Whey protein isolate powder, 700 g tub.', 23990),
 (1, 1, 'SUP-CASEIN-750', 'FORGE Casein Protein 750 g', 'Brand: FORGE Athletics. Slow-release casein protein powder, 750 g tub.', 19990),
 (1, 1, 'SUP-CREAT-300', 'FORGE Creatine Monohydrate 300 g', 'Brand: FORGE Athletics. Creatine monohydrate powder, 300 g pouch.', 9990),
 (1, 1, 'SUP-CREAT-500', 'FORGE Creatine Monohydrate 500 g', 'Brand: FORGE Athletics. Creatine monohydrate powder, 500 g pouch.', 14990),
 (1, 1, 'SUP-GAIN-1K', 'FORGE Mass Gainer 1 kg', 'Brand: FORGE Athletics. Mass gainer powder, vanilla flavor, 1 kg bag.', 12990),
 (1, 1, 'SUP-GAIN-3K', 'FORGE Mass Gainer 3 kg', 'Brand: FORGE Athletics. Mass gainer powder, chocolate flavor, 3 kg bag.', 29990),
 (1, 1, 'SUP-EAA-300', 'FORGE EAA Powder 300 g', 'Brand: FORGE Athletics. Essential amino acid drink mix, 300 g.', 15990),
 (1, 1, 'SUP-MAG-60', 'FORGE Magnesium 60 capsules', 'Brand: FORGE Athletics. Magnesium supplement, 60-capsule bottle.', 6990),
 (2, 1, 'HYD-ELECT-20', 'FORGE Electrolyte Drink Mix 20 servings', 'Brand: FORGE Athletics. Electrolyte powder drink mix, 20 servings.', 7990),
 (2, 1, 'HYD-ELECT-500', 'FORGE Electrolyte Drink 500 ml', 'Brand: FORGE Athletics. Ready-to-drink electrolyte beverage, 500 ml.', 990),
 (3, 1, 'SNK-BAR-BOX', 'FORGE Protein Bar — Box of 12', 'Brand: FORGE Athletics. Protein bars, assorted flavors, box of 12.', 11990),
 (3, 1, 'SNK-BAR-1', 'FORGE Protein Bar 60 g', 'Brand: FORGE Athletics. Single 60 g protein bar, chocolate brownie flavor.', 1290),
 (4, 1, 'ACC-SHAKER-700', 'FORGE Shaker Bottle 700 ml', 'Brand: FORGE Athletics. Leak-resistant shaker bottle with mixing grid, 700 ml.', 3990),
 (4, 1, 'ACC-BOTTLE-1L', 'FORGE Sports Bottle 1 L', 'Brand: FORGE Athletics. Reusable sports water bottle, 1 litre.', 4490),
 (4, 1, 'ACC-BOTTLE-750', 'FORGE Tritan Bottle 750 ml', 'Brand: FORGE Athletics. Lightweight Tritan training bottle, 750 ml.', 4990),
 (5, 1, 'GEAR-GLOVE', 'FORGE Fitness Gloves', 'Brand: FORGE Athletics. Breathable gym gloves with padded palms.', 5990),
 (5, 1, 'GEAR-GRIP', 'FORGE Palm Grips', 'Brand: FORGE Athletics. Protective palm grips for pull-ups and bar work.', 4990),
 (5, 1, 'GEAR-BELT', 'FORGE Athletic Lifting Belt', 'Brand: FORGE Athletics. Adjustable strength-training belt for gym workouts.', 9990),
 (5, 1, 'GEAR-STRAPS', 'FORGE Lifting Straps', 'Brand: FORGE Athletics. Pair of lifting straps for pulling exercises.', 2990),
 (5, 1, 'GEAR-WRIST', 'FORGE Wrist Wraps', 'Brand: FORGE Athletics. Pair of supportive wrist wraps for training.', 3990),
 (5, 1, 'GEAR-WRISTBAND', 'FORGE Sweat Wristbands', 'Brand: FORGE Athletics. Pair of absorbent training wristbands.', 1990),
 (6, 1, 'SUP-KNEE', 'FORGE Knee Support Pair', 'Brand: FORGE Athletics. Pair of elastic knee supports for training.', 4990),
 (6, 1, 'SUP-ELBOW', 'FORGE Elbow Support Pair', 'Brand: FORGE Athletics. Pair of elbow sleeves for workout support.', 3990),
 (6, 1, 'SUP-ANKLE', 'FORGE Ankle Support Pair', 'Brand: FORGE Athletics. Pair of adjustable ankle supports.', 3990),
 (6, 1, 'WEIGHT-CUFF-1', 'FORGE Wrist & Ankle Weights 2 × 1 kg', 'Brand: FORGE Athletics. Adjustable pair of 1 kg weighted cuffs.', 6990),
 (6, 1, 'WEIGHT-CUFF-2', 'FORGE Wrist & Ankle Weights 2 × 2 kg', 'Brand: FORGE Athletics. Pair of 2 kg weighted cuffs for conditioning.', 9990),
 (6, 1, 'WEIGHT-VEST-5', 'FORGE Weighted Vest 5 kg', 'Brand: FORGE Athletics. Adjustable 5 kg weighted training vest.', 24990),
 (6, 1, 'WEIGHT-VEST-10', 'FORGE Weighted Vest 10 kg', 'Brand: FORGE Athletics. Adjustable 10 kg weighted training vest.', 34990);

INSERT INTO inventory (product_id, qty_on_hand, qty_reserved, reorder_level) VALUES
 (1, 24, 0, 8),
 (2, 18, 0, 6),
 (3, 12, 0, 4),
 (4, 15, 0, 5),
 (5, 40, 0, 8),
 (6, 30, 0, 8),
 (7, 20, 0, 6),
 (8, 10, 0, 3),
 (9, 14, 0, 4),
 (10, 32, 0, 8),
 (11, 35, 0, 8),
 (12, 60, 0, 8),
 (13, 28, 0, 8),
 (14, 80, 0, 8),
 (15, 45, 0, 8),
 (16, 50, 0, 8),
 (17, 40, 0, 8),
 (18, 36, 0, 8),
 (19, 30, 0, 8),
 (20, 18, 0, 6),
 (21, 50, 0, 8),
 (22, 45, 0, 8),
 (23, 60, 0, 8),
 (24, 24, 0, 8),
 (25, 24, 0, 8),
 (26, 24, 0, 8),
 (27, 20, 0, 6),
 (28, 15, 0, 5),
 (29, 8, 0, 3),
 (30, 6, 0, 3);

-- Demo purchase order for low stock of the 10 kg weighted vest.
INSERT INTO purchase_orders (supplier_id, product_id, quantity, status, ordered_at, expected_at) VALUES
 (1, 30, 10, 'shipped', CURRENT_DATE - 2, CURRENT_DATE + 5);
