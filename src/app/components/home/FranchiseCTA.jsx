"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { COMPANY_CONTACT } from "../../lib/company";

function useDarkMode() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const check = () => setDark(document.documentElement.classList.contains("dark-mode"));
    check();
    const obs = new MutationObserver(check);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return dark;
}

export default function FranchiseCTA() {
  const dark = useDarkMode();

  const points = [
    "Territory-based construction business opportunity",
    "Training, lead support, and operating guidance",
    "Commercials shared after eligibility review",
  ];

  return (
    <section className={`py-6 px-6 transition-colors duration-500 ${dark ? "bg-zinc-950" : "bg-[var(--brand-blue-faint)]"}`}>
      <style>{`
        .franchise-panel {
          display: grid;
          grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
          max-width: 1152px;
          margin: 0 auto;
          overflow: hidden;
          border-radius: 16px;
        }
        .franchise-panel-image { position: relative; min-height: 400px; }
        .franchise-panel-image img { object-fit: cover; object-position: center 42%; }
        .franchise-panel-content { min-width: 0; padding: 20px 24px; align-self: center; }
        .franchise-panel-content h2 { font-size: clamp(24px, 3vw, 30px); }
        .franchise-panel-actions { margin-top: 14px; border-radius: 10px; }
        @media (max-width: 900px) {
          .franchise-panel { grid-template-columns: minmax(0, 1fr); }
          .franchise-panel-image { min-height: 0; height: clamp(210px, 64vw, 320px); }
          .franchise-panel-content { padding: 16px; }
        }
      `}</style>
      <div
        className={`franchise-panel border ${
          dark ? "bg-black border-zinc-800" : "bg-white border-zinc-100 shadow-sm"
        }`}
      >
        <div className="franchise-panel-image">
          <Image
            src="/franchise-construction-partnership.png"
            alt="Construction engineer and business partner planning a residential project together"
            fill
            sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) 43vw, 490px"
          />
        </div>
        <div className="franchise-panel-content">
          <p className={`text-[10px] font-black uppercase tracking-[0.4em] mb-1.5 ${dark ? "text-[var(--brand-blue)]" : "text-[var(--brand-blue-deep)]"}`}>
            Franchise Opportunity
          </p>
          <h2 className={`text-2xl sm:text-4xl font-black uppercase tracking-tight leading-tight ${dark ? "text-white" : "text-zinc-900"}`}>
            Build with MTBOSS construction
          </h2>
          <p className={`mt-2 max-w-2xl text-sm leading-6 ${dark ? "text-zinc-400" : "text-zinc-600"}`}>
            Start a franchise conversation with our team. We review your city, business background, operating capacity,
            and preferred territory before sharing commercial details.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3">
            {points.map((point) => (
              <div key={point} className={`p-2.5 border ${dark ? "border-zinc-800 bg-zinc-950" : "border-zinc-100 bg-zinc-50"}`}>
                <p className={`text-xs font-bold leading-5 ${dark ? "text-zinc-300" : "text-zinc-700"}`}>{point}</p>
              </div>
            ))}
          </div>
          <div className={`franchise-panel-actions grid gap-2 p-3 border sm:grid-cols-2 ${dark ? "border-zinc-800 bg-zinc-950" : "border-zinc-100 bg-[var(--brand-blue-faint)]"}`}>
            <p className={`text-xs leading-5 sm:col-span-2 ${dark ? "text-zinc-400" : "text-zinc-600"}`}>
              Franchise pricing and revenue terms are shared after profile verification and discovery call.
            </p>
            <Link
              href="/franchise"
              className="flex min-h-11 items-center justify-center gap-2 px-3 py-2 text-center bg-[var(--brand-blue)] text-black text-[10px] font-black uppercase tracking-widest"
            >
              Request Franchise Details
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
            <a
              href={COMPANY_CONTACT.telHref}
              className={`flex min-h-11 items-center justify-center px-3 py-2 text-center border text-[10px] font-black uppercase tracking-widest ${
                dark ? "border-zinc-700 text-white" : "border-zinc-300 text-zinc-900"
              }`}
            >
              Call Franchise Team
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
