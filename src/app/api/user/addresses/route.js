import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { requireAnyRole, unauthorized } from '@/lib/auth';
import { createInitializationGuard, handleApiError } from '@/lib/api-utils';
import { cleanText } from '@/lib/validation';
import { resolveManagedCity, cleanCityName } from '@/lib/cities';

const ensureAddressSchema = createInitializationGuard(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS user_addresses (
      id SERIAL PRIMARY KEY,
      user_id INTEGER NOT NULL,
      label VARCHAR(60) NOT NULL,
      address_line TEXT NOT NULL,
      city VARCHAR(100) NOT NULL,
      pincode VARCHAR(10),
      latitude NUMERIC(10, 7),
      longitude NUMERIC(10, 7),
      is_default BOOLEAN NOT NULL DEFAULT FALSE,
      created_at TIMESTAMP DEFAULT NOW(),
      updated_at TIMESTAMP DEFAULT NOW()
    )
  `);
  await pool.query(`ALTER TABLE user_addresses
    ADD COLUMN IF NOT EXISTS recipient_name VARCHAR(255),
    ADD COLUMN IF NOT EXISTS alternate_phone VARCHAR(10),
    ADD COLUMN IF NOT EXISTS state VARCHAR(100)`);
  await pool.query('CREATE INDEX IF NOT EXISTS user_addresses_user_idx ON user_addresses (user_id)');
});

const COLUMNS = 'id, label, address_line, city, pincode, latitude, longitude, is_default, created_at, recipient_name, alternate_phone, state';

function coordinate(value, limit) {
  if (value === undefined || value === null || value === '') return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) && Math.abs(parsed) <= limit ? parsed : undefined;
}

export async function GET(req) {
  const user = requireAnyRole(req, ['user', 'admin']);
  if (!user) return unauthorized();

  try {
    await ensureAddressSchema();
    const result = await pool.query(
      `SELECT ${COLUMNS} FROM user_addresses WHERE user_id = $1 ORDER BY is_default DESC, created_at DESC`,
      [user.id]
    );
    return NextResponse.json({ success: true, data: result.rows });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(req) {
  const user = requireAnyRole(req, ['user', 'admin']);
  if (!user) return unauthorized();

  try {
    const body = await req.json().catch(() => ({}));
    const label = cleanText(body.label).slice(0, 60) || 'Home';
    const addressLine = cleanText(body.address_line);
    const pincode = cleanText(body.pincode).replace(/\D/g, '');
    const latitude = coordinate(body.latitude, 90);
    const longitude = coordinate(body.longitude, 180);

    if (!label || addressLine.length < 5) {
      return NextResponse.json({ success: false, error: 'Add a label and a full address.' }, { status: 400 });
    }
    if (pincode && !/^\d{6}$/.test(pincode)) {
      return NextResponse.json({ success: false, error: 'Pincode must be 6 digits.' }, { status: 400 });
    }
    if (latitude === undefined || longitude === undefined) {
      return NextResponse.json({ success: false, error: 'Invalid location coordinates.' }, { status: 400 });
    }

    const resolvedCity = await resolveManagedCity(body.city);
    const city = resolvedCity || cleanCityName(body.city);
    if (!city) {
      return NextResponse.json({ success: false, error: 'Select a valid delivery city.' }, { status: 400 });
    }

    await ensureAddressSchema();
    const id = body.id == null ? null : Number(body.id);
    const state = cleanText(body.state);
    const recipient = cleanText(body.recipient_name);
    const alternate = cleanText(body.alternate_phone);
    if ((id !== null && (!Number.isInteger(id) || id <= 0)) || state.length > 100 ||
        recipient.length > 255 || (alternate && !/^[6-9]\d{9}$/.test(alternate))) {
      return NextResponse.json({ success: false, error: 'Invalid delivery details.' }, { status: 400 });
    }
    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('SELECT pg_advisory_xact_lock($1, $2)', [12301, user.id]);
      const values = [user.id, label, addressLine, city, pincode || null, latitude, longitude,
        recipient || null, alternate || null, state || null];
      let result;
      if (id !== null) {
        result = await client.query(
          `UPDATE user_addresses SET label=$2, address_line=$3, city=$4, pincode=$5,
             latitude=$6, longitude=$7, recipient_name=$8, alternate_phone=$9, state=$10, updated_at=NOW()
           WHERE user_id=$1 AND id=$11 RETURNING ${COLUMNS}`, [...values, id]);
      } else {
        result = await client.query(
          `INSERT INTO user_addresses (user_id, label, address_line, city, pincode, latitude,
             longitude, recipient_name, alternate_phone, state, is_default)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,
             NOT EXISTS (SELECT 1 FROM user_addresses WHERE user_id=$1)) RETURNING ${COLUMNS}`, values);
      }
      const address = result.rows[0];
      if (!address) {
        await client.query('ROLLBACK');
        return NextResponse.json({ success: false, error: 'Address not found.' }, { status: 404 });
      }
      if (body.is_default === true) {
        await client.query('UPDATE user_addresses SET is_default=(id=$2) WHERE user_id=$1', [user.id, address.id]);
        address.is_default = true;
      }
      await client.query('COMMIT');
      return NextResponse.json({ success: true, data: address }, { status: id === null ? 201 : 200 });
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(req) {
  const user = requireAnyRole(req, ['user', 'admin']);
  if (!user) return unauthorized();

  try {
    const body = await req.json().catch(() => ({}));
    const id = Number(body.id);
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: 'Address id is required.' }, { status: 400 });
    }

    await ensureAddressSchema();
    const owned = await pool.query('SELECT id FROM user_addresses WHERE id = $1 AND user_id = $2', [id, user.id]);
    if (owned.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Address not found.' }, { status: 404 });
    }

    await pool.query('UPDATE user_addresses SET is_default = (id = $1), updated_at = NOW() WHERE user_id = $2', [id, user.id]);
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(req) {
  const user = requireAnyRole(req, ['user', 'admin']);
  if (!user) return unauthorized();

  try {
    const id = Number(new URL(req.url).searchParams.get('id'));
    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ success: false, error: 'Address id is required.' }, { status: 400 });
    }

    await ensureAddressSchema();
    const deleted = await pool.query(
      'DELETE FROM user_addresses WHERE id = $1 AND user_id = $2 RETURNING is_default',
      [id, user.id]
    );
    if (deleted.rows.length === 0) {
      return NextResponse.json({ success: false, error: 'Address not found.' }, { status: 404 });
    }
    if (deleted.rows[0].is_default) {
      await pool.query(
        `UPDATE user_addresses SET is_default = TRUE
          WHERE id = (SELECT id FROM user_addresses WHERE user_id = $1 ORDER BY created_at DESC LIMIT 1)`,
        [user.id]
      );
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
