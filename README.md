# QazMarket: интернет-магазин (Node.js + Express + PostgreSQL)

Это рабочий сайт для проекта по Introduction to Information Systems. В нём есть:

- каталог товаров;
- корзина и оформление заказа с оплатой;
- страница «мои заказы»;
- поддержка (вопросы, жалобы, возвраты);
- отзывы;
- панель сотрудника: заказы, склад, закупки у поставщиков, тикеты.

Все данные хранятся в PostgreSQL, в тех же 15 таблицах, что в отчёте (ERD).

---

## 1. Что нужно установить (один раз, в WSL Ubuntu)

Открой терминал Ubuntu (WSL).

**Node.js.** Проверь, что он есть (нужна версия 18 или выше):
```bash
node -v
```
Если команда не найдена, установи через nvm, как в The Odin Project:
```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc
nvm install --lts
```

**PostgreSQL:**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib -y
```

## 2. Запустить PostgreSQL и создать базу

```bash
# 1. запустить сервер базы (после каждой перезагрузки компьютера заново)
sudo service postgresql start

# 2. поставить пароль пользователю postgres (пароль: postgres)
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"

# 3. создать базу данных qazmarket
sudo -u postgres createdb qazmarket
```

## 3. Запустить сайт

Распакуй архив, например, в домашнюю папку WSL, и перейди в папку проекта:
```bash
cd ~/qazmarket

cp .env.example .env      # настройки: адрес базы, порт, пароль сотрудника
npm install               # установить пакеты (express, pg, bcryptjs, dotenv)
npm run db:setup          # создать 15 таблиц и загрузить демо-данные
npm start                 # запустить сайт
```

Должно появиться: `QazMarket is running: http://localhost:3000`

Открой в браузере Windows: **http://localhost:3000**

Остановить сервер: `Ctrl + C`. Вернуть базу к начальным демо-данным: `npm run db:setup`.

### Демо-аккаунты
| Кто | Логин | Пароль |
|---|---|---|
| Покупатель | demo@qazmarket.kz | demo1234 |
| Второй покупатель | daniyar@qazmarket.kz | demo1234 |
| Сотрудник (вкладка **Staff**) | — | admin123 |

Тестовая оплата: любая карта из 16 цифр проходит. Карта, которая заканчивается на **0000**, отклоняется.

---

## 4. Как посмотреть базу данных

**Через терминал:**
```bash
psql postgres://postgres:postgres@localhost:5432/qazmarket
```
Полезные команды внутри psql:
```sql
\dt                                   -- список всех 15 таблиц
\d orders                             -- структура таблицы
SELECT * FROM orders;                 -- все заказы
SELECT name, qty_on_hand, qty_reserved, qty_on_hand - qty_reserved AS available
  FROM inventory JOIN products USING (product_id);   -- склад
\q                                    -- выйти
```

**Через программу с интерфейсом** (pgAdmin, DBeaver или расширение PostgreSQL в VS Code). Новое подключение:
- Host: `localhost`
- Port: `5432`
- Database: `qazmarket`
- User: `postgres`
- Password: `postgres`

---

## 5. Что показать на защите (2–3 минуты)

1. **Каталог** → добавить телефон в корзину → **Log in** (demo) → **Checkout** → оплатить картой.
   Заказ появится в **My orders** со статусом PAID.
2. Вкладка **Staff** → **Orders** → нажать *Mark packed* → *Ship* → *Delivered*.
   У клиента в **My orders** статус сразу меняется, появляется номер трекинга.
   Это и есть «один заказ проходит через всю компанию» (Week 9).
3. **Staff → Stock & suppliers**:
   - оранжевые строки: товара мало;
   - кнопка *Order* создаёт заказ поставщику;
   - *Goods received* добавляет товар на склад.
4. Карта, которая заканчивается на `0000`, → оплата отклонена, заказ отменён, товар **не** резервируется.
5. **Главное бизнес-правило** (решение проблемы из Part D, тест TS-04).
   Оплата и резерв товара происходят в **одной транзакции** с блокировкой строки склада (`FOR UPDATE`), поэтому два покупателя не могут купить последний товар одновременно.
   Код: `src/routes/orders.js`, маршрут `POST /api/orders`.

---

## 6. Структура проекта

```
qazmarket/
├── server.js                 запуск сервера, подключение всех маршрутов
├── .env.example              настройки (скопировать в .env)
├── db/
│   ├── schema.sql            15 таблиц (как в ERD)
│   ├── seed.sql              категории, товары, склад, поставщики, курьеры, сотрудники
│   ├── seed_orders.sql       демо-заказы, отзывы, тикеты
│   └── setup.js              npm run db:setup: выполняет всё выше
├── src/
│   ├── db.js                 подключение к PostgreSQL (пул соединений)
│   ├── helpers.js            сессии (логин), обработка ошибок
│   ├── orderService.js       правила смены статуса заказа (packed → shipped → delivered …)
│   └── routes/
│       ├── auth.js           регистрация, вход, адреса                 (CRM)
│       ├── products.js       каталог, поиск, отзывы                    (Sales / CRM)
│       ├── orders.js         оформление заказа + оплата + резерв       (Sales / Finance / SCM)
│       ├── support.js        вопросы, жалобы, возвраты                 (CRM)
│       └── admin.js          панель сотрудника: заказы, склад, закупки (ERP / SCM)
└── public/                   фронтенд (HTML + CSS + обычный JavaScript)
    ├── index.html
    ├── style.css
    └── app.js                все страницы, переключаются через #/адрес
```

### Как статусы заказа меняют склад
| Действие | orders.status | inventory | payments |
|---|---|---|---|
| Оплата картой / QR | paid | reserved + N | success |
| Наличными при получении | new | reserved + N | pending |
| Отмена | cancelled | reserved − N | refunded |
| Delivered | delivered | on_hand − N, reserved − N | pending → success |
| Возврат | returned | on_hand + N | refunded |

**Available = on_hand − reserved.** Именно это число видит покупатель в каталоге.

### API (если спросят, как фронт общается с сервером)
`GET /api/products` · `POST /api/auth/login` · `POST /api/orders` · `GET /api/orders` · `POST /api/support` ·
`GET /api/admin/orders` · `PATCH /api/admin/orders/:id/status` · `GET /api/admin/inventory` · `POST /api/admin/purchase-orders`

---

## 7. Если что-то не работает

| Ошибка | Что сделать |
|---|---|
| `ECONNREFUSED 127.0.0.1:5432` | База не запущена: `sudo service postgresql start` |
| `password authentication failed` | Ещё раз выполнить шаг 2.2 или поправить пароль в `.env` |
| `database "qazmarket" does not exist` | `sudo -u postgres createdb qazmarket` |
| `relation "products" does not exist` | Таблицы не созданы: `npm run db:setup` |
| `EADDRINUSE :3000` | Порт занят: закрыть другой сервер или поставить `PORT=3001` в `.env` |
| После перезапуска сервера «Please log in» | Это нормально: сессии хранятся в памяти, войди заново |


## Оплата через Kaspi + Telegram-бот

1. Клиент выбирает «Kaspi» и нажимает «Place order»: открывается страница «Вам выставлен счёт на оплату» с таймером 5 минут и кнопкой «Оплатил». Товар бронируется, корзина пока не очищается.
2. Владельцу магазина в Telegram приходит сообщение: номер клиента, корзина, сумма и кнопки **✅ Оплатил / ❌ Отменить**.
3. Владелец выставляет счёт в Kaspi. Клиент платит и жмёт «Оплатил» на сайте: появляется «Проверяем оплату…», а владельцу приходит напоминание в Telegram.
4. Владелец жмёт «✅ Оплатил» в боте: заказ становится `paid` (размещён), на сайте — «Оплата прошла успешно!».
5. Если оплату не подтвердили за 5 минут (или нажали «❌ Отменить»), заказ не размещается: бронь снимается, товары остаются в корзине.

Настройка (в `.env`):
```
TELEGRAM_BOT_TOKEN=токен от @BotFather
TELEGRAM_ADMIN_CHAT_ID=твой chat id
```
Без этих строк сайт работает, просто бот выключен (заказы Kaspi можно подтверждать в панели Staff).

Для уже созданной базы один раз выполни `npm run db:kaspi` (данные не удаляются).

## Interface language and appearance

The storefront now includes header controls for **English / Русский** and **light / dark** appearance. The selected language and theme are saved in the browser (`localStorage`) and remain selected after refresh. The translations cover the storefront, product catalog and descriptions, cart, checkout, order history, support pages, staff dashboard, seeded demo reviews and common API validation messages. Product/customer-entered content is not automatically translated.

These settings are frontend-only and do not require database migrations. When updating an existing deployment, replace the project files with this version and keep your existing `.env` file and database configuration unchanged.
