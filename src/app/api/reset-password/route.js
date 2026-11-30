import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { isValidEmail } from '@/lib/validation';
import { isAdminEmail } from '@/lib/admin-email';
import { verifyOtp, PASSWORD_RESET_OTP_MAX_ATTEMPTS } from '@/lib/otp';

export const runtime = 'nodejs';

const INVALID_CODE = 'Invalid or expired verification code. Please request a new one.';
const ALLOWED_ACCOUNT_TYPES = new Set(['user', 'vendor', 'contractor', 'supplier', 'agent', 'franchise']);

function response(success, message, status = 200) {
  return NextResponse.json({ success, message }, { status });
}

export async function POST(req) {
  let client;
  try {
    const body = await req.json();
    const normalizedEmail = String(body?.email || '').trim().toLowerCase();
    const accountType = String(body?.user_type || 'user').trim().toLowerCase();
    const submittedOtp = String(body?.otp || '').trim();
    const newPassword = String(body?.new_password || '');

    if (!isValidEmail(normalizedEmail) || !/^\d{6}$/.test(submittedOtp) || !newPassword) {
      return response(false, 'Email, six-digit verification code and new password are required.', 400);
    }
    if (!ALLOWED_ACCOUNT_TYPES.has(accountType)) return response(false, 'Invalid account type.', 400);
    if (isAdminEmail(normalizedEmail)) return response(false, INVALID_CODE, 400);
    if (newPassword.length < 8 || newPassword.length > 128) {
      return response(false, 'Password must be between 8 and 128 characters.', 400);
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    client = await pool.connect();
    await client.query('BEGIN');
    const otpResult = await client.query(
      `SELECT id, otp_hash, attempts, expires_at
       FROM password_reset_otps
       WHERE email = $1 AND user_type = $2 AND used = FALSE AND delivery_confirmed = TRUE
       ORDER BY created_at DESC
       LIMIT 1
       FOR UPDATE`,
      [normalizedEmail, accountType],
    );
    const otpRow = otpResult.rows[0];
    if (!otpRow || new Date(otpRow.expires_at).getTime() <= Date.now()) {
      if (otpRow) await client.query(`UPDATE password_reset_otps SET used = TRUE, used_at = NOW() WHERE id = $1`, [otpRow.id]);
      await client.query('COMMIT');
      return response(false, INVALID_CODE, 400);
    }

    if (Number(otpRow.attempts || 0) >= PASSWORD_RESET_OTP_MAX_ATTEMPTS) {
      await client.query(`UPDATE password_reset_otps SET used = TRUE, used_at = NOW() WHERE id = $1`, [otpRow.id]);
      await client.query('COMMIT');
      return response(false, 'Too many invalid attempts. Please request a new verification code.', 429);
    }

    if (!verifyOtp(submittedOtp, otpRow.otp_hash)) {
      const updated = await client.query(
        `UPDATE password_reset_otps
         SET attempts = attempts + 1,
             used = CASE WHEN attempts + 1 >= $2 THEN TRUE ELSE used END,
             used_at = CASE WHEN attempts + 1 >= $2 THEN NOW() ELSE used_at END
         WHERE id = $1
         RETURNING attempts`,
        [otpRow.id, PASSWORD_RESET_OTP_MAX_ATTEMPTS],
      );
      await client.query('COMMIT');
      const exhausted = Number(updated.rows[0]?.attempts || 0) >= PASSWORD_RESET_OTP_MAX_ATTEMPTS;
      return response(false, exhausted ? 'Too many invalid attempts. Please request a new verification code.' : INVALID_CODE, exhausted ? 429 : 400);
    }

    // Consume the OTP and change the password in the same transaction. The
    // row lock ensures two concurrent requests cannot reuse the same code.
    await client.query(`UPDATE password_reset_otps SET used = TRUE, used_at = NOW() WHERE id = $1`, [otpRow.id]);
    let updatedUser;
    if (accountType === 'user') {
      updatedUser = await client.query(
        `UPDATE users SET password = $1, updated_at = NOW() WHERE LOWER(TRIM(email)) = $2 RETURNING id`,
        [passwordHash, normalizedEmail],
      );
    } else if (accountType === 'vendor' || accountType === 'contractor') {
      updatedUser = await client.query(
        `UPDATE vendors SET password_hash = $1, updated_at = NOW() WHERE LOWER(TRIM(email)) = $2 RETURNING id`,
        [passwordHash, normalizedEmail],
      );
    } else if (accountType === 'supplier') {
      updatedUser = await client.query(
        `UPDATE suppliers SET password_hash = $1, updated_at = NOW() WHERE LOWER(TRIM(email)) = $2 RETURNING id`,
        [passwordHash, normalizedEmail],
      );
    } else if (accountType === 'agent') {
      updatedUser = await client.query(
        `UPDATE agents SET password_hash = $1, must_change_password = FALSE,
           auth_version = COALESCE(auth_version, 0) + 1, updated_at = NOW()
         WHERE LOWER(TRIM(email)) = $2 AND status = 'Approved' AND login_enabled = TRUE RETURNING id`,
        [passwordHash, normalizedEmail],
      );
    } else {
      updatedUser = await client.query(
        `UPDATE franchises SET password_hash = $1, updated_at = NOW()
         WHERE LOWER(TRIM(email)) = $2 AND status = 'Approved' AND login_enabled = TRUE RETURNING id`,
        [passwordHash, normalizedEmail],
      );
    }
    if (!updatedUser.rows[0]) {
      await client.query('ROLLBACK');
      return response(false, INVALID_CODE, 400);
    }
    await client.query('COMMIT');
    return response(true, 'Password reset successfully. You can now log in.');
  } catch (error) {
    if (client) await client.query('ROLLBACK').catch(() => {});
    console.error('[password-reset] Verification failed.', { code: String(error?.code || 'INTERNAL_ERROR').slice(0, 40) });
    return response(false, 'Unable to reset the password. Please try again later.', 500);
  } finally {
    client?.release();
  }
}
