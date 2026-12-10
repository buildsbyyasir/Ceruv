"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { inputClass, selectClass } from "@/components/calculator/CalculatorShell";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/**
 * Compact live paycheck widget for the homepage hero.
 * Same 2026 US engine as the full calculator — nothing is hard-coded.
 * Defaults ($75,000, biweekly, Single) give $2,368.94 per paycheck.
 */
export function HeroPaycheckWidget() {
  const [salary, setSalary] = useState("75000");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");

  const result = useMemo(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "US",
        taxYear: 2026,
        filingStatus: status,
        annualGross,
        frequency: freq,
      });
    } catch {
      return null;
    }
  }, [salary, freq, status]);

  const line = (prefix: string) =>
    result?.lines.find((l) => l.label.startsWith(prefix));

  return (
    <div className="rounded-2xl border border-[#e6eaf0] bg-white p-5 shadow-[0_1px_2px_rgba(15,21,36,.05),0_16px_40px_rgba(15,21,36,.08)] md:p-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-lg font-bold tracking-tight">Paycheck Calculator</h2>
        <span className="rounded-full bg-[var(--mint)] px-3 py-1 text-[10px] font-black uppercase tracking-[.14em] text-[var(--green-deep)]">
          Free · Verified for 2026
        </span>
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="hero-salary" className="mb-1.5 block text-sm font-semibold">
            Gross Pay
          </label>
          <input id="hero-salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
        </div>
        <div>
          <label htmlFor="hero-freq" className="mb-1.5 block text-sm font-semibold">
            Pay Frequency
          </label>
          <select id="hero-freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
            {FREQUENCIES.map((f) => (
              <option key={f} value={f}>
                {FREQUENCY_LABELS[f]}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="hero-status" className="mb-1.5 block text-sm font-semibold">
            Filing Status
          </label>
          <select id="hero-status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
            <option value="single">Single</option>
            <option value="married-joint">Married filing jointly</option>
            <option value="head-of-household">Head of household</option>
            <option value="married-separate">Married filing separately</option>
          </select>
        </div>
      </div>
      {result ? (
        <div aria-live="polite" className="mt-5">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">Gross Pay</dt>
              <dd className="font-semibold tabular-nums">{formatUSD(result.grossPerPeriod)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">Federal Income Tax</dt>
              <dd className="font-semibold tabular-nums text-red-700">−{formatUSD(line("Federal income tax")?.amountPerPeriod ?? 0)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">Social Security</dt>
              <dd className="font-semibold tabular-nums text-red-700">−{formatUSD(line("Social Security")?.amountPerPeriod ?? 0)}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-[var(--muted)]">Medicare</dt>
              <dd className="font-semibold tabular-nums text-red-700">−{formatUSD(line("Medicare")?.amountPerPeriod ?? 0)}</dd>
            </div>
          </dl>
          <div className="mt-4 rounded-2xl bg-gradient-to-r from-[var(--brand-blue)] to-[var(--brand-purple)] p-5 text-white">
            <p className="text-xs font-semibold uppercase tracking-[.14em] text-white/75">Take-Home Pay</p>
            <p className="mt-1 text-3xl font-bold tabular-nums">{formatUSD(result.netPerPeriod)}</p>
            <p className="mt-1 text-sm text-white/80">
              per {FREQUENCY_LABELS[freq].toLowerCase()} · {formatUSD(result.netAnnual)} a year
            </p>
            <p className="mt-2 text-xs leading-5 text-white/70">
              Federal estimate only — state tax is included on the state calculator pages for CA, NC, SC, IN, OH, VA, MI, MD, MO and OK.
            </p>
          </div>
          <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
            2026 rules · IRS Pub. 15-T · Dataset {result.datasetVersion}.{" "}
            <Link href="/calculators/paycheck" className="font-semibold text-[var(--ink)] underline underline-offset-2">
              Open the full calculator
            </Link>{" "}
            for 401(k), W-4 and state options.
          </p>
        </div>
      ) : (
        <p role="alert" className="mt-5 text-sm text-red-700">
          Enter a valid salary above $0 to see your estimated take-home pay.
        </p>
      )}
    </div>
  );
}
