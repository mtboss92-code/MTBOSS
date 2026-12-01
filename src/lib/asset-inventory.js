import pool from '@/lib/db';
import { createInitializationGuard } from '@/lib/api-utils';
import { ensureProjectManagementSchema } from '@/lib/project-management';

export const ASSET_CLASSES = ['tool', 'machinery', 'shuttering'];
export const ACQUISITION_TYPES = ['company_owned', 'site_purchase', 'rented'];
export const LOSS_TYPES = ['broken', 'damaged', 'stolen', 'missing'];
export const MOVEMENT_STATUSES = ['dispatched', 'confirmed', 'short'];

export const ensureAssetInventorySchema = createInitializationGuard(async () => {
  await ensureProjectManagementSchema();

  await pool.query(`
    ALTER TABLE pm_materials
      ADD COLUMN IF NOT EXISTS asset_class VARCHAR(30) NOT NULL DEFAULT 'consumable'
  `);

  await pool.query(`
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
    )
  `);

  await pool.query(`
    CREATE TABLE IF NOT EXISTS pm_material_lot_balances (
      id BIGSERIAL PRIMARY KEY,
      lot_id BIGINT NOT NULL REFERENCES pm_material_lots(id) ON DELETE CASCADE,
      location_type VARCHAR(20) NOT NULL CHECK (location_type IN ('warehouse', 'project')),
      project_id BIGINT REFERENCES pm_projects(id) ON DELETE RESTRICT,
      quantity NUMERIC(14,3) NOT NULL DEFAULT 0 CHECK (quantity >= 0)
    )
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS pm_lot_balances_warehouse_uidx
      ON pm_material_lot_balances (lot_id)
      WHERE location_type = 'warehouse'
  `);
  await pool.query(`
    CREATE UNIQUE INDEX IF NOT EXISTS pm_lot_balances_project_uidx
      ON pm_material_lot_balances (lot_id, project_id)
      WHERE location_type = 'project'
  `);

  await pool.query(`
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
    )
  `);

  await pool.query(`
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
    )
  `);

  const indexes = [
    `CREATE INDEX IF NOT EXISTS pm_material_lots_material_idx ON pm_material_lots(material_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_lots_purchase_proj_idx ON pm_material_lots(purchase_project_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_lots_acq_idx ON pm_material_lots(acquisition_type)`,
    `CREATE INDEX IF NOT EXISTS pm_lot_balances_lot_idx ON pm_material_lot_balances(lot_id)`,
    `CREATE INDEX IF NOT EXISTS pm_lot_balances_project_idx ON pm_material_lot_balances(project_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_movements_lot_idx ON pm_material_movements(lot_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_movements_from_proj_idx ON pm_material_movements(from_project_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_movements_to_proj_idx ON pm_material_movements(to_project_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_movements_status_idx ON pm_material_movements(status)`,
    `CREATE INDEX IF NOT EXISTS pm_material_losses_lot_idx ON pm_material_losses(lot_id)`,
    `CREATE INDEX IF NOT EXISTS pm_material_losses_project_idx ON pm_material_losses(project_id)`,
  ];
  for (const sql of indexes) {
    await pool.query(sql);
  }
});

export async function resolveOrCreateAssetMaterial(client, {
  materialId,
  materialName,
  unit,
  assetClass,
}) {
  let m = Number(materialId);
  const name = String(materialName || '').trim();
  const selectedUnit = unit ? String(unit).trim() : 'pcs';
  const cls = ASSET_CLASSES.includes(assetClass) ? assetClass : 'tool';

  if (Number.isInteger(m) && m > 0) {
    await client.query(
      `UPDATE pm_materials
       SET unit = COALESCE(NULLIF($1, ''), unit),
           asset_class = $2,
           category = COALESCE(NULLIF(category, ''), $3)
       WHERE id = $4`,
      [selectedUnit, cls, cls, m]
    );
    return m;
  }

  if (!name) {
    throw new Error('Material name is required');
  }

  const existing = await client.query(
    `SELECT id FROM pm_materials WHERE LOWER(TRIM(name)) = LOWER(TRIM($1)) LIMIT 1`,
    [name]
  );
  if (existing.rows[0]) {
    m = Number(existing.rows[0].id);
    await client.query(
      `UPDATE pm_materials
       SET unit = COALESCE(NULLIF($1, ''), unit),
           asset_class = $2,
           is_active = TRUE
       WHERE id = $3`,
      [selectedUnit, cls, m]
    );
    return m;
  }

  const created = await client.query(
    `INSERT INTO pm_materials (name, unit, category, asset_class, is_active)
     VALUES ($1, $2, $3, $3, TRUE)
     ON CONFLICT (name) DO UPDATE
       SET is_active = TRUE,
           unit = EXCLUDED.unit,
           asset_class = EXCLUDED.asset_class,
           category = EXCLUDED.category
     RETURNING id`,
    [name, selectedUnit, cls]
  );
  return Number(created.rows[0].id);
}

export async function getLotBalance(client, lotId, locationType, projectId = null) {
  const r = await client.query(
    `SELECT quantity
     FROM pm_material_lot_balances
     WHERE lot_id = $1
       AND location_type = $2
       AND (($3::bigint IS NULL AND project_id IS NULL) OR project_id = $3)
     LIMIT 1`,
    [lotId, locationType, projectId]
  );
  return Number(r.rows[0]?.quantity || 0);
}

export async function adjustLotBalance(client, {
  lotId,
  locationType,
  projectId = null,
  delta,
}) {
  const qty = Number(delta);
  if (!Number.isFinite(qty) || qty === 0) return;

  if (locationType === 'warehouse') {
    projectId = null;
  }
  if (locationType === 'project' && !Number.isInteger(Number(projectId))) {
    throw new Error('project_id is required for project balances');
  }

  const existing = await client.query(
    `SELECT id, quantity
     FROM pm_material_lot_balances
     WHERE lot_id = $1
       AND location_type = $2
       AND (($3::bigint IS NULL AND project_id IS NULL) OR project_id = $3)
     FOR UPDATE`,
    [lotId, locationType, projectId]
  );

  if (existing.rows[0]) {
    const next = Number(existing.rows[0].quantity) + qty;
    if (next < -0.0001) {
      throw new Error('Insufficient stock at source location');
    }
    await client.query(
      `UPDATE pm_material_lot_balances SET quantity = $1 WHERE id = $2`,
      [Math.max(0, Number(next.toFixed(3))), existing.rows[0].id]
    );
    return;
  }

  if (qty < 0) {
    throw new Error('Insufficient stock at source location');
  }

  await client.query(
    `INSERT INTO pm_material_lot_balances (lot_id, location_type, project_id, quantity)
     VALUES ($1, $2, $3, $4)`,
    [lotId, locationType, projectId, Number(qty.toFixed(3))]
  );
}
