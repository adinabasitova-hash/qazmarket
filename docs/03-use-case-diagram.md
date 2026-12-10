# Use-case diagram

GitHub draws the diagram below automatically. Ovals are use cases, boxes are actors.

```mermaid
flowchart LR
  guest[Guest]
  customer[Customer]
  sales[Sales manager]
  warehouse[Warehouse]
  support[Support]
  finance[Finance]
  owner[Shop owner in Telegram]

  subgraph shop [QazMarket: shop]
    browse([Browse and filter catalog])
    search([Search products and categories])
    register([Register / log in])
    checkout([Place an order])
    pay([Pay: card, Kaspi, cash])
    track([Track or cancel an order])
    review([Review a delivered product])
    ticket([Ask, complain, return])
  end

  subgraph staff [QazMarket: staff panel]
    products([Create, edit, delete products])
    viewOrders([View orders])
    process([Change order status])
    stock([Manage stock and purchases])
    answer([Process support tickets])
  end

  confirm([Confirm Kaspi payment])

  guest --- browse
  guest --- search
  guest --- register
  customer --- search
  customer --- checkout
  customer --- track
  customer --- review
  customer --- ticket
  checkout -. include .-> pay
  pay -. Kaspi .-> confirm
  confirm --- owner

  products --- sales
  viewOrders --- sales
  process --- sales
  viewOrders --- warehouse
  process --- warehouse
  stock --- warehouse
  answer --- support
  viewOrders --- finance
```

The **admin** role can do everything in the staff panel, so it is not drawn separately.

| Role | Orders | Products | Stock and purchases | Tickets |
|---|---|---|---|---|
| admin | view, change | create, edit, delete | yes | yes |
| sales_manager | view, change | create, edit, delete | – | – |
| warehouse | view, change | – | yes | – |
| support | – | – | – | yes |
| finance | view only | – | – | – |
