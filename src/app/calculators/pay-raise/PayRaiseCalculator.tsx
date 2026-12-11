"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import {
  CalculatorShell,
  Field,
  GradientBanner,
  cardClass,
  cardTitleClass,
  columnTitleClass,
  inputClass,
  primaryButtonClass,
  scrollToResults,
  secondaryButtonClass,
  selectClass,
} from "@/components/calculator/CalculatorShell";
import { ExportPanel } from "@/components/calculator/ExportPanel";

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

  const resetForm = () => {
    setCurrent("60000");
    setMode("percent");
    setRaisePct("5");
    setNewSalary("63000");
    setFreq("biweekly");
    setStatus("single");
  };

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

  const exportLines =
    out && out.curNet && out.nextNet
      ? [
          { label: "Current annual salary", value: formatUSD(out.cur) },
          { label: "New annual salary", value: formatUSD(out.next) },
          { label: "Raise", value: `${out.pct.toFixed(2)}% (${formatUSD(out.increase)} / year)` },
          { label: "Gross increase / paycheck", value: formatUSD(out.increase / out.nextNet.periodsPerYear) },
          { label: "Take-home / paycheck, before", value: formatUSD(out.curNet.netPerPeriod) },
          { label: "Take-home / paycheck, after", value: formatUSD(out.nextNet.netPerPeriod) },
          { label: "Take-home increase / paycheck", value: formatUSD(out.nextNet.netPerPeriod - out.curNet.netPerPeriod) },
          { label: "Annual take-home, before", value: formatUSD(out.curNet.netAnnual) },
          { label: "Annual take-home, after", value: formatUSD(out.nextNet.netAnnual) },
          { label: "Annual take-home increase", value: formatUSD(out.nextNet.netAnnual - out.curNet.netAnnual) },
        ]
      : [];

  return (
    <CalculatorShell
      title="Pay raise calculator"
      heading="Pay Raise Calculator"
      intro="See what a raise is actually worth — in gross pay and in estimated take-home pay per paycheck — before you accept, ask, or compare offers."
      breadcrumb="Pay raise"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Your Raise</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Pay raise inputs">
            <h3 className={cardTitleClass}>Enter Your Current Pay &amp; Raise</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate Your Raise
              </button>
              <button type="button" className={secondaryButtonClass} onClick={resetForm}>
                Reset Form
              </button>
            </div>
          </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {out && out.curNet && out.nextNet ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>Your New Salary</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {FREQUENCY_LABELS[freq].toLowerCase()}</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label={`New annual salary · ${out.pct.toFixed(2)}% raise`}
                  value={formatUSD(out.next)}
                  stats={[
                    { label: "Gross increase / year", value: formatUSD(out.increase) },
                    { label: "Gross increase / paycheck", value: formatUSD(out.increase / out.nextNet.periodsPerYear) },
                    { label: "Take-home / paycheck, before", value: formatUSD(out.curNet.netPerPeriod) },
                    { label: "Take-home / paycheck, after", value: formatUSD(out.nextNet.netPerPeriod) },
                  ]}
                  footnote={`Estimated take-home increase: ${formatUSD(out.nextNet.netPerPeriod - out.curNet.netPerPeriod)} per paycheck, ${formatUSD(out.nextNet.netAnnual - out.curNet.netAnnual)} a year. The take-home increase is smaller than the gross increase because the extra pay is taxed — a raise that crosses into a higher bracket is taxed at the higher rate only on the part above the threshold.`}
                />
              </div>
              <dl className="mt-5 divide-y divide-[#e6eaf0] text-sm">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Current annual salary</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.cur)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">New annual salary</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.next)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Gross increase / year</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.increase)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Take-home increase / paycheck (est.)</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.netPerPeriod - out.curNet.netPerPeriod)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-[#0f1524] py-3">
                  <dt className="font-bold text-[#0f1524]">Annual take-home, after (est.)</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.netAnnual)}</dd>
                </div>
              </dl>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Pay Raise Calculator"
                  filename="ceruv-pay-raise"
                  lines={exportLines}
                  url="https://ceruv.com/calculators/pay-raise"
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid current salary and raise to see the result.</p>
          )}
        </div>
      </div>

      {out && out.curNet && out.nextNet && (
        <>
          <div className={`mt-6 overflow-x-auto ${cardClass}`}>
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead><tr className="border-b border-[#e6eaf0] bg-[#f4f6fa] text-xs uppercase tracking-wider text-[#4b5563]">
                <th scope="col" className="px-5 py-3 font-semibold">Per {FREQUENCY_LABELS[freq].toLowerCase()}</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Before</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">After</th>
                <th scope="col" className="px-5 py-3 text-right font-semibold">Change</th>
              </tr></thead>
              <tbody>
                <tr className="border-b border-[#e6eaf0]"><td className="px-5 py-3 font-semibold text-[#0f1524]">Gross</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.curNet.grossPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.grossPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.grossPerPeriod - out.curNet.grossPerPeriod)}</td></tr>
                <tr className="border-b border-[#e6eaf0]"><td className="px-5 py-3 font-semibold text-[#0f1524]">Take-home (est.)</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.curNet.netPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.netPerPeriod)}</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.netPerPeriod - out.curNet.netPerPeriod)}</td></tr>
                <tr className="bg-[#e4e9fd] font-bold"><td className="px-5 py-3 text-[#0f1524]">Annual take-home (est.)</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.curNet.netAnnual)}</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.netAnnual)}</td><td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{formatUSD(out.nextNet.netAnnual - out.curNet.netAnnual)}</td></tr>
              </tbody>
            </table>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#4b5563]">Take-home estimates use the 2026 US federal engine (Pub. 15-T withholding, Social Security to $184,500, Medicare). State tax, benefits and other deductions are not included. A raise can also change benefit eligibility and tax credits — check those separately before deciding.</p>
        </>
      )}

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">How much of my raise will I actually take home?</h3><p>Less than the gross raise, because the extra pay is taxed. This calculator shows both: the gross increase and the estimated take-home increase per paycheck and per year, using 2026 federal withholding (Pub. 15-T), Social Security and Medicare. State tax, benefits and other deductions are not included, so your actual take-home will differ.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does a raise push me into a higher tax bracket?</h3><p>Only the part of your income above a bracket threshold is taxed at the higher rate — your whole salary is never taxed at the top rate. Federal income tax uses progressive brackets, so a raise that crosses a threshold raises the tax only on the income above that threshold.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is the take-home figure exact?</h3><p>No — it is an estimate. It uses the 2026 US federal engine (Pub. 15-T withholding, Social Security up to the $184,500 wage base, Medicare 1.45%). Your actual withholding depends on your full W-4, your year-to-date pay, and any state or local tax, which this calculator does not include.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Should I enter my raise as a percentage or as a new salary?</h3><p>Either — both give the same result when they describe the same raise. Use the percentage if your offer is “5% more”, or the new salary if you already know the exact number. The calculator compares your current salary with the new one either way.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
