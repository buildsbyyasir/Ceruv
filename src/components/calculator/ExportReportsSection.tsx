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
 * inputs as the hero calculator; the preview and the breakdown are computed
 * live by the real 2026 US engine, and every export button downloads that
 * exact result — PDF, PNG, JPG, SVG, CSV, Print / Save as PDF, Share,
 * Copy Link.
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
    <div className="mx-auto grid max-w-[1020px] gap-10 md:grid-cols-2 md:items-center">
      {/* Live report preview — the document your buttons download. */}
      <div
        aria-label="Report preview"
        className="rounded-[14px] border border-[#e6eaf0] bg-white p-6 shadow-[0_1px_2px_rgba(15,21,36,.05),0_16px_40px_rgba(15,21,36,.08)]"
      >
        <p className="text-sm font-black tracking-tight text-[var(--green-deep)]">Ceruv</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[.14em] text-[var(--muted)]">
          Paycheck calculation — 2026
        </p>
        {result ? (
          <>
            <dl className="mt-5 divide-y divide-[var(--line)]">
              {lines.map((line) => (
                <div key={line.label} className="flex flex-wrap items-baseline justify-between gap-2 py-2.5">
                  <dt className="text-xs font-semibold text-[var(--muted)]">{line.label}</dt>
                  <dd className="text-sm font-bold tabular-nums">{line.value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 flex h-2 overflow-hidden rounded-full bg-[#eef2f7]" aria-hidden="true">
              <div
                className="bg-[var(--brand-blue)]"
                style={{ width: `${Math.min(100, (result.netAnnual / result.grossAnnual) * 100)}%` }}
              />
              <div
                className="bg-[#f59e0b]"
                style={{ width: `${Math.min(100, ((result.grossAnnual - result.netAnnual) / result.grossAnnual) * 100)}%` }}
              />
            </div>
            <p className="mt-3 text-xs leading-5 text-[var(--muted)]">
              Take-home {formatUSD(result.netAnnual)} of {formatUSD(result.grossAnnual)} gross ·{" "}
              {formatUSD(result.netPerPeriod)} per {FREQUENCY_LABELS[freq].toLowerCase()}
            </p>
          </>
        ) : (
          <p role="alert" className="mt-5 text-sm text-red-700">
            Enter a valid salary above $0 to see your calculation and export it.
          </p>
        )}
      </div>

      <div>
        <p className="text-[10px] font-black uppercase tracking-[.22em] text-[var(--brand-blue)]">
          Print, download &amp; export report
        </p>
        <h3 className="mt-3 text-2xl font-bold tracking-[-.03em] md:text-3xl">
          Download &amp; Export Your Calculation Reports
        </h3>
        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
          Save, print, or share your paycheck and tax breakdowns as an official PDF summary or Excel sheet.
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
          <li>✓ Complete itemized tax &amp; deduction breakdown</li>
          <li>✓ Monthly, bi-weekly &amp; annual comparison</li>
          <li>✓ 100% Free - No email or sign-up required</li>
        </ul>
        {result ? (
          <ExportPanel
            title="Paycheck calculation — Ceruv"
            filename="ceruv-paycheck-calculation"
            lines={lines}
            url="https://ceruv.com/calculators/paycheck"
            hideLines
          />
        ) : (
          <p role="alert" className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 text-sm text-red-700">
            Enter a valid salary above $0 to see your calculation and export it.
          </p>
        )}
      </div>
    </div>
  );
}
