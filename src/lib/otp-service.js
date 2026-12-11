/**
 * Centralized OTP service for MT-Boss (website + mobile).
 * Delivery/verification: MSG91 SendOTP v5 (server-side only).
 * OTP codes are never stored locally and must never be logged in production.
 */

import pool from '@/lib/db';
import { createInitializationGuard } from '@/lib/api-utils';
import {
  msg91SendOtp,
  msg91VerifyOtp,
  msg91RetryOtp,
  sanitizeAndroidAppHash,
  maskMobile,
  OTP_DELIVERY_STATUS,
  logMsg91OtpEvent,
} from '@/lib/msg91-client';
import { upsertOtpDeliveryReport } from '@/lib/otp-delivery-store';

/** Fixed OTP for local/dev flow testing when OTP_DEV_MODE skips MSG91. */
export const DEV_FIXED_OTP = '123456';

export const OTP_LENGTH = 6;
export const OTP_VALID_MINUTES = 5;
export const RESEND_COOLDOWN_SECONDS = 60;
export const RATE_LIMIT_MAX_PER_HOUR = 5;
export const VERIFY_ATTEMPTS_MAX_PER_HOUR = 15;

/**
 * Skip real MSG91 outside production (or when OTP_DEV_MODE=true).
 */
export function isOtpDevMode() {
  if (process.env.OTP_DEV_MODE === 'true') return true;
  if (process.env.OTP_DEV_MODE === 'false') return false;
  return process.env.NODE_ENV !== 'production';
}

/**
 * Parse Indian mobile input into 10-digit local + E.164 (+91…).
 * Accepts: "9876543210", "+919876543210", "919876543210", "91 98765 43210".
 * @returns {{ ok: true, digits: string, e164: string } | { ok: false, error: string }}
 */
export function parseIndianPhone(input) {
  const raw = String(input ?? '').trim();
  if (!raw) {
    return { ok: false, error: 'Phone number is required.' };
  }

  let digits = raw.replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  }

  if (!/^[6-9]\d{9}$/.test(digits)) {
    return {
      ok: false,
      error: 'Enter a valid Indian mobile number in E.164 format (+91XXXXXXXXXX).',
    };
  }

  return { ok: true, digits, e164: `+91${digits}` };
}

export function getClientIp(req) {
  const forwarded = req?.headers?.get?.('x-forwarded-for') || req?.headers?.get?.('x-real-ip') || '';
  const first = String(forwarded).split(',')[0].trim();
  if (first) return first.slice(0, 64);
  return 'unknown';
}

export const ensureOtpRateLimitSchema = createInitializationGuard(async () => {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.mobile_otp_rate_limits (
      id SERIAL PRIMARY KEY,
      mobile VARCHAR(15) NOT NULL,
      requested_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_mobile_otp_rate_limits_mobile ON public.mobile_otp_rate_limits(mobile)`,
  );
  await pool
    .query(`
    ALTER TABLE public.mobile_otp_rate_limits
      ADD COLUMN IF NOT EXISTS ip VARCHAR(64)
  `)
    .catch(() => {});
  await pool
    .query(`CREATE INDEX IF NOT EXISTS idx_mobile_otp_rate_limits_ip ON public.mobile_otp_rate_limits(ip)`)
    .catch(() => {});

  await pool.query(`
    CREATE TABLE IF NOT EXISTS public.mobile_otp_verify_attempts (
      id SERIAL PRIMARY KEY,
      mobile VARCHAR(15) NOT NULL,
      ip VARCHAR(64),
      attempted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_mobile_otp_verify_attempts_mobile ON public.mobile_otp_verify_attempts(mobile)`,
  );
  await pool.query(
    `CREATE INDEX IF NOT EXISTS idx_mobile_otp_verify_attempts_ip ON public.mobile_otp_verify_attempts(ip)`,
  );
}, 24 * 60 * 60 * 1000, 'otp_service_rate_schema');

/**
 * Check limits under advisory lock and insert a reservation row.
 * On MSG91 provider failure, call releaseOtpSendReservation(reservationId)
 * so failed sends do not permanently consume hourly quota.
 * @returns {Promise<{ ok: true, reservationId: number | null } | { ok: false, status: number, error: string }>}
 */
export async function assertOtpSendAllowed({ mobileDigits, ip }) {
  await ensureOtpRateLimitSchema();

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const lockKey = mobileDigits.split('').reduce((acc, c) => (acc * 31 + c.charCodeAt(0)) | 0, 0);
    await client.query(`SELECT pg_advisory_xact_lock($1)`, [lockKey]);

    const isDev = isOtpDevMode();
    if (!isDev) {
      const recentPhone = await client.query(
        `SELECT COUNT(*)::INT AS cnt
           FROM mobile_otp_rate_limits
          WHERE mobile = $1 AND requested_at > NOW() - INTERVAL '60 seconds'`,
        [mobileDigits],
      );
      if (Number(recentPhone.rows[0]?.cnt) >= 1) {
        await client.query('ROLLBACK');
        return {
          ok: false,
          status: 429,
          error: 'Please wait 60 seconds before requesting another OTP.',
        };
      }

      const hourlyPhone = await client.query(
        `SELECT COUNT(*)::INT AS cnt
           FROM mobile_otp_rate_limits
          WHERE mobile = $1 AND requested_at > NOW() - INTERVAL '1 hour'`,
        [mobileDigits],
      );
      if (Number(hourlyPhone.rows[0]?.cnt) >= RATE_LIMIT_MAX_PER_HOUR) {
        await client.query('ROLLBACK');
        return {
          ok: false,
          status: 429,
          error: 'Too many OTP requests. Try again in an hour.',
        };
      }

      if (ip && ip !== 'unknown') {
        const hourlyIp = await client.query(
          `SELECT COUNT(*)::INT AS cnt
             FROM mobile_otp_rate_limits
            WHERE ip = $1 AND requested_at > NOW() - INTERVAL '1 hour'`,
          [ip],
        );
        if (Number(hourlyIp.rows[0]?.cnt) >= RATE_LIMIT_MAX_PER_HOUR * 3) {
          await client.query('ROLLBACK');
          return {
            ok: false,
            status: 429,
            error: 'Too many OTP requests from this network. Try again later.',
          };
        }
      }
    }

    // Reserve immediately to block concurrent duplicate clicks for the same number.
    const inserted = await client.query(
      `INSERT INTO mobile_otp_rate_limits (mobile, ip) VALUES ($1, $2) RETURNING id`,
      [mobileDigits, ip || null],
    );
    await client.query('COMMIT');

    pool
      .query(`DELETE FROM mobile_otp_rate_limits WHERE requested_at < NOW() - INTERVAL '2 hours'`)
      .catch(() => {});

    return { ok: true, reservationId: inserted.rows[0]?.id ?? null };
  } catch (err) {
    await client.query('ROLLBACK').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

/**
 * Undo a reservation when MSG91 rejects / fails the send.
 */
export async function releaseOtpSendReservation(reservationId) {
  if (!reservationId) return;
  await pool.query(`DELETE FROM mobile_otp_rate_limits WHERE id = $1`, [reservationId]).catch(() => {});
}

/**
 * Back-compat helper used by older call sites.
 */
export async function assertAndRecordOtpSend({ mobileDigits, ip }) {
  return assertOtpSendAllowed({ mobileDigits, ip });
}

/** @deprecated Prefer reservation via assertOtpSendAllowed (already inserts). */
export async function recordOtpSend() {
  // no-op: reservation is created in assertOtpSendAllowed
}

/**
 * Brute-force guard for verify attempts (phone + IP). OTP codes are never stored.
 */
export async function assertAndRecordOtpVerifyAttempt({ mobileDigits, ip }) {
  await ensureOtpRateLimitSchema();

  if (isOtpDevMode()) {
    return { ok: true };
  }

  const hourlyPhone = await pool.query(
    `SELECT COUNT(*)::INT AS cnt
       FROM mobile_otp_verify_attempts
      WHERE mobile = $1 AND attempted_at > NOW() - INTERVAL '1 hour'`,
    [mobileDigits],
  );
  if (Number(hourlyPhone.rows[0]?.cnt) >= VERIFY_ATTEMPTS_MAX_PER_HOUR) {
    return {
      ok: false,
      status: 429,
      error: 'Too many verification attempts. Please request a new OTP later.',
    };
  }

  if (ip && ip !== 'unknown') {
    const hourlyIp = await pool.query(
      `SELECT COUNT(*)::INT AS cnt
         FROM mobile_otp_verify_attempts
        WHERE ip = $1 AND attempted_at > NOW() - INTERVAL '1 hour'`,
      [ip],
    );
    if (Number(hourlyIp.rows[0]?.cnt) >= VERIFY_ATTEMPTS_MAX_PER_HOUR * 3) {
      return {
        ok: false,
        status: 429,
        error: 'Too many verification attempts from this network. Try again later.',
      };
    }
  }

  await pool.query(`INSERT INTO mobile_otp_verify_attempts (mobile, ip) VALUES ($1, $2)`, [
    mobileDigits,
    ip || null,
  ]);
  pool
    .query(`DELETE FROM mobile_otp_verify_attempts WHERE attempted_at < NOW() - INTERVAL '2 hours'`)
    .catch(() => {});

  return { ok: true };
}

async function persistSendDelivery(result) {
  if (!result?.requestId) return;
  try {
    await upsertOtpDeliveryReport({
      requestId: result.requestId,
      mobileMasked: maskMobile(result.to),
      templateId: result.templateId || null,
      acceptanceStatus: result.acceptanceStatus || OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
      deliveryStatus: result.deliveryStatus || OTP_DELIVERY_STATUS.DELIVERY_PENDING,
      failureReason: result.failureReason || result.report?.failureReason || null,
      failureClass: result.report?.failureClass || null,
      statusCode: result.report?.statusCode || null,
      rawStatus: result.report?.rawStatus || null,
      deliveredAt: result.report?.deliveredAt || null,
      source: 'poll',
    });
  } catch (err) {
    logMsg91OtpEvent('delivery_persist_error', {
      requestId: result.requestId,
      message: err?.message || 'persist failed',
    });
  }
}

/**
 * Send OTP via MSG91 (or fixed OTP in dev mode).
 * @param {string} e164Phone - e.g. +919876543210
 * @param {{ ip?: string | null, androidAppHash?: string | null, fetchDeliveryReport?: boolean }} [options]
 */
export async function sendOtp(e164Phone, options = {}) {
  if (isOtpDevMode()) {
    console.info('[otp-service] Development delivery bypass is active; no code was logged.');
    return {
      requestId: null,
      status: 'dev',
      acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
      deliveryStatus: OTP_DELIVERY_STATUS.DELIVERED,
      to: e164Phone,
    };
  }

  try {
    const result = await msg91SendOtp(e164Phone, {
      otpLength: OTP_LENGTH,
      otpExpiryMinutes: OTP_VALID_MINUTES,
      userIp: options.ip || null,
      androidAppHash: sanitizeAndroidAppHash(options.androidAppHash),
      fetchDeliveryReport: options.fetchDeliveryReport,
    });
    await persistSendDelivery(result);
    return result;
  } catch (err) {
    console.error('[otp-service] send failed:', {
      message: err?.message,
      code: err?.code,
      status: err?.status,
      mobile: maskMobile(e164Phone),
    });
    const wrapped = new Error(err?.message || 'Failed to send OTP. Please try again.');
    wrapped.status = err?.status || 502;
    wrapped.code = err?.code;
    throw wrapped;
  }
}

/**
 * Resend OTP. Default: request a new OTP via SendOTP (same as previous provider resend behavior).
 * Set MSG91_RESEND_MODE=retry to reuse MSG91 Retry API (same OTP code).
 * @param {string} e164Phone
 * @param {{ ip?: string | null, androidAppHash?: string | null, fetchDeliveryReport?: boolean }} [options]
 */
export async function resendOtp(e164Phone, options = {}) {
  if (isOtpDevMode()) {
    console.info('[otp-service] Development delivery bypass is active; no code was logged.');
    return {
      requestId: null,
      status: 'dev',
      acceptanceStatus: OTP_DELIVERY_STATUS.REQUEST_ACCEPTED,
      deliveryStatus: OTP_DELIVERY_STATUS.DELIVERED,
      to: e164Phone,
    };
  }

  const mode = String(process.env.MSG91_RESEND_MODE || 'send').trim().toLowerCase();
  try {
    const result =
      mode === 'retry'
        ? await msg91RetryOtp(e164Phone, { fetchDeliveryReport: options.fetchDeliveryReport })
        : await msg91SendOtp(e164Phone, {
            otpLength: OTP_LENGTH,
            otpExpiryMinutes: OTP_VALID_MINUTES,
            userIp: options.ip || null,
            androidAppHash: sanitizeAndroidAppHash(options.androidAppHash),
            fetchDeliveryReport: options.fetchDeliveryReport,
          });
    await persistSendDelivery(result);
    return result;
  } catch (err) {
    console.error('[otp-service] resend failed:', {
      message: err?.message,
      code: err?.code,
      status: err?.status,
      mobile: maskMobile(e164Phone),
    });
    const wrapped = new Error(err?.message || 'Failed to resend OTP. Please try again.');
    wrapped.status = err?.status || 502;
    wrapped.code = err?.code;
    throw wrapped;
  }
}

/**
 * Verify OTP exclusively via MSG91 (or fixed code in dev).
 * Delivery-report unavailability must never block verification.
 * @returns {Promise<{ ok: true } | { ok: false, status: number, error: string }>}
 */
export async function verifyOtp(e164Phone, code) {
  const otp = String(code ?? '').trim();
  if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(otp)) {
    return { ok: false, status: 400, error: `OTP must be ${OTP_LENGTH} digits.` };
  }

  if (isOtpDevMode()) {
    if (otp === DEV_FIXED_OTP) return { ok: true };
    return { ok: false, status: 400, error: 'Incorrect OTP. Please check and try again.' };
  }

  try {
    return await msg91VerifyOtp(e164Phone, otp);
  } catch (err) {
    console.error('[otp-service] verify failed:', err?.message || err);
    return {
      ok: false,
      status: err?.status || 502,
      error: err?.message || 'Unable to verify OTP. Please try again.',
    };
  }
}
