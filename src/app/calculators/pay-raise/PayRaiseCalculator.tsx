"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function PayRaiseCalculator() {
  const [current, setCurrent] = useState("60000");
  const [mode, setMode] = useState<"percent" | "new-salary">("percent");
  const [raisePct, setRaisePct] = useState("5");
  const [newSalary, setNewSalary] = useState("63000");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");

  const out = useMemo(() => {
    const cur = num(current);
    if (current.trim() === "" || cur <= 0) return null;
    const next = mode === "percent" ? cur * (1 + num(raisePct) / 100) : num(newSalary);
    if (next <= 0) return null;
    const net = (annual: number) => {
      try {
        return calculatePaycheck({ countryCode: "US", taxYear: 2026, filingStatus: status, annualGross: annual, frequency: freq });
      } catch {
        return null;
      }
    };
    const curNet = net(cur);
    const nextNet = net(next);
    return { cur, next, increase: next - cur, pct: ((next - cur) / cur) * 100, curNet, nextNet };
  }, [current, mode, raisePct, newSalary, freq, status]);

  return (
    <CalculatorShell
      title="Pay raise calculator"
      intro="See what a raise is actually worth — in gross pay and in estimated take-home pay per paycheck — before you accept, ask, or compare offers."
      breadcrumb="Pay raise"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Pay raise inputs">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Current annual salary (USD)" htmlFor="cur">
            <input id="cur" inputMode="decimal" value={current} onChange={(e) => setCurrent(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Raise as" htmlFor="mode">
            <select id="mode" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} className={selectClass}>
              <option value="percent">Percentage (%)</option>
              <option value="new-salary">New salary (USD)</option>
            </select>
          </Field>
          {mode === "percent" ? (
            <Field label="Raise (%)" htmlFor="pct">
              <input id="pct" inputMode="decimal" value={raisePct} onChange={(e) => setRaisePct(e.target.value)} className={inputClass} />
            </Field>
          ) : (
            <Field label="New annual salary (USD)" htmlFor="new">
              <input id="new" inputMode="decimal" value={newSalary} onChange={(e) => setNewSalary(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Pay frequency" htmlFor="freq">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              <option value="weekly">Weekly</option>
              <option value="biweekly">Every 2 weeks</option>
              <option value="semimonthly">Twice a month</option>
              <option value="monthly">Monthly</option>
            </select>
          </Field>
          <Field label="Filing status (for the take-home estimate)" htmlFor="status">
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
              <option value="single">Single</option>
              <option value="married-joint">Married filing jointly</option>
              <option value="head-of-household">Head of household</option>
              <option value="married-separate">Married filing separately</option>
            </select>
          </Field>
        </div>
      </section>

      {out && out.curNet && out.nextNet ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">New annual salary · {out.pct.toFixed(2)}% raise</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(out.next)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross increase / year</p><p className="mt-1 font-bold">{formatUSD(out.increase)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Gross increase / paycheck</p><p className="mt-1 font-bold">{formatUSD(out.increase / out.nextNet.periodsPerYear)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home / paycheck, before</p><p className="mt-1 font-bold">{formatUSD(out.curNet.netPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home / paycheck, after</p><p className="mt-1 font-bold">{formatUSD(out.nextNet.netPerPeriod)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Estimated take-home increase: {formatUSD(out.nextNet.netPerPeriod - out.curNet.netPerPeriod)} per paycheck, {formatUSD(out.nextNet.netAnnual - out.curNet.netAnnual)} a year. The take-home increase is smaller than the gross increase because the extra pay is taxed — a raise that crosses into a higher bracket is taxed at the higher rate only on the part above the threshold.
            </p>
          </section>
          <div className="mt-6 overflow-x-auto rounded-2xl border border-[var(--line)] bg-white">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead><tr className="border-b border-[var(--line)] text-xs uppercase tracking-wider text-[var(--muted)]">
                <th scope="col" className="px-5 py-3 font-semibold">Per {FREQUENCY_LABELS[freq].toLowerCase()}</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Before</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">After</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Change</th>
              </tr></thead>
              <tbody>
                <tr className="border-b border-[var(--line)]"><td className="px-5 py-3 font-semibold">Gross</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.curNet.grossPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.nextNet.grossPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.nextNet.grossPerPeriod - out.curNet.grossPerPeriod)}</td></tr>
                <tr className="border-b border-[var(--line)]"><td className="px-5 py-3 font-semibold">Take-home (est.)</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.curNet.netPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.nextNet.netPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.nextNet.netPerPeriod - out.curNet.netPerPeriod)}</td></tr>
                <tr className="bg-[var(--mint)] font-bold"><td className="px-5 py-3">Annual take-home (est.)</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.curNet.netAnnual)}</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.nextNet.netAnnual)}</td><td className="px-5 py-3 text-right tabular-nums">{formatUSD(out.nextNet.netAnnual - out.curNet.netAnnual)}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">Take-home estimates use the 2026 US federal engine (Pub. 15-T withholding, Social Security to $184,500, Medicare). State tax, benefits and other deductions are not included. A raise can also change benefit eligibility and tax credits — check those separately before deciding.</p>
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid current salary and raise to see the result.</p>
      )}
    </CalculatorShell>
  );
}
