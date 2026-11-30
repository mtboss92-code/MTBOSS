import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const forgotRoute = read('src/app/api/forgot-password/route.js');
const resetRoute = read('src/app/api/reset-password/route.js');
const forgotForm = read('src/app/components/auth/ForgotPasswordForm.jsx');
const otpLibrary = read('src/lib/otp.js');

test('password reset responses never expose a raw OTP', () => {
  for (const source of [forgotRoute, resetRoute, forgotForm]) {
    assert.doesNotMatch(source, /dev_otp|debugOtp|developmentOtp|generatedOtp/i);
  }
  assert.doesNotMatch(forgotRoute, /NextResponse\.json\([^)]*\botp\b/is);
  assert.match(forgotRoute, /return response\(true, GENERIC_SUCCESS\)/);
});

test('forgot-password UI has no preview or response-driven OTP auto-fill', () => {
  assert.doesNotMatch(forgotForm, /EMAIL NOT CONFIGURED|YOUR OTP IS|auto[- ]?fill|devOtp/i);
  assert.doesNotMatch(forgotForm, /setOtp\(data\./);
  assert.match(forgotForm, /setOtp\(\['', '', '', '', '', ''\]\)/);
});

test('email delivery failure invalidates the code and returns 503', () => {
  assert.match(forgotRoute, /DELETE FROM password_reset_otps WHERE id = \$1/);
  assert.match(forgotRoute, /SET delivery_confirmed = TRUE/);
  assert.match(resetRoute, /delivery_confirmed = TRUE/);
  assert.match(forgotRoute, /return response\(false, DELIVERY_FAILURE, 503\)/);
  assert.match(forgotForm, /if \(data\.success\) \{[\s\S]*?setStep\(2\)/);
});

test('OTP generation, expiry, attempts and one-time consumption are enforced', () => {
  assert.match(otpLibrary, /crypto\.randomInt\(100000, 1000000\)/);
  assert.match(resetRoute, /used = FALSE/);
  assert.match(resetRoute, /expires_at/);
  assert.match(resetRoute, /FOR UPDATE/);
  assert.match(resetRoute, /PASSWORD_RESET_OTP_MAX_ATTEMPTS/);
  assert.match(resetRoute, /SET used = TRUE, used_at = NOW\(\)/);
  assert.match(resetRoute, /verifyOtp\(submittedOtp, otpRow\.otp_hash\)/);
  assert.doesNotMatch(resetRoute, /matchesLegacyOtp|otpRow\.otp\b/);
});

test('reset endpoints allow known non-admin account types and block the admin identity', () => {
  for (const source of [forgotRoute, resetRoute]) {
    assert.match(source, /ALLOWED_ACCOUNT_TYPES/);
    assert.match(source, /'user', 'vendor', 'contractor', 'supplier', 'agent', 'franchise'/);
    assert.match(source, /isAdminEmail\(normalizedEmail\)/);
  }
});

test('rate limiting covers email, IP and resend cooldown', () => {
  assert.match(forgotRoute, /MAX_EMAIL_REQUESTS_PER_HOUR/);
  assert.match(forgotRoute, /MAX_IP_REQUESTS_PER_HOUR/);
  assert.match(forgotRoute, /RESEND_COOLDOWN_SECONDS/);
  assert.match(forgotRoute, /password_reset_requests/);
  assert.match(forgotRoute, /pg_advisory_xact_lock/);
});
