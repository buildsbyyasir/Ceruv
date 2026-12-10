"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { ExportPanel } from "@/components/calculator/ExportPanel";
import { inputClass, selectClass } from "@/components/calculator/CalculatorShell";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];

/**
 * Download & export your calculation reports. The visitor enters the same
 * inputs as the hero calculator; the breakdown shown here is computed live
 * by the real 2026 US engine, and every export button downloads that exact
 * result — PNG, SVG, CSV, Print / Save as PDF, Share, Copy Link.
 */
export function ExportReportsSection() {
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

  const lines = result
    ? [
        { label: "Gross pay (annual)", value: formatUSD(result.grossAnnual) },
        { label: `Gross pay (per ${FREQUENCY_LABELS[freq].toLowerCase()})`, value: formatUSD(result.grossPerPeriod) },
        {
          label: "Federal income tax withheld (annual)",
          value: formatUSD(result.annualWithholding),
        },
        { label: "Annual federal liability", value: formatUSD(result.annualFederalLiability) },
        {
          label: "Social Security + Medicare (annual)",
          value: formatUSD(
            (result.lines.find((l) => l.label.startsWith("Social Security"))?.amountAnnual ?? 0) +
              (result.lines.find((l) => l.label.startsWith("Medicare (1.45%)"))?.amountAnnual ?? 0),
          ),
        },
        { label: "Take-home pay (annual)", value: formatUSD(result.netAnnual) },
        {
          label: `Take-home pay (per ${FREQUENCY_LABELS[freq].toLowerCase()})`,
          value: formatUSD(result.netPerPeriod),
        },
      ]
    : [];

  return (
    <div className="mx-auto grid max-w-[1020px] gap-8 md:grid-cols-2 md:items-start">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--brand-blue)]">
          Download &amp; export your reports
        </p>
        <h3 className="mt-3 text-2xl font-bold tracking-[-.03em]">Download &amp; Export Your Calculation Reports</h3>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          Save, print, or share your paycheck and tax breakdown as an itemized report — weekly, biweekly, or monthly.
          The numbers below are computed live from the same verified 2026 engine as the calculator above.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="export-salary" className="mb-1.5 block text-sm font-semibold">
              Annual salary
            </label>
            <input
              id="export-salary"
              inputMode="decimal"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="export-freq" className="mb-1.5 block text-sm font-semibold">
              Pay frequency
            </label>
            <select
              id="export-freq"
              value={freq}
              onChange={(e) => setFreq(e.target.value as Frequency)}
              className={selectClass}
            >
              {FREQUENCIES.map((f) => (
                <option key={f} value={f}>
                  {FREQUENCY_LABELS[f]}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="export-status" className="mb-1.5 block text-sm font-semibold">
              Filing status
            </label>
            <select
              id="export-status"
              value={status}
              onChange={(e) => setStatus(e.target.value as FilingStatus)}
              className={selectClass}
            >
              <option value="single">Single</option>
              <option value="married-joint">Married filing jointly</option>
              <option value="head-of-household">Head of household</option>
              <option value="married-separate">Married filing separately</option>
            </select>
          </div>
        </div>
        <ul className="mt-5 space-y-2 text-sm text-[var(--muted)]">
          <li>✓ Itemized federal &amp; FICA breakdown</li>
          <li>✓ Weekly, biweekly &amp; monthly views</li>
          <li>✓ Free — no account or sign-up required</li>
        </ul>
      </div>
      <div>
        {result ? (
          <ExportPanel
            title="Paycheck calculation — Ceruv"
            filename="ceruv-paycheck-calculation"
            lines={lines}
            url="https://ceruv.com/calculators/paycheck"
          />
        ) : (
          <p role="alert" className="rounded-3xl border border-[var(--line)] bg-white p-6 text-sm text-red-700">
            Enter a valid salary above $0 to see your calculation and export it.
          </p>
        )}
      </div>
    </div>
  );
}
