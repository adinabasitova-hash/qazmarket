# ER diagram

15 tables, the same as in `db/schema.sql`. GitHub draws the diagram below automatically.
PK = primary key, FK = foreign key, UK = unique. The label on a line is the foreign key column.

```mermaid
erDiagram
  customers ||--o{ addresses : "customer_id"
  categories |o--o{ categories : "parent_id"
  categories ||--o{ products : "category_id"
  suppliers ||--o{ products : "supplier_id"
  products ||--o| inventory : "product_id"
  suppliers ||--o{ purchase_orders : "supplier_id"
  products ||--o{ purchase_orders : "product_id"
  customers ||--o{ orders : "customer_id"
  addresses ||--o{ orders : "address_id"
  orders ||--o{ order_items : "order_id"
  products ||--o{ order_items : "product_id"
  orders ||--o| payments : "order_id"
  orders ||--o| deliveries : "order_id"
  delivery_partners ||--o{ deliveries : "partner_id"
  customers ||--o{ reviews : "customer_id"
  products ||--o{ reviews : "product_id"
  customers ||--o{ support_tickets : "customer_id"
  orders |o--o{ support_tickets : "order_id"
  employees |o--o{ support_tickets : "assigned_to"
  customers {
    serial customer_id PK
    varchar full_name
    varchar email UK
    varchar phone
    varchar password_hash
    timestamp created_at
  }
  addresses {
    serial address_id PK
    int customer_id FK
    varchar city
    varchar street
    varchar apartment
    boolean is_default
  }
  employees {
    serial employee_id PK
    varchar full_name
    varchar email UK
    varchar role
    varchar password_hash
  }
  categories {
    serial category_id PK
    varchar name UK
    varchar name_ru
    int parent_id FK
  }
  suppliers {
    serial supplier_id PK
    varchar company_name
    varchar contact_name
    varchar phone
    varchar email
    int lead_time_days
  }
  products {
    serial product_id PK
    int category_id FK
    int supplier_id FK
    varchar sku UK
    varchar name
    varchar name_ru
    text description
    text description_ru
    varchar image_url
    numeric price
    boolean is_active
  }
  inventory {
    int product_id PK, FK
    int qty_on_hand
    int qty_reserved
    int reorder_level
    timestamp updated_at
  }
  purchase_orders {
    serial po_id PK
    int supplier_id FK
    int product_id FK
    int quantity
    varchar status
    date ordered_at
    date expected_at
  }
  orders {
    serial order_id PK
    int customer_id FK
    int address_id FK
    timestamp order_date
    varchar status
    numeric total_amount
  }
  order_items {
    int order_id PK, FK
    int product_id PK, FK
    int quantity
    numeric unit_price
  }
  payments {
    serial payment_id PK
    int order_id FK
    varchar method
    numeric amount
    varchar status
    varchar provider_ref
    timestamp paid_at
  }
  delivery_partners {
    serial partner_id PK
    varchar name
    varchar phone
    int avg_days
  }
  deliveries {
    serial delivery_id PK
    int order_id FK
    int partner_id FK
    varchar tracking_number UK
    varchar status
    timestamp shipped_at
    timestamp delivered_at
  }
  reviews {
    serial review_id PK
    int customer_id FK
    int product_id FK
    int rating
    text comment
    timestamp created_at
  }
  support_tickets {
    serial ticket_id PK
    int customer_id FK
    int order_id FK
    int assigned_to FK
    varchar type
    varchar status
    text description
    timestamp created_at
  }
```

## Decisions worth explaining

- **`order_items.unit_price`** stores the price at the moment of purchase. If the price changes later, old orders stay correct.
- **`inventory`** is separate from `products`: the warehouse changes stock often, the catalog changes rarely. Available = `qty_on_hand − qty_reserved`.
- **`order_items`** has a composite key (`order_id`, `product_id`), so one product appears in an order only once.
- **`products.is_active`**: a product that was already sold is hidden instead of deleted, so old orders keep their items.
- **`reviews`** are unique per customer and product: a second review replaces the first one.
