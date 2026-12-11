"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { ohioPaycheck } from "@/lib/tax/us-states-a";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, secondaryButtonClass, selectClass } from "@/components/calculator/CalculatorShell";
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

export default function OhioPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("22");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [exemptions, setExemptions] = useState("1");
  const [muniRate, setMuniRate] = useState("");
  const [sditRate, setSditRate] = useState("");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return ohioPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        exemptions: Math.max(0, Math.floor(num(exemptions))),
        municipalRatePct: muniRate.trim() === "" ? 0 : num(muniRate),
        schoolDistrictRatePct: sditRate.trim() === "" ? 0 : num(sditRate),
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, exemptions, muniRate, sditRate]);

  const resetForm = () => {
    setPayType("salary");
    setSalary("65000");
    setHourlyRate("22");
    setRegHours("40");
    setOtHours("5");
    setFreq("biweekly");
    setStatus("single");
    setYtd("0");
    setK401Pct("0");
    setExemptions("1");
    setMuniRate("");
    setSditRate("");
  };

  return (
    <CalculatorShell
      title="Ohio Paycheck Calculator"
      heading="Ohio Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Ohio 2026 Rules"
      intro="Estimate your Ohio take-home pay after federal, Ohio and FICA taxes. Free 2026 paycheck calculator for salary and hourly pay, with overtime and local tax."
      breadcrumb="Ohio paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...TIER_A_STATES.filter((s) => s.href !== "/calculators/ohio-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Ohio paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your Ohio Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="change-state" hint="Ohio is fixed on this page — pick another state to switch.">
                <select id="change-state" value="/calculators/ohio-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
              <Field label="Personal exemptions (self + spouse + dependents)" htmlFor="exemptions" hint="Ohio personal exemption per person depends on MAGI: $2,400 (≤$40,000), $2,150 ($40,001–$80,000), $1,900 ($80,001–$500,000), $0 (≥$500,000). Default 1.">
                <input id="exemptions" inputMode="decimal" value={exemptions} onChange={(e) => setExemptions(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Municipal income tax rate (% of gross wages, optional)" htmlFor="muni" hint="Leave blank for the state-only result. Check your pay stub or ODT's Finder — rates are never pre-filled.">
                <input id="muni" inputMode="decimal" value={muniRate} onChange={(e) => setMuniRate(e.target.value)} placeholder="Blank = 0%" className={inputClass} />
              </Field>
              <Field label="School-district income tax rate (% of Ohio taxable income, optional)" htmlFor="sdit" hint="Leave blank for the state-only result. Check your pay stub or ODT's Finder — rates are never pre-filled.">
                <input id="sdit" inputMode="decimal" value={sditRate} onChange={(e) => setSditRate(e.target.value)} placeholder="Blank = 0%" className={inputClass} />
              </Field>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal and Ohio withholding wages. Still subject to Social Security and Medicare.">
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
                    { label: <>Ohio tax, annual</>, value: <>{formatUSD(result.stateLiabilityAnnual)}</> },
                    { label: <>Ohio withholding, annual</>, value: <>{formatUSD(result.ohioWithholdingAnnual)}</> },
                  ]}
                  footnote={<>Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
                    {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}</>}
                />
              </div>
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
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="Ohio 2026 flat tax and base charge">
                <p className="font-bold text-[#0f1524]">Ohio 2026: flat 2.75% — and a $332 base charge, not a deduction</p>
                <p className="mt-1 text-[#4b5563]">
                  Ohio taxable income of $26,050 or less owes <strong className="text-[#0f1524]">$0</strong>. Above that, the tax is <strong className="text-[#0f1524]">$332.00 + 2.75%</strong> of the amount over $26,050 — the $332 applies in full the moment you cross the threshold (at $26,051 the tax is $332.03). Your Ohio taxable income here is <strong className="text-[#0f1524]">{formatUSD(result.ohioTaxableIncome)}</strong>, so your 2026 Ohio liability is <strong className="text-[#0f1524]">{formatUSD(result.stateLiabilityAnnual)}</strong> a year. The 2025 3.125% tier above $100,000 and the $342 base are gone (H.B. 96). The ODT withholding formula would take about <strong className="text-[#0f1524]">{formatUSD(result.ohioWithholdingAnnual)}</strong> a year — it over-withholds at the top (up to 3.4% vs the 2.75% liability rate) and is shown only as a comparison, never as the tax. Note: ODT&apos;s own 2026 IT 1040 ES worksheet still prints the superseded 2025 brackets — the statute governs, not that worksheet.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Ohio Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-ohio-paycheck-2026-take-home"
                  url="https://ceruv.com/calculators/ohio-paycheck"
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
                    { label: "Ohio taxable income", value: formatUSD(result.ohioTaxableIncome) },
                    { label: "Ohio income tax liability ($332 + 2.75%) per year", value: formatUSD(result.stateLiabilityAnnual) },
                    { label: "Ohio withholding (ODT Optional Computer Formula) per year — comparison only", value: formatUSD(result.ohioWithholdingAnnual) },
                    { label: "Local tax (municipal + school district) per year", value: result.localTaxAnnual > 0 ? formatUSD(result.localTaxAnnual) : "$0.00 — none entered (state-only result)" },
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
            "Headline Ohio figure is the ANNUAL LIABILITY ($332 + 2.75% above $26,050) divided by pay periods — not a payroll withholding engine.",
            "Ohio taxable income = gross (less any pre-tax 401(k)) less personal exemptions by MAGI tier.",
            "Local tax, if entered, is municipal on gross wages plus school-district on Ohio taxable income.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
          ]}
          exclusions={[
            "Ohio credits (exemption credit, retirement-income credit, senior-citizen credit, joint filing credit) — not verified, not modelled.",
            "Business income (first $250,000 deductible, 3% above) — out of scope for this W-2 calculator.",
            "City / school-district rates unless you enter them — never pre-filled (rates were not verified from an official source).",
            "Bonuses and supplemental wages — see the bonus calculator.",
            "Age 65+ / blindness additions to the federal standard deduction.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A. Social Security (6.2%) applies only to the first $184,500 of wages in 2026; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Ohio then taxes nonbusiness income at a flat 2.75% above $26,050, plus the $332 base charge — one table for every filing status; filing status matters only through the personal exemptions. Local tax is separate and opt-in: Ohio cities and school districts levy their own income taxes at rates that vary by locality, so the calculator never guesses one for you.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example — $65,000, single, biweekly</h2>
        <p className="mt-3">Ohio taxable income $62,850 (after the $2,150 exemption). Ohio tax $332.00 + 2.75% × $36,800 = <strong className="text-[#0f1524]">$1,344.00</strong> a year. Gross $2,500.00 per paycheck, federal $216.15, Social Security $155.00, Medicare $36.25, Ohio $51.69 — take-home <strong className="text-[#0f1524]">$2,040.91</strong> per paycheck, $53,063.50 a year (state-only).</p>
      </section>
    </CalculatorShell>
  );
}
