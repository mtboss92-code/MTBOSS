import { NextResponse } from 'next/server';
import {
  parseIndianPhone,
  getClientIp,
  assertAndRecordOtpVerifyAttempt,
  verifyOtp,
  OTP_LENGTH,
} from '@/lib/otp-service';
import { issueSessionAfterOtp } from '@/lib/otp-auth-session';
import { VALID_MOBILE_ROLES, signMobileSignupToken } from '@/lib/mobile-auth';

/**
 * POST /api/auth/verify-otp
 * Body: { phone: "+919876543210", code: "123456" }
 * Optional: { role, create_if_missing } — when role is set, issues JWT session after MSG91 verify.
 */
export async function POST(req) {
  try {
    let body;
    try {
      body = await req.json();
    } catch {
      return NextResponse.json({ success: false, error: 'Invalid request body' }, { status: 400 });
    }

    const phoneInput = body?.phone ?? body?.mobile ?? '';
    const code = String(body?.code ?? body?.otp ?? '').trim();
    const roleRaw = body?.role != null ? String(body.role).trim().toLowerCase() : '';
    const createIfMissing = body?.create_if_missing === true;

    const parsed = parseIndianPhone(phoneInput);
    if (!parsed.ok) {
      return NextResponse.json({ success: false, error: parsed.error }, { status: 400 });
    }

    if (!new RegExp(`^\\d{${OTP_LENGTH}}$`).test(code)) {
      return NextResponse.json(
        { success: false, error: `OTP must be ${OTP_LENGTH} digits.` },
        { status: 400 },
      );
    }

    if (roleRaw && !VALID_MOBILE_ROLES.includes(roleRaw)) {
      return NextResponse.json(
        { success: false, error: `Invalid role. Must be one of: ${VALID_MOBILE_ROLES.join(', ')}.` },
        { status: 400 },
      );
    }

    const ip = getClientIp(req);
    const attemptGuard = await assertAndRecordOtpVerifyAttempt({
      mobileDigits: parsed.digits,
      ip,
    });
    if (!attemptGuard.ok) {
      return NextResponse.json(
        { success: false, error: attemptGuard.error },
        { status: attemptGuard.status },
      );
    }

    const otpCheck = await verifyOtp(parsed.e164, code);
    if (!otpCheck.ok) {
      return NextResponse.json({ success: false, error: otpCheck.error }, { status: otpCheck.status });
    }

    // Pure verification (no session) when role is omitted
    if (!roleRaw) {
      const signupRole = String(body?.signup_role || 'user').trim().toLowerCase();
      const allowedSignupRoles = [...VALID_MOBILE_ROLES, 'contractor'];
      if (!allowedSignupRoles.includes(signupRole)) {
        return NextResponse.json({ success: false, error: 'Invalid registration role.' }, { status: 400 });
      }
      return NextResponse.json({
        success: true,
        verified: true,
        phone: parsed.e164,
        mobile: parsed.digits,
        mobileSignupToken: signMobileSignupToken(parsed.digits, signupRole),
        message: 'OTP verified successfully',
      });
    }

    const { response } = await issueSessionAfterOtp({
      mobileDigits: parsed.digits,
      role: roleRaw,
      createIfMissing: roleRaw === 'user' || createIfMissing,
    });
    return response;
  } catch (error) {
    console.error('[auth/verify-otp] Error:', error.message);
    return NextResponse.json({ success: false, error: 'Server error. Please try again.' }, { status: 500 });
  }
}
