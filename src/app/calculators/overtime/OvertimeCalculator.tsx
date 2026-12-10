"use client";

import { useMemo, useState } from "react";
import { formatUSD } from "@/lib/money";
import { overtimePay, qualifiedOTDeduction, qualifiedOTTaxSaving } from "@/lib/tax/us-2026";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { FrequencyTable } from "@/components/calculator/Breakdown";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function OvertimeCalculator() {
  const [rate, setRate] = useState("25");
  const [regularHours, setRegularHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [multiplier, setMultiplier] = useState("1.5");
  const [doubleHours, setDoubleHours] = useState("0");
  const [weeks, setWeeks] = useState("52");
  const [nonexempt, setNonexempt] = useState(true);
  const [status, setStatus] = useState<FilingStatus>("single");
  const [annualGross, setAnnualGross] = useState("61750");
  const [magi, setMagi] = useState("");

  const out = useMemo(() => {
    const r = num(rate);
    if (rate.trim() === "" || r <= 0) return null;
    const ot = overtimePay({
      hourlyRate: r,
      regularHoursPerWeek: num(regularHours),
      overtimeHoursPerWeek: num(otHours),
      multiplier: num(multiplier, 1.5),
      doubleTimeHoursPerWeek: num(doubleHours),
      nonexempt,
    });
    const w = num(weeks, 52);
    const qualifiedAnnual = ot.qualifiedPremiumWeekly * w;
    const ded = qualifiedOTDeduction({
      qualifiedPremiumAnnual: qualifiedAnnual,
      status,
      magiAnnual: magi.trim() === "" ? num(annualGross) : num(magi),
      flsaEligible: nonexempt,
    });
    const saving = ded.deductible > 0 ? qualifiedOTTaxSaving({ grossAnnual: num(annualGross), status, deductibleOT: ded.deductible }) : 0;
    return { ot, weeks: w, qualifiedAnnual, ded, saving };
  }, [rate, regularHours, otHours, multiplier, doubleHours, weeks, nonexempt, status, annualGross, magi]);

  return (
    <CalculatorShell
      title="Overtime calculator"
      intro="Separate regular earnings from overtime pay — time-and-a-half, double time, and the 2025–2028 qualified-overtime deduction, claimed at filing."
      breadcrumb="Overtime"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Overtime inputs">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Hourly rate (USD)" htmlFor="rate">
            <input id="rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Regular hours / week" htmlFor="rh" hint="Usually 40.">
            <input id="rh" inputMode="decimal" value={regularHours} onChange={(e) => setRegularHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Overtime hours / week" htmlFor="oh" hint="Hours over 40 in the workweek.">
            <input id="oh" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Overtime multiplier" htmlFor="mult">
            <select id="mult" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} className={selectClass}>
              <option value="1.5">1.5× — time and a half (FLSA)</option>
              <option value="2">2× — double time</option>
            </select>
          </Field>
          <Field label="Double-time hours / week" htmlFor="dh" hint="In addition to the overtime hours above, if any.">
            <input id="dh" inputMode="decimal" value={doubleHours} onChange={(e) => setDoubleHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Weeks / year" htmlFor="weeks">
            <input id="weeks" inputMode="decimal" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <label className="mt-6 flex items-start gap-3 text-sm font-semibold">
          <input type="checkbox" checked={nonexempt} onChange={(e) => setNonexempt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
          <span>I am a nonexempt employee (FLSA overtime applies to me)
            <span className="block text-xs font-normal text-[var(--muted)]">Exempt employees (executive, administrative, professional and some others) get no FLSA overtime. If you are exempt, the overtime figures below do not apply to you.</span>
          </span>
        </label>

        <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Qualified-overtime deduction (optional)</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-3">
          <Field label="Filing status" htmlFor="status">
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
              <option value="single">Single</option>
              <option value="married-joint">Married filing jointly</option>
              <option value="head-of-household">Head of household</option>
              <option value="married-separate">Married filing separately</option>
            </select>
          </Field>
          <Field label="Annual gross income (USD)" htmlFor="ag" hint="Used to value the deduction at your marginal rate.">
            <input id="ag" inputMode="decimal" value={annualGross} onChange={(e) => setAnnualGross(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Modified AGI, annual (USD)" htmlFor="magi" hint="Phase-out over $150,000 single / $300,000 joint. Defaults to annual gross.">
            <input id="magi" inputMode="decimal" value={magi} onChange={(e) => setMagi(e.target.value)} className={inputClass} placeholder="Same as gross" />
          </Field>
        </div>
      </section>

      {out ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Gross pay · per week</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(out.ot.totalWeekly)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Regular pay</p><p className="mt-1 font-bold">{formatUSD(out.ot.regularPay)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Overtime pay</p><p className="mt-1 font-bold">{formatUSD(out.ot.overtimePay)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Double time</p><p className="mt-1 font-bold">{formatUSD(out.ot.doubleTimePay)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Overtime premium (above regular rate)</p><p className="mt-1 font-bold">{formatUSD(out.ot.overtimePremium)}</p></div>
            </div>
          </section>
          <FrequencyTable rows={[
            { label: "Weekly", gross: out.ot.totalWeekly },
            { label: "Every 2 weeks", gross: out.ot.totalWeekly * 2 },
            { label: "Monthly (average)", gross: (out.ot.totalWeekly * out.weeks) / 12 },
            { label: "Annual", gross: out.ot.totalWeekly * out.weeks },
          ]} />
          <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--mint)] p-5 text-sm leading-6">
            <p className="font-bold">“No tax on overtime” — what it actually is</p>
            {out.ded.eligible ? (
              <p className="mt-1">Qualified overtime premium: <strong>{formatUSD(out.qualifiedAnnual)}</strong> a year (the FLSA “half” only — double time and state-law overtime above the FLSA premium do not count). Deductible at filing (Schedule 1-A, 2025–2028): <strong>{formatUSD(out.ded.deductible)}</strong>. Estimated tax saving at filing: <strong>{formatUSD(out.saving)}</strong> a year. Overtime pay is still subject to income-tax withholding, Social Security and Medicare — the saving arrives at filing, not in your paycheck, unless you put the expected deduction on W-4 Step 4(b). Caps: $12,500 per return, $25,000 joint.</p>
            ) : (
              <p className="mt-1">No qualified-overtime deduction applies to these inputs: {out.ded.ineligibilityReason ?? "not eligible."} Overtime pay is still subject to withholding, Social Security and Medicare.</p>
            )}
            <p className="mt-2 text-xs text-[var(--muted)]">Sources: DOL Fact Sheet #23 (FLSA overtime); IRS FS-2026-13 (qualified overtime deduction). The phase-out rate ($100 per $1,000 of MAGI over the threshold) is documented from IRC §225(b)(2) as quoted in secondary sources — re-verify against the final Schedule 1-A instructions before relying on it. California note: California requires daily overtime (1.5× over 8 hours/day, 2× over 12) — this calculator uses the federal weekly rule only.</p>
          </section>
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid hourly rate to see your overtime pay.</p>
      )}
    </CalculatorShell>
  );
}
