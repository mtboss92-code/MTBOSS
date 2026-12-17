"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const STATS = [
  { label: "Years of Excellence", value: "22+" },
  { label: "Projects Completed",  value: "450+" },
  { label: "Square Feet Built",   value: "12M+" },
  { label: "Expert Professionals",value: "150+" },
];

const MILESTONES = [
  { year: "2002", title: "The Foundation",       desc: "Started as a small contracting firm in Noida with a vision to redefine infrastructure." },
  { year: "2010", title: "Industrial Expansion", desc: "Successfully delivered our first 1-lakh sq. ft. warehousing complex." },
  { year: "2018", title: "Tech-Led Engineering", desc: "Integrated AI and BIM technology into our core construction process." },
  { year: "2024", title: "National Recognition", desc: "Awarded 'Most Sustainable Infrastructure Company' in the Northern Region." },
];

export default function ExperienceSection() {
  const [isDark, setIsDark] = useState(false);
  const [visible, setVisible] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const checkTheme = () => setIsDark(document.documentElement.classList.contains("dark-mode"));
    checkTheme();
    const themeObs = new MutationObserver(checkTheme);
    themeObs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const scrollObs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setVisible(true); }, { threshold: 0.08 });
    if (ref.current) scrollObs.observe(ref.current);

    return () => { themeObs.disconnect(); scrollObs.disconnect(); };
  }, []);

  return (
    <section
      ref={ref}
      aria-labelledby="journey-heading"
      className={`py-12 px-6 transition-colors duration-500 ${isDark ? "bg-black" : "bg-white"}`}
    >
      <div className="max-w-6xl mx-auto">

        {/* Stats row */}
        <div className={`mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border lg:grid-cols-4 ${isDark ? "border-zinc-800 bg-zinc-800" : "border-blue-100 bg-blue-100"}`}>
          {STATS.map((s, i) => (
            <div
              key={s.label}
              className={`px-2 py-5 text-center ${isDark ? "bg-zinc-950" : "bg-sky-50"}`}
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0)" : "translateY(14px)",
                transition: `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`,
              }}
            >
              <p className={`text-2xl sm:text-3xl font-black leading-none mb-1 ${isDark ? "text-white" : "text-zinc-900"}`}>
                {s.value.replace(/[+M]/g, "")}<span className="text-[var(--brand-blue)]">{s.value.match(/[+M]+$/)?.[0]}</span>
              </p>
              <p className={`text-[11px] uppercase font-bold tracking-wide ${isDark ? "text-zinc-300" : "text-slate-600"}`}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Journey + Timeline */}
        <div className={`grid grid-cols-1 overflow-hidden rounded-2xl border shadow-sm min-[901px]:grid-cols-[min(38%,380px)_1fr] ${isDark ? "border-zinc-800 bg-zinc-950" : "border-slate-200 bg-white"}`}
          style={{ opacity: visible ? 1 : 0, transform: visible ? "translateY(0)" : "translateY(16px)", transition: "opacity 0.6s ease 0.2s, transform 0.6s ease 0.2s" }}
        >
          <Image
            src="/construction-journey.png"
            alt="Two engineers reviewing plans overlooking a city construction site"
            width={1122}
            height={1402}
            sizes="(max-width: 900px) 260px, (max-width: 1048px) 38vw, 380px"
            className="block h-auto w-full min-w-0 place-self-center max-[901px]:mt-4 max-[901px]:max-w-[min(100%,260px)] max-[901px]:rounded-xl"
            style={{ filter: "none" }}
          />
          <div className="min-w-0 self-center px-5 py-4 sm:px-6">
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-blue)]">Our Journey</p>
            <h2 id="journey-heading" className={`text-2xl sm:text-3xl font-black uppercase tracking-tighter leading-tight mb-2 ${isDark ? "text-white" : "text-zinc-900"}`}>
              Two Decades of <span className="text-[var(--brand-blue)]">Unmatched</span> Achievements
            </h2>
            <p className={`mb-4 text-sm leading-relaxed ${isDark ? "text-zinc-300" : "text-slate-600"}`}>
              From a local contractor to a national engineering powerhouse — every project a testament to our commitment to quality.
            </p>
            <ol className="mb-4">
              {MILESTONES.map((m, i) => (
                <li
                  key={m.year}
                  className="relative pl-6 pb-2.5 last:pb-0"
                  style={{
                    opacity: visible ? 1 : 0,
                    transform: visible ? "translateY(0)" : "translateY(10px)",
                    transition: `opacity 0.4s ease ${i * 100 + 400}ms, transform 0.4s ease ${i * 100 + 400}ms`,
                  }}
                >
                  {i < MILESTONES.length - 1 && (
                    <span aria-hidden="true" className="absolute left-[5px] top-2.5 h-full w-px bg-sky-300" />
                  )}
                  <span aria-hidden="true" className="absolute left-0 top-[5px] h-[11px] w-[11px] rounded-full bg-[var(--brand-blue)] ring-4 ring-sky-400/15" />
                  <h3 className={`mb-0.5 flex flex-wrap items-baseline gap-x-3 text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                    <time className={isDark ? "text-sky-300" : "text-blue-700"}>{m.year}</time>
                    {m.title}
                  </h3>
                  <p className={`text-[13px] leading-relaxed ${isDark ? "text-zinc-300" : "text-slate-600"}`}>{m.desc}</p>
                </li>
              ))}
            </ol>
            <Link href="/FeaturedProjects/ProjectGallery" className="inline-flex items-center gap-3 rounded-lg bg-blue-700 px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue-800">
              View Portfolio <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
