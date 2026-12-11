-- Extend the existing Product -> ProductVariant model. No product rows are
-- moved or deleted and no same-name records are grouped automatically.
CREATE TABLE IF NOT EXISTS product_variants (
  id SERIAL PRIMARY KEY,
  product_id INTEGER NOT NULL REFERENCES supplier_materials(id) ON DELETE CASCADE,
  variant_code VARCHAR(50) UNIQUE,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) UNIQUE,
  barcode VARCHAR(100),
  mpn VARCHAR(100),
  size VARCHAR(100),
  color VARCHAR(100),
  material VARCHAR(100),
  attributes JSONB DEFAULT '{}'::jsonb,
  image_url TEXT,
  mrp NUMERIC(10,2),
  price NUMERIC(10,2) NOT NULL,
  quantity INTEGER DEFAULT 0,
  stock_status VARCHAR(30) DEFAULT 'in_stock',
  weight NUMERIC(10,3),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

ALTER TABLE product_variants
  ADD COLUMN IF NOT EXISTS is_default BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN IF NOT EXISTS combination_key TEXT,
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS legacy_product_id INTEGER REFERENCES supplier_materials(id) ON DELETE SET NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_one_default
  ON product_variants(product_id)
  WHERE is_default = TRUE AND is_active = TRUE AND archived_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_combination
  ON product_variants(product_id, combination_key)
  WHERE combination_key IS NOT NULL AND archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_product_variants_public_product
  ON product_variants(product_id, sort_order, id)
  WHERE is_active = TRUE AND archived_at IS NULL;

CREATE INDEX IF NOT EXISTS idx_product_variants_public_price
  ON product_variants(product_id, price, id)
  WHERE is_active = TRUE AND archived_at IS NULL;

ALTER TABLE material_enquiries
  ADD COLUMN IF NOT EXISTS variant_id INTEGER REFERENCES product_variants(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS variant_label TEXT,
  ADD COLUMN IF NOT EXISTS variant_sku VARCHAR(100),
  ADD COLUMN IF NOT EXISTS variant_snapshot JSONB NOT NULL DEFAULT '{}'::jsonb;

CREATE INDEX IF NOT EXISTS idx_material_enquiries_variant_id
  ON material_enquiries(variant_id)
  WHERE variant_id IS NOT NULL;

