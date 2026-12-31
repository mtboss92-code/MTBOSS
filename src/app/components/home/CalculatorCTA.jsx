import Image from "next/image";
import Link from "next/link";

export default function CalculatorCTA() {
  return (
    <section className="bg-[var(--brand-blue-faint)] px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-[1440px] overflow-hidden rounded-3xl shadow-[0_18px_55px_rgba(15,45,85,0.14)]">
        <Link
          href="/calculator"
          aria-label="Open the construction cost calculator"
          className="block rounded-3xl focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-blue-700"
        >
          <Image
            src="/construction-cost-calculator-banner.png"
            alt="Budget calculator: estimate your construction cost by choosing area and quality, then get an instant estimate"
            width={2048}
            height={800}
            sizes="(max-width: 1440px) calc(100vw - 32px), 1440px"
            priority
            className="block h-auto w-full"
          />
        </Link>
      </div>
    </section>
  );
}
