export function closeCompanionTab() {
  const popup = typeof window !== 'undefined' ? window.__MTBOSS_companion_tab : null;
  if (typeof window !== 'undefined') window.__MTBOSS_companion_tab = null;
  try { popup?.close(); } catch { /* already closed */ }
}

export function navigateCompanionTab(url) {
  const popup = window.__MTBOSS_companion_tab;
  window.__MTBOSS_companion_tab = null;
  if (!popup || popup.closed || !url) return false;
  try {
    popup.location.replace(url);
    return true;
  } catch {
    return false;
  }
}

export function redirectToPayU(payment) {
  if (!payment?.endpoint || !payment?.fields) {
    throw new Error('The server did not return valid PayU checkout details.');
  }

  const form = document.createElement('form');
  form.method = 'POST';
  form.action = payment.endpoint;

  Object.entries(payment.fields).forEach(([name, value]) => {
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = name;
    input.value = String(value ?? '');
    form.appendChild(input);
  });

  document.body.appendChild(form);
  form.submit();
}
