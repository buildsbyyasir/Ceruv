import type { Metadata } from "next";
import Link from "next/link";
import { CalculatorDirectory } from "@/components/CalculatorDirectory";
import { getCountry } from "@/lib/geo-server";

export async function generateMetadata(): Promise<Metadata> {
  const { info: country } = await getCountry();
  return {
    title:
      country.code === "US"
        ? "All Calculators — Paycheck, Hourly, Overtime, Bonus & More"
        : `${country.name} Calculators — Take-Home Pay 2026`,
    description:
      country.code === "US"
        ? "Every Ceruv calculator in one place: take-home paycheck (2026 federal tax), hourly pay, overtime, salary-to-hourly, pay raise and bonus — free, no sign-up."
        : `Your ${country.name.toLowerCase()} take-home pay calculator, built on verified 2026 tax rules — free, no sign-up.`,
    alternates: { canonical: "https://ceruv.com/calculators" },
  };
}

export default async function CalculatorsIndex() {
  const { info: country, isFallback } = await getCountry();
  const isUS = country.code === "US";
  return (
    <main className="mx-auto min-h-[70vh] max-w-[1240px] bg-white px-5 py-12 md:px-8">
      <p className="text-xs font-bold uppercase tracking-widest text-[var(--clay)]">
        {isUS ? "Ceruv calculators" : `${country.name} · Ceruv calculators`}
      </p>
      <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
        {isUS ? "All calculators" : `${country.name} calculators`}
      </h1>
      <p className="mt-3 max-w-2xl text-lg leading-7 text-[var(--muted)]">
        {isUS
          ? "Tools for the pay questions people actually ask. The US paycheck calculator uses the verified 2026 federal tax engine; the rest are gross-pay tools, and they say so."
          : `Your take-home pay calculator for ${country.name}, built on its own verified 2026 engine, with the official sources listed on the calculator page.`}
      </p>
      {isFallback && (
        <p className="mt-5 max-w-2xl rounded-2xl border border-[var(--line)] bg-[#fafaf7] p-4 text-sm leading-6 text-[var(--ink-soft)]">
          We couldn&apos;t detect your location, so we&apos;re showing the United States calculators as the default.
          Pick your country from the menu above to switch.
        </p>
      )}
      <CalculatorDirectory countryCode={country.code} />
      <p className="mt-12 max-w-3xl text-sm leading-7 text-[var(--muted)]">
        Every result is an estimate from verified 2026 rules — never a guess. See the{" "}
        <Link href="/methodology" className="font-semibold text-[var(--ink)] underline underline-offset-2">
          methodology page
        </Link>{" "}
        for sources and limitations.
      </p>
    </main>
  );
}
