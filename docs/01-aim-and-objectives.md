# Aim and objectives

## Aim

Build a working online shop for sports nutrition and training gear in Kazakhstan, where one order passes through the whole company (sales, payment, warehouse, delivery, support) in a single information system.

## Problem

When the website, the warehouse and the payments are kept in separate places, the shop can sell an item it no longer has, and the customer does not know where the order is. QazMarket keeps stock, payment and order status in one database and changes them together.

## Objectives

| # | Objective | How we check it | Where it is in the project |
|---|---|---|---|
| 1 | Customers can find a product and buy it without help | Search, filters, cart, checkout and order history work from start to finish | `src/routes/products.js`, `search.js`, `orders.js` |
| 2 | The shop never sells more than it has | Order, payment and stock reservation are one transaction with row locks | `POST /api/orders` in `src/routes/orders.js` |
| 3 | Staff manage the shop without a programmer | Products can be created, changed, hidden and deleted in the staff panel | `src/routes/adminProducts.js` |
| 4 | Every employee sees only their own section | Five roles; a wrong role gets error 403 | `allow()` in `src/helpers.js` |
| 5 | The shop is usable in two languages | Interface, catalog and search work in English and Russian | `public/app.js`, `seed/seed_ru.sql` |
| 6 | Changes do not break what already works | Automatic API tests pass | `tests/api.test.js` |

## Out of scope

Real bank card processing (the card payment is simulated), several sellers on one platform, and a mobile application.
