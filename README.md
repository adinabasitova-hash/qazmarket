# QazMarket: online shop

| | |
|---|---|
| **Course** | Introduction to Information Systems |
| **Lecture time** | Monday 11:00–13:00 |
| **Group number and name** | Online Shop (practice: Thursday 13:00–14:00) |
| **Team number** | 1 |
| **Project name** | QazMarket (Online Shop) |

| Student ID | GitHub username | Contribution |
|---|---|---|
| 25B152273 | [adinabasitova-hash](https://github.com/adinabasitova-hash) | First version of the shop, database, category filter, API tests 1–20 |
| 25B150359 | [BaltinMiras](https://github.com/BaltinMiras) | Sports catalog, English / Russian interface, light and dark theme |
| 25B031968 | [yerzhastaltus-star](https://github.com/yerzhastaltus-star) | Kaspi payment page and Telegram bot |
| 25B032137 | [TulegenovAmir](https://github.com/TulegenovAmir) | **Team lead.** First marketplace version, home page navigation to the catalog |
| 25B152272 | [darkhanerlan8-hash](https://github.com/darkhanerlan8-hash) | Product management, staff roles, two-language search, tests 21–32, documentation (with AI, see [AI_USAGE.md](AI_USAGE.md)) |

## What the system does

QazMarket is a shop for sports nutrition and training gear. A customer finds a product, pays and follows the order. Employees process the same order in the staff panel: sales, warehouse, finance and support work with one PostgreSQL database of 15 tables.

## Status of the demo components

| Component | Status | What to show |
|---|---|---|
| **5+ functions** | Works | Registration and login, cart and checkout, payment (simulated card, Kaspi through Telegram, cash), order tracking and cancelling, reviews, support tickets, stock and purchases |
| **Multi-language** | Works | English and Russian: interface, catalog, messages, staff panel. Button in the header |
| **Search** | Works | One search field, three data types: products, categories, the customer's own orders. In English and Russian, also by SKU and tracking number |
| **Admin panel** | Works | `#/admin`: create, read, update and delete products; orders, stock, tickets; five roles |

## Quick start

Node.js 18+ and PostgreSQL are required. Detailed steps in Russian are below.

```bash
git clone https://github.com/adinabasitova-hash/qazmarket.git
cd qazmarket
sudo service postgresql start
sudo -u postgres psql -c "ALTER USER postgres PASSWORD 'postgres';"
sudo -u postgres createdb qazmarket
cp .env.example .env
npm install
npm run db:setup          # creates the tables and loads demo data (deletes old data!)
npm start                 # http://localhost:3000
```

**Already have the database from an older version?** After `git pull` run `npm run db:migrate`. It adds the new columns and keeps your data.

Tests use a separate database:

```bash
sudo -u postgres createdb qazmarket_test
DATABASE_URL=postgres://postgres:postgres@localhost:5432/qazmarket_test npm run db:setup
npm test
```

## Documents

- [Aim and objectives](docs/01-aim-and-objectives.md)
- [Competitor analysis and SWOT](docs/02-competitors-and-swot.md)
- [Use-case diagram](docs/03-use-case-diagram.md)
- [ER diagram](docs/04-er-diagram.md)
- [AI usage](AI_USAGE.md)

---

# Подробная инструкция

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
| Администратор (вкладка **Staff**) | почту оставить пустой | значение `ADMIN_PASSWORD` из `.env` (в `.env.example` демо-пароль) |
| Менеджер по продажам | sales@qazmarket.kz | staff1234 |
| Склад | warehouse@qazmarket.kz | staff1234 |
| Поддержка | support@qazmarket.kz | staff1234 |
| Финансы (только просмотр заказов) | finance@qazmarket.kz | staff1234 |

Это демо-пароли для локального запуска. На настоящем сервере их нужно сменить.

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
├── docs/                     цель, конкуренты, SWOT, use-case и ER диаграммы
├── AI_USAGE.md               какие AI-инструменты использовали
├── db/
│   ├── schema.sql            15 таблиц (как в ERD)
│   ├── setup.js              npm run db:setup: таблицы + демо-данные (старые данные удаляются)
│   ├── migrate.js            npm run db:migrate: обновить старую базу без потери данных
│   └── check-db.js           проверка подключения к базе
├── seed/
│   ├── seed.sql              категории, товары, склад, поставщики, курьеры, сотрудники
│   ├── seed_ru.sql           русские названия товаров и категорий
│   └── seed_orders.sql       демо-заказы, отзывы, тикеты
├── tests/api.test.js         тесты API (npm test)
├── src/
│   ├── db.js                 подключение к PostgreSQL (пул соединений)
│   ├── helpers.js            сессии (логин), обработка ошибок
│   ├── orderService.js       правила смены статуса заказа (packed → shipped → delivered …)
│   └── routes/
│       ├── auth.js           регистрация, вход, адреса                 (CRM)
│       ├── products.js       каталог, поиск, отзывы                    (Sales / CRM)
│       ├── orders.js         оформление заказа + оплата + резерв       (Sales / Finance / SCM)
│       ├── support.js        вопросы, жалобы, возвраты                 (CRM)
│       ├── search.js         поиск по категориям и своим заказам
│       ├── admin.js          панель сотрудника: заказы, склад, закупки (ERP / SCM), доступ по ролям
│       └── adminProducts.js  создание, изменение и удаление товаров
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

Для уже созданной базы один раз выполни `npm run db:migrate` (данные не удаляются).

## Interface language and appearance

The storefront now includes header controls for **English / Русский** and **light / dark** appearance. The selected language and theme are saved in the browser (`localStorage`) and remain selected after refresh. The translations cover the storefront, product catalog and descriptions, cart, checkout, order history, support pages, staff dashboard, seeded demo reviews and common API validation messages. Products have their own Russian name and description in the database, edited in the staff panel. Text written by customers is not translated.

These settings are frontend-only and do not require database migrations (the Russian catalog names do: `npm run db:migrate`). When updating an existing deployment, replace the project files with this version and keep your existing `.env` file and database configuration unchanged.
