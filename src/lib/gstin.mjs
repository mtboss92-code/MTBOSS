// Format validation only; this does not verify GST registration or checksum.
export const GSTIN_ERROR = 'Enter a valid 15-character GSTIN (for example, 09ABCDE1234F1Z5), or leave it blank.';
export function normalizeGstin(value) {
  return typeof value === 'string' ? value.trim().toUpperCase() : '';
}
export function isValidOptionalGstin(value) {
  if (value == null) return true;
  if (typeof value !== 'string') return false;
  const gstin = normalizeGstin(value);
  return !gstin || /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin);
}
