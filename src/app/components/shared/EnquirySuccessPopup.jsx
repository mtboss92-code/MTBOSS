'use client';

import { useEffect, useRef } from 'react';
import { CheckCircle2 } from 'lucide-react';

export default function EnquirySuccessPopup({ name, serviceTitle, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    dialog.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="enquiry-success-title"
      aria-describedby="enquiry-success-description"
      onCancel={event => { event.preventDefault(); onClose(); }}
      className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-3xl border border-zinc-200 bg-white p-6 text-center text-zinc-900 shadow-2xl backdrop:bg-black/60 sm:p-8"
    >
      <CheckCircle2 size={56} className="mx-auto mb-4 text-emerald-500" aria-hidden="true" />
      <h2 id="enquiry-success-title" className="text-2xl font-bold">Enquiry submitted successfully!</h2>
      <p id="enquiry-success-description" className="mt-3 text-sm leading-6 text-zinc-600">
        Thank you, <strong>{name}</strong>. Your enquiry for <strong>{serviceTitle}</strong> has been received. Our team will contact you within 24 hours.
      </p>
      <button type="button" onClick={onClose} autoFocus className="mt-6 w-full cursor-pointer rounded-xl bg-[#1258d4] px-5 py-3 font-semibold text-white hover:bg-[#0e4bc0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600">
        Done
      </button>
    </dialog>
  );
}
