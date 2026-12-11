import { normalizePhone } from '@/lib/validation';
import { verifyMobileSignupToken } from '@/lib/mobile-auth';

export function verifyRegistrationMobile({ phone, mobileSignupToken, role }) {
  const mobile = normalizePhone(phone);
  if (!/^[6-9]\d{9}$/.test(mobile)) {
    return { ok: false, error: 'Enter a valid 10-digit Indian mobile number.' };
  }
  const proof = verifyMobileSignupToken(mobileSignupToken);
  if (!proof || proof.mobile !== mobile || (role && proof.role !== role)) {
    return { ok: false, error: 'Please verify this mobile number with OTP before creating the account.' };
  }
  return { ok: true, mobile };
}

export function optionalRegistrationEmail(email, role, mobile) {
  const clean = String(email || '').trim().toLowerCase();
  return clean || `${role}.${mobile}@mobile.mtboss.local`;
}

export function isInternalMobileEmail(email) {
  return /@mobile\.mtboss\.local$/i.test(String(email || ''));
}
