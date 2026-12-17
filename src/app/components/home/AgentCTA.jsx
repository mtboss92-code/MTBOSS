"use client";
import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";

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

function useInView(threshold = 0.08) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold });
    if (ref.current) obs.observe(ref.current);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

const AGENT_TYPES = [
  {
    icon: "🏘️",
    type: "Property Agent",
    earn: "Up to 2% / deal",
    desc: "Refer property buyers to our Buy & Sale division.",
    earnColor: "text-blue-400",
    earnBg: "bg-blue-500/10 border-blue-500/20",
  },
  {
    icon: "🏗️",
    type: "Construction Agent",
    earn: "Up to 3% / project",
    desc: "Connect clients needing construction or renovation projects.",
    earnColor: "text-[var(--brand-blue)]",
    earnBg: "bg-[var(--brand-blue)]/10 border-[var(--brand-blue)]/20",
    popular: true,
  },
  {
    icon: "🤝",
    type: "Franchise Agent",
    earn: "Up to ₹1L / sign-up",
    desc: "Help us find franchise partners across India.",
    earnColor: "text-purple-400",
    earnBg: "bg-purple-500/10 border-purple-500/20",
  },
];

export default function AgentCTA() {
  const dark = useDarkMode();
  const [ref, visible] = useInView(0.08);

  return (
    <section
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(20px)",
        transition: "opacity 0.6s ease, transform 0.6s ease",
      }}
      className={`py-6 px-6 transition-colors duration-500 ${dark ? "bg-black" : "bg-white"}`}
    >
      <div className={`mx-auto grid max-w-6xl grid-cols-1 overflow-hidden rounded-2xl border min-[901px]:grid-cols-[1.15fr_0.85fr] ${dark ? "border-zinc-800" : "border-zinc-100 shadow-sm"}`}>
        <div className="min-w-0 p-4 sm:px-6 sm:py-5">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className={`text-[9px] font-black uppercase tracking-[0.4em] mb-1.5 ${dark ? "text-[var(--brand-blue)]" : "text-[var(--brand-blue-deep)]"}`}>
                Earn with MTBOSS
              </p>
              <h2 className={`text-2xl sm:text-3xl font-black uppercase tracking-tighter leading-none ${dark ? "text-white" : "text-zinc-900"}`}>
                Become an <span className="text-[var(--brand-blue)]">Agent</span>
              </h2>
            </div>
            <Link
              href="/agent"
              className={`rounded-lg px-4 py-3 text-center text-[11px] font-black uppercase tracking-widest transition-all ${
                dark ? "bg-[var(--brand-blue)] text-black hover:bg-[var(--brand-blue-light)]" : "bg-zinc-900 text-white hover:bg-[var(--brand-blue)] hover:text-black"
              }`}
            >
              Register as Agent →
            </Link>
          </div>

          <div className="mb-3 grid grid-cols-1 gap-3">
            {AGENT_TYPES.map((agent, i) => (
              <Link
                key={agent.type}
                href="/agent"
                style={{
                  opacity: visible ? 1 : 0,
                  transform: visible ? "translateY(0)" : "translateY(16px)",
                  transition: `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`,
                }}
                className={`group relative flex flex-col gap-1 rounded-xl px-3 py-2.5 border transition-all duration-300 ${
                  agent.popular
                    ? dark ? "bg-zinc-950 border-[var(--brand-blue)]/60" : "bg-white border-zinc-800 shadow-md"
                    : dark ? "bg-zinc-950 border-zinc-800 hover:border-zinc-600" : "bg-white border-zinc-100 hover:border-zinc-300 hover:shadow-sm"
                }`}
              >
                {agent.popular && (
                  <span className="absolute -top-2.5 left-4 bg-[var(--brand-blue)] text-black text-[7px] font-black uppercase tracking-widest px-2 py-0.5">
                    Most Popular
                  </span>
                )}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xl">{agent.icon}</span>
                    <span className={`text-sm font-black uppercase tracking-tight ${dark ? "text-white" : "text-zinc-900"}`}>{agent.type}</span>
                  </div>
                  <span className={`rounded-md text-[11px] font-black uppercase tracking-wide px-2 py-1 border ${agent.earnBg} ${agent.earnColor}`}>
                    {agent.earn}
                  </span>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  <p className={`text-xs leading-relaxed ${dark ? "text-zinc-400" : "text-zinc-600"}`}>{agent.desc}</p>
                  <span className={`flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide ${dark ? "text-sky-300" : "text-blue-700"}`}>
                    Apply Now
                    <svg className="w-2.5 h-2.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                    </svg>
                  </span>
                </div>
              </Link>
            ))}
          </div>

          {/* Bottom trust bar */}
          <div className={`grid grid-cols-1 gap-x-4 gap-y-1 rounded-xl border border-l-4 px-4 py-2.5 shadow-sm sm:grid-cols-2 ${
            dark
              ? "border-sky-900 border-l-sky-400 bg-sky-950/60 text-sky-100"
              : "border-blue-200 border-l-blue-500 bg-blue-50 text-blue-950"
          }`}>
            {["💰 High Commissions", "🚀 Fast Payouts in 7 days", "📋 Ready Leads Provided", "🌍 Work Anywhere"].map((t) => (
              <span key={t} className="text-[13px] font-bold leading-5">{t}</span>
            ))}
          </div>
        </div>
        <div className="relative max-[901px]:h-[clamp(210px,64vw,320px)]">
          <Image
            src="/agent-opportunity.png"
            alt="An agent reviewing a home plan with prospective buyers"
            fill
            sizes="(max-width: 900px) calc(100vw - 48px), (max-width: 1200px) 43vw, 490px"
            className="object-cover object-[center_42%]"
          />
        </div>
      </div>
    </section>
  );
}
