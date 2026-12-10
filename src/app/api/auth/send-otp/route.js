import { NextResponse } from 'next/server';
import {
  parseIndianPhone,
  getClientIp,
  assertOtpSendAllowed,
  releaseOtpSendReservation,
  sendOtp,
  isOtpDevMode,
  OTP_VALID_MINUTES,
  RESEND_COOLDOWN_SECONDS,
} from '@/lib/otp-service';

/**
 * POST /api/auth/send-otp
 * Body: { phone: "+919876543210" } or { mobile: "9876543210" }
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
    const parsed = parseIndianPhone(phoneInput);
    if (!parsed.ok) {
      return NextResponse.json({ success: false, error: parsed.error }, { status: 400 });
    }

    const ip = getClientIp(req);
    const rate = await assertOtpSendAllowed({ mobileDigits: parsed.digits, ip });
    if (!rate.ok) {
      return NextResponse.json({ success: false, error: rate.error }, { status: rate.status });
    }

    let sendResult;
    try {
      sendResult = await sendOtp(parsed.e164, { ip });
    } catch (smsErr) {
      await releaseOtpSendReservation(rate.reservationId);
      console.error('[auth/send-otp] provider reject (reservation released):', smsErr.message);
      return NextResponse.json(
        { success: false, error: smsErr.message || 'Failed to send OTP. Please try again.' },
        { status: smsErr.status || 502 },
      );
    }

    const isDev = isOtpDevMode();
    return NextResponse.json({
      success: true,
      message: isDev ? 'Development OTP delivery bypass is active.' : 'OTP request accepted by provider.',
      phone: parsed.e164,
      resend_after_seconds: RESEND_COOLDOWN_SECONDS,
      valid_for_minutes: OTP_VALID_MINUTES,
      acceptanceStatus: sendResult?.acceptanceStatus || 'REQUEST_ACCEPTED',
      // Handset delivery is independent of API acceptance; may still be pending.
      deliveryStatus: sendResult?.deliveryStatus || 'DELIVERY_PENDING',
      requestId: sendResult?.requestId || null,
      ...(isDev ? { dev: true } : {}),
    });
  } catch (error) {
    console.error('[auth/send-otp] Error:', error.message);
    return NextResponse.json({ success: false, error: 'Server error. Please try again.' }, { status: 500 });
  }
}
