import { GSTIN_ERROR, isValidOptionalGstin } from './gstin.mjs';

export const CHECKOUT_STEPS = ['Delivery City', 'Contact Details', 'Delivery Address', 'Delivery & Payment'];

export function checkoutStepError(step, { formData, selectedCity, deliveryState, newAddressPincode }) {
  if (step === 1 && !selectedCity) return 'Please select your delivery city.';
  if (step === 2) {
    if (!formData.name.trim()) return 'Please enter your full name.';
    if (!/^[6-9]\d{9}$/.test(formData.phone)) return 'Please enter your 10-digit phone number.';
    if (formData.email?.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email.trim())) return 'Please enter a valid email address or leave it blank.';
    if (!isValidOptionalGstin(formData.billing_gstin)) return GSTIN_ERROR;
  }
  if (step === 3) {
    if (!deliveryState.trim() || !/^[1-9]\d{5}$/.test(newAddressPincode)) return 'Enter the delivery state and six-digit PIN code.';
    if (formData.address.trim().length < 5) return 'Please enter your complete delivery address.';
  }
  return '';
}

export function checkoutDetailsError(details) {
  return CHECKOUT_STEPS.map((_, index) => checkoutStepError(index + 1, details)).find(Boolean) || '';
}
