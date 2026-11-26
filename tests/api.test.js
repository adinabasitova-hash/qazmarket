// 20 тестов для бэкенда QazMarket (Jest + Supertest).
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
    .send({ password: 'admin123' });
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
