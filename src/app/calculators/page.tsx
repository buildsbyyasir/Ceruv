import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";
import { DIRECTORY_TOTAL } from "@/lib/directory-data";

export const metadata: Metadata = {
  title: "All Calculators — Paycheck, Hourly, Overtime, Bonus & More",
  description:
    "Every Ceruv calculator in one place: take-home paycheck (2026 federal tax), hourly pay, overtime, salary-to-hourly, pay raise and bonus, plus take-home pay calculators for 14 more countries — free, no sign-up.",
};

export default function CalculatorsIndex() {
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1240px] px-5 py-12 md:px-8">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--clay)]">Ceruv calculators</p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">All calculators</h1>
      <p className="mt-3 max-w-2xl text-lg leading-7 text-[var(--muted)]">
        {DIRECTORY_TOTAL} tools for the pay questions people actually ask. The US paycheck calculator uses the
        verified 2026 federal tax engine; every country calculator runs on its own verified 2026 engine, with the
        official sources listed on each page. The rest are gross-pay tools, and they say so.
      </p>
      <CalculatorDirectory />
      <p className="mt-12 max-w-3xl text-sm leading-7 text-[var(--muted)]">
        Country coverage: United States federal tax, Canada (federal + Ontario), the United Kingdom (PAYE 2026/27),
        Ireland (PAYE/USC/PRSI 2026), Australia (ATO annual liability, financial year 2025–26), Singapore (IRAS/CPF,
        Year of Assessment 2026), Germany (machine-PAP Lohnsteuer, calendar 2026), France (barème 2026, calendar
        2026), the Netherlands (Box 1, calendar 2026), Italy (IRPEF, calendar 2026), Spain (IRPF, calendar 2026 —
        five verified CCAA scales plus the reference scale), India (FY 2025–26, AY 2026–27), Japan (calendar 2026),
        Brazil (calendar 2026, CLT) and Mexico (calendar 2026, ISR Anexo 8). Every country is implemented —
        no estimate is shown for a country whose engine is pending rather than a fabricated one. Quebec is not
        supported yet. See the{" "}
        <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">
          methodology page
        </Link>
        .
      </p>
    </main>
  );
}
