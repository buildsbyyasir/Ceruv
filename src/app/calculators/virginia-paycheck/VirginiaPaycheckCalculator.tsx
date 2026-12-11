"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { virginiaPaycheck } from "@/lib/tax/us-states-a";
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

export default function VirginiaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("28");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("5");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [personal, setPersonal] = useState("1");
  const [ageBlind, setAgeBlind] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return virginiaPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        personalExemptions: Math.max(0, Math.floor(num(personal))),
        ageBlindExemptions: Math.max(0, Math.floor(num(ageBlind))),
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, personal, ageBlind]);

  const vaGap = result ? Math.round((result.virginiaWithholdingAnnual - result.stateLiabilityAnnual) * 100) / 100 : 0;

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
    setPersonal("1");
    setAgeBlind("0");
  };

  return (
    <CalculatorShell
      title="Virginia Paycheck Calculator"
      heading="Virginia Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Virginia 2026 Rules"
      intro="Work out your Virginia take-home pay for 2026. Enter your salary or hourly wage and see federal withholding, Social Security, Medicare, and Virginia income tax (2%–5.75%) line by line."
      breadcrumb="Virginia paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...TIER_A_STATES.filter((s) => s.href !== "/calculators/virginia-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Virginia paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your Virginia Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="change-state" hint="Virginia is fixed on this page — pick another state to switch.">
                <select id="change-state" value="/calculators/virginia-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
              <Field label="Filing status" htmlFor="status" hint="Head of household files Virginia as Single.">
                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                  <option value="single">Single</option>
                  <option value="married-joint">Married filing jointly</option>
                  <option value="head-of-household">Head of household</option>
                  <option value="married-separate">Married filing separately</option>
                </select>
              </Field>
              <Field label="VA-4 personal exemptions" htmlFor="personal" hint="$930 each (self, spouse, dependents). Default 1.">
                <input id="personal" inputMode="decimal" value={personal} onChange={(e) => setPersonal(e.target.value)} className={inputClass} />
              </Field>
              <Field label="VA-4 age 65+ / blind exemptions" htmlFor="ageblind" hint="$800 each. Default 0.">
                <input id="ageblind" inputMode="decimal" value={ageBlind} onChange={(e) => setAgeBlind(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Excluded from Virginia wages (federal-AGI conformity). Still subject to Social Security and Medicare.">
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
                    { label: <>VA liability, annual</>, value: <>{formatUSD(result.stateLiabilityAnnual)}</> },
                    { label: <>VA withholding, annual</>, value: <>{formatUSD(result.virginiaWithholdingAnnual)}</> },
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
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="Virginia withholding vs. Virginia liability">
                <p className="font-bold text-[#0f1524]">Virginia withholding vs. Virginia liability — two different numbers</p>
                <p className="mt-1 text-[#4b5563]">
                  Your Virginia return tax is <strong className="text-[#0f1524]">{formatUSD(result.stateLiabilityAnnual)}</strong> a year: Virginia taxable income <strong className="text-[#0f1524]">{formatUSD(result.virginiaTaxableIncome)}</strong> through the Tax Table (up to $98,356 — there is no $50,000 cutoff) or the Rate Schedule above it (2% / 3% / 5% / 5.75%). Your employer withholds <strong className="text-[#0f1524]">{formatUSD(result.virginiaWithholdingAnnual)}</strong> a year under the Virginia Withholding Guide formula — {vaGap !== 0 ? `${formatUSD(Math.abs(vaGap))} ${vaGap > 0 ? "more" : "less"} than the liability, which ${vaGap > 0 ? "usually comes back as a refund" : "may be owed at filing"}.` : "the same as the liability for these inputs."} The gap exists because withholding always uses the $8,750 single standard deduction — never the $17,500 joint one, not even for married filing jointly — so single-earner MFJ households are over-withheld by hundreds of dollars a year. Withholding and liability are shown separately and never averaged.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Virginia Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-virginia-paycheck-2026-take-home"
                  url="https://ceruv.com/calculators/virginia-paycheck"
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
                    { label: "Virginia taxable income", value: formatUSD(result.virginiaTaxableIncome) },
                    { label: "Virginia income tax liability (Tax Table / Rate Schedule) per year", value: formatUSD(result.stateLiabilityAnnual) },
                    { label: "Virginia withholding (employer formula) per year — separate from liability", value: formatUSD(result.virginiaWithholdingAnnual) },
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
            "Headline Virginia figure is the ANNUAL LIABILITY: Tax Table for Virginia taxable income up to $98,356, Rate Schedule above it.",
            "Virginia standard deduction: $8,750 single / $17,500 joint on the return; withholding always uses $8,750.",
            "Exemptions: $930 personal/dependent, $800 age-65/blind. No VA additions/subtractions (Schedule ADJ), no credits.",
            "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
          ]}
          exclusions={[
            "Spouse Tax Adjustment (up to $259) and low-income / VA EITC credits — not modelled in v1.",
            "Virginia additions/subtractions (Schedule ADJ) and itemised deductions.",
            "Bonuses and supplemental wages (VA withholding on a separately-paid bonus is a flat 5.75% — see the bonus calculator).",
            "Age 65+ / blindness additions to the federal standard deduction.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A. Social Security (6.2%) applies only to the first $184,500 of wages in 2026; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Virginia then taxes Virginia taxable income — federal AGI less the $8,750 single / $17,500 joint standard deduction and $930 per exemption — at 2% up to $3,000, 3% to $5,000, 5% to $17,000 and 5.75% above $17,000, using the Tax Table where the income is listed (up to $98,356) and the Rate Schedule above it. Virginia has no local income tax, no employee unemployment deduction and no paid family/medical leave premium in 2026.</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example — $65,000, single, biweekly</h2>
        <p className="mt-3">Virginia taxable income $55,320. Tax Table row 55,296–55,330: Virginia tax <strong className="text-[#0f1524]">$2,923.00</strong> a year. Gross $2,500.00 per paycheck, federal $216.15, Social Security $155.00, Medicare $36.25, Virginia $112.42 — take-home <strong className="text-[#0f1524]">$1,980.18</strong> per paycheck, $51,484.50 a year. (The Rate Schedule figure would be $2,923.40 — the Tax Table governs where the income is listed.)</p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">The MFJ withholding catch — $60,000, married filing jointly, monthly</h2>
        <p className="mt-3">Virginia taxable income $40,640; Tax Table row 40,617–40,652: Virginia tax $2,079.00 a year. But the employer withholding formula uses the $8,750 single standard deduction, so it withholds $2,582.43 a year — $503.43 more than the return liability, refundable at filing. A calculator that used $17,500 in the withholding formula would miss that over-withholding entirely.</p>
      </section>
    </CalculatorShell>
  );
}
