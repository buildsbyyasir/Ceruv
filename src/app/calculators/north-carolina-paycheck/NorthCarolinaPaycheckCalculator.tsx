"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { northCarolinaPaycheck } from "@/lib/tax/us-states-a";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const TIER_A_STATES = [
  { href: "/calculators/north-carolina-paycheck", name: "North Carolina" },
  { href: "/calculators/tennessee-paycheck", name: "Tennessee" },
  { href: "/calculators/south-carolina-paycheck", name: "South Carolina" },
  { href: "/calculators/indiana-paycheck", name: "Indiana" },
  { href: "/calculators/ohio-paycheck", name: "Ohio" },
  { href: "/calculators/virginia-paycheck", name: "Virginia" },
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function NorthCarolinaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("75000");
  const [hourlyRate, setHourlyRate] = useState("22");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [allowances, setAllowances] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return round2((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52);
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return northCarolinaPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        nc4Allowances: Math.floor(num(allowances)),
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, allowances]);

  return (
    <CalculatorShell
      title="North Carolina Paycheck Calculator"
      intro="See what lands in your bank account from a North Carolina paycheck — federal withholding, Social Security and Medicare, and North Carolina's flat 3.99% tax, broken down line by line."
      breadcrumb="North Carolina paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...TIER_A_STATES.filter((s) => s.href !== "/calculators/north-carolina-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm md:p-8" aria-label="North Carolina paycheck inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="North Carolina is fixed on this page — pick another Tier A state to switch.">
            <select id="change-state" value="/calculators/north-carolina-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
              {TIER_A_STATES.map((s) => <option key={s.href} value={s.href}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Pay type" htmlFor="paytype">
            <select id="paytype" value={payType} onChange={(e) => setPayType(e.target.value as "salary" | "hourly")} className={selectClass}>
              <option value="salary">Annual salary</option>
              <option value="hourly">Hourly rate</option>
            </select>
          </Field>
          {payType === "salary" ? (
            <Field label="Annual salary (USD)" htmlFor="salary">
              <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
            </Field>
          ) : (
            <>
              <Field label="Hourly rate (USD)" htmlFor="rate">
                <input id="rate" inputMode="decimal" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Regular hours per week" htmlFor="reghours">
                <input id="reghours" inputMode="decimal" value={regHours} onChange={(e) => setRegHours(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="Hours over 40 in a workweek, paid at time-and-a-half (FLSA).">
                <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
              </Field>
            </>
          )}
          <Field label="Pay frequency" htmlFor="freq">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Filing status" htmlFor="status">
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
              <option value="single">Single</option>
              <option value="married-joint">Married filing jointly</option>
              <option value="head-of-household">Head of household</option>
              <option value="married-separate">Married filing separately</option>
            </select>
          </Field>
          <Field label="NC-4 allowances" htmlFor="allowances" hint="Each NC-4 allowance is $2,500/year off taxable wages for NC withholding. Default 0.">
            <input id="allowances" inputMode="decimal" value={allowances} onChange={(e) => setAllowances(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal and NC withholding wages. Still subject to Social Security and Medicare.">
            <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </section>

      {result ? (
        <>
          <section className="mt-8 rounded-3xl bg-[var(--ink)] p-6 text-white md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-white/60">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-white/50">Gross per paycheck</p><p className="mt-1 font-bold">{formatUSD(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-white/50">Take-home, annual</p><p className="mt-1 font-bold">{formatUSD(result.netAnnual)}</p></div>
              <div><p className="text-xs text-white/50">NC withheld, annual</p><p className="mt-1 font-bold">{formatUSD(result.stateWithholdingAnnual)}</p></div>
              <div><p className="text-xs text-white/50">NC liability, annual</p><p className="mt-1 font-bold">{formatUSD(result.stateLiabilityAnnual)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-white/50">
              Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
              {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />

          <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--mint)] p-5 text-sm leading-6">
            <p className="font-bold">Why your pay stub shows a slightly higher NC number</p>
            <p className="mt-1">
              North Carolina tax is a flat <strong>3.99%</strong> on NC taxable income (gross less the NC standard deduction: $12,750 single, $25,500 joint, $19,125 head of household), so your 2026 NC liability is <strong>{formatUSD(result.stateLiabilityAnnual)}</strong> a year. Your employer withholds at <strong>4.09%</strong> under the NCDOR NC-30 Percentage Method — a deliberate 0.10% cushion — so <strong>{formatUSD(result.stateWithholdingAnnual)}</strong> is withheld over the year. The {formatUSD(Math.abs(result.stateWithholdingAnnual - result.stateLiabilityAnnual))} difference {result.stateWithholdingAnnual >= result.stateLiabilityAnnual ? "usually comes back as a refund" : "is owed"} at filing. Withholding and liability are different numbers — never averaged.
            </p>
          </section>

          <ExportPanel
            title="North Carolina Paycheck Calculator — Your take-home pay estimate"
            filename="ceruv-north-carolina-paycheck-2026-take-home"
            url="https://ceruv.com/calculators/north-carolina-paycheck"
            lines={[
              { label: "Take-home pay per paycheck", value: formatUSD(result.netPerPeriod) },
              { label: "Take-home pay per year", value: formatUSD(result.netAnnual) },
              { label: "Gross pay per paycheck", value: formatUSD(result.grossPerPeriod) },
              { label: "Gross pay per year", value: formatUSD(result.grossAnnual) },
              { label: "Federal income tax withheld (Pub. 15-T) per paycheck", value: formatUSD(result.federalWithholdingPerPeriod) },
              { label: "Federal income tax withheld (Pub. 15-T) per year", value: formatUSD(result.federalWithholdingAnnual) },
              { label: "Annual federal tax liability (est.) — separate from withholding", value: formatUSD(result.federalLiabilityAnnual) },
              { label: "Social Security per paycheck", value: formatUSD(result.socialSecurityPerPeriod) },
              { label: "Medicare per paycheck", value: formatUSD(result.medicarePerPeriod + result.additionalMedicarePerPeriod) },
              { label: "NC income tax withheld (4.09% method) per paycheck", value: formatUSD(result.stateWithholdingPerPeriod) },
              { label: "NC income tax withheld (4.09% method) per year", value: formatUSD(result.stateWithholdingAnnual) },
              { label: "NC income tax liability (3.99%) per year — separate from withholding", value: formatUSD(result.stateLiabilityAnnual) },
            ]}
          />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={2026}
            sources={result.sources}
            assumptions={[
              "W-2 employee, one job, no W-4 Step 2 box, no Step 3 credits or Step 4 amounts.",
              "Gross pay is treated as federal AGI (less any pre-tax 401(k) entered).",
              "NC withholding uses the NC-30 Percentage Method at 4.09%, rounded to the nearest whole dollar per paycheck; a married employee gets the same $12,750 withholding deduction share as a single employee.",
              "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
            ]}
            exclusions={[
              "NC child deduction (unverified against NCDOR — not modelled).",
              "NC itemised deductions and Schedule S additions/deductions.",
              "Bonuses and supplemental wages (NC withholding on a separately-paid bonus is a flat 4.09% — see the bonus calculator).",
              "Age 65+ / blindness additions to the federal standard deduction.",
            ]}
            warnings={result.warnings}
          />
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary or hourly rate above $0 to see your estimated take-home pay.</p>
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. North Carolina then takes its flat 3.99% on NC taxable income for the annual liability, while your employer withholds at 4.09% — the 0.10% cushion is why the two NC numbers differ by a few dozen dollars a year.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $75,000, single, biweekly</h2>
        <p className="mt-2">Gross $2,884.62 per paycheck. Federal withholding $295.00, Social Security $178.85, Medicare $41.83, NC withheld $98.00 — take-home <strong className="text-[var(--ink)]">$2,270.94</strong> per paycheck, $59,044.50 a year. NC liability at 3.99% is $2,483.78, so $64.22 of the $2,548.00 withheld comes back at filing.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">North Carolina, at a glance (2026)</h2>
        <p className="mt-2">Flat rate 3.99% · NC standard deduction $12,750 single / $25,500 joint / $19,125 head of household · Withholding 4.09% (NC-30) · No local income tax anywhere in the state · Minimum wage $7.25/hour · Overtime 1.5× over 40 hours a week, taxed like any other income.</p>
      </section>
    </CalculatorShell>
  );
}

function round2(n: number): number {
  return Math.round(n * 100) / 100;
}
