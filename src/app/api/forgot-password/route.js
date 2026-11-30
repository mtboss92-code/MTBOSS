import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { sendMail, validateSmtpConfiguration } from '@/lib/email';
import { isValidEmail } from '@/lib/validation';
import { isAdminEmail } from '@/lib/admin-email';
import { generateSixDigitOtp, hashOtp, PASSWORD_RESET_OTP_EXPIRY_MINUTES } from '@/lib/otp';
import { createInitializationGuard } from '@/lib/api-utils';

export const runtime = 'nodejs';

const GENERIC_SUCCESS = 'If an account exists for this email, a verification code has been sent.';
const DELIVERY_FAILURE = 'We could not send the verification code. Please try again later.';
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_EMAIL_REQUESTS_PER_HOUR = 5;
const MAX_IP_REQUESTS_PER_HOUR = 20;
const ALLOWED_ACCOUNT_TYPES = new Set(['user', 'vendor', 'contractor', 'supplier', 'agent', 'franchise']);

const ACCOUNT_LOOKUPS = {
  user: `SELECT id FROM users WHERE LOWER(TRIM(email)) = $1 LIMIT 1`,
  vendor: `SELECT id FROM vendors WHERE LOWER(TRIM(email)) = $1 LIMIT 1`,
  contractor: `SELECT id FROM vendors WHERE LOWER(TRIM(email)) = $1 LIMIT 1`,
  supplier: `SELECT id FROM suppliers WHERE LOWER(TRIM(email)) = $1 LIMIT 1`,
  agent: `SELECT id FROM agents WHERE LOWER(TRIM(email)) = $1 AND status = 'Approved' AND login_enabled = TRUE LIMIT 1`,
  franchise: `SELECT id FROM franchises WHERE LOWER(TRIM(email)) = $1 AND status = 'Approved' AND login_enabled = TRUE LIMIT 1`,
};

const ensureTables = createInitializationGuard(async () => {
  await pool.query(`CREATE TABLE IF NOT EXISTS password_reset_otps (
    id SERIAL PRIMARY KEY, email VARCHAR(255) NOT NULL, user_type VARCHAR(20) NOT NULL,
    otp_hash TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
    delivery_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
    expires_at TIMESTAMPTZ NOT NULL, used BOOLEAN NOT NULL DEFAULT FALSE,
    used_at TIMESTAMPTZ, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query(`ALTER TABLE password_reset_otps ADD COLUMN IF NOT EXISTS otp_hash TEXT`);
  await pool.query(`ALTER TABLE password_reset_otps ADD COLUMN IF NOT EXISTS attempts INTEGER NOT NULL DEFAULT 0`);
  await pool.query(`ALTER TABLE password_reset_otps ADD COLUMN IF NOT EXISTS delivery_confirmed BOOLEAN NOT NULL DEFAULT FALSE`);
  await pool.query(`ALTER TABLE password_reset_otps ADD COLUMN IF NOT EXISTS used_at TIMESTAMPTZ`);
  await pool.query(`ALTER TABLE password_reset_otps DROP COLUMN IF EXISTS otp`);
  await pool.query(`CREATE TABLE IF NOT EXISTS password_reset_requests (
    id BIGSERIAL PRIMARY KEY, email VARCHAR(255) NOT NULL, request_ip VARCHAR(64) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  )`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_requests_email_created ON password_reset_requests (email, created_at DESC)`);
  await pool.query(`CREATE INDEX IF NOT EXISTS idx_password_reset_requests_ip_created ON password_reset_requests (request_ip, created_at DESC)`);
});

function requestIp(req) {
  const forwarded = req.headers.get('x-forwarded-for');
  return String(forwarded?.split(',')[0] || req.headers.get('x-real-ip') || 'unknown').trim().slice(0, 64);
}

function response(success, message, status = 200) {
  return NextResponse.json({ success, message }, { status });
}

async function enforceRequestLimits(email, ip) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    await client.query(`SELECT pg_advisory_xact_lock(hashtext($1)), pg_advisory_xact_lock(hashtext($2))`, [`email:${email}`, `ip:${ip}`]);
    const limits = await client.query(
      `SELECT
         COUNT(*) FILTER (WHERE email = $1 AND created_at > NOW() - INTERVAL '1 hour')::INT AS email_count,
         COUNT(*) FILTER (WHERE request_ip = $2 AND created_at > NOW() - INTERVAL '1 hour')::INT AS ip_count,
         MAX(created_at) FILTER (WHERE email = $1) AS last_email_request
       FROM password_reset_requests
       WHERE (email = $1 OR request_ip = $2) AND created_at > NOW() - INTERVAL '1 hour'`,
      [email, ip],
    );
    const row = limits.rows[0] || {};
    const lastRequestMs = row.last_email_request ? new Date(row.last_email_request).getTime() : 0;
    if (lastRequestMs && Date.now() - lastRequestMs < RESEND_COOLDOWN_SECONDS * 1000) {
      await client.query('ROLLBACK');
      return { allowed: false, message: 'Please wait before requesting another verification code.' };
    }
    if (Number(row.email_count || 0) >= MAX_EMAIL_REQUESTS_PER_HOUR || Number(row.ip_count || 0) >= MAX_IP_REQUESTS_PER_HOUR) {
      await client.query('ROLLBACK');
      return { allowed: false, message: 'Too many verification code requests. Please try again later.' };
    }
    await client.query(`INSERT INTO password_reset_requests (email, request_ip) VALUES ($1, $2)`, [email, ip]);
    await client.query('COMMIT');
    return { allowed: true };
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

export async function POST(req) {
  try {
    const body = await req.json();
    const normalizedEmail = String(body?.email || '').trim().toLowerCase();
    const accountType = String(body?.user_type || 'user').trim().toLowerCase();
    if (!isValidEmail(normalizedEmail)) return response(false, 'Enter a valid email address.', 400);
    if (!ALLOWED_ACCOUNT_TYPES.has(accountType)) {
      return response(false, 'Invalid account type.', 400);
    }

    await ensureTables();
    const rateLimit = await enforceRequestLimits(normalizedEmail, requestIp(req));
    if (!rateLimit.allowed) return response(false, rateLimit.message, 429);

    // Check service availability before account lookup so an unconfigured
    // server behaves identically for registered and unregistered addresses.
    if (!validateSmtpConfiguration().valid) {
      console.error('[password-reset] Email delivery unavailable: SMTP configuration is incomplete.');
      return response(false, DELIVERY_FAILURE, 503);
    }
    if (isAdminEmail(normalizedEmail)) return response(true, GENERIC_SUCCESS);

    const userResult = await pool.query(ACCOUNT_LOOKUPS[accountType], [normalizedEmail]);
    if (!userResult.rows[0]) return response(true, GENERIC_SUCCESS);

    const otp = generateSixDigitOtp();
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_OTP_EXPIRY_MINUTES * 60 * 1000);
    const client = await pool.connect();
    let otpId;
    try {
      await client.query('BEGIN');
      await client.query(
        `UPDATE password_reset_otps SET used = TRUE, used_at = NOW()
         WHERE email = $1 AND user_type = $2 AND used = FALSE`,
        [normalizedEmail, accountType],
      );
      const inserted = await client.query(
        `INSERT INTO password_reset_otps (email, user_type, otp_hash, expires_at)
         VALUES ($1, $2, $3, $4) RETURNING id`,
        [normalizedEmail, accountType, hashOtp(otp), expiresAt],
      );
      otpId = inserted.rows[0].id;
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }

    try {
      await sendMail({
        to: normalizedEmail,
        subject: 'Your MTBOSS password reset code',
        text: `Your MTBOSS password reset code is ${otp}. It expires in ${PASSWORD_RESET_OTP_EXPIRY_MINUTES} minutes. Do not share this code.`,
        html: `<h1>Reset your password</h1><p>Enter this one-time code on the MTBOSS password reset screen. It expires in ${PASSWORD_RESET_OTP_EXPIRY_MINUTES} minutes.</p><div style="font-size:34px;font-weight:700;letter-spacing:10px;text-align:center;padding:22px;background:#f4f4f5">${otp}</div><p>If you did not request this, you can ignore this email. Do not share this code.</p>`,
      });
    } catch (error) {
      await pool.query(`DELETE FROM password_reset_otps WHERE id = $1`, [otpId]).catch(() => {});
      console.error('[password-reset] Email delivery failed.', { code: String(error?.code || 'SMTP_ERROR').slice(0, 40) });
      return response(false, DELIVERY_FAILURE, 503);
    }

    const activated = await pool.query(
      `UPDATE password_reset_otps SET delivery_confirmed = TRUE WHERE id = $1 AND used = FALSE RETURNING id`,
      [otpId],
    );
    if (!activated.rows[0]) {
      console.error('[password-reset] Delivered code could not be activated.');
      return response(false, DELIVERY_FAILURE, 503);
    }

    return response(true, GENERIC_SUCCESS);
  } catch (error) {
    console.error('[password-reset] Request failed.', { code: String(error?.code || 'INTERNAL_ERROR').slice(0, 40) });
    return response(false, 'Unable to process the password reset request.', 500);
  }
}
