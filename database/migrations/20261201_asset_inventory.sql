-- Tools / Machinery / Shuttering inventory (lots, balances, movements, losses)
ALTER TABLE pm_materials
  ADD COLUMN IF NOT EXISTS asset_class VARCHAR(30) NOT NULL DEFAULT 'consumable';

CREATE TABLE IF NOT EXISTS pm_material_lots (
  id BIGSERIAL PRIMARY KEY,
  material_id BIGINT NOT NULL REFERENCES pm_materials(id) ON DELETE RESTRICT,
  asset_class VARCHAR(30) NOT NULL CHECK (asset_class IN ('tool', 'machinery', 'shuttering')),
  acquisition_type VARCHAR(30) NOT NULL CHECK (acquisition_type IN ('company_owned', 'site_purchase', 'rented')),
  purchase_project_id BIGINT REFERENCES pm_projects(id) ON DELETE RESTRICT,
  quantity_acquired NUMERIC(14,3) NOT NULL CHECK (quantity_acquired > 0),
  unit VARCHAR(50),
  rate NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (rate >= 0),
  amount NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  supplier_name TEXT,
  supplier_id BIGINT,
  challan_no VARCHAR(100),
  bill_url TEXT,
  bill_filename TEXT,
  asset_code VARCHAR(100),
  note TEXT,
  received_id BIGINT REFERENCES pm_material_received(id) ON DELETE SET NULL,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS pm_material_lot_balances (
  id BIGSERIAL PRIMARY KEY,
  lot_id BIGINT NOT NULL REFERENCES pm_material_lots(id) ON DELETE CASCADE,
  location_type VARCHAR(20) NOT NULL CHECK (location_type IN ('warehouse', 'project')),
  project_id BIGINT REFERENCES pm_projects(id) ON DELETE RESTRICT,
  quantity NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK (quantity >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS pm_lot_balances_warehouse_uidx
  ON pm_material_lot_balances (lot_id)
  WHERE location_type = 'warehouse';

CREATE UNIQUE INDEX IF NOT EXISTS pm_lot_balances_project_uidx
  ON pm_material_lot_balances (lot_id, project_id)
  WHERE location_type = 'project';

CREATE TABLE IF NOT EXISTS pm_material_movements (
  id BIGSERIAL PRIMARY KEY,
  lot_id BIGINT NOT NULL REFERENCES pm_material_lots(id) ON DELETE RESTRICT,
  material_id BIGINT NOT NULL REFERENCES pm_materials(id) ON DELETE RESTRICT,
  from_location_type VARCHAR(20) NOT NULL CHECK (from_location_type IN ('warehouse', 'project')),
  from_project_id BIGINT REFERENCES pm_projects(id) ON DELETE RESTRICT,
  to_location_type VARCHAR(20) NOT NULL CHECK (to_location_type IN ('warehouse', 'project')),
  to_project_id BIGINT REFERENCES pm_projects(id) ON DELETE RESTRICT,
  quantity_dispatched NUMERIC(14,3) NOT NULL CHECK (quantity_dispatched > 0),
  quantity_received NUMERIC(14,3),
  status VARCHAR(20) NOT NULL DEFAULT 'dispatched'
    CHECK (status IN ('dispatched', 'confirmed', 'short')),
  issued_by VARCHAR(150),
  loaded_by VARCHAR(150),
  received_by VARCHAR(150),
  dispatch_date DATE NOT NULL,
  received_date DATE,
  receipt_photo_url TEXT,
  receipt_photo_filename TEXT,
  note TEXT,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS pm_material_losses (
  id BIGSERIAL PRIMARY KEY,
  lot_id BIGINT NOT NULL REFERENCES pm_material_lots(id) ON DELETE RESTRICT,
  material_id BIGINT NOT NULL REFERENCES pm_materials(id) ON DELETE RESTRICT,
  project_id BIGINT REFERENCES pm_projects(id) ON DELETE RESTRICT,
  location_type VARCHAR(20) NOT NULL DEFAULT 'project'
    CHECK (location_type IN ('warehouse', 'project')),
  loss_type VARCHAR(20) NOT NULL CHECK (loss_type IN ('broken', 'damaged', 'stolen', 'missing')),
  quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
  loss_date DATE NOT NULL,
  reported_by VARCHAR(150),
  note TEXT,
  movement_id BIGINT REFERENCES pm_material_movements(id) ON DELETE SET NULL,
  is_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_by TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS pm_material_lots_material_idx ON pm_material_lots(material_id);
CREATE INDEX IF NOT EXISTS pm_material_lots_purchase_proj_idx ON pm_material_lots(purchase_project_id);
CREATE INDEX IF NOT EXISTS pm_material_movements_to_proj_idx ON pm_material_movements(to_project_id);
CREATE INDEX IF NOT EXISTS pm_material_losses_project_idx ON pm_material_losses(project_id);
