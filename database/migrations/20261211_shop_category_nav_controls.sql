-- Shop Now top-level navigation controls.
ALTER TABLE shop_categories
  ADD COLUMN IF NOT EXISTS show_in_navbar BOOLEAN NOT NULL DEFAULT TRUE,
  ADD COLUMN IF NOT EXISTS nav_label VARCHAR(200) NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS shop_visibility VARCHAR(30) NOT NULL DEFAULT 'navbar';
