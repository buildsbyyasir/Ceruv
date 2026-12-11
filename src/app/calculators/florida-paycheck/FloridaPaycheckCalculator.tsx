"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { floridaPaycheck } from "@/lib/tax/us-states-c";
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

export default function FloridaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("60000");
  const [hourlyRate, setHourlyRate] = useState("30");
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
      return floridaPaycheck({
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
    setSalary("60000");
    setHourlyRate("30");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
  };

  return (
    <CalculatorShell
      title="Florida Paycheck Calculator"
      heading="Florida Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Florida 2026 Rules"
      intro="See what you actually take home from a Florida paycheck — federal tax, Social Security and Medicare, with $0 Florida state income tax."
      breadcrumb="Florida paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/florida-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Florida paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Florida Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
            <select id="change-state" value="/calculators/florida-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
                    { label: <>Florida state tax</>, value: <>$0.00</> },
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

<section className="mt-6 rounded-[14px] border border-green-200 bg-green-50 p-5 text-sm leading-6" aria-label="No Florida state income tax">
              <p className="font-bold text-[#0f1524]">No Florida state income tax on wages — $0.00</p>
              <p className="mt-1 text-[#4b5563]">
                Florida does not impose a personal income tax, so <strong className="text-[#0f1524]">$0.00</strong> is withheld for the state on every Florida paycheck. The Florida Department of Revenue confirms this (FAQ 1466), citing Section 5 of the Florida Constitution. No state or local income tax is modelled for Florida. Your only paycheck taxes in Florida are federal withholding, Social Security and Medicare.
              </p>
            </section>

            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Florida Paycheck Calculator — Your take-home pay estimate"
                filename="ceruv-florida-paycheck-2026-take-home"
                url="https://ceruv.com/calculators/florida-paycheck"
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
                  { label: "Florida state income tax", value: "$0.00 — Florida has no personal income tax (FL DOR FAQ 1466)" },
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
            "Florida state income tax on wages is $0.00 at every income level (FL DOR FAQ 1466; Fla. Const. Art. VII §5).",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week."
          ]}
          exclusions={[
            "Florida state tax (there is none on wages).",
            "Bonuses and supplemental wages (see the bonus calculator).",
            "Self-employment tax for freelancers or 1099 workers.",
            "Working in a different state from where you live.",
            "Age 65+ / blindness additions to the federal standard deduction."
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Florida adds nothing — the state line is $0.00. Overtime is paid at 1.5 times your regular rate for hours over 40 in a workweek under the federal Fair Labor Standards Act — Florida has no separate state overtime rule — and overtime pay is taxed like other wages for withholding.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $60,000, single, biweekly</h2>
        <p className="mt-2">Gross $2,307.69 per paycheck. Federal withholding $193.08, Social Security $143.08, Medicare $33.46, Florida state tax $0.00 — take-home <strong className="text-[var(--ink)]">$1,938.07</strong> per paycheck, $50,390.00 a year.</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "Does Florida take state income tax out of my paycheck?", a: "No. Florida does not impose a personal income tax, so $0.00 is withheld for the state on every Florida paycheck. The Florida Department of Revenue confirms this, citing Section 5 of the Florida Constitution. You still pay federal income tax, Social Security and Medicare." },
            { q: "How much will I take home in Florida on a $60,000 salary?", a: "A single filer paid biweekly takes home about $1,938.07 per paycheck ($50,390.00 a year) under 2026 rules, with no deductions: $193.08 federal withholding, $143.08 Social Security and $33.46 Medicare per check, and $0 Florida state tax. Enter your own salary above for your exact figure — filing status, pay frequency and deductions change it." },
            { q: "Is this calculator’s federal tax the same as my tax bill?", a: "No. It estimates what is withheld from each paycheck using IRS Publication 15-T. Your final tax bill or refund is settled when you file your return — credits, other income and a second job can change it." },
            { q: "Why does Social Security stop coming out of my paycheck late in the year?", a: "Social Security tax (6.2%) only applies to the first $184,500 of wages in 2026. Once you pass that amount, withholding stops for the rest of the year and those paychecks are higher. Medicare (1.45%) has no cap. On wages over $200,000 (single filer) an extra 0.9% Additional Medicare Tax applies." },
            { q: "Does the calculator include overtime?", a: "Yes. Enter your hourly rate and hours per week: hours over 40 in a week are paid at 1.5× your regular rate under the federal Fair Labor Standards Act, and that overtime pay is included in your gross pay before tax. Florida has no separate state overtime rule." },
            { q: "What if I’m self-employed, or I live in one state and work in another?", a: "This calculator is for W-2 employees who live and work in Florida. It does not model self-employment tax for freelancers or 1099 workers, and it does not handle working in a different state from where you live. Use your gross pay from your pay stub and check with a tax professional for those cases." }
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
