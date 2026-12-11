"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { calculateMarylandPaycheck, MD_COUNTY_LABELS, MD_DATASET, type MarylandCounty } from "@/lib/tax/us-states-b";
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
const COUNTY_OPTIONS: MarylandCounty[] = [
  "none", "allegany", "anne-arundel", "baltimore-city", "baltimore-county", "calvert", "caroline",
  "carroll", "cecil", "charles", "dorchester", "frederick", "garrett", "harford", "howard", "kent",
  "montgomery", "prince-georges", "queen-annes", "somerset", "st-marys", "talbot", "washington",
  "wicomico", "worcester", "nonresident",
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function MarylandPaycheckCalculator() {
  const router = useRouter();
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("28");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("0");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [dependents, setDependents] = useState("0");
  const [preTax, setPreTax] = useState("0");
  const [postTax, setPostTax] = useState("0");
  const [county, setCounty] = useState<MarylandCounty>("anne-arundel");

  const annualGross = useMemo(() => {
    if (payType === "hourly") {
      return (num(regHours) * num(hourlyRate) + num(otHours) * num(hourlyRate) * 1.5) * 52;
    }
    return num(salary);
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0 || annualGross > 10_000_000) return null;
    try {
      return calculateMarylandPaycheck({
        grossAnnual: annualGross,
        status,
        frequency: freq,
        dependents: Math.floor(num(dependents)),
        preTaxAnnual: num(preTax),
        postTaxAnnual: num(postTax),
        county,
      });
    } catch {
      return null;
    }
  }, [annualGross, status, freq, dependents, preTax, postTax, county]);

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
    setSalary("65000");
    setHourlyRate("28");
    setRegHours("40");
    setOtHours("0");
    setFreq("biweekly");
    setStatus("single");
    setDependents("0");
    setPreTax("0");
    setPostTax("0");
    setCounty("anne-arundel");
  };

  return (
    <CalculatorShell
      title="Maryland Paycheck Calculator"
      heading="Maryland Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Maryland 2026 Rules"
      intro="See what you'll actually take home from each paycheque in Maryland — federal withholding, Maryland state tax, and your county's local tax, worked out per pay period."
      breadcrumb="Maryland paycheck"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/california-paycheck", name: "California paycheck calculator" },
        { href: "/calculators/michigan-paycheck", name: "Michigan paycheck calculator" },
        { href: "/calculators/missouri-paycheck", name: "Missouri paycheck calculator" },
        { href: "/calculators/oklahoma-paycheck", name: "Oklahoma paycheck calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Maryland paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Maryland Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="state-select" hint="You're viewing the Maryland calculator. Pick another state to open its calculator.">
            <select id="state-select" value="/calculators/maryland-paycheck" onChange={(e) => router.push(e.target.value)} className={selectClass}>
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
          <Field label="County of residence" htmlFor="county" hint="There is no single Maryland county rate — local tax varies by county of residence, from 2.25% to 3.30%. If you don't pick a county, local tax is left out and the result says so.">
            <select id="county" value={county} onChange={(e) => setCounty(e.target.value as MarylandCounty)} className={selectClass}>
              {COUNTY_OPTIONS.map((c) => (
                <option key={c} value={c}>{MD_COUNTY_LABELS[c]}</option>
              ))}
            </select>
          </Field>
          <Field label="Dependents" htmlFor="dependents" hint="Each dependent adds one $3,200 Maryland exemption (subject to the federal-AGI phase-out).">
            <input id="dependents" inputMode="numeric" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax deductions, annual (USD)" htmlFor="pretax" hint="401(k)-type: lowers income-tax wages, but not Social Security/Medicare wages.">
            <input id="pretax" inputMode="decimal" value={preTax} onChange={(e) => setPreTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Post-tax deductions, annual (USD)" htmlFor="posttax" hint="Roth 401(k) and other post-tax deductions — reduce take-home only.">
            <input id="posttax" inputMode="decimal" value={postTax} onChange={(e) => setPostTax(e.target.value)} className={inputClass} />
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
              footnote={<>Marginal federal rate {formatPct(result.marginalFederalRate)} · Marginal Maryland rate {formatPct(result.marginalStateRate)} · Annual federal tax liability (est.) {formatUSD(result.federalLiabilityAnnual)} · Withheld over the year (est.) {formatUSD(result.federalWithholdingAnnual)}{county !== "none" && county !== "nonresident" ? ` · County rate ${(result.countyRate * 100).toFixed(2)}% (${MD_COUNTY_LABELS[county]})` : ""}</>}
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
                title="Maryland Paycheck Calculator — Ceruv (2026)"
                filename="ceruv-maryland-paycheck-2026"
                lines={exportLines}
                url="https://ceruv.com/calculators/maryland-paycheck"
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
              Federal withholding (IRS Pub. 15-T Worksheet 1A) {formatUSD(result.federalWithholdingPerPeriod)} per paycheck. Withholding is your
              employer&apos;s per-paycheck estimate — it is not your final tax. The Maryland state and county lines in the main result are the annual
              return schedules (Schedules I/II) annualised and divided by pay periods, not the Comptroller&apos;s per-period withholding tables, which
              are not yet verified. Maryland law does not permit a withholding rate below 4.75%, so the 2%–4% schedule rows apply on the filed return,
              not in withholding.
            </p>
          </section>

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={[
              "Annual-liability model: federal brackets on (gross − federal standard deduction); Maryland Schedules I/II on Maryland taxable net income, divided by pay periods.",
              "Maryland taxable net income = federal AGI − Maryland standard deduction − exemptions (phase-out by federal AGI).",
              "County tax is a percentage of the same Maryland taxable net income, at the selected county's 2026 rate. Anne Arundel and Frederick rates are tiered — the rate applies to the whole taxable income in the band.",
              "No pre-tax deductions unless you enter them. Entered pre-tax deductions are treated as 401(k)-type: they reduce income-tax wages, not Social Security/Medicare wages.",
            ]}
            exclusions={[
              "The Comptroller's per-period withholding tables/formula — not yet verified; the state line is the annualised schedule.",
              "The 2% additional tax on net capital gain income when federal AGI exceeds $350,000.",
              "Maryland credits beyond the $3,200 exemption (including the extra $1,000 for age 65+/blind, except as part of the exemption count).",
              "Self-employment tax and estimated quarterly payments.",
            ]}
            warnings={result.warnings}
          />
        </>
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">
          Maryland taxable net income is your federal adjusted gross income minus the Maryland standard deduction ($3,350 single, $6,700 married
          filing jointly or head of household) and $3,200 per exemption — the exemption phases out at higher federal AGI ($0 above $150,000 single,
          above $200,000 joint). The state schedules run 2% to 6.50%: Schedule I for single and married filing separately, Schedule II for married
          filing jointly and head of household. On top of the state tax, your county of residence levies a local tax on the same taxable net income
          — 2.25% in Worcester County up to 3.30% in Dorchester and Kent, with tiered rates in Anne Arundel and Frederick. Nonresidents pay no
          county tax but an additional 2.25% state tax. Federal tax uses the 2026 brackets; Social Security (6.2%) stops at $184,500 of wages for
          the year and Medicare (1.45%) applies to all wages.
        </p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example</h2>
        <p className="mt-2">
          Single, $65,000 salary, biweekly, Anne Arundel County: federal tax $5,620.00 a year ($216.15 per paycheck), Maryland state tax
          $2,723.88 ($104.76), county tax at the tiered 2.94% rate $1,718.43 ($66.09), Social Security $155.00, Medicare $36.25 — take-home
          $1,921.75 per paycheck, $49,965.19 a year. The same worker in Howard County (3.20%) would pay $1,870.40 a year in county tax instead
          of $1,718.43.
        </p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "Why does my county matter so much?", a: "Because Maryland's local tax is a percentage of your Maryland taxable income, set by your county of residence. At $58,450 of taxable income, the difference between Worcester County (2.25%) and Dorchester County (3.30%) is about $614 a year." },
            { q: "What are the tiered counties?", a: "Anne Arundel and Frederick set different rates by income band — and the rate applies to your whole taxable income in the band, not in marginal slices. Anne Arundel single filers pay 2.70% up to $50,000, 2.94% to $400,000, then 3.20%." },
            { q: "I live outside Maryland but work there. What do I pay?", a: "No county tax — instead an additional state tax of 2.25% (the lowest local rate). Pick \"Nonresident\" in the county selector." },
            { q: "Is the Maryland result my exact withholding?", a: "No — it annualises the return schedules. The Comptroller's withholding tables are a separate computation that is not yet verified, and Maryland withholding never uses a rate below 4.75%. Your employer's withholding may differ slightly." },
          ]}
        />
      </section>

      <p className="mt-8 text-xs leading-5 text-[var(--muted)]">
        Tax year 2026 — figures verified 10 Dec 2026. Dataset {MD_DATASET.version}. All 24 county rates, both state schedules, the standard
        deduction and the exemption phase-out were read directly from the Maryland Comptroller&apos;s 2026 publications.
      </p>
    </CalculatorShell>
  );
}
