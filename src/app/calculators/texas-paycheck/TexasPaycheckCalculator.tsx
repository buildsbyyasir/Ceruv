"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { texasPaycheck } from "@/lib/tax/us-states-c";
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

export default function TexasPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("52000");
  const [hourlyRate, setHourlyRate] = useState("20");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("10");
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
      return texasPaycheck({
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
    setSalary("52000");
    setHourlyRate("20");
    setRegHours("40");
    setOtHours("10");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
  };

  return (
    <CalculatorShell
      title="Texas Paycheck Calculator"
      heading="Texas Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Texas 2026 Rules"
      intro="Work out your Texas take-home pay for 2026. Texas has no state income tax on wages — enter your salary or hourly pay and see federal tax, Social Security, Medicare and your net pay per paycheck."
      breadcrumb="Texas paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/texas-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Texas paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Texas Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
            <select id="change-state" value="/calculators/texas-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
                    { label: <>Texas state tax</>, value: <>$0.00</> },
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

<section className="mt-6 rounded-[14px] border border-green-200 bg-green-50 p-5 text-sm leading-6" aria-label="No Texas state income tax">
              <p className="font-bold text-[#0f1524]">No Texas state income tax on wages — $0.00</p>
              <p className="mt-1 text-[#4b5563]">
                Texas does not tax the net incomes of individuals: the Texas Constitution (Article VIII, §24-a) forbids the legislature from imposing one, and the Texas Comptroller states: “Texans pay federal income taxes but not state or local income taxes.” The state line above is <strong className="text-[#0f1524]">$0.00</strong> at every income level, and there is no Texas income-tax return and no state withholding on a Texas paycheck. Your only paycheck taxes in Texas are federal withholding, Social Security and Medicare. If you live in Texas but work in another state, that state’s rules may apply.
              </p>
            </section>

            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Texas Paycheck Calculator — Your take-home pay estimate"
                filename="ceruv-texas-paycheck-2026-take-home"
                url="https://ceruv.com/calculators/texas-paycheck"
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
                  { label: "Texas state income tax", value: "$0.00 — Texas has no state income tax on wages (Tex. Const. art. VIII §24-a)" },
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
            "Texas state income tax on wages is $0.00 at every income level (Tex. Const. art. VIII §24-a; Texas Comptroller Pub. 96-1774).",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week."
          ]}
          exclusions={[
            "Texas state tax (there is none on wages).",
            "Bonuses and supplemental wages (federal flat 22% withholding — see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction.",
            "Texarkana reciprocity — no toggle in v1; a Texas resident working in another state may owe that state’s tax."
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Texas adds nothing — the state line is $0.00, so a Texas paycheck keeps more of every dollar than the same salary in a taxing state. Overtime is paid at 1.5 times your regular rate for hours over 40 in a workweek under the federal Fair Labor Standards Act — Texas has no separate overtime law and no daily overtime — and overtime pay is taxed like other wages for withholding.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $52,000, single, biweekly</h2>
        <p className="mt-2">Gross $2,000.00 per paycheck. Federal withholding $156.15, Social Security $124.00, Medicare $29.00, Texas state tax $0.00 — take-home <strong className="text-[var(--ink)]">$1,690.85</strong> per paycheck, $43,962.10 a year (sum of the 26 paychecks; the unrounded annual figure is $43,962.00 — a $0.10 rounding difference, disclosed not hidden).</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much is $60,000 a year after taxes in Texas?", a: "A single filer on $60,000 in Texas, paid biweekly with no pre-tax deductions, takes home about $50,390 a year — $1,938 per paycheck — under 2026 rules. Federal withholding is about $5,020 a year and Social Security plus Medicare about $4,590. Texas state income tax is $0. Use the calculator above for your exact filing status and pay frequency." },
            { q: "Does Texas have a state income tax?", a: "No. Texas does not tax the net incomes of individuals — the Texas Constitution (Article VIII, §24-a) forbids the legislature from imposing one, and the Texas Comptroller states: “Texans pay federal income taxes but not state or local income taxes.” There is no Texas income-tax return and no state withholding on a Texas paycheck." },
            { q: "What taxes come out of a Texas paycheck?", a: "Three: federal income tax (withheld per IRS Publication 15-T from your W-4), Social Security at 6.2% of wages up to $184,500 in 2026, and Medicare at 1.45% of all wages, plus 0.9% Additional Medicare Tax on wages over $200,000 with one employer. Texas adds nothing — no state or local income tax, and no state disability or paid-leave deduction." },
            { q: "How is overtime taxed in Texas?", a: "Overtime is paid at 1.5 times your regular rate for hours over 40 in a workweek under the federal Fair Labor Standards Act — Texas has no separate overtime law and no daily overtime. Overtime pay is taxed like other wages for withholding; it is not tax-free on your paycheck. Enter your overtime hours in the calculator to see the effect on one representative week." },
            { q: "Why is my actual paycheck different from this estimate?", a: "Your employer withholds from your actual Form W-4 (dependents, other income, extra withholding), your pre-tax deductions such as a 401(k) or health premiums, and your year-to-date wages — Social Security stops once you reach $184,500 for the year, and Additional Medicare starts over $200,000. This calculator is an estimate; your employer’s payroll is the authority for your real paycheck." }
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
