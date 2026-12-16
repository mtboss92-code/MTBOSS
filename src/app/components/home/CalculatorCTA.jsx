"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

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

export default function CalculatorCTA() {
  const dark = useDarkMode();

  return (
    <section
      className={`py-8 px-6 transition-colors duration-500 ${dark ? "bg-zinc-900" : "bg-[var(--brand-blue-faint)]"}`}
    >
      <div className="max-w-3xl mx-auto relative">
        <Image
          src="/construction-budget-calculator-banner.png"
          alt="Construction Budget Calculator — plan your home construction budget"
          width={1672}
          height={941}
          sizes="(max-width: 816px) calc(100vw - 48px), 768px"
          className="block w-full h-auto"
        />
        <Link
          href="/calculator"
          aria-label="Calculate Budget"
          className="absolute rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          style={{ left: "30.6%", top: "89%", width: "38.8%", height: "8.8%" }}
        >
          <span className="sr-only">Calculate Budget</span>
        </Link>
      </div>
    </section>
  );
}
