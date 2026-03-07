-- =============================================================================
-- SpringOne – Initial Schema
-- PostgreSQL (Supabase-compatible)
-- =============================================================================
-- Run: psql -d <connection_string> -f 001_initial_schema.sql
-- All timestamps are stored as TIMESTAMPTZ (UTC).
-- Enum-like TEXT columns use CHECK constraints to stay migration-friendly.
-- =============================================================================

-- Enable pgcrypto for gen_random_uuid() if not already enabled
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- =============================================================================
-- ROLES
-- =============================================================================
CREATE TABLE IF NOT EXISTS roles (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  code        TEXT        NOT NULL CHECK (code IN ('user', 'supervisor', 'admin')),
  name        VARCHAR(50) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS roles_code_uniq ON roles (code);

-- =============================================================================
-- USERS
-- =============================================================================
CREATE TABLE IF NOT EXISTS users (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  username    VARCHAR(255) NOT NULL,
  password    VARCHAR(255) NOT NULL,
  first_name  VARCHAR(50),
  last_name   VARCHAR(50),
  gender      TEXT         CHECK (gender IN ('M', 'F', 'O')),
  phone       VARCHAR(20),
  avatar_url  VARCHAR(255),
  email       VARCHAR(255) NOT NULL,
  is_active   BOOLEAN      NOT NULL DEFAULT TRUE,
  role_id     UUID         NOT NULL REFERENCES roles (id) ON DELETE RESTRICT,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS users_username_uniq ON users (username);
CREATE UNIQUE INDEX IF NOT EXISTS users_email_uniq    ON users (email);
CREATE        INDEX IF NOT EXISTS users_role_id_idx   ON users (role_id);

-- =============================================================================
-- USER ADDRESSES
-- Supports multiple shipping addresses per user.
-- =============================================================================
CREATE TABLE IF NOT EXISTS user_addresses (
  id              UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID         NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  recipient_name  VARCHAR(100) NOT NULL,
  phone           VARCHAR(20)  NOT NULL,
  address_line    TEXT         NOT NULL,
  district        VARCHAR(100),
  province        VARCHAR(100),
  is_default      BOOLEAN      NOT NULL DEFAULT FALSE,
  created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS user_addresses_user_id_idx ON user_addresses (user_id);

-- =============================================================================
-- CATEGORIES
-- =============================================================================
CREATE TABLE IF NOT EXISTS categories (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  code        VARCHAR(50) NOT NULL,
  name        VARCHAR(50) NOT NULL,
  is_active   BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by  UUID        REFERENCES users (id) ON DELETE SET NULL,
  updated_by  UUID        REFERENCES users (id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS categories_code_uniq ON categories (code);

-- =============================================================================
-- PRODUCT DESCRIPTIONS
-- Long-form markdown content stored separately; actual file in Cloudinary/storage.
-- =============================================================================
CREATE TABLE IF NOT EXISTS product_descriptions (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  content_id  UUID        NOT NULL, -- Cloudinary / storage asset id
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- =============================================================================
-- PRODUCTS
-- =============================================================================
CREATE TABLE IF NOT EXISTS products (
  id              UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  sku             VARCHAR(100)   NOT NULL,
  code            VARCHAR(50)    NOT NULL,
  name            VARCHAR(100)   NOT NULL,
  brand           VARCHAR(100),
  price           NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  image_urls      TEXT,                   -- comma-separated Cloudinary IDs
  video_url       VARCHAR(255),
  stock           INTEGER        NOT NULL DEFAULT 0 CHECK (stock >= 0),
  specs           JSONB,
  weight          NUMERIC(8, 3)  CHECK (weight >= 0),
  is_active       BOOLEAN        NOT NULL DEFAULT TRUE,
  rating          NUMERIC(3, 2)  CHECK (rating BETWEEN 0 AND 5),
  rating_count    INTEGER        NOT NULL DEFAULT 0,
  description_id  UUID           REFERENCES product_descriptions (id) ON DELETE SET NULL,
  category_id     UUID           NOT NULL REFERENCES categories (id) ON DELETE RESTRICT,
  created_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  created_by      UUID           REFERENCES users (id) ON DELETE SET NULL,
  updated_by      UUID           REFERENCES users (id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS products_sku_uniq     ON products (sku);
CREATE UNIQUE INDEX IF NOT EXISTS products_code_uniq    ON products (code);
CREATE        INDEX IF NOT EXISTS products_category_idx ON products (category_id);
CREATE        INDEX IF NOT EXISTS products_is_active_idx ON products (is_active);

-- =============================================================================
-- REVIEWS
-- Only users who placed an order for that product may review it (orderId check at app layer).
-- =============================================================================
CREATE TABLE IF NOT EXISTS reviews (
  id          UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id  UUID           NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  user_id     UUID           NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  order_id    UUID           NOT NULL, -- FK added after orders table is created (see below)
  rating      NUMERIC(3, 2)  NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment     TEXT,
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS reviews_user_product_order_uniq ON reviews (user_id, product_id, order_id);
CREATE        INDEX IF NOT EXISTS reviews_product_id_idx          ON reviews (product_id);

-- =============================================================================
-- PROMOTIONS
-- =============================================================================
CREATE TABLE IF NOT EXISTS promotions (
  id                UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  code              VARCHAR(50)    NOT NULL,
  discount_type     TEXT           NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value    NUMERIC(12, 2) NOT NULL CHECK (discount_value > 0),
  max_discount      NUMERIC(12, 2) CHECK (max_discount > 0),
  min_order_amount  NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (min_order_amount >= 0),
  usage_limit       INTEGER        CHECK (usage_limit > 0),   -- NULL = unlimited
  usage_count       INTEGER        NOT NULL DEFAULT 0,
  start_date        TIMESTAMPTZ    NOT NULL,
  end_date          TIMESTAMPTZ    NOT NULL,
  is_active         BOOLEAN        NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  CONSTRAINT promotions_dates_check CHECK (end_date > start_date)
);

CREATE UNIQUE INDEX IF NOT EXISTS promotions_code_uniq ON promotions (code);

-- =============================================================================
-- PAYMENT METHODS
-- =============================================================================
CREATE TABLE IF NOT EXISTS payment_methods (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  code        TEXT        NOT NULL CHECK (code IN ('cash', 'credit_card', 'debit_card', 'online_payment', 'bank_transfer')),
  name        VARCHAR(50) NOT NULL,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS payment_methods_code_uniq ON payment_methods (code);

-- =============================================================================
-- ORDERS
-- Shipping info is snapshotted at order time.
-- =============================================================================
CREATE TABLE IF NOT EXISTS orders (
  id                      UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id                 UUID           NOT NULL REFERENCES users (id) ON DELETE RESTRICT,
  payment_method_id       UUID           NOT NULL REFERENCES payment_methods (id) ON DELETE RESTRICT,
  promotion_id            UUID           REFERENCES promotions (id) ON DELETE SET NULL,
  -- Shipping snapshot
  shipping_name           VARCHAR(100)   NOT NULL,
  phone                   VARCHAR(20)    NOT NULL,
  address                 TEXT           NOT NULL,
  -- Delivery logistics
  shipping_provider       VARCHAR(50),
  tracking_code           VARCHAR(100),
  estimated_delivery_date TIMESTAMPTZ,
  delivery_date           TIMESTAMPTZ,
  -- Financials
  shipping_fee            NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (shipping_fee >= 0),
  total_amount            NUMERIC(12, 2) NOT NULL CHECK (total_amount >= 0),
  total_discount          NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_discount >= 0),
  total_paid              NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_paid >= 0),
  -- Status
  status                  TEXT           NOT NULL DEFAULT 'created'
                            CHECK (status IN ('created', 'confirmed', 'shipping', 'cancelled', 'completed')),
  payment_status          TEXT           NOT NULL DEFAULT 'pending'
                            CHECK (payment_status IN ('pending', 'paid', 'refunded', 'cancelled')),
  payment_date            TIMESTAMPTZ,
  delivery_status         TEXT           NOT NULL DEFAULT 'pending'
                            CHECK (delivery_status IN ('pending', 'picked_up', 'in_transit', 'delivered', 'returned')),
  note                    TEXT,
  created_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at              TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS orders_user_id_idx    ON orders (user_id);
CREATE INDEX IF NOT EXISTS orders_status_idx     ON orders (status);
CREATE INDEX IF NOT EXISTS orders_created_at_idx ON orders (created_at DESC);

-- =============================================================================
-- Add deferred FK from reviews → orders (orders table now exists)
-- =============================================================================
ALTER TABLE reviews
  ADD CONSTRAINT reviews_order_id_fk
  FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE CASCADE;

-- =============================================================================
-- PROMOTION USAGES
-- Prevents a user from reusing the same promo code.
-- =============================================================================
CREATE TABLE IF NOT EXISTS promotion_usages (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  promotion_id  UUID        NOT NULL REFERENCES promotions (id) ON DELETE CASCADE,
  user_id       UUID        NOT NULL REFERENCES users (id)      ON DELETE CASCADE,
  order_id      UUID        NOT NULL REFERENCES orders (id)     ON DELETE CASCADE,
  used_at       TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS promotion_usages_uniq ON promotion_usages (promotion_id, user_id, order_id);
CREATE        INDEX IF NOT EXISTS promotion_usages_user_idx ON promotion_usages (user_id);

-- =============================================================================
-- ORDER STATUS LOGS
-- Immutable audit trail for order status changes.
-- =============================================================================
CREATE TABLE IF NOT EXISTS order_status_logs (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id    UUID        NOT NULL REFERENCES orders (id) ON DELETE CASCADE,
  status      TEXT        NOT NULL
                CHECK (status IN ('created', 'confirmed', 'shipping', 'cancelled', 'completed')),
  note        TEXT,
  changed_by  UUID        REFERENCES users (id) ON DELETE SET NULL,
  changed_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS order_status_logs_order_id_idx ON order_status_logs (order_id);

-- =============================================================================
-- ORDER ITEMS
-- Snapshotted product info at time of order.
-- =============================================================================
CREATE TABLE IF NOT EXISTS order_items (
  id            UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id      UUID           NOT NULL REFERENCES orders (id)   ON DELETE CASCADE,
  product_id    UUID           NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  product_name  VARCHAR(100)   NOT NULL,
  product_code  VARCHAR(50)    NOT NULL,
  quantity      INTEGER        NOT NULL CHECK (quantity > 0),
  price         NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  discount      NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (discount >= 0),
  created_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at    TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS order_items_order_id_idx   ON order_items (order_id);
CREATE INDEX IF NOT EXISTS order_items_product_id_idx ON order_items (product_id);

-- =============================================================================
-- CART
-- One active cart per user.
-- =============================================================================
CREATE TABLE IF NOT EXISTS cart (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     UUID        NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS cart_user_id_uniq ON cart (user_id);

-- =============================================================================
-- CART ITEMS
-- =============================================================================
CREATE TABLE IF NOT EXISTS cart_items (
  id          UUID           PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id     UUID           NOT NULL REFERENCES cart (id)     ON DELETE CASCADE,
  product_id  UUID           NOT NULL REFERENCES products (id) ON DELETE CASCADE,
  quantity    INTEGER        NOT NULL CHECK (quantity > 0),
  price       NUMERIC(12, 2) NOT NULL CHECK (price >= 0),
  note        TEXT,
  created_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW(),
  updated_at  TIMESTAMPTZ    NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS cart_items_cart_product_uniq ON cart_items (cart_id, product_id);
CREATE        INDEX IF NOT EXISTS cart_items_cart_id_idx       ON cart_items (cart_id);

-- =============================================================================
-- INVENTORY LOGS
-- Immutable ledger of all stock movements.
-- =============================================================================
CREATE TABLE IF NOT EXISTS inventory_logs (
  id            UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id    UUID        NOT NULL REFERENCES products (id) ON DELETE RESTRICT,
  change_type   TEXT        NOT NULL CHECK (change_type IN ('import', 'export', 'adjustment', 'return')),
  quantity      INTEGER     NOT NULL, -- positive = stock in, negative = stock out
  stock_before  INTEGER     NOT NULL,
  stock_after   INTEGER     NOT NULL,
  reference_id  UUID,               -- orderId or import-receipt id
  note          TEXT,
  created_by    UUID        REFERENCES users (id) ON DELETE SET NULL,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS inventory_logs_product_id_idx  ON inventory_logs (product_id);
CREATE INDEX IF NOT EXISTS inventory_logs_created_at_idx  ON inventory_logs (created_at DESC);
