"use client";

import { useMemo, useState } from "react";
import { formatUSD } from "@/lib/money";
import { overtimePay, qualifiedOTDeduction, qualifiedOTTaxSaving } from "@/lib/tax/us-2026";
import type { FilingStatus } from "@/lib/tax/us-2026";
import {
  CalculatorShell,
  Field,
  GradientBanner,
  VisualBreakdownBar,
  SEGMENT_COLORS,
  cardClass,
  cardTitleClass,
  columnTitleClass,
  inputClass,
  primaryButtonClass,
  scrollToResults,
  secondaryButtonClass,
  selectClass,
} from "@/components/calculator/CalculatorShell";
import { FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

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

  const resetForm = () => {
    setRate("25");
    setRegularHours("40");
    setOtHours("5");
    setMultiplier("1.5");
    setDoubleHours("0");
    setWeeks("52");
    setNonexempt(true);
    setStatus("single");
    setAnnualGross("61750");
    setMagi("");
  };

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
      heading="Overtime Pay Calculator"
      badge="100% Free • No Account Required • Verified Overtime Rules"
      intro="Calculate time-and-a-half, double-time, and shift differential pay. Find your total gross earnings and estimated take-home pay with overtime included."
      breadcrumb="Overtime"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        { href: "/calculators/weighted-average-overtime", name: "Weighted average overtime calculator" },
        { href: "/calculators/california-overtime", name: "California overtime calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Overtime inputs">
            <h3 className={cardTitleClass}>Enter Your Hours &amp; Rates</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <Field label="Regular Hourly Rate" htmlFor="rate">
                <div className="relative">
                  <input id="rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={`${inputClass} pl-7`} aria-label="Regular hourly rate in USD" />
                  <span aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">$</span>
                </div>
              </Field>
              <Field label="Regular Hours (per week)" htmlFor="rh" hint="Usually 40.">
                <div className="relative">
                  <input id="rh" inputMode="decimal" value={regularHours} onChange={(e) => setRegularHours(e.target.value)} className={`${inputClass} pr-14`} />
                  <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">hours</span>
                </div>
              </Field>
              <Field label="Overtime Hours Worked" htmlFor="oh" hint="Hours over 40 in the workweek.">
                <div className="relative">
                  <input id="oh" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={`${inputClass} pr-14`} />
                  <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">hours</span>
                </div>
              </Field>
              <Field label="Overtime Rate Multiplier" htmlFor="mult">
                <select id="mult" value={multiplier} onChange={(e) => setMultiplier(e.target.value)} className={selectClass}>
                  <option value="1.5">1.5× (Time-and-a-Half)</option>
                  <option value="2">2× (Double Time)</option>
                </select>
              </Field>
              <Field label="Double-Time Hours (optional)" htmlFor="dh" hint="In addition to the overtime hours above, if any.">
                <div className="relative">
                  <input id="dh" inputMode="decimal" value={doubleHours} onChange={(e) => setDoubleHours(e.target.value)} className={`${inputClass} pr-14`} />
                  <span aria-hidden="true" className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm text-[#4b5563]">hours</span>
                </div>
              </Field>
              <Field label="Weeks / year" htmlFor="weeks">
                <input id="weeks" inputMode="decimal" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={inputClass} />
              </Field>
            </div>
            <label className="mt-6 flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={nonexempt} onChange={(e) => setNonexempt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>I am a nonexempt employee (FLSA overtime applies to me)
                <span className="block text-xs font-normal text-[#4b5563]">Exempt employees (executive, administrative, professional and some others) get no FLSA overtime. If you are exempt, the overtime figures below do not apply to you.</span>
              </span>
            </label>

            <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[#4b5563]">Qualified-overtime deduction (optional)</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-3">
              <Field label="Tax Filing Status" htmlFor="status">
                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                  <option value="single">Single</option>
                  <option value="married-joint">Married filing jointly</option>
                  <option value="head-of-household">Head of household</option>
                  <option value="married-separate">Married filing separately</option>
                </select>
              </Field>
              <Field label="Annual Gross Income (USD)" htmlFor="ag" hint="Used to value the deduction at your marginal rate.">
                <input id="ag" inputMode="decimal" value={annualGross} onChange={(e) => setAnnualGross(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Modified AGI, annual (USD)" htmlFor="magi" hint="Phase-out over $150,000 single / $300,000 joint. Defaults to annual gross.">
                <input id="magi" inputMode="decimal" value={magi} onChange={(e) => setMagi(e.target.value)} className={inputClass} placeholder="Same as gross" />
              </Field>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate Overtime Pay
              </button>
              <button type="button" className={secondaryButtonClass} onClick={resetForm}>
                Reset Form
              </button>
            </div>
          </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {out ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>Earnings Breakdown</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Weekly Summary</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label="Total Estimated Pay"
                  value={formatUSD(out.ot.totalWeekly)}
                  secondary={{
                    label: "Overtime Earnings",
                    value: formatUSD(out.ot.overtimePay + out.ot.doubleTimePay),
                    note: "included in total",
                  }}
                />
              </div>
              <dl className="mt-5 divide-y divide-[#e6eaf0] text-sm">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Regular Earnings<span className="block text-xs font-normal text-[#4b5563]">{num(regularHours)} hrs @ {formatUSD(num(rate))}</span></dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.ot.regularPay)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Overtime Earnings<span className="block text-xs font-normal text-[#4b5563]">{num(otHours)} hrs @ {formatUSD(num(rate) * num(multiplier, 1.5))} / {num(multiplier, 1.5)}×</span></dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.ot.overtimePay)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Double-Time Earnings<span className="block text-xs font-normal text-[#4b5563]">{num(doubleHours)} hrs @ {formatUSD(num(rate) * 2)} / 2.0×</span></dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.ot.doubleTimePay)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-[#0f1524] py-3">
                  <dt className="font-bold text-[#0f1524]">Total Gross Pay</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.ot.totalWeekly)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Overtime Premium (above regular rate)</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.ot.overtimePremium)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Qualified Overtime Premium / Year</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.qualifiedAnnual)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Deductible at Filing</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.ded.deductible)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Estimated Tax Saving at Filing / Year</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.saving)}</dd>
                </div>
              </dl>
              <VisualBreakdownBar
                title="Visual Breakdown"
                rightLabel="Total Gross Pay"
                rightValue={formatUSD(out.ot.totalWeekly)}
                segments={[
                  { label: "Regular Pay", value: out.ot.regularPay, color: SEGMENT_COLORS.indigo, display: formatUSD(out.ot.regularPay) },
                  { label: "Overtime", value: out.ot.overtimePay, color: SEGMENT_COLORS.violet, display: formatUSD(out.ot.overtimePay) },
                  { label: "Double-Time", value: out.ot.doubleTimePay, color: SEGMENT_COLORS.sky, display: formatUSD(out.ot.doubleTimePay) },
                ]}
              />
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Overtime Calculator"
                  filename="ceruv-overtime-calculator-result"
                  lines={[
                    { label: "Hourly rate", value: `${formatUSD(num(rate))}/hr` },
                    { label: "Regular hours / week", value: `${num(regularHours)} hrs` },
                    { label: "Overtime hours / week", value: `${num(otHours)} hrs` },
                    { label: "Double-time hours / week", value: `${num(doubleHours)} hrs` },
                    { label: "Regular pay", value: formatUSD(out.ot.regularPay) },
                    { label: "Overtime pay", value: formatUSD(out.ot.overtimePay) },
                    { label: "Double-time pay", value: formatUSD(out.ot.doubleTimePay) },
                    { label: "Gross pay / week", value: formatUSD(out.ot.totalWeekly) },
                    { label: "Overtime premium (filing-time portion only)", value: formatUSD(out.ot.overtimePremium) },
                    { label: "Qualified overtime premium / year", value: formatUSD(out.qualifiedAnnual) },
                    { label: "Deductible at filing", value: formatUSD(out.ded.deductible) },
                    { label: "Estimated tax saving at filing / year", value: formatUSD(out.saving) },
                  ]}
                  url="https://ceruv.com/calculators/overtime"
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid hourly rate to see your overtime pay.</p>
          )}
        </div>
      </div>

      {out && (
        <>
          <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="No tax on overtime — what it actually is">
            <p className="font-bold text-[#0f1524]">“No tax on overtime” — what it actually is</p>
            {out.ded.eligible ? (
              <p className="mt-1 text-[#4b5563]">Qualified overtime premium: <strong className="text-[#0f1524]">{formatUSD(out.qualifiedAnnual)}</strong> a year (the FLSA “half” only — double time and state-law overtime above the FLSA premium do not count). Deductible at filing (Schedule 1-A, 2025–2028): <strong className="text-[#0f1524]">{formatUSD(out.ded.deductible)}</strong>. Estimated tax saving at filing: <strong className="text-[#0f1524]">{formatUSD(out.saving)}</strong> a year. Overtime pay is still subject to income-tax withholding, Social Security and Medicare — the saving arrives at filing, not in your paycheck, unless you put the expected deduction on W-4 Step 4(b). Caps: $12,500 per return, $25,000 joint.</p>
            ) : (
              <p className="mt-1 text-[#4b5563]">No qualified-overtime deduction applies to these inputs: {out.ded.ineligibilityReason ?? "not eligible."} Overtime pay is still subject to withholding, Social Security and Medicare.</p>
            )}
            <p className="mt-2 text-xs text-[#4b5563]">Sources: DOL Fact Sheet #23 (FLSA overtime); IRS FS-2026-13 (qualified overtime deduction). The phase-out rate ($100 per $1,000 of MAGI over the threshold) is documented from IRC §225(b)(2) as quoted in secondary sources — re-verify against the final Schedule 1-A instructions before relying on it. California note: California requires daily overtime (1.5× over 8 hours/day, 2× over 12) — this calculator uses the federal weekly rule only. See the <a className="text-[#4f46e5] underline" href="/calculators/california-overtime">California overtime calculator</a> for the daily and double-time split.</p>
          </section>
          <FrequencyTable rows={[
            { label: "Weekly", gross: out.ot.totalWeekly },
            { label: "Every 2 weeks", gross: out.ot.totalWeekly * 2 },
            { label: "Monthly (average)", gross: (out.ot.totalWeekly * out.weeks) / 12 },
            { label: "Annual", gross: out.ot.totalWeekly * out.weeks },
          ]} />
        </>
      )}

      <section className="mt-12" aria-label="Overtime regulations and rules">
        <p className="text-sm font-semibold text-[#4b5563]">Overtime Regulations &amp; Rules</p>
        <h2 className="mt-1 text-2xl font-bold text-[#0f1524]">Standard Overtime Rules &amp; Guidelines</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <div className={cardClass}>
            <div className="p-5">
              <h3 className="font-bold text-[#0f1524]">The 40-Hour Rule</h3>
              <p className="mt-2 text-sm leading-6 text-[#4b5563]">Standard overtime kicks in after 40 hours worked in a single 7-day workweek (FLSA standard). A workweek is a fixed, regularly recurring period of 168 hours — it need not be the calendar week, and hours are never averaged across two or more weeks.</p>
            </div>
          </div>
          <div className={cardClass}>
            <div className="p-5">
              <h3 className="font-bold text-[#0f1524]">Time-and-a-Half (1.5×)</h3>
              <p className="mt-2 text-sm leading-6 text-[#4b5563]">Most hourly employees qualify for 1.5× their regular hourly rate for all excess hours. Under the FLSA, covered nonexempt employees are paid at least 1.5 times their regular rate for hours worked over 40 in a workweek.</p>
            </div>
          </div>
          <div className={cardClass}>
            <div className="p-5">
              <h3 className="font-bold text-[#0f1524]">Double-Time (2.0×)</h3>
              <p className="mt-2 text-sm leading-6 text-[#4b5563]">Federal law has no daily overtime and no double time — only the 40-hours-a-week rule. Some states add their own rules: California pays double time for hours over 12 in a workday, and some employers pay it for holidays or consecutive 7th days.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-12" aria-label="What overtime pay is">
        <h2 className="text-2xl font-bold text-[#0f1524]">What overtime pay is</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]"><strong className="text-[#0f1524]">Overtime pay</strong> is pay for hours worked over 40 in a workweek, at not less than one-and-one-half times the employee&apos;s regular rate of pay (FLSA). It is not a bonus and it cannot be waived by agreement. A <strong className="text-[#0f1524]">workweek</strong> is a fixed, regularly recurring period of 168 hours (seven consecutive 24-hour periods). It need not be the calendar week, and hours are never averaged across two or more weeks. The FLSA does not require overtime for work on Saturdays, Sundays or holidays as such — only if the 40-hour weekly threshold is crossed.</p>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]"><strong className="text-[#0f1524]">Regular rate</strong> — the average hourly rate for the workweek: total pay for employment in that workweek (except payments the FLSA itself excludes) divided by total hours actually worked. It is NOT always the hourly rate on the offer letter. Shift differentials, commissions, piece-rate earnings and nondiscretionary bonuses go into it; discretionary bonuses, gifts, and pay for time not worked (vacation, holiday, sick) do not. The regular rate cannot be less than the federal minimum wage ($7.25/hour). Worked two different rates in one week? The FLSA requires a weighted average — see the <a className="text-[#4f46e5] underline" href="/calculators/weighted-average-overtime">weighted average overtime calculator</a>.</p>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]"><strong className="text-[#0f1524]">Overtime premium</strong> — the extra &ldquo;0.5&rdquo; in time-and-a-half. On a $25.00 regular rate, the premium is $12.50 per overtime hour. Only this premium portion can count toward the federal &ldquo;no tax on overtime&rdquo; deduction at filing time. Overtime pay is still subject to federal income-tax withholding in every paycheck, and still subject to Social Security and Medicare tax. <strong className="text-[#0f1524]">Withholding vs. annual liability</strong> — withholding is the federal income tax collected from each paycheck under IRS Pub. 15-T. Annual liability is the tax actually owed for the year, settled when the return is filed. They are different numbers; a refund or a balance due at filing does not mean the withholding was wrong. This is an estimate, not payroll — for a W-4 check, use the <a className="text-[#4f46e5] underline" href="https://www.irs.gov/individuals/tax-withholding-estimator" target="_blank" rel="noreferrer">IRS Tax Withholding Estimator ↗</a>.</p>
      </section>

      <section className="mt-10" aria-label="How the overtime calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How the overtime calculator works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm leading-7 text-[#4b5563]">
          <li><strong className="text-[#0f1524]">Hours:</strong> regular hours = the first 40 hours in the workweek; overtime hours = everything over 40.</li>
          <li><strong className="text-[#0f1524]">Regular rate:</strong> your hourly rate — or, with two rates and/or a nondiscretionary bonus, total straight-time pay (plus the bonus) divided by total hours.</li>
          <li><strong className="text-[#0f1524]">Gross pay:</strong> regular hours × regular rate, plus overtime hours × 1.5 × regular rate. The premium (0.5 × regular rate × overtime hours) is shown separately because only it can count toward the filing-time deduction.</li>
        </ol>
        <h3 className="mt-6 text-lg font-bold text-[#0f1524]">Worked example</h3>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]">$25.00/hour, 50 hours in one workweek: regular pay 40 × $25.00 = $1,000.00; overtime pay 10 × $37.50 = $375.00; overtime premium 10 × $12.50 = $125.00; gross $1,375.00. Federal withholding (Pub. 15-T 2026, single, weekly) $132.69; Social Security $85.25; Medicare $19.94; net $1,137.12. If the same week repeated 52 times, the annual premium would be $6,500.00 — under the $12,500 cap, but the deduction is claimed at filing, never as $0 tax in the paycheck.</p>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]"><strong className="text-[#0f1524]">Two rates in one week:</strong> 30 hours at $20.00 + 20 hours at $30.00, plus a $100 nondiscretionary bonus = $1,300.00 ÷ 50 hours = $26.00 regular rate; premium $130.00; gross $1,430.00. Using the highest rate alone would overpay by $320.00; using the lowest would underpay.</p>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]"><strong className="text-[#0f1524]">California:</strong> the same 45-hour week (one 13-hour day, four 8-hour days) at $30.00 pays $1,440.00 under California&apos;s daily/double-time rules, against $1,425.00 federal-only — the 13th hour is double time. See the <a className="text-[#4f46e5] underline" href="/calculators/california-overtime">California overtime calculator</a>.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">Is overtime really tax-free now — &ldquo;no tax on overtime&rdquo;?</h3><p>No — not in your paycheck. &ldquo;No tax on overtime&rdquo; is a federal income-tax deduction you claim when you file your return, for tax years 2025–2028. Your employer still withholds federal income tax from overtime pay as usual, and overtime pay is still subject to Social Security and Medicare tax. Only the premium portion counts — the extra &ldquo;0.5&rdquo; in time-and-a-half, not the full overtime pay — up to $12,500 a year ($25,000 if married filing jointly), and only for overtime the FLSA requires. From tax year 2026 your employer reports that premium separately on your W-2 (Box 12, Code TT). It can increase your refund or reduce what you owe at filing time; it does not make any paycheck tax-free. Income and eligibility limits apply — see the IRS fact sheet (FS-2026-13).</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How is overtime pay calculated?</h3><p>Under the FLSA, covered nonexempt employees are paid at least 1.5 times their regular rate for hours worked over 40 in a workweek. So at a $25.00 regular rate, 10 overtime hours pay 10 × $37.50 = $375.00. The &ldquo;regular rate&rdquo; is the average hourly rate for that week — total pay for the week (except payments the FLSA excludes) divided by total hours worked — so bonuses and second pay rates can change it. The calculator shows the full breakdown.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">I worked two different jobs (two pay rates) in one week. Which rate is my overtime based on?</h3><p>Neither rate alone. The FLSA requires a weighted average: add up everything you earned at straight time in that week (plus any nondiscretionary bonus), divide by the total hours worked, and that single rate is your regular rate for the week. Overtime is 1.5 times that rate — or, equivalently, your straight-time pay plus half the regular rate for each overtime hour. Use the <a className="text-[#4f46e5] underline" href="/calculators/weighted-average-overtime">weighted average overtime calculator</a> for this case.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What about double time and daily overtime?</h3><p>Federal law has no daily overtime and no double time — only the 40-hours-a-week rule. Some states add their own rules. California, for example, pays 1.5× for hours over 8 in a workday and double time for hours over 12 in a workday, plus special seventh-day rules (Labor Code §510). Use the <a className="text-[#4f46e5] underline" href="/calculators/california-overtime">California overtime calculator</a> for the California split. Other states&apos; rules are added only once verified; until then this page shows the federal result and says so.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does this work for biweekly pay?</h3><p>Yes. Overtime is always worked out per workweek, never per pay period — the FLSA forbids averaging hours across weeks. So a biweekly cheque contains two separate weekly overtime calculations, which can have different regular rates. Use the weeks-per-year and frequency figures above, and the <a className="text-[#4f46e5] underline" href="/calculators/paycheck">paycheck calculator</a> for the full per-paycheck breakdown.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How does the overtime calculator work for Florida?</h3><p>Florida follows the federal rule: time-and-a-half for hours over 40 in a workweek, with no separate Florida daily-overtime rule and no Florida state income tax. This page shows the federal overtime calculation with no state income-tax line. State tax figures are shown only where Ceruv has verified them; see the sources note at the bottom of the page.</p></div>
        </div>
      </section>

      <AssumptionsPanel
        datasetVersion="v2026.1"
        verifiedAt="2026-12-10"
        taxYear={2026}
        sources={[
          { label: "DOL Fact Sheet #23 — FLSA overtime pay", url: "https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay" },
          { label: "DOL elaws — FLSA Overtime Calculator Advisor", url: "https://webapps.dol.gov/elaws/whd/flsa/otcalc/i2.asp" },
          { label: "IRS Publication 15-T (2026) — withholding methods", url: "https://www.irs.gov/publications/p15t/index.html" },
          { label: "IRS FS-2026-13 — no tax on overtime deduction", url: "https://www.irs.gov/pub/taxpros/fs-2026-13.pdf" },
          { label: "California Labor Code §510", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=510" },
        ]}
        assumptions={[
          "You are a nonexempt employee; FLSA overtime applies only to nonexempt employees.",
          "Overtime is figured per workweek (168 hours), never averaged across weeks.",
          "The qualified-overtime deduction is a filing-time deduction on the premium portion only (FLSA §7 overtime).",
        ]}
        exclusions={[
          "State income tax — no state tax line is shown on this page; California daily/double-time pay is on the California page.",
          "Employer-side payroll (employer FICA match, FUTA, SUTA).",
          "The 401(k)/HSA tax position beyond the mechanical effect on taxable wages.",
        ]}
        warnings={[
          "Estimate only — not payroll or tax advice. Tax rules change every January — re-check before you rely on this.",
          "Calculator.net has no dedicated overtime calculator (its overtime page returned a 404 when checked on 10 Dec 2026); its take-home calculator does cover qualified overtime. No comparative claim is made about any other tool here.",
        ]}
      />
    </CalculatorShell>
  );
}
