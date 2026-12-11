"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { inputClass, selectClass } from "@/components/calculator/CalculatorShell";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

function Donut({ segments }: { segments: { label: string; value: number; color: string }[] }) {
  const total = segments.reduce((n, s) => n + s.value, 0);
  const R = 70;
  const C = 2 * Math.PI * R;
  let offset = 0;
  return (
    <svg viewBox="0 0 180 180" className="h-[168px] w-[168px] shrink-0" role="img" aria-label="Breakdown of gross pay into take-home pay, taxes and deductions">
      <circle cx="90" cy="90" r={R} fill="none" stroke="#e6eaf0" strokeWidth="26" />
      {segments.map((s) => {
        const frac = total > 0 ? s.value / total : 0;
        const dash = frac * C;
        const el = (
          <circle
            key={s.label}
            cx="90"
            cy="90"
            r={R}
            fill="none"
            stroke={s.color}
            strokeWidth="26"
            strokeDasharray={`${dash} ${C - dash}`}
            strokeDashoffset={-offset}
            transform="rotate(-90 90 90)"
          />
        );
        offset += dash;
        return el;
      })}
      <text x="90" y="86" textAnchor="middle" className="fill-[var(--ink)] text-[15px] font-bold">
        Take-home
      </text>
      <text x="90" y="104" textAnchor="middle" className="fill-[var(--muted)] text-[11px]">
        {total > 0 ? `${Math.round(((segments[0]?.value ?? 0) / total) * 100)}% of gross` : ""}
      </text>
    </svg>
  );
}

/**
 * Interactive paycheck breakdown for the homepage.
 * Same 2026 US engine as the full calculator — nothing is hard-coded.
 * Defaults ($85,000, biweekly, Single, 6% 401(k)) give $2,486.53 per paycheck.
 */
export function BreakdownWidget() {
  const [salary, setSalary] = useState("85000");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [k401Pct, setK401Pct] = useState("6");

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
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
      });
    } catch {
      return null;
    }
  }, [salary, freq, status, k401Pct]);

  const annual = (prefix: string) =>
    result?.lines.find((l) => l.label.startsWith(prefix))?.amountAnnual ?? 0;
  const taxesAnnual = result ? annual("Federal income tax") + annual("Social Security") + annual("Medicare") : 0;
  const deductionsAnnual = result ? annual("Pre-tax 401(k)") : 0;

  return (
    <div className="rounded-[14px] border border-[#e6eaf0] bg-white p-5 shadow-[0_1px_2px_rgba(15,21,36,.05),0_10px_28px_rgba(15,21,36,.05)] md:p-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <p className="inline-flex rounded-full bg-[#e4e9fd] px-3 py-1 text-[10px] font-black uppercase tracking-[.16em] text-[#4f46e5]">
            No login required · Try it now
          </p>
          <h2 className="mt-4 text-2xl font-bold tracking-tight md:text-3xl">Interactive Paycheck Breakdown</h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="bd-freq" className="mb-1.5 block text-sm font-semibold">
                Pay Frequency
              </label>
              <select id="bd-freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
                {FREQUENCIES.map((f) => (
                  <option key={f} value={f}>
                    {FREQUENCY_LABELS[f]}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="bd-salary" className="mb-1.5 block text-sm font-semibold">
                Annual Salary
              </label>
              <input id="bd-salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label htmlFor="bd-status" className="mb-1.5 block text-sm font-semibold">
                Filing Status
              </label>
              <select id="bd-status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                <option value="single">Single</option>
                <option value="married-joint">Married filing jointly</option>
                <option value="head-of-household">Head of household</option>
                <option value="married-separate">Married filing separately</option>
              </select>
            </div>
            <div>
              <label htmlFor="bd-401k" className="mb-1.5 block text-sm font-semibold">
                Pre-Tax Deductions — 401(k) (%)
              </label>
              <input id="bd-401k" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
            </div>
          </div>
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">
            A 401(k) lowers federal withholding wages but not Social Security or Medicare wages. Figures are 2026 estimates — verified against IRS Pub. 15-T and Rev. Proc. 2025-32.
          </p>
        </div>
        {result ? (
          <div aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated Take-Home Pay:</p>
            <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight">{formatUSD(result.netPerPeriod)}</p>
            <p className="mt-1 text-sm text-[var(--muted)]">
              per {FREQUENCY_LABELS[freq].toLowerCase()} · {formatUSD(result.netAnnual)} a year
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Donut
                segments={[
                  { label: "Take-home", value: result.netAnnual, color: "#4f46e5" },
                  { label: "Taxes", value: taxesAnnual, color: "#dc2626" },
                  { label: "Deductions", value: deductionsAnnual, color: "#d97706" },
                ]}
              />
              <dl className="min-w-[220px] flex-1 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#4f46e5]" aria-hidden="true" />Gross Pay</dt>
                  <dd className="font-semibold tabular-nums">{formatUSD(result.grossAnnual)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#dc2626]" aria-hidden="true" />Taxes</dt>
                  <dd className="font-semibold tabular-nums">−{formatUSD(taxesAnnual)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <dt className="flex items-center gap-2"><span className="h-3 w-3 rounded-full bg-[#d97706]" aria-hidden="true" />Deductions</dt>
                  <dd className="font-semibold tabular-nums">−{formatUSD(deductionsAnnual)}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-[var(--line)] pt-3">
                  <dt className="font-bold">Take-Home</dt>
                  <dd className="font-bold tabular-nums">{formatUSD(result.netAnnual)}</dd>
                </div>
              </dl>
            </div>
            <p className="mt-5 text-xs leading-5 text-[var(--muted)]">
              Federal withholding {formatUSD(result.annualWithholding)} a year · Annual federal liability (est.) {formatUSD(result.annualFederalLiability)} — withholding and liability are different numbers.
            </p>
          </div>
        ) : (
          <p role="alert" className="text-sm text-red-700">
            Enter a valid salary above $0 to see your breakdown.
          </p>
        )}
      </div>
    </div>
  );
}
