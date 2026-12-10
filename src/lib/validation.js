export function cleanText(value) {
  return String(value ?? '').trim();
}

/**
 * Normalize Indian mobile input to a 10-digit local number (6–9XXXXXXXXX).
 * Accepts: "9876543210", "+919876543210", "919876543210", "09876543210".
 * IMPORTANT: use last-10 / strip 91|0 — never slice(0,10) on country-coded input
 * (that previously turned +9198… into 9198765432 and broke OTP login matching).
 */
export function normalizePhone(value) {
  let digits = cleanText(value).replace(/\D/g, '');
  if (digits.startsWith('91') && digits.length === 12) {
    digits = digits.slice(2);
  } else if (digits.startsWith('0') && digits.length === 11) {
    digits = digits.slice(1);
  } else if (digits.length > 10) {
    digits = digits.slice(-10);
  }
  return digits;
}

export function isValidIndianMobile(value) {
  return /^[6-9]\d{9}$/.test(normalizePhone(value));
}

export function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanText(value));
}

export function isValidPersonName(value) {
  const name = cleanText(value);
  return name.length >= 2 && /^[A-Za-z][A-Za-z\s'.-]*$/.test(name) && !/\d/.test(name);
}

export function validationError(error) {
  return { success: false, error };
}

export function validateContactFields({ name, email, phone, nameLabel = 'Name', phoneRequired = true, emailRequired = true }) {
  if (name !== undefined && !isValidPersonName(name)) {
    return `${nameLabel} must contain letters only, no digits.`;
  }
  if ((phoneRequired || cleanText(phone)) && !isValidIndianMobile(phone)) {
    return 'Phone number must be 10 digits and start with 6, 7, 8 or 9.';
  }
  if ((emailRequired || cleanText(email)) && !isValidEmail(email)) {
    return 'Enter a valid email address.';
  }
  return '';
}

export { formatIndianPhone, toIndianPhoneTel, normalizePhoneSearch } from './phone-utils.js';
