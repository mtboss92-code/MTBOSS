-- Admin-curated Featured Products for the public Shop Now storefront.
ALTER TABLE supplier_materials
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;

-- Keeps the public featured rail fast while retaining the normal visibility checks.
CREATE INDEX IF NOT EXISTS idx_supplier_materials_featured_public
  ON supplier_materials (is_featured, created_at DESC)
  WHERE is_featured = TRUE;
