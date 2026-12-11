import { NextResponse } from 'next/server';
import bcrypt from 'bcryptjs';
import pool from '@/lib/db';
import { clearOtherAuthCookies, setAuthCookie } from '@/lib/auth';
import {
  verifyMobileSignupToken,
  signPartnerAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  upsertMobileUserSession,
  ensureMobileUsersEntityColumn,
} from '@/lib/mobile-auth';
import { normalizePhone } from '@/lib/validation';
import { isAdminEmail } from '@/lib/admin-email';
import { ensureUserModerationSchema } from '@/lib/user-moderation';
import { optionalRegistrationEmail } from '@/lib/registration-mobile';

const MOBILE_REGEX = /^[6-9]\d{9}$/;

function jsonError(error, status = 400, code = null) {
  return NextResponse.json(
    { success: false, error, ...(code ? { code } : {}) },
    { status },
  );
}

export async function POST(req) {
  try {
    await ensureUserModerationSchema();
    await ensureMobileUsersEntityColumn();

    const body = await req.json();
    const mobileSignupToken = String(body?.mobileSignupToken || body?.mobile_signup_token || '').trim();
    const name = String(body?.name || '').trim();
    let email = String(body?.email || '').trim().toLowerCase();
    const password = String(body?.password || '');
    const phoneRaw = String(body?.phone || body?.mobile || '').trim();

    const verified = verifyMobileSignupToken(mobileSignupToken);
    if (!verified) {
      return jsonError('OTP verification expired. Please verify your mobile number again.', 400);
    }

    const phone = normalizePhone(phoneRaw || verified.mobile);
    if (!MOBILE_REGEX.test(phone)) {
      return jsonError('Enter a valid 10-digit mobile number.', 400);
    }
    if (phone !== verified.mobile) {
      return jsonError('Mobile number does not match the verified OTP session.', 400);
    }
    if (!name) {
      return jsonError('Name is required.', 400);
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email && !emailRegex.test(email)) {
      return jsonError('Invalid email format.', 400);
    }
    if (password.length < 6) {
      return jsonError('Password must be at least 6 characters.', 400);
    }
    if (email && isAdminEmail(email)) {
      return jsonError('This email is reserved. Use a different email.', 400);
    }
    email = optionalRegistrationEmail(email, 'user', phone);

    const hashedPassword = await bcrypt.hash(password, 10);
    const client = await pool.connect();

    try {
      await client.query('BEGIN');

      const phoneMatchSql = `RIGHT(regexp_replace(COALESCE(phone, ''), '\\D', '', 'g'), 10) = $1`;
      const existingPhone = await client.query(
        `SELECT id, email, name, phone, COALESCE(is_blocked, FALSE) AS is_blocked
           FROM users
          WHERE ${phoneMatchSql}
          ORDER BY id DESC
          LIMIT 1`,
        [phone],
      );

      let user;
      let created = false;

      if (existingPhone.rows.length > 0) {
        // Account already exists for this verified mobile — log them in (do not create a duplicate).
        user = existingPhone.rows[0];
        if (user.is_blocked) {
          await client.query('ROLLBACK');
          return jsonError('Your account has been blocked. Please contact support.', 403, 'BLOCKED');
        }
        if (isAdminEmail(user.email)) {
          await client.query('ROLLBACK');
          return jsonError('Admin accounts must sign in with email and password.', 403, 'ADMIN_USE_PASSWORD');
        }
        // Heal phone storage to canonical 10-digit local form.
        await client.query(
          `UPDATE users SET phone = $1 WHERE id = $2
             AND (
               phone IS NULL OR BTRIM(phone) = ''
               OR RIGHT(regexp_replace(COALESCE(phone, ''), '\\D', '', 'g'), 10) IS DISTINCT FROM $1
             )`,
          [phone, user.id],
        ).catch(() => {});
        user.phone = phone;
      } else {
        try {
          const inserted = await client.query(
            `INSERT INTO users (name, email, password, phone)
             VALUES ($1, $2, $3, $4)
             RETURNING id, email, name, phone, FALSE AS is_blocked`,
            [name, email, hashedPassword, phone],
          );
          user = inserted.rows[0];
          created = true;
        } catch (error) {
          await client.query('ROLLBACK');
          if (error.code === '23505') {
            return jsonError(
              'Email already exists. Please use a different email or sign in with OTP.',
              400,
              'EMAIL_EXISTS',
            );
          }
          throw error;
        }
      }

      let mobileUser;
      try {
        mobileUser = await upsertMobileUserSession(client, {
          mobile: phone,
          role: 'user',
          entityId: user.id,
          name: user.name || name,
          status: 'active',
        });
      } catch (upsertErr) {
        await client.query('ROLLBACK');
        return jsonError(
          upsertErr.message || 'Unable to create session for this mobile number.',
          upsertErr.status || 403,
          upsertErr.code || 'SESSION_ERROR',
        );
      }

      let accessToken;
      let refreshToken;
      try {
        accessToken = signPartnerAccessToken('user', user);
        refreshToken = generateRefreshToken(mobileUser);
      } catch (tokenErr) {
        await client.query('ROLLBACK');
        console.error('[signup-after-otp] Token error:', tokenErr.message);
        const hint = /REFRESH_SECRET|JWT_SECRET/i.test(String(tokenErr.message || ''))
          ? ' Missing REFRESH_SECRET or JWT_SECRET in server environment.'
          : '';
        return jsonError(
          `Server configuration error.${hint} Please contact support.`,
          500,
          'TOKEN_CONFIG',
        );
      }

      const refreshTokenHash = hashRefreshToken(refreshToken);

      await client.query(
        `UPDATE mobile_users SET refresh_token_hash = $1, updated_at = NOW() WHERE id = $2`,
        [refreshTokenHash, mobileUser.id],
      );
      await client.query(`UPDATE users SET last_login_at = NOW() WHERE id = $1`, [user.id]).catch(() => {});

      await client.query('COMMIT');

      const responseUser = {
        id: user.id,
        mobile: phone,
        name: user.name,
        email: user.email,
        role: 'user',
        status: 'active',
        phone: user.phone || phone,
      };

      const response = NextResponse.json({
        success: true,
        message: created ? 'Account created successfully.' : 'Signed in to your existing account.',
        token: accessToken,
        accessToken,
        refreshToken,
        user: responseUser,
        existingAccount: !created,
      }, { status: created ? 201 : 200 });

      clearOtherAuthCookies(response, 'auth-token');
      return setAuthCookie(response, 'auth-token', accessToken);
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      if (err?.status) {
        return jsonError(err.message || 'Request failed.', err.status, err.code || null);
      }
      throw err;
    } finally {
      client.release();
    }
  } catch (error) {
    console.error('[signup-after-otp] Error:', error.message);
    return jsonError('Server error. Please try again.', 500, 'SERVER_ERROR');
  }
}
