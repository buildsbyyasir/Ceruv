"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { georgiaPaycheck } from "@/lib/tax/us-states-c";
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

export default function GeorgiaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("60000");
  const [hourlyRate, setHourlyRate] = useState("25");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [dependents, setDependents] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return georgiaPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        dependents: Math.floor(num(dependents)),
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, dependents]);

  const resetForm = () => {
    setPayType("salary");
    setSalary("60000");
    setHourlyRate("25");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
    setDependents("0");
  };

  return (
    <CalculatorShell
      title="Georgia Paycheck Calculator"
      heading="Georgia Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Georgia 2026 Rules"
      intro="See what you keep from a Georgia paycheck — after federal tax, Georgia’s flat 4.99% income tax, Social Security and Medicare."
      breadcrumb="Georgia paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/georgia-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Georgia paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Georgia Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
            <select id="change-state" value="/calculators/georgia-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
<Field label="Dependents (Georgia)" htmlFor="dependents" hint="Each dependent is a $5,000 Georgia deduction. Default 0.">
                <input id="dependents" inputMode="decimal" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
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
                    { label: <>Georgia tax, annual</>, value: <>{formatUSD(result.stateTaxAnnual)}</> },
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

<section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="How Georgia tax works">
              <p className="font-bold text-[#0f1524]">Georgia: flat 4.99% for 2026 — and why your pay stub may show a different rate</p>
              <p className="mt-1 text-[#4b5563]">
                Georgia taxes individual income at a <strong className="text-[#0f1524]">flat 4.99%</strong> for 2026 — no brackets — after a Georgia standard deduction of <strong className="text-[#0f1524]">$15,000 single / $30,000 joint</strong> and <strong className="text-[#0f1524]">$5,000 per dependent</strong>. The rate was 5.19% in 2025 and was cut to 4.99% by HB 463, retroactive to 1 January 2026, so the annual rate for the whole tax year is 4.99% — but Georgia employers withheld at 5.19% before 11 May 2026 and could use 4.99% from that date, so your pay stub may show a different Georgia figure than this annual-liability estimate; the difference settles when you file. Georgia law prohibits cities, counties and school districts from levying a local income tax, so there is no Atlanta city income tax and no local tax line. The Georgia tips and overtime exclusions (up to $1,750 each) are return-level and are not subtracted in this estimate.
              </p>
            </section>

            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Georgia Paycheck Calculator — Your take-home pay estimate"
                filename="ceruv-georgia-paycheck-2026-take-home"
                url="https://ceruv.com/calculators/georgia-paycheck"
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
                  { label: "Georgia income tax (4.99% flat) per paycheck", value: formatUSD(result.stateTaxPerPeriod) },
                  { label: "Georgia income tax (4.99% flat) per year", value: formatUSD(result.stateTaxAnnual) },
                  { label: "Georgia income tax liability (4.99% flat) per year — separate from withholding", value: formatUSD(result.stateLiabilityAnnual) },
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
            "Annual-liability model: federal brackets on (gross less the federal standard deduction); Georgia tax is a flat 4.99% of (gross less the Georgia standard deduction of $15,000 single / $30,000 joint, less $5,000 per dependent), divided by pay periods.",
            "Georgia resident working in Georgia; no local tax ($0 — prohibited by O.C.G.A. §48-7-140).",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week."
          ]}
          exclusions={[
            "The Georgia tips and overtime exclusions (up to $1,750 each, 2026–2028) — return-level, not subtracted in v1.",
            "Georgia withholding tables (Table E) — the state line is the annual liability divided by pay periods, not the per-period withholding table.",
            "Bonuses and supplemental wages (see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction."
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Georgia then takes its flat 4.99% on Georgia taxable income — gross less the $15,000 single ($30,000 joint) Georgia standard deduction and $5,000 per dependent — for the annual liability, divided across your paychecks. Your employer withholds using the Georgia Department of Revenue withholding tables, so the per-paycheck Georgia figure on your stub can differ slightly from this estimate.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $60,000, single, biweekly, 0 dependents</h2>
        <p className="mt-2">Gross $2,307.69 per paycheck. Federal withholding $193.08, Georgia $86.37, Social Security $143.08, Medicare $33.46 — take-home <strong className="text-[var(--ink)]">$1,851.70</strong> per paycheck, $48,144.50 a year.</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much is my paycheck after taxes in Georgia?", a: "It depends on your pay, filing status and pay frequency. As an example, a single filer earning $60,000 a year in Georgia takes home about $48,144.50 a year — $1,851.70 every two weeks — after federal income tax ($5,020.00), Georgia income tax ($2,245.50) and Social Security and Medicare ($4,590.00). Enter your own salary above for your exact estimate." },
            { q: "What is the Georgia state income tax rate in 2026?", a: "Georgia taxes individual income at a flat rate of 4.99% for 2026. There are no Georgia tax brackets — the same 4.99% applies to every dollar of Georgia taxable income, whatever you earn. The rate was 5.19% in 2025 and was cut to 4.99% by HB 463, retroactive to 1 January 2026. After the $15,000 standard deduction for a single filer ($30,000 for a married couple filing jointly) and $5,000 per dependent, the tax is 4.99% of what is left." },
            { q: "Does Georgia have a local or city income tax?", a: "No. Georgia law prohibits cities, counties and school districts from levying a local income tax, so there is no Atlanta city income tax and no county income tax anywhere in the state. Your Georgia paycheck has one state income tax line — the flat 4.99% — and no local tax line." },
            { q: "Why is my actual paycheck different from this calculator?", a: "This calculator estimates your annual tax and divides it across your paychecks. Your employer withholds tax from each paycheck using IRS Publication 15-T (federal) and the Georgia Department of Revenue withholding tables (state), based on your Form W-4 and Form G-4 — and in 2026 Georgia employers withheld at 5.19% before 11 May and could use 4.99% from that date, even though the annual rate for the whole year is 4.99%. Those differences are normal and are settled when you file your return. If your pay stub is far off, check your W-4 and G-4 first." },
            { q: "How is overtime pay calculated in Georgia?", a: "Georgia has no separate overtime law, so the federal Fair Labor Standards Act applies: covered, nonexempt workers must be paid at least one and one-half times their regular rate for hours worked over 40 in a workweek. At $25.00 an hour, 5 overtime hours a week pay $37.50 an hour. This calculator applies the 1.5× rate to the overtime hours you enter." },
            { q: "Does Social Security tax stop at some point in the year?", a: "Yes. In 2026 Social Security tax (6.2%) applies only to the first $184,500 of wages, so the most you pay is $11,439.00 for the year. Once your pay from one employer passes $184,500, Social Security withholding stops for the rest of the year. Medicare (1.45%) has no cap, and an extra 0.9% Additional Medicare Tax is withheld on wages over $200,000." }
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
