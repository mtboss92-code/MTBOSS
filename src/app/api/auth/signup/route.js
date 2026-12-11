import { NextResponse } from 'next/server';

export async function POST(req) {
    await req.json().catch(() => ({}));
    return NextResponse.json(
        { error: 'Mobile OTP verification is required. Use /api/auth/send-otp and /api/auth/signup-after-otp.' },
        { status: 410 }
    );
}
