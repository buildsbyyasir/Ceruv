"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { pennsylvaniaPaycheck } from "@/lib/tax/us-states-d";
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
type Locality = "none" | "philadelphia-resident" | "philadelphia-nonresident" | "pittsburgh";
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function PennsylvaniaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("25");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [locality, setLocality] = useState<Locality>("none");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return pennsylvaniaPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        locality,
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, locality]);

  const localTaxPerPeriod = result
    ? result.lines.filter((l) => /local|philadelphia|pittsburgh|wage tax/i.test(l.label)).reduce((n, l) => n + l.amountPerPeriod, 0)
    : 0;

  const resetForm = () => {
    setPayType("salary");
    setSalary("65000");
    setHourlyRate("25");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
    setLocality("none");
  };

  return (
    <CalculatorShell
      title="Pennsylvania Paycheck Calculator"
      heading="Pennsylvania Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Pennsylvania 2026 Rules"
      intro="Work out your Pennsylvania take-home pay for 2026. Pennsylvania charges a flat 3.07% state income tax with no deduction — plus federal withholding, Social Security, Medicare, and your local earned income tax where it applies."
      breadcrumb="Pennsylvania paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...ALL_STATES.filter((s) => s.href !== "/calculators/pennsylvania-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Pennsylvania paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your Pennsylvania Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="change-state" hint="Pick another state to switch.">
                <select id="change-state" value="/calculators/pennsylvania-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
              <Field label="Locality / local tax" htmlFor="locality" hint="Local tax can be larger than the state tax. Pick your locality — or leave it at 'No local tax' and the result shows the $0.00 local line explicitly.">
                <select id="locality" value={locality} onChange={(e) => setLocality(e.target.value as Locality)} className={selectClass}>
                  <option value="none">No local tax</option>
                  <option value="philadelphia-resident">Philadelphia — resident</option>
                  <option value="philadelphia-nonresident">Philadelphia — nonresident</option>
                  <option value="pittsburgh">Pittsburgh (Pittsburgh SD)</option>
                </select>
              </Field>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages — but Pennsylvania still taxes it: PA state tax is computed on gross pay before any 401(k) deduction.">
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
                    { label: <>PA state tax, annual</>, value: <>{formatUSD(result.stateTaxAnnual)}</> },
                    { label: <>Federal withheld, annual</>, value: <>{formatUSD(result.federalWithholdingAnnual)}</> },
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
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="Pennsylvania 401(k) and local tax notes">
                <p className="font-bold text-[#0f1524]">Your 401(k) is taxable in Pennsylvania — and local tax can exceed state tax</p>
                <p className="mt-1 text-[#4b5563]">
                  Pennsylvania taxes compensation before 401(k) and other retirement contributions — unlike the federal treatment, a 401(k) deduction does not reduce your Pennsylvania taxable wages, so the 3.07% applies to your full gross pay. Local earned income tax is separate: almost every Pennsylvania municipality and school district levies one (usually 1% combined), and Philadelphia charges its own Wage Tax instead — 3.74% for residents in the first half of 2026, 3.735% from 1 July 2026 (3.43% / 3.425% for nonresidents). The Philadelphia Wage Tax replaces the Act 32 earned income tax; it is never added on top of it. Under Act 32, where both a resident and a nonresident local tax could apply, the higher of the two applies — never both.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Pennsylvania Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-pennsylvania-paycheck-2026-take-home"
                  url="https://ceruv.com/calculators/pennsylvania-paycheck"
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
                    { label: "Pennsylvania state income tax (flat 3.07%, no deduction, no exemption) per paycheck", value: formatUSD(result.stateTaxPerPeriod) },
                    { label: "Pennsylvania state income tax per year", value: formatUSD(result.stateTaxAnnual) },
                    { label: "Local earned income tax per paycheck", value: locality === "none" ? "$0.00 — no municipality entered; your actual take-home pay may be lower" : formatUSD(localTaxPerPeriod) },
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
            "Pennsylvania state tax is a flat 3.07% on gross pay — no standard deduction, no personal exemption, no allowances, no filing-status effect.",
            "A 401(k) contribution lowers federal withholding wages but does not lower Pennsylvania taxable wages: PA state tax is computed on gross pay before the 401(k) deduction.",
            "Philadelphia Wage Tax uses the split 2026 rates: resident 3.74% for wages paid 1 January – 30 June 2026 and 3.735% from 1 July 2026; nonresident 3.43% / 3.425%. It replaces the Act 32 earned income tax.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
          ]}
          exclusions={[
            "The 0.07% Pennsylvania employee unemployment compensation (UC) contribution — not verified against a PA Department of Labor & Industry source, so it is excluded from this version.",
            "The Local Services Tax (LST) — up to $52 a year where the employee works; not included unless entered.",
            "Local earned income tax for municipalities other than the Philadelphia and Pittsburgh presets — use the PA DCED Municipal Statistics lookup for your exact rate.",
            "Bonuses and supplemental wages (federal 22% flat withholding — see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Pennsylvania then takes its flat 3.07% on your full gross pay — there is no deduction, no exemption and no filing-status adjustment, and a 401(k) contribution does not reduce it. Finally, local earned income tax applies where you live or work: almost every municipality and school district levies one, Philadelphia charges its own Wage Tax instead, and under Act 32 the higher of the resident and nonresident local rates applies where both could — never both.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example — $65,000, single, biweekly, no local tax</h2>
        <p className="mt-3">Gross $2,500.00 per paycheck. Federal withholding $216.15, Social Security $155.00, Medicare $36.25, Pennsylvania state tax $76.75, local tax $0.00 — take-home <strong className="text-[#0f1524]">$2,015.85</strong> per paycheck, $52,412.00 a year. The same earner living in Philadelphia pays another $2,429.38 a year in Wage Tax (split 2026 resident rates) — more than the $1,995.50 of state tax — leaving $49,982.62 a year. A nonresident working in Philadelphia pays $2,227.88 a year in Wage Tax, leaving $50,184.12.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Pennsylvania, at a glance (2026)</h2>
        <p className="mt-3">State income tax flat 3.07% (unchanged since 2004) · No standard deduction, no personal exemption, no allowances · 401(k) contributions are taxable in Pennsylvania · Philadelphia Wage Tax: resident 3.74% then 3.735% from 1 July 2026, nonresident 3.43% then 3.425% · Local Services Tax up to $52 a year · Act 32: the higher of the resident/nonresident local rate applies · Minimum wage $7.25/hour.</p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "How do I calculate my paycheck in Pennsylvania?", a: "Enter your gross pay, how often you're paid, and your filing status. The calculator applies 2026 federal withholding (IRS Publication 15-T), Social Security at 6.2% up to the $184,500 wage base, Medicare at 1.45%, Pennsylvania's flat 3.07% state tax, and your local earned income tax if you enter your municipality. What is left is your take-home pay for that pay period." },
            { q: "What is Pennsylvania's state income tax rate in 2026?", a: "Pennsylvania charges a flat 3.07% on all taxable income — the same rate for every filer, with no brackets, no standard deduction, and no personal exemption. The rate has been 3.07% since 2004 (Pennsylvania Department of Revenue)." },
            { q: "How much is $65,000 after tax in Pennsylvania?", a: "A single filer earning $65,000 a year, paid biweekly with no local tax, takes home about $52,412 a year — $2,015.85 per paycheck — after $5,620 of federal withholding, $4,030 of Social Security, $942.50 of Medicare, and $1,995.50 of Pennsylvania state tax. If you live in Philadelphia, the city's Wage Tax takes another $2,429.38, leaving $49,982.62. Enter your own pay above for your exact figure." },
            { q: "Does Pennsylvania have a local income tax?", a: "Yes — almost every Pennsylvania municipality and school district levies a local earned income tax, usually 1% combined. Philadelphia is the exception: it charges its own Wage Tax instead — 3.735% for residents (3.74% for the first half of 2026) and 3.425% for nonresidents. Because local rates vary by municipality, this calculator asks for your locality instead of guessing one rate for the whole state." },
            { q: "Why does my Pennsylvania take-home pay go up later in the year?", a: "Social Security tax stops once your wages for the year pass $184,500 (the 2026 wage base). If you earn $250,000, your Social Security withholding drops to $0 for the last part of the year — though the 0.9% Additional Medicare Tax starts once your pay passes $200,000. Your Pennsylvania state tax never stops; the 3.07% applies to every dollar, all year." },
            { q: "Is this PA paycheck calculator free, and is the result exact?", a: "Yes, it is free, with no signup. The result is an estimate based on the 2026 IRS withholding tables and Pennsylvania's published rates. Your actual paycheck also depends on your W-4, any pre-tax deductions such as a 401(k), and your municipality's exact local rate — so check your pay stub against it, and treat this as a planning estimate, not tax advice." },
          ]}
        />
      </section>
    </CalculatorShell>
  );
}
