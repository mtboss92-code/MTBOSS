import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Ruler } from "lucide-react";

export default function CalculatorCTA() {
  return (
    <section className="bg-[var(--brand-blue-faint)] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto grid max-w-6xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_55px_rgba(15,45,85,0.12)] md:grid-cols-[0.92fr_1.08fr]">
        <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
          <p className="mb-4 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.24em] text-blue-700">
            <Ruler size={16} aria-hidden="true" /> Plan with confidence
          </p>
          <h2 className="max-w-xl font-serif text-3xl font-bold leading-tight text-slate-950 sm:text-4xl lg:text-[2.7rem]">
            Estimate your <span className="text-blue-700">construction cost</span>
          </h2>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Pick your area and finish quality to get an instant starting estimate for your home construction budget.
          </p>
          <div className="mt-6 flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-slate-700">
            <span className="inline-flex items-center gap-2"><Check size={17} className="text-blue-700" /> Area-based estimate</span>
            <span className="inline-flex items-center gap-2"><Check size={17} className="text-blue-700" /> Choose your finish</span>
          </div>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link href="/calculator" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
              Calculate now <ArrowRight size={18} aria-hidden="true" />
            </Link>
            <Link href="/contact" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-slate-300 px-6 py-3 text-sm font-bold text-slate-800 transition hover:border-blue-600 hover:text-blue-700 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
              Talk to our team
            </Link>
          </div>
          <p className="mt-4 text-xs leading-5 text-slate-500">Free estimate to help you plan. Final cost depends on drawings and site conditions.</p>
        </div>
        <div className="relative min-h-[300px] bg-sky-100 sm:min-h-[390px] md:min-h-full">
          <Image
            src="/construction-cost-calculator-visual.png"
            alt="A construction professional holding a building structure and a construction budget with rupee coins and calculator"
            fill
            priority
            sizes="(max-width: 768px) 100vw, 650px"
            className="object-cover object-center"
          />
        </div>
      </div>
    </section>
  );
}
