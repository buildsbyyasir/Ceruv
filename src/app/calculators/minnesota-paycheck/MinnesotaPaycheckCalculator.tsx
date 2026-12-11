"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { minnesotaPaycheck } from "@/lib/tax/us-states-d";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, secondaryButtonClass, selectClass } from "@/components/calculator/CalculatorShell";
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
  { href: "/calculators/new-jersey-paycheck", name: "New Jersey" },
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function MinnesotaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("28");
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
      return minnesotaPaycheck({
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

  const phaseoutApplies =
    annualGross > 244400 || (status === "married-separate" && annualGross > 122200);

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
    setDependents("0");
  };

  return (
    <CalculatorShell
      title="Minnesota Paycheck Calculator"
      heading="Minnesota Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Minnesota 2026 Rules"
      intro="See what you'll actually take home from a Minnesota paycheck — federal withholding, Social Security and Medicare, and Minnesota's graduated income tax (5.35% to 9.85%), broken down line by line."
      breadcrumb="Minnesota paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/minnesota-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Minnesota paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your Minnesota Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
                <select id="change-state" value="/calculators/minnesota-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
                  <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="Hours over 40 in a workweek, paid at time-and-a-half (FLSA). Minnesota's own 48-hour threshold applies only to employers not covered by the FLSA.">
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
              <Field label="Dependents" htmlFor="dependents" hint="Each dependent adds a $5,300 Minnesota dependent exemption.">
                <input id="dependents" inputMode="numeric" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal and Minnesota withholding wages. Still subject to Social Security and Medicare.">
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
                    { label: <>Minnesota tax, annual</>, value: <>{formatUSD(result.stateTaxAnnual)}</> },
                    { label: <>MN liability, annual</>, value: <>{formatUSD(result.stateLiabilityAnnual)}</> },
                  ]}
                  footnote={<>Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
                    {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}</>}
                />
              </div>
              {phaseoutApplies && (
                <div role="alert" className="mt-6 rounded-[14px] border border-amber-300 bg-amber-50 p-5 text-sm leading-6">
                  <p className="font-bold text-[#0f1524]">Standard-deduction phaseout not modelled</p>
                  <p className="mt-1 text-[#4b5563]">Your income is above the level where Minnesota reduces the standard deduction ($244,400 AGI, or $122,200 for married filing separately). This estimate does not include that reduction, so it may understate your Minnesota tax.</p>
                </div>
              )}
              {result.warnings.length > 0 && (
                <div role="alert" className="mt-6 rounded-[14px] border border-amber-300 bg-amber-50 p-5 text-sm leading-6">
                  <p className="font-bold text-[#0f1524]">Please read before relying on this result</p>
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-[#4b5563]">
                    {result.warnings.map((w, i) => <li key={i}>{w}</li>)}
                  </ul>
                </div>
              )}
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
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="Minnesota annual liability labelling">
                <p className="font-bold text-[#0f1524]">The Minnesota line is an annual-liability estimate, not your withholding</p>
                <p className="mt-1 text-[#4b5563]">
                  The Minnesota figure above is estimated from Minnesota&apos;s 2026 tax brackets on your annual taxable income, divided by your pay periods. Your employer&apos;s withholding (Form W-4MN) may differ slightly. Withholding is the amount held back during the year; the annual liability is the tax you actually owe for the year, settled on your return. On a real return, Minnesota uses Tax Tables below $100,000 of taxable income — the table figure can differ from this schedule figure by a few dollars. Minnesota has no local income tax: the local line is $0.00 in Minneapolis, Duluth, Rochester or anywhere else in the state.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Minnesota Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-minnesota-paycheck-2026-take-home"
                  url="https://ceruv.com/calculators/minnesota-paycheck"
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
                    { label: `Minnesota income tax (${result.stateTaxKind}, annual method) per paycheck — 5.35% to 9.85% graduated rates`, value: formatUSD(result.stateTaxPerPeriod) },
                    { label: "Minnesota income tax per year", value: formatUSD(result.stateTaxAnnual) },
                    { label: "Local income tax", value: "$0.00 — Minnesota has no local income tax" },
                  ]}
                />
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
            "Gross pay is treated as federal AGI (less any pre-tax 401(k) entered).",
            "Minnesota tax is estimated by the annual-liability method: Minnesota taxable income is gross less the Minnesota standard deduction ($15,300 single, $30,600 joint, $23,000 head of household) less $5,300 per dependent, taxed at 5.35%, 6.80%, 7.85% and 9.85%.",
            "Minnesota has no local income tax — the local line is $0.00 everywhere in the state.",
            "Minnesota Paid Leave is not included in the headline result: whether your employer deducts it varies, and the employee share at a small employer is up to 0.22% of wages.",
            "Hourly pay annualises the entered week over 52 weeks at the 40-hour FLSA overtime threshold; real overtime varies week to week.",
          ]}
          exclusions={[
            "The Minnesota standard-deduction phaseout above $244,400 AGI ($122,200 married filing separately) — not modelled; a warning is shown above that income.",
            "The MDOR W-4MN withholding computer-formula tables — the Minnesota line is the annual-liability estimate, not a reproduction of employer withholding.",
            "The Minnesota Tax Tables below $100,000 of taxable income — the table figure can differ from the schedule figure by a few dollars.",
            "Bonuses and supplemental wages (federal 22% flat withholding — see the bonus calculator).",
            "Age 65+ / blindness additions to the standard deduction, itemised deductions, and the 1% net investment income surtax over $1,000,000.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Minnesota then taxes its own taxable income — gross less the Minnesota standard deduction ($15,300 single / $30,600 joint / $23,000 head of household) and $5,300 per dependent — at four graduated rates: 5.35% on the first $33,310 (single), 6.80% to $109,430, 7.85% to $203,150, and 9.85% above that. That Minnesota figure is an annual-liability estimate divided by pay periods, not your employer&apos;s W-4MN withholding, and the two can differ by a few dollars per check.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example — $65,000, single, biweekly</h2>
        <p className="mt-3">Gross $2,500.00 per paycheck. Federal withholding $216.15, Social Security $155.00, Medicare $36.25, Minnesota income tax $111.41 — take-home <strong className="text-[#0f1524]">$1,981.19</strong> per paycheck, $51,510.89 a year ($5,620.00 federal, $4,030.00 Social Security, $942.50 Medicare, $2,896.61 Minnesota for the year). A high earner shows the edges: single, $220,000, monthly — federal $41,704.00, Social Security capped at $11,439.00, Medicare $3,190.00, Additional Medicare $180.00, Minnesota tax $14,467.95 — take-home <strong className="text-[#0f1524]">$12,418.25</strong> a month, $149,019.05 a year.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Minnesota, at a glance (2026)</h2>
        <p className="mt-3">Income tax 5.35% / 6.80% / 7.85% / 9.85% · Minnesota standard deduction $15,300 single / $30,600 joint / $23,000 head of household · Dependent exemption $5,300 each · No local income tax anywhere in the state · Minimum wage $11.41/hour · Overtime 1.5× after 40 hours a week for most employers (Minnesota&apos;s own 48-hour rule covers only employers not covered by the FLSA).</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much is a $65,000 salary after taxes in Minnesota?", a: "A single filer earning $65,000 a year, paid biweekly with no deductions, takes home about $1,981 per paycheck ($51,511 a year). That is $5,620 federal income tax, $4,973 Social Security and Medicare, and $2,897 Minnesota income tax for the year. See the worked example on this page for the full breakdown." },
            { q: "Does Minnesota have a local income tax?", a: "No. No city, county, or school district in Minnesota taxes your wages — state law prohibits it. A paycheck in Minneapolis faces the same state withholding as one in Duluth or Rochester. Your paycheck shows federal tax and Minnesota state tax only (plus Social Security and Medicare)." },
            { q: "What is Minnesota's income tax rate in 2026?", a: "Minnesota has four graduated rates: 5.35%, 6.80%, 7.85%, and 9.85%. A single filer pays 5.35% on the first $33,310 of Minnesota taxable income and reaches the top 9.85% rate above $203,150. Only the income inside each bracket is taxed at that rate — the top rate never applies to your whole salary." },
            { q: "How is Minnesota tax different from federal tax?", a: "Two ways that matter for your paycheck. First, Minnesota has its own standard deduction — $15,300 for a single filer in 2026 ($30,600 married filing jointly), which is different from the federal $16,100 / $32,200. Second, Minnesota's top rate (9.85%) is much higher than most states, so Minnesota tax is a bigger slice of a high earner's paycheck than in a neighbouring state. Federal tax, Social Security, and Medicare are the same in every state." },
            { q: "When does overtime start in Minnesota — 40 or 48 hours?", a: "Usually 40 hours. Most Minnesota employers are covered by the federal Fair Labor Standards Act, which requires time-and-a-half after 40 hours in a workweek. Minnesota's own law sets the threshold at 48 hours, but it only applies to employers not covered by the federal law. This calculator uses 40 hours by default." },
            { q: "What is the Minnesota Paid Leave deduction on my paycheck?", a: "Minnesota Paid Leave started on 1 January 2026. It is funded by a premium shared between employer and employee, and the employee share at a small employer is up to 0.22% of wages. Some employers pay the whole premium, so some workers will not see this line at all. This calculator leaves Paid Leave out of the headline take-home figure." },
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
