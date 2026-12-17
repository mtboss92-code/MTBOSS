'use client';

// Consent controls must be rendered by each form in React. Mutating form DOM
// nodes from a global observer breaks React reconciliation during route changes.
export default function PrivacyConsentGuard() {
  return null;
}
