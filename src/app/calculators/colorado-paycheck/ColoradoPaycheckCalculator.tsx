"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { coloradoPaycheck } from "@/lib/tax/us-states-c";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, primaryButtonClass, scrollToResults, secondaryButtonClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";
import { FaqAccordion } from "@/components/calculator/FaqAccordion";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const ALL_STATES = [
  { href: "/calculators/north-carolina-paycheck", name: "North Carolina" },
  { href: "/calculators/tennessee-paycheck", name: "Tennessee" },
  { href: "/calculators/south-carolina-paycheck", name: "South Carolina" },
  { href: "/calculators/indiana-paycheck", name: "Indiana" },
  { href: "/calculators/ohio-paycheck", name: "Ohio" },
  { href: "/calculators/virginia-paycheck", name: "Virginia" },
  { href: "/calculators/california-paycheck", name: "California" },
  { href: "/calculators/michigan-paycheck", name: "Michigan" },
  { href: "/calculators/maryland-paycheck", name: "Maryland" },
  { href: "/calculators/missouri-paycheck", name: "Missouri" },
  { href: "/calculators/oklahoma-paycheck", name: "Oklahoma" },
  { href: "/calculators/texas-paycheck", name: "Texas" },
  { href: "/calculators/florida-paycheck", name: "Florida" },
  { href: "/calculators/illinois-paycheck", name: "Illinois" },
  { href: "/calculators/georgia-paycheck", name: "Georgia" },
  { href: "/calculators/colorado-paycheck", name: "Colorado" },
  { href: "/calculators/oregon-paycheck", name: "Oregon" },
  { href: "/calculators/minnesota-paycheck", name: "Minnesota" },
  { href: "/calculators/pennsylvania-paycheck", name: "Pennsylvania" },
  { href: "/calculators/new-jersey-paycheck", name: "New Jersey" }
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function ColoradoPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("28");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return coloradoPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct]);

  const resetForm = () => {
    setPayType("salary");
    setSalary("65000");
    setHourlyRate("28");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
  };

  return (
    <CalculatorShell
      title="Colorado Paycheck Calculator"
      heading="Colorado Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Colorado 2026 Rules"
      intro="See what you actually take home in Colorado — federal tax, Social Security, Medicare, and Colorado’s flat 4.4% income tax, broken down per paycheck."
      breadcrumb="Colorado paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/colorado-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Colorado paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Colorado Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
            <select id="change-state" value="/calculators/colorado-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
              {ALL_STATES.map((s) => <option key={s.href} value={s.href}>{s.name}</option>)}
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

          <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages. Still subject to Social Security and Medicare.">
            <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
          </Field>
        </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
              Calculate Take-Home Pay
            </button>
            <button type="button" className={secondaryButtonClass} onClick={resetForm}>
              Reset Form
            </button>
          </div>
        </section>
      </div>
      <div id="calculator-results">
        <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
      {result ? (
        <div className={`mt-4 ${cardClass} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className={cardTitleClass}>Earnings Breakdown</h3>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">{FREQUENCY_LABELS[freq]} Summary</span>
          </div>
          <div className="mt-4">
            <GradientBanner
              label={<>Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</>}
              value={<>{formatUSD(result.netPerPeriod)}</>}
              stats={[
                    { label: <>Gross per paycheck</>, value: <>{formatUSD(result.grossPerPeriod)}</> },
                    { label: <>Take-home, annual</>, value: <>{formatUSD(result.netAnnual)}</> },
                    { label: <>Colorado tax, annual</>, value: <>{formatUSD(result.stateTaxAnnual)}</> },
                    { label: <>Federal withheld, annual</>, value: <>{formatUSD(result.federalWithholdingAnnual)}</> },
                  ]}
              footnote={<>Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}{result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}</>}
            />

            <Breakdown plain lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />
            <VisualBreakdownBar
              title="Visual Breakdown"
              rightLabel="Net Take-Home"
              rightValue={formatUSD(result.netAnnual)}
              segments={[
                { label: "Take-home", value: result.netAnnual, color: SEGMENT_COLORS.indigo, display: formatUSD(result.netAnnual) },
                { label: "Taxes", value: result.lines.filter((l) => l.kind === "tax").reduce((n, l) => n + l.amountAnnual, 0), color: SEGMENT_COLORS.rose, display: formatUSD(result.lines.filter((l) => l.kind === "tax").reduce((n, l) => n + l.amountAnnual, 0)) },
                { label: "Deductions", value: result.lines.filter((l) => l.kind === "deduction").reduce((n, l) => n + l.amountAnnual, 0), color: SEGMENT_COLORS.amber, display: formatUSD(result.lines.filter((l) => l.kind === "deduction").reduce((n, l) => n + l.amountAnnual, 0)) },
              ]}
            />

<section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="How Colorado tax works">
              <p className="font-bold text-[#0f1524]">Colorado: flat 4.4% on federal taxable income — a liability estimate, not withholding</p>
              <p className="mt-1 text-[#4b5563]">
                Colorado charges a <strong className="text-[#0f1524]">flat 4.4%</strong> on Colorado taxable income in 2026 — one rate, no brackets — starting from your federal taxable income. This calculator shows the <strong className="text-[#0f1524]">annual liability</strong> divided by your pay periods; your employer withholds using IRS Publication 15-T and Colorado Form DR 0004, so the per-paycheck figure can differ by a small amount and the difference settles when you file. The DR 0004 allowance is a withholding-only figure and is not used in this liability estimate. The 2026 Colorado addbacks (HB 25-1296, Prop MM) are $0 in this estimate — their thresholds are not yet verified. FAMLI is excluded from this estimate, and Amendment 87’s graduated brackets apply from 2027 only, not 2026. No Colorado city or county charges a percentage of your earnings; a few Denver-area cities charge a small flat monthly occupational privilege tax, which is not included here.
              </p>
            </section>

            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Colorado Paycheck Calculator — Your take-home pay estimate"
                filename="ceruv-colorado-paycheck-2026-take-home"
                url="https://ceruv.com/calculators/colorado-paycheck"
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
                  { label: "Colorado income tax (4.4% flat) per paycheck", value: formatUSD(result.stateTaxPerPeriod) },
                  { label: "Colorado income tax (4.4% flat) per year", value: formatUSD(result.stateTaxAnnual) },
                  { label: "Colorado income tax liability (4.4% flat) per year — separate from withholding", value: formatUSD(result.stateLiabilityAnnual) },
                ]}
              />
            </div>
          </div>
        </div>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid salary or hourly rate above $0 to see your estimated take-home pay.</p>
      )}
      </div>
      </div>

      {result && (
        <AssumptionsPanel
          datasetVersion={result.datasetVersion}
          verifiedAt={result.verifiedAt}
          taxYear={2026}
          sources={result.sources}
          assumptions={[
            "W-2 employee, one job, no W-4 Step 2 box, no Step 3 credits or Step 4 amounts.",
            "Annual-liability model: federal brackets on (gross less the federal standard deduction); Colorado tax is a flat 4.4% of federal taxable income, divided by pay periods.",
            "No Colorado additions or subtractions are applied — the 2026 addbacks (HB 25-1296, Prop MM) are $0 in v1 because their thresholds are not yet verified.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week. Colorado daily overtime applies if any single workday exceeds 12 hours — the calculator assumes no day exceeds 12 hours unless your hours say otherwise."
          ]}
          exclusions={[
            "Colorado withholding (DR 0004) — the state line is the annual liability divided by pay periods; the DR 0004 allowance is withholding-only.",
            "The 2026 Colorado addbacks (HB 25-1296, Prop MM) — $0 in v1, thresholds unverified.",
            "FAMLI — excluded from v1.",
            "Amendment 87 graduated brackets — 2027 only, not 2026.",
            "Denver-area occupational privilege tax (flat monthly, not a percentage of earnings).",
            "Bonuses and supplemental wages (see the bonus calculator)."
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Colorado then takes its flat 4.4% of your federal taxable income for the annual liability, divided across your paychecks. Overtime pay is taxed like ordinary pay — at your marginal rate — it is not tax-free. Colorado requires 1.5× your regular rate after 40 hours a week or 12 hours in a day.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $65,000, single, biweekly</h2>
        <p className="mt-2">Gross $2,500.00 per paycheck. Federal income tax $5,620.00 a year, Social Security $4,030.00, Medicare $942.50, Colorado $2,151.60 — take-home <strong className="text-[var(--ink)]">$2,009.84</strong> per paycheck, $52,255.90 a year. At $250,000 the same method gives $172,890.40 a year before any 2026 Colorado addbacks.</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much tax is taken out of a paycheck in Colorado?", a: "It depends on your pay and filing status. Federal income tax follows the 2026 brackets (10% to 37%), Social Security is 6.2% up to $184,500, Medicare is 1.45% on all pay, and Colorado takes a flat 4.4% of your taxable income. Enter your pay above and the calculator breaks every line down for you." },
            { q: "What is the Colorado state income tax rate in 2026?", a: "Colorado charges a flat 4.4% on Colorado taxable income in 2026 — one rate, no brackets. It starts from your federal taxable income, with a few Colorado adjustments that this estimate does not apply (see the note under the results)." },
            { q: "Does Colorado have a local income tax?", a: "No. No Colorado city or county charges a percentage of your earnings. A few Denver-area cities (Denver, Glendale, Greenwood Village, Sheridan) charge a small flat monthly occupational privilege tax — usually a few dollars a month — which is not included in this estimate." },
            { q: "Why is my actual pay stub different from this calculator?", a: "This calculator estimates your annual tax and divides it by your pay periods. Your employer withholds tax using IRS Publication 15-T and Colorado Form DR 0004, so the per-paycheck figure can differ by a small amount. The difference settles when you file your return." },
            { q: "How is overtime taxed in Colorado?", a: "Overtime pay is taxed like ordinary pay — at your marginal rate — it is not tax-free. Colorado requires 1.5× your regular rate after 40 hours a week or 12 hours in a day. Use the hourly option above and add your overtime hours to see the effect." },
            { q: "Does Social Security tax stop at a certain income?", a: "Yes. In 2026, Social Security tax (6.2%) applies only to the first $184,500 of wages — $11,439 at most for the year. Medicare (1.45%) has no cap, and an extra 0.9% applies to wages over $200,000 for single filers ($250,000 if you file jointly)." }
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
