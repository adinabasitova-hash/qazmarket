-- Russian names for the demo catalog. Used by the search, so "протеин" finds the same products as "protein".
-- Only fills empty values: text edited in the staff panel is never overwritten.

UPDATE categories c SET name_ru = v.name_ru
FROM (VALUES
 ('Protein & Supplements', 'Протеин и добавки'),
 ('Hydration', 'Напитки и гидратация'),
 ('Protein Bars', 'Протеиновые батончики'),
 ('Bottles & Shakers', 'Бутылки и шейкеры'),
 ('Training Gear', 'Экипировка для тренировок'),
 ('Supports & Weights', 'Фиксаторы и утяжелители')
) AS v(name, name_ru)
WHERE c.name = v.name AND c.name_ru IS NULL;

UPDATE products p SET name_ru = COALESCE(p.name_ru, v.name_ru), description_ru = COALESCE(p.description_ru, v.description_ru)
FROM (VALUES
 ('SUP-WHEY-900', 'FORGE Сывороточный протеин 900 г', 'Бренд FORGE Athletics. Сывороточный протеин со вкусом ванили, банка 900 г.'),
 ('SUP-WHEY-CHOC', 'FORGE Сывороточный протеин 900 г — шоколад', 'Бренд FORGE Athletics. Сывороточный протеин со вкусом шоколада, банка 900 г.'),
 ('SUP-ISO-700', 'FORGE Сывороточный изолят 700 г', 'Бренд FORGE Athletics. Сывороточный изолят, банка 700 г.'),
 ('SUP-CASEIN-750', 'FORGE Казеиновый протеин 750 г', 'Бренд FORGE Athletics. Казеиновый протеин медленного усвоения, банка 750 г.'),
 ('SUP-CREAT-300', 'FORGE Креатин моногидрат 300 г', 'Бренд FORGE Athletics. Креатин моногидрат, упаковка 300 г.'),
 ('SUP-CREAT-500', 'FORGE Креатин моногидрат 500 г', 'Бренд FORGE Athletics. Креатин моногидрат, упаковка 500 г.'),
 ('SUP-GAIN-1K', 'FORGE Гейнер 1 кг', 'Бренд FORGE Athletics. Гейнер со вкусом ванили, упаковка 1 кг.'),
 ('SUP-GAIN-3K', 'FORGE Гейнер 3 кг', 'Бренд FORGE Athletics. Гейнер со вкусом шоколада, упаковка 3 кг.'),
 ('SUP-EAA-300', 'FORGE Комплекс EAA 300 г', 'Бренд FORGE Athletics. Смесь незаменимых аминокислот, 300 г.'),
 ('SUP-MAG-60', 'FORGE Магний, 60 капсул', 'Бренд FORGE Athletics. Добавка с магнием, 60 капсул.'),
 ('HYD-ELECT-20', 'FORGE Электролиты, 20 порций', 'Бренд FORGE Athletics. Порошок с электролитами, 20 порций.'),
 ('HYD-ELECT-500', 'FORGE Электролитный напиток 500 мл', 'Бренд FORGE Athletics. Готовый электролитный напиток, 500 мл.'),
 ('SNK-BAR-BOX', 'FORGE Протеиновые батончики — 12 шт.', 'Бренд FORGE Athletics. Протеиновые батончики разных вкусов, коробка из 12 штук.'),
 ('SNK-BAR-1', 'FORGE Протеиновый батончик 60 г', 'Бренд FORGE Athletics. Протеиновый батончик со вкусом шоколадного брауни, 60 г.'),
 ('ACC-SHAKER-700', 'FORGE Шейкер 700 мл', 'Бренд FORGE Athletics. Герметичный шейкер с сеткой для смешивания, 700 мл.'),
 ('ACC-BOTTLE-1L', 'FORGE Спортивная бутылка 1 л', 'Бренд FORGE Athletics. Многоразовая спортивная бутылка для воды, 1 л.'),
 ('ACC-BOTTLE-750', 'FORGE Бутылка Tritan 750 мл', 'Бренд FORGE Athletics. Лёгкая тренировочная бутылка из Tritan, 750 мл.'),
 ('GEAR-GLOVE', 'FORGE Перчатки для фитнеса', 'Бренд FORGE Athletics. Дышащие перчатки для спортзала с мягкими накладками на ладонях.'),
 ('GEAR-GRIP', 'FORGE Накладки для ладоней', 'Бренд FORGE Athletics. Защитные накладки на ладони для подтягиваний и работы со штангой.'),
 ('GEAR-BELT', 'FORGE Пояс для тяжёлой атлетики', 'Бренд FORGE Athletics. Регулируемый пояс для силовых тренировок.'),
 ('GEAR-STRAPS', 'FORGE Лямки для тяги', 'Бренд FORGE Athletics. Пара лямок для тяговых упражнений.'),
 ('GEAR-WRIST', 'FORGE Кистевые бинты', 'Бренд FORGE Athletics. Пара поддерживающих кистевых бинтов для тренировок.'),
 ('GEAR-WRISTBAND', 'FORGE Напульсники', 'Бренд FORGE Athletics. Пара впитывающих напульсников для тренировок.'),
 ('SUP-KNEE', 'FORGE Наколенники, пара', 'Бренд FORGE Athletics. Пара эластичных наколенников для тренировок.'),
 ('SUP-ELBOW', 'FORGE Налокотники, пара', 'Бренд FORGE Athletics. Пара налокотников для поддержки во время тренировок.'),
 ('SUP-ANKLE', 'FORGE Фиксаторы голеностопа, пара', 'Бренд FORGE Athletics. Пара регулируемых фиксаторов голеностопа.'),
 ('WEIGHT-CUFF-1', 'FORGE Утяжелители для рук и ног 2 × 1 кг', 'Бренд FORGE Athletics. Регулируемая пара утяжелителей по 1 кг.'),
 ('WEIGHT-CUFF-2', 'FORGE Утяжелители для рук и ног 2 × 2 кг', 'Бренд FORGE Athletics. Пара утяжелителей по 2 кг для тренировок.'),
 ('WEIGHT-VEST-5', 'FORGE Утяжелённый жилет 5 кг', 'Бренд FORGE Athletics. Регулируемый утяжелённый жилет 5 кг.'),
 ('WEIGHT-VEST-10', 'FORGE Утяжелённый жилет 10 кг', 'Бренд FORGE Athletics. Регулируемый утяжелённый жилет 10 кг.')
) AS v(sku, name_ru, description_ru)
WHERE p.sku = v.sku;
