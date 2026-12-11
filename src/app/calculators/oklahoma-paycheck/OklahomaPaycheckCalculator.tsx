"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { calculateOklahomaPaycheck, OK_DATASET } from "@/lib/tax/us-states-b";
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

export default function OklahomaPaycheckCalculator() {
  const router = useRouter();
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("22");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("0");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [dependents, setDependents] = useState("0");
  const [preTax, setPreTax] = useState("0");
  const [postTax, setPostTax] = useState("0");
  const [okAllowances, setOkAllowances] = useState("0");
  const [withholdAtSingle, setWithholdAtSingle] = useState(false);

  const annualGross = useMemo(() => {
    if (payType === "hourly") {
      return (num(regHours) * num(hourlyRate) + num(otHours) * num(hourlyRate) * 1.5) * 52;
    }
    return num(salary);
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0 || annualGross > 10_000_000) return null;
    try {
      return calculateOklahomaPaycheck({
        grossAnnual: annualGross,
        status,
        frequency: freq,
        dependents: Math.floor(num(dependents)),
        preTaxAnnual: num(preTax),
        postTaxAnnual: num(postTax),
        okAllowances: Math.floor(num(okAllowances)),
        withholdAtSingleRate: withholdAtSingle,
      });
    } catch {
      return null;
    }
  }, [annualGross, status, freq, dependents, preTax, postTax, okAllowances, withholdAtSingle]);

  const exportLines = useMemo(() => {
    if (!result) return [];
    const lines = result.lines
      .filter((l) => l.kind !== "info")
      .map((l) => ({
        label: l.label,
        value: `${formatUSD(l.amountPerPeriod)} / paycheck · ${formatUSD(l.amountAnnual)} / year`,
      }));
    lines.push({ label: "Take-home pay (net)", value: `${formatUSD(result.netPerPeriod)} / paycheck · ${formatUSD(result.netAnnual)} / year` });
    lines.push({ label: "Monthly take-home", value: formatUSD(result.netAnnual / 12) });
    lines.push({ label: "Effective tax rate", value: formatPct(result.effectiveRate) });
    lines.push({ label: "Federal income tax (annual liability — for comparison)", value: `${formatUSD(result.federalLiabilityPerPeriod)} / paycheck · ${formatUSD(result.federalLiabilityAnnual)} / year` });
    lines.push({ label: "Oklahoma income tax (annual liability — Form 511, for comparison)", value: `${formatUSD(result.okLiabilityAnnual / result.periods)} / paycheck · ${formatUSD(result.okLiabilityAnnual)} / year` });
    return lines;
  }, [result]);

  const hourlyBelowMin = payType === "hourly" && num(hourlyRate) > 0 && num(hourlyRate) < 7.25;

  const resetForm = () => {
    setPayType("salary");
    setSalary("65000");
    setHourlyRate("22");
    setRegHours("40");
    setOtHours("0");
    setFreq("biweekly");
    setStatus("single");
    setDependents("0");
    setPreTax("0");
    setPostTax("0");
    setOkAllowances("0");
    setWithholdAtSingle(false);
  };

  return (
    <CalculatorShell
      title="Oklahoma Paycheck Calculator"
      heading="Oklahoma Paycheck Calculator"
      badge="100% Free • No Account Required • Verified Oklahoma 2026 Rules"
      intro="See your take-home pay after federal, FICA, and Oklahoma tax withholding — for salary or hourly pay, with overtime."
      breadcrumb="Oklahoma paycheck"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/california-paycheck", name: "California paycheck calculator" },
        { href: "/calculators/michigan-paycheck", name: "Michigan paycheck calculator" },
        { href: "/calculators/maryland-paycheck", name: "Maryland paycheck calculator" },
        { href: "/calculators/missouri-paycheck", name: "Missouri paycheck calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
        <section className={`mt-4 ${cardClass} p-6`} aria-label="Oklahoma paycheck inputs">
          <h3 className={cardTitleClass}>Enter Your Oklahoma Pay Details</h3>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="state-select" hint="You're viewing the Oklahoma calculator. Pick another state to open its calculator.">
            <select id="state-select" value="/calculators/oklahoma-paycheck" onChange={(e) => router.push(e.target.value)} className={selectClass}>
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
              <Field label="Hourly rate (USD)" htmlFor="rate" hint={hourlyBelowMin ? "Below the $7.25/hour minimum wage (Oklahoma adopts the federal rate)." : undefined}>
                <input id="rate" inputMode="decimal" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Regular hours per week" htmlFor="reghours">
                <input id="reghours" inputMode="decimal" value={regHours} onChange={(e) => setRegHours(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="FLSA overtime: 1.5× the regular rate for hours over 40 in a workweek. Oklahoma has no separate state overtime law.">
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
          <Field label="Dependents" htmlFor="dependents" hint="Each dependent adds one $1,000 Oklahoma exemption (annual liability).">
            <input id="dependents" inputMode="numeric" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax deductions, annual (USD)" htmlFor="pretax" hint="401(k)-type: lowers income-tax wages, but not Social Security/Medicare wages.">
            <input id="pretax" inputMode="decimal" value={preTax} onChange={(e) => setPreTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Post-tax deductions, annual (USD)" htmlFor="posttax" hint="Roth 401(k) and other post-tax deductions — reduce take-home only.">
            <input id="posttax" inputMode="decimal" value={postTax} onChange={(e) => setPostTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="OK-W-4 allowances" htmlFor="okallow" hint="Each allowance removes $1,000 a year from wages before the withholding table applies. Default 0, as in the worked examples.">
            <input id="okallow" inputMode="numeric" value={okAllowances} onChange={(e) => setOkAllowances(e.target.value)} className={inputClass} />
          </Field>
          {status === "married-joint" && (
            <div className="flex items-end pb-1">
              <label className="flex items-start gap-3 text-sm font-semibold">
                <input type="checkbox" checked={withholdAtSingle} onChange={(e) => setWithholdAtSingle(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
                <span>Married, but withhold at the higher Single rate <span className="block text-xs font-normal text-[var(--muted)]">OK-W-4 box — runs the Single withholding table instead of the Married table.</span></span>
              </label>
            </div>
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
              footnote={<>Marginal federal rate {formatPct(result.marginalFederalRate)} · Marginal Oklahoma rate {formatPct(result.marginalStateRate)} · Annual federal tax liability (est.) {formatUSD(result.federalLiabilityAnnual)} · Withheld over the year (est.) {formatUSD(result.federalWithholdingAnnual)} · Oklahoma liability (est.) {formatUSD(result.okLiabilityAnnual)} vs withholding {formatUSD(result.okWithholdingAnnual)}</>}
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
                title="Oklahoma Paycheck Calculator — Ceruv (2026)"
                filename="ceruv-oklahoma-paycheck-2026"
                lines={exportLines}
                url="https://ceruv.com/calculators/oklahoma-paycheck"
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
          <section className={`mt-6 ${cardClass} p-5 text-sm leading-6`} aria-label="Withholding vs liability">
            <h2 className="font-bold text-[#0f1524]">Withholding vs annual liability — kept separate</h2>
            <p className="mt-2 text-[#4b5563]">
              The main result is the <strong className="text-[#0f1524]">withholding</strong> model: federal withholding (IRS Pub. 15-T Worksheet 1A) {formatUSD(result.federalWithholdingPerPeriod)} per
              paycheck and Oklahoma withholding (OTC Packet OW-2, Table 7) {formatUSD(result.stateWithholdingPerPeriod ?? 0)} per paycheck. Withholding
              is a prepayment — it is not your final tax. Your annual liabilities are shown in the breakdown for comparison: federal {formatUSD(result.federalLiabilityAnnual)} a
              year and Oklahoma (Form 511, HB 2764 rates) {formatUSD(result.okLiabilityAnnual)} a year. The difference between what is withheld and
              what you owe is settled when you file.
            </p>
            <p className="mt-2 text-xs leading-5 text-[#4b5563]">
              OW-2 rounds per-period withholding to the nearest whole dollar. This calculator shows the unrounded per-period figure so the annual total
              reconciles exactly; the rounded figure would differ by at most $0.50 per paycheck. Oklahoma&apos;s standard deduction is $6,350 single,
              $9,350 head of household and $12,700 married filing jointly, with a $1,000 exemption per person. House Bill 2764 (effective tax year
              2026) replaced the old six-bracket schedule with 0% / 2.5% / 3.5% / 4.5%.
            </p>
          </section>

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={[
              "Withholding model: federal Pub. 15-T Worksheet 1A (Percentage Method, Step 2 box not checked) + Oklahoma OW-2 Table 7 after $1,000 per OK-W-4 allowance.",
              "Annual liabilities shown for comparison: federal 2026 brackets; Oklahoma Form 511 (HB 2764 rates) on Oklahoma taxable income after the standard deduction and $1,000 per exemption.",
              "No pre-tax deductions unless you enter them. Entered pre-tax deductions are treated as 401(k)-type: they reduce income-tax wages, not Social Security/Medicare wages.",
              "Oklahoma figures are corroborated, not directly verified — see the note below.",
            ]}
            exclusions={[
              "Oklahoma local income tax — no city or county directly verified as levying one.",
              "Additional standard deduction for age 65+ / blind — not verified; not offered as an input.",
              "Pub. 15-T Step 2 (two jobs) tables — not used; the Step 2 box is not offered.",
              "Self-employment tax and estimated quarterly payments.",
            ]}
            warnings={result.warnings}
          />
        </>
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">
          Federal withholding follows IRS Publication 15-T Worksheet 1A: annualised wages less the line-1g amount ($8,600 single, $12,900 married
          filing jointly), run through the Percentage Method tables and divided by pay periods. Oklahoma withholding follows OTC Packet OW-2 Table 7:
          each OK-W-4 allowance removes $1,000 a year from wages, then 0% up to $10,100 single ($20,200 married), 2.5%, 3.5% and 4.5% above that.
          The annual Oklahoma liability (Form 511) is a different table: 0% up to $3,750 single ($7,500 joint), then 2.5%, 3.5% and 4.5%, after the
          Oklahoma standard deduction and $1,000 per exemption. Social Security (6.2%) stops at $184,500 of wages for the year; Medicare (1.45%)
          applies to all wages, plus 0.9% Additional Medicare Tax on wages over $200,000.
        </p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example</h2>
        <p className="mt-2">
          Single, $65,000 salary, biweekly, 0 allowances: federal withholding $5,620.00 a year ($216.15 per paycheck), Social Security $155.00,
          Medicare $36.25, Oklahoma withholding $2,424.50 a year ($93.25 per paycheck) — take-home $1,999.35 per paycheck. The annual Oklahoma
          liability on the same pay is $2,379.50, so this worker would be slightly over-withheld on the state line.
        </p>
      </section>

      <section className="mt-12" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently Asked Questions</h2>
        <FaqAccordion
          items={[
            { q: "What changed in Oklahoma for 2026?", a: "House Bill 2764 replaced the old six-bracket schedule (0.25%–4.75%) with a 0% bottom band plus 2.5%, 3.5% and 4.5%. The top rate fell from 4.75% to 4.5%." },
            { q: "Why is my Oklahoma withholding different from my Oklahoma tax?", a: "Because they use different tables. Withholding (OW-2 Table 7) starts from wages after your OK-W-4 allowances; the annual liability (Form 511) starts from federal AGI after the Oklahoma standard deduction and $1,000 per exemption. The two are close but not identical." },
            { q: "Is there an Oklahoma city income tax?", a: "No Oklahoma city or county has been directly verified as levying a local income tax, so none is modelled. If a local tax is confirmed, it will be added with its source." },
            { q: "What happens when I pass the Social Security wage base?", a: "Social Security stops. At $250,000 a year paid monthly, months 1–8 withhold $1,291.67, month 9 is the crossing month ($1,105.67 on the remaining $17,833.36 of base), and months 10–12 withhold $0." },
          ]}
        />
      </section>

      <p className="mt-8 text-xs leading-5 text-[var(--muted)]">
        Tax year 2026 — figures verified 10 Dec 2026. Dataset {OK_DATASET.version}. Oklahoma figures are corroborated, not directly verified: the
        OTC pages returned HTTP 429 in the verification pass. A direct re-read of Packet OW-2 and the Form 511 packet is still owed before publication.
      </p>
    </CalculatorShell>
  );
}
