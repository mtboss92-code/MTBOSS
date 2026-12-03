'use client';

export default function OrderWhatsAppButton({ fallbackUrl }) {
  if (!fallbackUrl) return null;

  return (
    <a
      href={fallbackUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="px-5 py-3 bg-[#25D366] text-black text-xs font-black uppercase tracking-wider"
    >
      Share on WhatsApp
    </a>
  );
}
