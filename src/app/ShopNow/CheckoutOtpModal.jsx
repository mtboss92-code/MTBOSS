'use client';

import { useEffect, useRef, useState } from 'react';
import CustomerMobileOtpAuth from '@/app/components/auth/CustomerMobileOtpAuth';

export default function CheckoutOtpModal({ onSuccess, onClose, isDark }) {
  const dialogRef = useRef(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog ref={dialogRef} aria-label="Verify mobile to checkout"
      onCancel={event => { event.preventDefault(); if (!busy) onClose(); }}
      className={`fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-2xl border p-5 shadow-2xl backdrop:bg-black/70 ${isDark ? 'border-zinc-700 bg-zinc-900 text-white' : 'border-slate-200 bg-white text-slate-900'}`}>
      <div className="mb-3 flex justify-end">
        <button type="button" disabled={busy} onClick={onClose} aria-label="Close mobile verification"
          className="rounded-lg px-3 py-1 text-sm disabled:opacity-50">Close</button>
      </div>
      <CustomerMobileOtpAuth compact title="Verify mobile to checkout"
        subtitle="Verify your mobile number. We will fill your saved details, then show Cash or Pay Online."
        onBusyChange={setBusy} onSuccess={onSuccess} />
    </dialog>
  );
}
