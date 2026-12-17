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
      className={`py-4 px-6 transition-colors duration-500 ${dark ? "bg-zinc-900" : "bg-[var(--brand-blue-faint)]"}`}
    >
      <div className="max-w-6xl mx-auto">
        <div className="relative mx-auto w-full" style={{ aspectRatio: "18 / 7" }}>
          <Image
            src="/construction-budget-calculator-blue-banner.png"
            alt="Construction Budget Calculator — plan your home construction budget"
            width={1774}
            height={887}
            sizes="(max-width: 1200px) calc(100vw - 48px), 1152px"
            className="block w-full"
            style={{ width: "100%", height: "100%", objectFit: "fill", filter: "none" }}
          />
          <Link
            href="/calculator"
            aria-label="Calculate Now — open the budget calculator"
            className="absolute rounded-xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
            style={{ left: "3.5%", top: "71%", width: "43.2%", height: "17.6%", borderRadius: "9999px" }}
          >
            <span className="sr-only">Calculate Budget</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
