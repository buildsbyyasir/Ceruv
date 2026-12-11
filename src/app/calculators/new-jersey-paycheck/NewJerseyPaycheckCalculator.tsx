"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { newJerseyPaycheck } from "@/lib/tax/us-states-d";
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

export default function NewJerseyPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("78000");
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
      return newJerseyPaycheck({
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

  const njPayrollPerPeriod = (re: RegExp) =>
    result
      ? result.lines.filter((l) => re.test(l.label)).reduce((n, l) => n + l.amountPerPeriod, 0)
      : 0;

  const resetForm = () => {
    setPayType("salary");
    setSalary("78000");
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
      title="New Jersey Paycheck Calculator"
      heading="New Jersey Paycheck Calculator"
      badge="100% Free • No Account Required • Verified New Jersey 2026 Rules"
      intro="See what lands in your bank account from a New Jersey paycheck — federal withholding, Social Security and Medicare, New Jersey Gross Income Tax, and the three New Jersey payroll contributions (unemployment, disability and family leave), broken down line by line."
      breadcrumb="New Jersey paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/new-jersey-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="New Jersey paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your New Jersey Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
                <select id="change-state" value="/calculators/new-jersey-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages and FICA wages. 401(k) contributions up to the federal limit are excluded from New Jersey gross income.">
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
                    { label: <>NJ tax (est.), annual</>, value: <>{formatUSD(result.stateTaxAnnual)}</> },
                    { label: <>NJ liability, annual</>, value: <>{formatUSD(result.stateLiabilityAnnual)}</> },
                  ]}
                  footnote={<>Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
                    {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}</>}
                />
              </div>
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
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="New Jersey withholding estimate warning">
                <p className="font-bold text-[#0f1524]">Why your pay stub may show a higher New Jersey number</p>
                <p className="mt-1 text-[#4b5563]">
                  The New Jersey line above is an <strong className="text-[#0f1524]">estimate</strong>: your annual New Jersey liability under Tables A/B, divided by your pay periods. Your employer withholds using the state&apos;s NJ-WT tables, and actual NJ withholding runs higher than this annual-liability estimate in the cases checked: a $78,000 biweekly earner actually had $118.39 withheld per check against the estimator&apos;s $106.87 (+$11.52 per check, +$299.52 a year); a $250,000 biweekly earner had $581.44 withheld against $528.27 (+$53.17 per check); a $28-an-hour, 45-hour-week earner had $48.35 withheld a week against $43.72 (+$4.63 a week). Treat the NJ line as a planning estimate and your pay stub as the final word. New Jersey has no local income tax withheld from employees, and NJ–PA reciprocity (Form NJ-165) covers Pennsylvania state tax for New Jersey residents working in Pennsylvania — it does not cover Philadelphia&apos;s local Wage Tax.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="New Jersey Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-new-jersey-paycheck-2026-take-home"
                  url="https://ceruv.com/calculators/new-jersey-paycheck"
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
                    { label: "NJ income tax (estimated — annual liability ÷ pay periods) per paycheck — Tables A/B, 1.4% to 10.75%", value: formatUSD(result.stateTaxPerPeriod) },
                    { label: "NJ income tax (estimated) per year", value: formatUSD(result.stateTaxAnnual) },
                    { label: "NJ unemployment / workforce (0.425% on the first $44,800) per paycheck", value: formatUSD(njPayrollPerPeriod(/unemployment|workforce/i)) },
                    { label: "NJ Temporary Disability Insurance (0.19% on the first $171,100) per paycheck", value: formatUSD(njPayrollPerPeriod(/disability|TDI/i)) },
                    { label: "NJ Family Leave Insurance (0.23% on the first $171,100) per paycheck", value: formatUSD(njPayrollPerPeriod(/family leave|FLI/i)) },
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
            "New Jersey tax is an ESTIMATOR: the annual New Jersey liability under Table A (single / married filing separately) or Table B (joint / head of household), divided by pay periods. It is not the employer's exact NJ-WT withholding — actual withholding runs higher in the cases checked (see the note above).",
            "New Jersey has no standard deduction. NJ taxable income is gross less the personal exemptions: $1,000 per filer ($2,000 joint), $1,500 per dependent, $1,000 for age 65+ / blind / disabled, $6,000 for an honorably discharged veteran, and $1,000 for a dependent attending college full-time under 22.",
            "401(k) contributions up to the federal limit are excluded from New Jersey gross income.",
            "NJ payroll contributions: unemployment/workforce 0.425% on the first $44,800 of wages; Temporary Disability Insurance 0.19% and Family Leave Insurance 0.23%, both on the first $171,100.",
            "New Jersey has no local income tax withheld from employees.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
          ]}
          exclusions={[
            "The exact NJ-WT per-period withholding tables — the NJ line is the annual-liability estimator, not NJ-WT withholding.",
            "New Jersey tax credits as computed values.",
            "Bonuses and supplemental wages (federal 22% flat withholding — see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. New Jersey then taxes its own taxable income — gross less the personal exemptions ($1,000 per filer, $1,500 per dependent, plus the 65+, blind/disabled, veteran and college-dependent amounts) — under Table A or Table B, from 1.4% on the first $20,000 to 10.75% above $1,000,000. New Jersey has no standard deduction. Three more employee contributions come out of every New Jersey paycheck: unemployment/workforce at 0.425% on the first $44,800 of wages, Temporary Disability Insurance at 0.19% and Family Leave Insurance at 0.23%, both on the first $171,100. The NJ income-tax line is the annual liability divided by pay periods — an estimate, not the NJ-WT withholding your employer actually applies.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example — $78,000, single, biweekly</h2>
        <p className="mt-3">Gross $3,000.00 per paycheck. Federal withholding $320.38, Social Security $186.00, Medicare $43.50, New Jersey income tax (estimated) $106.87, unemployment/workforce $7.32, TDI $5.70, FLI $6.90 — take-home <strong className="text-[#0f1524]">$2,323.33</strong> per paycheck, $60,406.35 a year. NJ taxable income is $77,000 ($78,000 less the $1,000 personal exemption), taxed at $2,778.65 for the year. A $250,000 earner shows the caps: Social Security stops at $11,439.00, Additional Medicare adds $450.00, TDI and FLI cap at $325.09 and $393.53 — take-home $6,482.23 per biweekly paycheck, $168,537.93 a year.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">New Jersey, at a glance (2026)</h2>
        <p className="mt-3">Income tax Table A / Table B, 1.4% to 10.75% · No standard deduction; personal exemptions $1,000 per filer ($2,000 joint), $1,500 per dependent, $1,000 age 65+ / blind / disabled, $6,000 veteran, $1,000 college dependent under 22 · 401(k) contributions up to the federal limit excluded from NJ gross income · Unemployment/workforce 0.425% on the first $44,800 · TDI 0.19% and FLI 0.23% on the first $171,100 · No local income tax · Minimum wage $15.92/hour · NJ–PA reciprocity (Form NJ-165) covers Pennsylvania state tax, not Philadelphia local tax.</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How much tax is taken out of my paycheck in New Jersey?", a: "It depends on your pay, but every New Jersey paycheck has the same lines: federal income tax withholding, Social Security (6.2% up to $184,500 in 2026), Medicare (1.45%), New Jersey income tax (1.4% to 10.75%), and three small New Jersey contributions — unemployment/workforce (0.425% on the first $44,800), Temporary Disability Insurance (0.19%) and Family Leave Insurance (0.23%), both on the first $171,100. Enter your pay above and the calculator shows each line for your paycheck." },
            { q: "What is the New Jersey state income tax rate?", a: "New Jersey taxes income in steps, from 1.4% on the first $20,000 of taxable income to 10.75% above $1,000,000. The steps are different for single filers and for married couples filing jointly — joint filers get an extra 2.45% step. New Jersey has no standard deduction; instead you subtract a $1,000 personal exemption ($2,000 on a joint return) and $1,500 per dependent before the rates apply." },
            { q: "What are TDI and FLI on my New Jersey pay stub?", a: "TDI is Temporary Disability Insurance — it pays part of your wages if you cannot work because of an illness, injury or pregnancy. FLI is Family Leave Insurance — it pays for time off to bond with a new child or care for a seriously ill family member. In 2026 you pay 0.19% of wages into TDI and 0.23% into FLI, both on the first $171,100 of wages — a combined maximum of $718.62 a year. Your employer also pays into TDI; FLI is paid entirely by employees." },
            { q: "Does New Jersey have a local or city income tax?", a: "No. No New Jersey town or city withholds an income tax from your pay. Newark and Jersey City charge a 1% payroll tax, but it is paid by your employer, not taken out of your paycheck. If you live in New Jersey and work in Philadelphia or New York, the other city's or state's tax is a separate matter — this calculator covers New Jersey only; use the state selector above for another state." },
            { q: "Why is my New Jersey take-home pay different from my employer's withholding?", a: "This calculator estimates your New Jersey tax as your annual NJ tax divided by your pay periods. Your employer withholds using the state's NJ-WT tables, which can differ by a few dollars per check — and in the cases checked, actual withholding ran higher than the estimate: $118.39 against $106.87 per biweekly check at $78,000, and $581.44 against $528.27 at $250,000. Your W-4 choices change your federal withholding too. Your final tax bill is settled when you file your return — withholding is the amount held back during the year, not the final bill." },
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
