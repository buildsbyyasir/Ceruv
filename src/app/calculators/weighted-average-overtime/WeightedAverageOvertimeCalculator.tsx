"use client";

import { useMemo, useState } from "react";
import { formatUSD, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { weightedAverageOvertime, overtimeTakeHome } from "@/lib/tax/us-overtime";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

interface JobLine {
  label: string;
  hours: string;
  rate: string;
}

export default function WeightedAverageOvertimeCalculator() {
  const [lines, setLines] = useState<JobLine[]>([
    { label: "Warehouse", hours: "30", rate: "20" },
    { label: "Retail floor", hours: "18", rate: "15" },
  ]);
  const [nonexempt, setNonexempt] = useState(true);
  const [frequency, setFrequency] = useState<Frequency>("weekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [step2, setStep2] = useState(false);
  const [step3, setStep3] = useState("0");
  const [step4a, setStep4a] = useState("0");
  const [step4b, setStep4b] = useState("0");
  const [step4c, setStep4c] = useState("0");
  const [showTakeHome, setShowTakeHome] = useState(true);

  const setLine = (i: number, patch: Partial<JobLine>) =>
    setLines((ls) => ls.map((l, j) => (j === i ? { ...l, ...patch } : l)));

  const out = useMemo(() => {
    const parsed = lines.map((l, i) => ({
      label: l.label.trim() === "" ? `Job ${i + 1}` : l.label.trim(),
      hours: num(l.hours),
      rate: num(l.rate),
    }));
    const complete = parsed.filter((l) => l.hours > 0 && l.rate > 0);
    if (complete.length < 2) return { error: "Enter hours and a rate for at least two jobs to see your blended rate.", result: null, takeHome: null };
    const totalHours = parsed.reduce((s, l) => s + l.hours, 0);
    if (totalHours > 168) return { error: "A workweek is 168 hours. Check your hours.", result: null, takeHome: null };
    try {
      const result = weightedAverageOvertime(parsed);
      const takeHome = showTakeHome
        ? overtimeTakeHome({
            grossPeriod: result.gross,
            frequency,
            status,
            step2Checked: step2,
            step3CreditsAnnual: num(step3),
            step4aOtherIncomeAnnual: num(step4a),
            step4bDeductionsAnnual: num(step4b),
            step4cExtraPerPeriod: num(step4c),
          })
        : null;
      return { error: null, result, takeHome };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check your hours and rates.", result: null, takeHome: null };
    }
  }, [lines, frequency, status, step2, step3, step4a, step4b, step4c, showTakeHome]);

  const result = out.result;
  const takeHome = out.takeHome;
  // Pub. 15-T rounds withheld tax to the nearest whole dollar; the cent
  // figure is shown in the workings. Net below uses the rounded figure.
  const withholdingRounded = takeHome ? Math.round(takeHome.federalWithholding) : 0;
  const netRounded = takeHome && result ? Math.round((result.gross - withholdingRounded - takeHome.ficaTotal) * 100) / 100 : 0;
  const belowMinWage = lines.some((l) => num(l.hours) > 0 && num(l.rate) > 0 && num(l.rate) < 7.25);

  const exportLines = result
    ? [
        { label: "Weighted-average regular rate", value: `${formatUSD(result.regularRateDisplay)}/hr (unrounded ${result.regularRate.toFixed(4)}/hr)` },
        { label: "Total straight-time earnings", value: formatUSD(result.straightTotal) },
        { label: "Total hours", value: `${result.totalHours.toFixed(2)} hrs` },
        { label: "Overtime hours", value: `${result.overtimeHours.toFixed(2)} hrs` },
        { label: "Overtime premium (0.5×)", value: formatUSD(result.premium) },
        { label: "Gross pay for the week", value: formatUSD(result.gross) },
        ...(takeHome
          ? [
              { label: "Federal withholding (estimate, Pub. 15-T)", value: formatUSD(withholdingRounded) },
              { label: "Social Security (6.2%)", value: formatUSD(takeHome.socialSecurity) },
              { label: "Medicare (1.45%)", value: formatUSD(takeHome.medicare) },
              { label: "Take-home pay (estimate)", value: formatUSD(netRounded) },
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorShell
      title="Weighted Average Overtime Calculator"
      intro="Worked two different rates this week? Your overtime isn't paid at either rate — it's paid on the weighted average of both. Enter each job and its hours to see your blended regular rate, your overtime premium, and your week's gross pay."
      breadcrumb="Weighted average overtime"
      related={[
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Jobs and rates">
        <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Each job / rate this week</h2>
        <div className="mt-4 space-y-4">
          {lines.map((l, i) => (
            <div key={i} className="grid gap-4 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end">
              <Field label={`Job ${i + 1} label`} htmlFor={`label-${i}`}>
                <input id={`label-${i}`} value={l.label} onChange={(e) => setLine(i, { label: e.target.value })} className={inputClass} placeholder={`Job ${i + 1}`} />
              </Field>
              <Field label="Hours this week" htmlFor={`hours-${i}`}>
                <input id={`hours-${i}`} inputMode="decimal" value={l.hours} onChange={(e) => setLine(i, { hours: e.target.value })} className={inputClass} placeholder="e.g. 30" />
              </Field>
              <Field label="Hourly rate (USD)" htmlFor={`rate-${i}`}>
                <input id={`rate-${i}`} inputMode="decimal" value={l.rate} onChange={(e) => setLine(i, { rate: e.target.value })} className={inputClass} placeholder="e.g. 20.00" />
              </Field>
              <button
                type="button"
                onClick={() => setLines((ls) => ls.filter((_, j) => j !== i))}
                disabled={lines.length <= 2}
                className="rounded-xl border border-[var(--line)] px-3 py-3 text-sm font-semibold disabled:opacity-40"
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setLines((ls) => [...ls, { label: "", hours: "", rate: "" }])}
            disabled={lines.length >= 6}
            className="rounded-full border border-[var(--ink)] px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            + Add another job / rate
          </button>
        </div>
        {belowMinWage && (
          <p role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
            A rate below the federal minimum wage of $7.25/hour is entered. The calculation still runs on the numbers you entered.
          </p>
        )}
        <label className="mt-6 flex items-start gap-3 text-sm font-semibold">
          <input type="checkbox" checked={nonexempt} onChange={(e) => setNonexempt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
          <span>I am a nonexempt employee (FLSA overtime applies to me)
            <span className="block text-xs font-normal text-[var(--muted)]">FLSA overtime applies only to nonexempt employees. Exempt employees get no FLSA overtime, so this blended rate does not apply to them.</span>
          </span>
        </label>
        {!nonexempt && (
          <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm">
            You said you may be exempt. The figures below are calculated as if FLSA overtime applies — if you are exempt, you are not owed FLSA overtime.
          </p>
        )}
      </section>

      <section className="mt-6 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Take-home settings">
        <h2 className="text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Take-home estimate (optional)</h2>
        <label className="mt-4 flex items-start gap-3 text-sm font-semibold">
          <input type="checkbox" checked={showTakeHome} onChange={(e) => setShowTakeHome(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
          <span>Show take-home estimate <span className="block text-xs font-normal text-[var(--muted)]">Federal withholding (IRS Pub. 15-T, 2026) + FICA. Federal only — state and local tax not included.</span></span>
        </label>
        {showTakeHome && (
          <div className="mt-4 grid gap-5 sm:grid-cols-3">
            <Field label="Pay frequency" htmlFor="freq">
              <select id="freq" value={frequency} onChange={(e) => setFrequency(e.target.value as Frequency)} className={selectClass}>
                <option value="weekly">Weekly</option>
                <option value="biweekly">Biweekly</option>
                <option value="semimonthly">Semimonthly</option>
                <option value="monthly">Monthly</option>
              </select>
            </Field>
            <Field label="Filing status (W-4 Step 1)" htmlFor="status">
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                <option value="single">Single / Married filing separately</option>
                <option value="married-joint">Married filing jointly</option>
                <option value="head-of-household">Head of household</option>
                <option value="married-separate">Married filing separately</option>
              </select>
            </Field>
            <Field label="Step 3 credits, annual (USD)" htmlFor="step3">
              <input id="step3" inputMode="decimal" value={step3} onChange={(e) => setStep3(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Step 4(a) other income, annual (USD)" htmlFor="step4a">
              <input id="step4a" inputMode="decimal" value={step4a} onChange={(e) => setStep4a(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Step 4(b) deductions, annual (USD)" htmlFor="step4b">
              <input id="step4b" inputMode="decimal" value={step4b} onChange={(e) => setStep4b(e.target.value)} className={inputClass} />
            </Field>
            <Field label="Step 4(c) extra withholding / period (USD)" htmlFor="step4c">
              <input id="step4c" inputMode="decimal" value={step4c} onChange={(e) => setStep4c(e.target.value)} className={inputClass} />
            </Field>
          </div>
        )}
        {showTakeHome && (
          <label className="mt-4 flex items-start gap-3 text-sm font-semibold">
            <input type="checkbox" checked={step2} onChange={(e) => setStep2(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
            <span>W-4 Step 2 box checked (two jobs / spouse works) <span className="block text-xs font-normal text-[var(--muted)]">Uses the Step 2 checkbox Percentage Method table (Pub. 15-T 2026).</span></span>
          </label>
        )}
        {showTakeHome && frequency !== "weekly" && (
          <p className="mt-4 text-sm text-[var(--muted)]">Overtime is always figured one workweek at a time. If this paycheck covers two weeks, run each week separately.</p>
        )}
      </section>

      {out.error ? (
        <p role="alert" className="mt-6 text-sm text-red-700">{out.error}</p>
      ) : result ? (
        <>
          <section className="mt-8 rounded-3xl bg-[var(--ink)] p-6 text-white md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-white/60">Gross pay · this week</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(result.gross)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-white/50">Blended regular rate</p><p className="mt-1 font-bold">{formatUSD(result.regularRateDisplay)}/hr</p><p className="text-xs text-white/50">unrounded {result.regularRate.toFixed(4)}/hr — used for the premium</p></div>
              <div><p className="text-xs text-white/50">Straight-time earnings</p><p className="mt-1 font-bold">{formatUSD(result.straightTotal)}</p></div>
              <div><p className="text-xs text-white/50">Overtime hours</p><p className="mt-1 font-bold">{result.overtimeHours.toFixed(2)} hrs</p></div>
              <div><p className="text-xs text-white/50">Overtime premium (0.5×)</p><p className="mt-1 font-bold">{formatUSD(result.premium)}</p></div>
            </div>
          </section>

          <section className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-5 text-sm leading-6" aria-label="Comparison with wrong methods">
            <p className="font-bold">What each wrong method would have given — not the FLSA method</p>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[420px] text-left">
                <thead><tr className="text-xs uppercase tracking-wider text-[var(--muted)]"><th className="py-2 pr-3">Method</th><th className="py-2 pr-3 text-right">Rate</th><th className="py-2 pr-3 text-right">Premium</th><th className="py-2 text-right">Total</th></tr></thead>
                <tbody>
                  <tr className="border-t border-[var(--line)]"><td className="py-2 pr-3 font-semibold">Weighted average (correct)</td><td className="py-2 pr-3 text-right">{formatUSD(result.regularRateDisplay)}/hr</td><td className="py-2 pr-3 text-right">{formatUSD(result.premium)}</td><td className="py-2 text-right font-bold">{formatUSD(result.gross)}</td></tr>
                  <tr className="border-t border-[var(--line)]"><td className="py-2 pr-3">At the highest rate</td><td className="py-2 pr-3 text-right">{formatUSD(result.comparison.highest.rate)}/hr</td><td className="py-2 pr-3 text-right">{formatUSD(result.comparison.highest.premium)}</td><td className="py-2 text-right">{formatUSD(result.comparison.highest.total)}</td></tr>
                  <tr className="border-t border-[var(--line)]"><td className="py-2 pr-3">At the lowest rate</td><td className="py-2 pr-3 text-right">{formatUSD(result.comparison.lowest.rate)}/hr</td><td className="py-2 pr-3 text-right">{formatUSD(result.comparison.lowest.premium)}</td><td className="py-2 text-right">{formatUSD(result.comparison.lowest.total)}</td></tr>
                  <tr className="border-t border-[var(--line)]"><td className="py-2 pr-3">Simple average of the rates</td><td className="py-2 pr-3 text-right">{formatUSD(result.comparison.simpleAverage.rate)}/hr</td><td className="py-2 pr-3 text-right">{formatUSD(result.comparison.simpleAverage.premium)}</td><td className="py-2 text-right">{formatUSD(result.comparison.simpleAverage.total)}</td></tr>
                </tbody>
              </table>
            </div>
            <p className="mt-2 text-xs text-[var(--muted)]">Each wrong method is shown so you can see the difference. Paying all overtime at the higher rate overpays; at the lower rate underpays.</p>
          </section>

          {takeHome && (
            <section className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-5 text-sm leading-6" aria-label="Take-home estimate">
              <p className="font-bold">Take-home estimate <span className="font-normal text-[var(--muted)]">— federal only, state and local tax not included</span></p>
              <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-4">
                <div><p className="text-xs text-[var(--muted)]">Federal withholding (Pub. 15-T)</p><p className="mt-1 font-bold">{formatUSD(withholdingRounded)}</p><p className="text-xs text-[var(--muted)]">unrounded {formatUSD(takeHome.federalWithholding)}</p></div>
                <div><p className="text-xs text-[var(--muted)]">Social Security (6.2%)</p><p className="mt-1 font-bold">{formatUSD(takeHome.socialSecurity)}</p></div>
                <div><p className="text-xs text-[var(--muted)]">Medicare (1.45%)</p><p className="mt-1 font-bold">{formatUSD(takeHome.medicare)}</p></div>
                <div><p className="text-xs text-[var(--muted)]">Net pay (estimate)</p><p className="mt-1 font-bold">{formatUSD(netRounded)}</p></div>
              </div>
              <p className="mt-3 text-xs text-[var(--muted)]">Withholding is a per-paycheck estimate from Pub. 15-T Worksheet 1A — it is NOT your annual tax liability. Social Security is applied to this week&apos;s gross only; the calculator does not know your year-to-date pay, so the $184,500 wage base is not applied here. The Additional Medicare Tax (0.9%) is not applied. The qualified-overtime deduction (up to $12,500 / $25,000 joint, tax years 2025–2028) is NOT subtracted from gross or withholding — it is an annual return deduction, and reaches withholding only through your own W-4 Step 4(b) entry.</p>
            </section>
          )}

          <details className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-5 text-sm leading-6" open>
            <summary className="cursor-pointer font-bold">Show the workings</summary>
            <ul className="mt-3 list-disc space-y-1 pl-5">
              {result.lines.map((l, i) => (
                <li key={i}>{l.label}: {l.hours.toFixed(2)} hrs × {formatUSD(l.rate)} = {formatUSD(l.straightPay)}</li>
              ))}
              <li>Total straight-time earnings: {formatUSD(result.straightTotal)}; total hours: {result.totalHours.toFixed(2)} hrs.</li>
              <li>Weighted-average regular rate: {formatUSD(result.straightTotal)} ÷ {result.totalHours.toFixed(2)} = {formatUSD(result.regularRateDisplay)}/hr (unrounded {result.regularRate.toFixed(4)}/hr).</li>
              <li>Overtime premium: 0.5 × {result.regularRate.toFixed(4)} × {result.overtimeHours.toFixed(2)} hrs = {formatUSD(result.premium)}.</li>
              <li>Gross pay: {formatUSD(result.straightTotal)} + {formatUSD(result.premium)} = {formatUSD(result.gross)}.</li>
              {takeHome && (
                <>
                  <li>Annualised wages: {formatUSD(result.gross)} × {frequency === "weekly" ? 52 : frequency === "biweekly" ? 26 : frequency === "semimonthly" ? 24 : 12} = {formatUSD(takeHome.annualisedGross)}; adjusted annual wage (Worksheet 1A): {formatUSD(takeHome.adjustedAnnualWage)}.</li>
                  <li>Federal withholding: {formatUSD(takeHome.annualFederalWithholding)} a year ÷ periods = {formatUSD(takeHome.federalWithholding)} (rounded to {formatUSD(withholdingRounded)} per Pub. 15-T).</li>
                </>
              )}
            </ul>
            {result.overtimeHours === 0 && <p className="mt-2">No overtime this week — your total is under 40 hours.</p>}
          </details>

          <ExportPanel
            title="Weighted Average Overtime Calculator"
            filename="ceruv-weighted-average-overtime"
            lines={exportLines}
            url="https://ceruv.com/calculators/weighted-average-overtime"
          />
        </>
      ) : null}

      <section className="mt-12" aria-label="How it works">
        <h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm leading-7">
          <li>Add up what you earned at straight time in each role — hours × rate for every job.</li>
          <li>Add up all the hours you worked at all jobs in the one workweek.</li>
          <li>Divide the earnings by the hours — that is your weighted-average regular rate. Hours weight the average: a rate you worked for 30 hours counts more than one you worked for 5.</li>
          <li>The overtime premium is half that blended rate for each hour over 40, added to your straight-time earnings for the week&apos;s gross pay.</li>
        </ol>
      </section>

      <section className="mt-10" aria-label="What is the weighted-average regular rate">
        <h2 className="text-2xl font-bold">What is the weighted-average regular rate?</h2>
        <p className="mt-3 text-sm leading-7">When you work two or more jobs at different hourly rates for the same employer in one workweek, the FLSA sets your regular rate for that week as the weighted average of those rates — your total straight-time earnings from all the rates, divided by the total hours you worked at all jobs (DOL Fact Sheet #23; 29 CFR 778.115). It is NOT the simple average of the rates. Your overtime premium is then half that blended rate for each hour over 40.</p>
        <h3 className="mt-6 text-lg font-bold">Why the simple average is wrong</h3>
        <p className="mt-2 text-sm leading-7">The simple average gives each rate equal weight, but the FLSA weights by hours. Work 30 hours at $20 and 18 at $15 and the blended rate is $18.13 — closer to $20, because most of your hours were at $20 — not the $17.50 simple average. Using the higher rate for all overtime overpays; using the lower rate underpays and can violate the FLSA. An exception under FLSA §7(g)(2) allows 1.5× the rate in effect when the overtime was worked, but only under the conditions in 29 CFR 778.415–778.421 — it is not a free choice.</p>
        <h3 className="mt-6 text-lg font-bold">Worked example: two rates, one week</h3>
        <p className="mt-2 text-sm leading-7">30 hours in the warehouse at $20.00 ($600.00) + 18 hours on the retail floor at $15.00 ($270.00) = $870.00 over 48 hours. Blended rate $870.00 ÷ 48 = $18.125/hour. Overtime premium 0.5 × $18.125 × 8 hours = $72.50. Gross pay $942.50.</p>
        <h3 className="mt-6 text-lg font-bold">Why two rates in one week?</h3>
        <p className="mt-2 text-sm leading-7">Dual roles for the same employer, covering a shift in another department, a promotion that takes effect mid-week, or a second job for the same employer. This page covers hourly multi-rate weeks only — no salary, piece-rate or commission inputs, and no shift-differential input (that treatment is still being verified against a DOL source).</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7">
          <div><h3 className="font-bold">What is a weighted average overtime rate?</h3><p>When you work two or more jobs at different hourly rates for the same employer in one workweek, the FLSA sets your regular rate for that week as the weighted average of those rates — your total straight-time earnings from all the rates, divided by the total hours you worked at all jobs. Your overtime premium is then half that blended rate for each hour over 40.</p></div>
          <div><h3 className="font-bold">How do I calculate weighted average overtime?</h3><p>Add up what you earned at straight time in each role, add up all the hours, and divide the earnings by the hours — that is your regular rate. Multiply half that rate by your overtime hours (hours over 40) for the premium, then add the premium to your straight-time earnings for the week&apos;s gross pay. The calculator above does each step and shows the workings.</p></div>
          <div><h3 className="font-bold">Is overtime paid at the higher rate or the lower rate?</h3><p>Neither, under the default FLSA method. It is paid on the blended rate, which sits between the two rates — closer to the rate you worked the most hours at. Paying all overtime at the higher rate overpays; paying it at the lower rate underpays. An exception under FLSA §7(g)(2) allows 1.5× the rate in effect when the overtime was worked, but only under the conditions in 29 CFR 778.415–778.421.</p></div>
          <div><h3 className="font-bold">What if I worked 40 hours or less?</h3><p>Then there is no overtime premium. The calculator still shows your blended regular rate and your straight-time total, so you can check the week&apos;s pay — but the premium is $0.00.</p></div>
          <div><h3 className="font-bold">Does the weighted-average method apply in every state?</h3><p>It is the federal FLSA method, and it is the floor. Some states have stricter overtime rules — for example, daily-overtime rules — that can require more than the federal result. This calculator shows the federal result only; check your state&apos;s rules if you think a stricter rule applies.</p></div>
          <div><h3 className="font-bold">Is the take-home figure my actual pay?</h3><p>No — it is an estimate. Federal withholding is figured with the IRS Publication 15-T (2026) Percentage Method, and FICA at 6.2% Social Security (up to the 2026 wage base of $184,500) and 1.45% Medicare. Your actual withholding depends on your full W-4, your year-to-date pay, and any state or local tax, which this calculator does not include. If you worked only one rate this week, use the <a className="underline" href="/calculators/overtime">overtime calculator</a> instead.</p></div>
        </div>
      </section>

      <AssumptionsPanel
        datasetVersion="v2026.1"
        verifiedAt="2026-12-10"
        taxYear={2026}
        sources={[
          { label: "DOL Fact Sheet #23 — FLSA overtime pay", url: "https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay" },
          { label: "29 CFR 778.115 — weighted-average regular rate", url: "https://www.law.cornell.edu/cfr/text/29/778.115" },
          { label: "IRS Publication 15-T (2026) — withholding methods", url: "https://www.irs.gov/publications/p15t/index.html" },
          { label: "SSA Publication No. 05-10003 (2026) — FICA wage base", url: "https://www.ssa.gov/pubs/EN-05-10003.pdf" },
        ]}
        assumptions={[
          "You are a nonexempt employee of one employer, working two or more hourly rates in a single workweek.",
          "The regular rate is the weighted average of all rates, carried unrounded through the premium step.",
          "Take-home is a federal-only estimate; Social Security is applied to this week's gross only.",
        ]}
        exclusions={[
          "State and local tax.",
          "The Additional Medicare Tax (0.9%) — not applied.",
          "Shift differentials, salary, piece-rate and commission inputs.",
          "The FLSA §7(g)(2) alternative method (mentioned only as an exception).",
        ]}
        warnings={[
          "Estimates only — not tax or legal advice. If your pay is disputed, check with your employer, your payroll provider, or the DOL Wage and Hour Division.",
          "The qualified-overtime deduction is an annual return deduction; it is never subtracted from gross or withholding here.",
        ]}
      />
    </CalculatorShell>
  );
}
