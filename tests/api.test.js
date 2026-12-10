// Тесты для бэкенда QazMarket (Jest + Supertest).
// Тесты написаны по тому, как фронтенд вызывает API.
// ВАЖНО: поправь путь к app, если он другой.
const request = require('supertest');
const app = require('../src/app');

let customerToken;   // токен демо-пользователя
let adminToken;      // токен сотрудника
let firstProduct;    // первый товар из каталога

beforeAll(async () => {
  const login = await request(app)
    .post('/api/auth/login')
    .send({ email: 'demo@qazmarket.kz', password: 'demo1234' });
  customerToken = login.body.token;

  const admin = await request(app)
    .post('/api/auth/admin-login')
    .send({ password: process.env.ADMIN_PASSWORD });
  adminToken = admin.body.token;

  const products = await request(app).get('/api/products');
  firstProduct = products.body.find((p) => p.available > 0);
});

const asCustomer = (req) => req.set('Authorization', 'Bearer ' + customerToken);
const asAdmin = (req) => req.set('Authorization', 'Bearer ' + adminToken);

// ---------------- Каталог (6) ----------------
describe('Каталог', () => {
  test('1. GET /api/products/categories возвращает список категорий', async () => {
    const res = await request(app).get('/api/products/categories');
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThan(0);
    expect(res.body[0]).toHaveProperty('category_id');
    expect(res.body[0]).toHaveProperty('name');
  });

  test('2. GET /api/products возвращает товары с нужными полями', async () => {
    const res = await request(app).get('/api/products');
    expect(res.statusCode).toBe(200);
    expect(res.body.length).toBeGreaterThan(0);
    const p = res.body[0];
    ['product_id', 'name', 'price', 'available'].forEach((field) =>
      expect(p).toHaveProperty(field)
    );
  });

  test('3. Поиск по несуществующему слову возвращает пустой массив', async () => {
    const res = await request(app).get('/api/products?q=zzzzzzqqqq');
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual([]);
  });

  test('4. Фильтр по категории возвращает товары только этой категории', async () => {
    const res = await request(app).get('/api/products?category=1');
    expect(res.statusCode).toBe(200);
    res.body.forEach((p) => expect(Number(p.category_id)).toBe(1));
  });

  test('5. GET /api/products/:id возвращает товар с отзывами', async () => {
    const res = await request(app).get(`/api/products/${firstProduct.product_id}`);
    expect(res.statusCode).toBe(200);
    expect(res.body.product_id).toBe(firstProduct.product_id);
    expect(Array.isArray(res.body.reviews)).toBe(true);
  });

  test('6. Несуществующий товар возвращает 404', async () => {
    const res = await request(app).get('/api/products/999999');
    expect(res.statusCode).toBe(404);
    expect(res.body).toHaveProperty('error');
  });
});

// ---------------- Авторизация (6) ----------------
describe('Авторизация', () => {
  test('7. Логин демо-пользователя возвращает token и user', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo@qazmarket.kz', password: 'demo1234' });
    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty('token');
    expect(res.body.user).toHaveProperty('full_name');
  });

  test('8. Логин с неверным паролем отклоняется', async () => {
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'demo@qazmarket.kz', password: 'wrong-password' });
    expect([400, 401]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('error');
    expect(res.body).not.toHaveProperty('token');
  });

  test('9. /api/auth/me без токена возвращает 401', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.statusCode).toBe(401);
  });

  test('10. /api/auth/me с токеном возвращает адреса', async () => {
    const res = await asCustomer(request(app).get('/api/auth/me'));
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body.addresses)).toBe(true);
    expect(res.body.addresses.length).toBeGreaterThan(0);
  });

  test('11. Регистрация с уже занятым email отклоняется', async () => {
    const res = await request(app).post('/api/auth/register').send({
      full_name: 'Test User',
      email: 'demo@qazmarket.kz',
      phone: '+7 701 000 00 00',
      password: 'secret123',
      city: 'Almaty',
      street: 'Abay 1',
    });
    expect([400, 409]).toContain(res.statusCode);
    expect(res.body).toHaveProperty('error');
  });

  test('12. Регистрация без обязательных полей отклоняется', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ email: 'incomplete@test.kz' });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});

// ---------------- Заказы (4) ----------------
describe('Заказы', () => {
  test('13. GET /api/orders без токена возвращает 401', async () => {
    const res = await request(app).get('/api/orders');
    expect(res.statusCode).toBe(401);
  });

  test('14. Заказ с пустым списком товаров отклоняется', async () => {
    const me = await asCustomer(request(app).get('/api/auth/me'));
    const res = await asCustomer(request(app).post('/api/orders')).send({
      items: [],
      address_id: me.body.addresses[0].address_id,
      method: 'cash_on_delivery',
    });
    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  test('15. Карта, заканчивающаяся на 0000, отклоняется', async () => {
    const me = await asCustomer(request(app).get('/api/auth/me'));
    const res = await asCustomer(request(app).post('/api/orders')).send({
      items: [{ product_id: firstProduct.product_id, quantity: 1 }],
      address_id: me.body.addresses[0].address_id,
      method: 'card',
      card_number: '4400 1234 5678 0000',
    });
    expect(res.statusCode).toBeGreaterThanOrEqual(400);
    expect(res.body).toHaveProperty('error');
  });

  test('16. Заказ наложенным платежом создаётся, виден в списке и отменяется', async () => {
    const me = await asCustomer(request(app).get('/api/auth/me'));
    const created = await asCustomer(request(app).post('/api/orders')).send({
      items: [{ product_id: firstProduct.product_id, quantity: 1 }],
      address_id: me.body.addresses[0].address_id,
      method: 'cash_on_delivery',
      card_number: '',
    });
    expect(created.statusCode).toBeLessThan(300);
    const orderId = created.body.order_id;
    expect(orderId).toBeDefined();

    const list = await asCustomer(request(app).get('/api/orders'));
    expect(list.body.some((o) => o.order_id === orderId)).toBe(true);

    const cancel = await asCustomer(request(app).post(`/api/orders/${orderId}/cancel`));
    expect(cancel.statusCode).toBeLessThan(300);
  });
});

// ---------------- Админка (4) ----------------
describe('Админ-панель', () => {
  test('17. Вход сотрудника с неверным паролем отклоняется', async () => {
    const res = await request(app)
      .post('/api/auth/admin-login')
      .send({ password: 'not-the-password' });
    expect([400, 401, 403]).toContain(res.statusCode);
    expect(res.body).not.toHaveProperty('token');
  });

  test('18. /api/admin/stats без токена закрыт', async () => {
    const res = await request(app).get('/api/admin/stats');
    expect([401, 403]).toContain(res.statusCode);
  });

  test('19. /api/admin/stats с токеном возвращает статистику', async () => {
    const res = await asAdmin(request(app).get('/api/admin/stats'));
    expect(res.statusCode).toBe(200);
    ['orders', 'revenue', 'low_stock', 'open_tickets'].forEach((field) =>
      expect(res.body).toHaveProperty(field)
    );
  });

  test('20. /api/admin/inventory возвращает остатки по товарам', async () => {
    const res = await asAdmin(request(app).get('/api/admin/inventory'));
    expect(res.statusCode).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    const s = res.body[0];
    ['product_id', 'qty_on_hand', 'qty_reserved', 'available'].forEach((field) =>
      expect(s).toHaveProperty(field)
    );
  });
});

// ---------------- Товары в админке: CRUD (5) ----------------
describe('Управление товарами', () => {
  const sku = 'TEST-' + Date.now();
  const form = { sku, name: 'Test Rope', name_ru: 'Тестовая скакалка', price: 1500, category_id: 5, supplier_id: 1, qty_on_hand: 7, reorder_level: 2 };
  let id;

  test('21. Создание: товар появляется в каталоге', async () => {
    const res = await asAdmin(request(app).post('/api/admin/products')).send(form);
    expect(res.statusCode).toBe(201);
    id = res.body.product_id;
    const product = await request(app).get('/api/products/' + id);
    expect(product.body).toMatchObject({ name: 'Test Rope', price: 1500, available: 7 });
  });

  test('22. Повторный артикул и неверная цена отклоняются', async () => {
    const same = await asAdmin(request(app).post('/api/admin/products')).send(form);
    expect(same.statusCode).toBe(409);
    const price = await asAdmin(request(app).post('/api/admin/products')).send({ ...form, sku: sku + 'X', price: -1 });
    expect(price.statusCode).toBe(400);
  });

  test('23. Изменение: новая цена и остаток видны покупателю', async () => {
    const res = await asAdmin(request(app).put('/api/admin/products/' + id)).send({ ...form, price: 1990, qty_on_hand: 3 });
    expect(res.statusCode).toBe(200);
    const product = await request(app).get('/api/products/' + id);
    expect(product.body).toMatchObject({ price: 1990, available: 3 });
  });

  test('24. Удаление: товар без истории удаляется полностью', async () => {
    const res = await asAdmin(request(app).delete('/api/admin/products/' + id));
    expect(res.body.result).toBe('deleted');
    expect((await request(app).get('/api/products/' + id)).statusCode).toBe(404);
  });

  test('25. Удаление: товар с заказами только скрывается, заказ не ломается', async () => {
    const list = await asAdmin(request(app).get('/api/admin/products'));
    const sold = list.body.products.find((p) => p.product_id === 15); // есть в демо-заказе №1
    try {
      const res = await asAdmin(request(app).delete('/api/admin/products/15'));
      expect(res.body.result).toBe('hidden');
      const orders = await asCustomer(request(app).get('/api/orders'));
      expect(orders.body.some((o) => o.items.some((i) => i.product_id === 15))).toBe(true);
    } finally {
      await asAdmin(request(app).put('/api/admin/products/15')).send({ ...sold, is_active: true });
    }
  });
});

// ---------------- Роли сотрудников (3) ----------------
describe('Роли', () => {
  const as = async (email) => {
    const res = await request(app).post('/api/auth/admin-login').send({ email, password: 'staff1234' });
    return (path) => request(app).get('/api/admin' + path).set('Authorization', 'Bearer ' + res.body.token);
  };

  test.each([
    ['sales@qazmarket.kz', ['/orders', '/products'], ['/inventory', '/tickets']],
    ['warehouse@qazmarket.kz', ['/orders', '/inventory', '/purchase-orders'], ['/products', '/tickets']],
    ['support@qazmarket.kz', ['/tickets'], ['/orders', '/products', '/inventory']],
    ['finance@qazmarket.kz', ['/orders', '/stats'], ['/products', '/inventory', '/tickets']],
  ])('26. %s видит только свои разделы', async (email, open, closed) => {
    const get = await as(email);
    for (const path of open) expect((await get(path)).statusCode).toBe(200);
    for (const path of closed) expect((await get(path)).statusCode).toBe(403);
  });

  test('27. Финансы не могут менять статус заказа', async () => {
    const login = await request(app).post('/api/auth/admin-login').send({ email: 'finance@qazmarket.kz', password: 'staff1234' });
    const res = await request(app).patch('/api/admin/orders/3/status').set('Authorization', 'Bearer ' + login.body.token).send({ status: 'packed' });
    expect(res.statusCode).toBe(403);
  });

  test('28. Токен покупателя и пароль сотрудника не открывают админку', async () => {
    expect((await asCustomer(request(app).get('/api/admin/products'))).statusCode).toBe(401);
    const res = await request(app).post('/api/auth/admin-login').send({ email: 'admin@qazmarket.kz', password: 'staff1234' });
    expect(res.statusCode).toBe(401);
  });
});

// ---------------- Поиск (4) ----------------
describe('Поиск', () => {
  const ids = async (q) => (await request(app).get('/api/products').query({ q })).body.map((p) => p.product_id);

  test('29. Товар находится на английском, русском и по артикулу', async () => {
    expect(await ids('shaker')).toContain(15);
    expect(await ids('Шейкер')).toContain(15);
    expect(await ids('acc-shaker')).toContain(15);
  });

  test('30. Символ % ищется как текст, а не как шаблон', async () => {
    expect(await ids('%')).toEqual([]);
  });

  test('31. Поиск находит категории на двух языках', async () => {
    for (const q of ['hydration', 'гидратация']) {
      const res = await request(app).get('/api/search').query({ q });
      expect(res.body.categories.map((c) => c.name)).toEqual(['Hydration']);
    }
  });

  test('32. Заказы находит только их владелец', async () => {
    const mine = await asCustomer(request(app).get('/api/search').query({ q: 'QZ100001KZ' }));
    expect(mine.body.orders.map((o) => o.order_id)).toEqual([1]);
    const foreign = await asCustomer(request(app).get('/api/search').query({ q: 'QZ100002KZ' }));
    expect(foreign.body.orders).toEqual([]);
    const guest = await request(app).get('/api/search').query({ q: 'QZ100001KZ' });
    expect(guest.body.orders).toEqual([]);
  });
});
