"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { calculateMichiganPaycheck, MI_DATASET, type MichiganCity, type MichiganCityResidency } from "@/lib/tax/us-states-b";
import { CalculatorShell, Field, inputClass, selectClass, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, primaryButtonClass, scrollToResults, secondaryButtonClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";
import { FaqAccordion } from "@/components/calculator/FaqAccordion";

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

export default function MichiganPaycheckCalculator() {
  const router = useRouter();
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("72000");
  const [hourlyRate, setHourlyRate] = useState("28");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("0");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [dependents, setDependents] = useState("0");
  const [preTax, setPreTax] = useState("0");
  const [postTax, setPostTax] = useState("0");
  const [city, setCity] = useState<MichiganCity>("none");
  const [residency, setResidency] = useState<MichiganCityResidency>("resident");

  const annualGross = useMemo(() => {
    if (payType === "hourly") {
      return (num(regHours) * num(hourlyRate) + num(otHours) * num(hourlyRate) * 1.5) * 52;
    }
    return num(salary);
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0 || annualGross > 10_000_000) return null;
    try {
      return calculateMichiganPaycheck({
        grossAnnual: annualGross,
        status,
        frequency: freq,
        dependents: Math.floor(num(dependents)),
        preTaxAnnual: num(preTax),
        postTaxAnnual: num(postTax),
        city,
        cityResidency: residency,
      });
    } catch {
      return null;
    }
  }, [annualGross, status, freq, dependents, preTax, postTax, city, residency]);

  const exportLines = useMemo(() => {
    if (!result) return [];
    const lines = result.lines.map((l) => ({
      label: l.label,
      value: `${formatUSD(l.amountPerPeriod)} / paycheck · ${formatUSD(l.amountAnnual)} / year`,
    }));
    lines.push({ label: "Take-home pay (net)", value: `${formatUSD(result.netPerPeriod)} / paycheck · ${formatUSD(result.netAnnual)} / year` });
    lines.push({ label: "Monthly take-home", value: formatUSD(result.netAnnual / 12) });
    lines.push({ label: "Effective tax rate", value: formatPct(result.effectiveRate) });
    return lines;
  }, [result]);

  const hourlyBelowFederal = payType === "hourly" && num(hourlyRate) > 0 && num(hourlyRate) < 7.25;

  const resetForm = () => {
    setPayType("salary");
    setSalary("72000");
    setHourlyRate("28");
    setRegHours("40");
    setOtHours("0");
    setFreq("biweekly");
    setStatus("single");
    setDependents("0");
    setPreTax("0");
    setPostTax("0");
    setCity("none");
    setResidency("resident");
  };

  return (
    <CalculatorShell
      title="Michigan Paycheck Calculator"
      heading="Michigan Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Michigan 2026 Rules"
      intro="See your 2026 take-home pay after federal tax, Michigan's flat 4.25% income tax, FICA — and Detroit or Grand Rapids city tax, if it applies to you."
      breadcrumb="Michigan paycheck"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/california-paycheck", name: "California paycheck calculator" },
        { href: "/calculators/maryland-paycheck", name: "Maryland paycheck calculator" },
        { href: "/calculators/missouri-paycheck", name: "Missouri paycheck calculator" },
        { href: "/calculators/oklahoma-paycheck", name: "Oklahoma paycheck calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Michigan paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Michigan Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="state-select" hint="You're viewing the Michigan calculator. Pick another state to open its calculator.">
            <select id="state-select" value="/calculators/michigan-paycheck" onChange={(e) => router.push(e.target.value)} className={selectClass}>
              {TIER_A_STATES.map((s) => (
                <option key={s.href} value={s.href}>{s.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Pay type" htmlFor="paytype">
            <select id="paytype" value={payType} onChange={(e) => setPayType(e.target.value as "salary" | "hourly")} className={selectClass}>
              <option value="salary">Salary (annual)</option>
              <option value="hourly">Hourly</option>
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
              <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="FLSA overtime: 1.5× the regular rate for hours over 40 in a workweek.">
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
          <Field label="Dependents" htmlFor="dependents" hint="Each dependent adds one $5,900 Michigan personal exemption.">
            <input id="dependents" inputMode="numeric" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax deductions, annual (USD)" htmlFor="pretax" hint="401(k)-type: lowers income-tax wages, but not Social Security/Medicare wages.">
            <input id="pretax" inputMode="decimal" value={preTax} onChange={(e) => setPreTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Post-tax deductions, annual (USD)" htmlFor="posttax" hint="Roth 401(k) and other post-tax deductions — reduce take-home only.">
            <input id="posttax" inputMode="decimal" value={postTax} onChange={(e) => setPostTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Michigan city income tax" htmlFor="city" hint="Optional and off by default. Only Detroit and Grand Rapids are offered — other Michigan cities' rates are not yet directly verified.">
            <select id="city" value={city} onChange={(e) => setCity(e.target.value as MichiganCity)} className={selectClass}>
              <option value="none">None — no city tax</option>
              <option value="detroit">Detroit</option>
              <option value="grand-rapids">Grand Rapids</option>
            </select>
          </Field>
          {city !== "none" && (
            <Field label="City tax status" htmlFor="residency" hint={city === "detroit" ? "Detroit: 2.4% resident, 1.2% nonresident (works in Detroit)." : "Grand Rapids: 1.5% resident, 0.75% nonresident (works in Grand Rapids)."}>
              <select id="residency" value={residency} onChange={(e) => setResidency(e.target.value as MichiganCityResidency)} className={selectClass}>
                <option value="resident">Resident of the city</option>
                <option value="nonresident">Nonresident — work in the city</option>
              </select>
            </Field>
          )}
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
      {hourlyBelowFederal && (
        <p role="alert" className="mt-4 text-sm text-red-700">Hourly rate is below the federal minimum wage of $7.25/hour.</p>
      )}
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
                { label: <>Monthly take-home</>, value: <>{formatUSD(result.netAnnual / 12)}</> },
                { label: <>Effective tax rate</>, value: <>{formatPct(result.effectiveRate)}</> },
              ]}
              footnote={<>Marginal federal rate {formatPct(result.marginalFederalRate)} · Michigan rate 4.25% flat · Annual federal tax liability (est.) {formatUSD(result.federalLiabilityAnnual)} · Withheld over the year (est.) {formatUSD(result.federalWithholdingAnnual)}</>}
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

            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Michigan Paycheck Calculator — Ceruv (2026)"
                filename="ceruv-michigan-paycheck-2026"
                lines={exportLines}
                url="https://ceruv.com/calculators/michigan-paycheck"
              />
            </div>
          </div>
        </div>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid pay amount above $0 (and up to $10,000,000 annualised) to see your estimated take-home pay.</p>
      )}
      </div>
      </div>

      {result && (
        <>
          <section className={`mt-6 ${cardClass} p-5 text-sm leading-6`} aria-label="Estimated withholding">
            <h2 className="font-bold text-[#0f1524]">Estimated withholding — what your paycheck may actually show</h2>
            <p className="mt-2 text-[#4b5563]">
              Federal withholding (IRS Pub. 15-T Worksheet 1A) {formatUSD(result.federalWithholdingPerPeriod)} per paycheck · Michigan withholding
              (Form 446 direct percentage) {formatUSD(result.stateWithholdingPerPeriod ?? 0)} per paycheck · Social Security {formatUSD(result.socialSecurityPerPeriod)} ·
              Medicare {formatUSD(result.medicarePerPeriod)}.
              Estimated withheld take-home: <strong className="text-[#0f1524]">{formatUSD(
                result.grossPerPeriod -
                  (result.federalWithholdingPerPeriod +
                    (result.stateWithholdingPerPeriod ?? 0) +
                    result.socialSecurityPerPeriod +
                    result.medicarePerPeriod +
                    Math.round((result.additionalMedicareWithheldAnnual / result.periods) * 100) / 100 +
                    Math.round((result.preTaxAnnual / result.periods) * 100) / 100 +
                    Math.round((result.postTaxAnnual / result.periods) * 100) / 100 +
                    (result.cityTaxAnnual > 0 ? Math.round((result.cityTaxAnnual / result.periods) * 100) / 100 : 0)),
              )}</strong> per paycheck.
            </p>
            <p className="mt-2 text-xs leading-5 text-[#4b5563]">
              Withholding is your employer&apos;s per-paycheck estimate — it is not your final tax. Michigan withholding is a direct percentage:
              4.25% of pay after the $5,900-per-exemption allowance, prorated by pay period. If no MI-W4 is on file, the employer withholds with zero
              exemptions. The federal line in the main result is the annual liability divided by pay periods, not the Pub. 15-T withholding above.
            </p>
          </section>

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={[
              "Annual-liability model for the federal line: 2026 brackets on (gross − federal standard deduction), divided by pay periods.",
              "Michigan tax: 4.25% × (federal AGI − $5,900 × exemptions). Michigan has no standard deduction.",
              "No pre-tax deductions unless you enter them. Entered pre-tax deductions are treated as 401(k)-type: they reduce income-tax wages, not Social Security/Medicare wages.",
              "City tax only when you select a city. Detroit uses a $600-per-exemption allowance (corroborated only); Grand Rapids has no verified exemption amount, so none is applied.",
            ]}
            exclusions={[
              "Michigan city income taxes other than Detroit and Grand Rapids (rates not yet directly verified).",
              "Special exemption ($3,500) and disabled-veteran exemption ($500) — not modelled.",
              "Michigan Homestead Property Tax Credit, Earned Income Tax Credit, and other state credits.",
              "Self-employment tax and estimated quarterly payments.",
              "Any Michigan-specific overtime rule beyond FLSA — not yet verified; do not read this page as claiming FLSA-only.",
            ]}
            warnings={result.warnings}
          />
        </>
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">
          Michigan is a flat-rate state: one rate, 4.25%, on your federal adjusted gross income minus the personal exemption ($5,900 per person —
          yourself, your spouse on a joint return, and each dependent). Michigan has no standard deduction of its own. Federal tax uses the 2026
          brackets on taxable income after the federal standard deduction. Social Security (6.2%) stops at $184,500 of wages for the year; Medicare
          (1.45%) applies to all wages. Detroit and Grand Rapids levy a city income tax on top — Detroit 2.4% for residents and 1.2% for
          nonresidents who work in the city, Grand Rapids 1.5% and 0.75%. City tax is administered by the Michigan Department of Treasury.
        </p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example</h2>
        <p className="mt-2">
          Single, $72,000 salary, biweekly, no city tax: federal tax $7,010.00 a year ($269.62 per paycheck), Social Security $171.69, Medicare
          $40.15, Michigan tax $108.05 — take-home $2,179.72 per paycheck. A Detroit resident earning $28 an hour with 5 overtime hours a week
          ($69,160 a year) pays a further $31.64 a week in Detroit city tax, taking home $1,022.12 a week instead of $1,053.76.
        </p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "Is Michigan tax really a flat rate?", a: "Yes — 4.25% for tax year 2026, confirmed by the Michigan Department of Treasury letter of 15 April 2026. There are no graduated Michigan brackets." },
            { q: "What is the $5,900 exemption?", a: "The Michigan personal exemption: $5,900 per person for 2026. It is corroborated from Treasury Form 446 — the michigan.gov page returned HTTP 403 when the verification pass tried to read it directly, so it is labelled corroborated, not directly verified, until a direct re-read is done." },
            { q: "Do I owe Detroit city tax?", a: "Only if you live in Detroit (2.4%) or work in Detroit as a nonresident (1.2%). The same idea applies in Grand Rapids (1.5% / 0.75%). City tax is optional on this page and off by default — it never applies unless you select a city." },
            { q: "Does Michigan have a state disability tax?", a: "No. Michigan has no separate state Social Security or disability payroll tax on wages in this calculator." },
          ]}
        />
      </section>

      <p className="mt-8 text-xs leading-5 text-[var(--muted)]">
        Tax year 2026 — figures verified 10 Dec 2026. Dataset {MI_DATASET.version}. The $5,900 Michigan personal exemption and the $600 Detroit
        exemption are corroborated only: Treasury Form 446 and Form 5469 could not be read directly (michigan.gov returned HTTP 403). A direct
        re-read is still owed before publication.
      </p>
    </CalculatorShell>
  );
}
