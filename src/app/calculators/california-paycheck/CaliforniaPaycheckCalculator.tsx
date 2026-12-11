"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { calculateCaliforniaPaycheck, CA_DATASET } from "@/lib/tax/us-states-b";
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

export default function CaliforniaPaycheckCalculator() {
  const router = useRouter();
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("80000");
  const [hourlyRate, setHourlyRate] = useState("20");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("0");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [dependents, setDependents] = useState("0");
  const [preTax, setPreTax] = useState("0");
  const [postTax, setPostTax] = useState("0");
  const [de4Allowances, setDe4Allowances] = useState("1");
  const [de4EstDed, setDe4EstDed] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "hourly") {
      return (num(regHours) * num(hourlyRate) + num(otHours) * num(hourlyRate) * 1.5) * 52;
    }
    return num(salary);
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0 || annualGross > 10_000_000) return null;
    try {
      return calculateCaliforniaPaycheck({
        grossAnnual: annualGross,
        status,
        frequency: freq,
        dependents: Math.floor(num(dependents)),
        preTaxAnnual: num(preTax),
        postTaxAnnual: num(postTax),
        de4Allowances: Math.floor(num(de4Allowances)),
        de4EstimatedDeductionAllowances: Math.floor(num(de4EstDed)),
      });
    } catch {
      return null;
    }
  }, [annualGross, status, freq, dependents, preTax, postTax, de4Allowances, de4EstDed]);

  const withheldNetPerPeriod = useMemo(() => {
    if (!result) return null;
    const per = (a: number) => Math.round((a / result.periods) * 100) / 100;
    const addlWh = per(result.additionalMedicareWithheldAnnual);
    return (
      result.grossPerPeriod -
      (result.federalWithholdingPerPeriod +
        (result.stateWithholdingPerPeriod ?? result.stateTaxPerPeriod) +
        result.socialSecurityPerPeriod +
        result.medicarePerPeriod +
        addlWh +
        per(result.preTaxAnnual) +
        per(result.postTaxAnnual))
    );
  }, [result]);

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

  const hourlyBelowMin = payType === "hourly" && num(hourlyRate) > 0 && num(hourlyRate) < 16.9;
  const hourlyBelowFederal = payType === "hourly" && num(hourlyRate) > 0 && num(hourlyRate) < 7.25;

  const resetForm = () => {
    setPayType("salary");
    setSalary("80000");
    setHourlyRate("20");
    setRegHours("40");
    setOtHours("0");
    setFreq("biweekly");
    setStatus("single");
    setDependents("0");
    setPreTax("0");
    setPostTax("0");
    setDe4Allowances("1");
    setDe4EstDed("0");
  };

  return (
    <CalculatorShell
      title="California Paycheck Calculator"
      heading="California Paycheck Calculator"
      badge="100% Free • No Account Required • Verified California 2026 Rules"
      intro="See your 2026 take-home pay after federal tax, California tax, FICA and CA SDI — per paycheck, per month and per year."
      breadcrumb="California paycheck"
      related={[
        { href: "/calculators/california-overtime", name: "California overtime calculator" },
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/michigan-paycheck", name: "Michigan paycheck calculator" },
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
          <section className={`mt-4 ${cardClass} p-6`} aria-label="California paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your California Pay Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Change state" htmlFor="state-select" hint="You're viewing the California calculator. Pick another state to open its calculator.">
                <select id="state-select" value="/calculators/california-paycheck" onChange={(e) => router.push(e.target.value)} className={selectClass}>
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
                  <Field label="Hourly rate (USD)" htmlFor="rate" hint={hourlyBelowMin ? "Below California's $16.90/hour state minimum wage (2026). Your local minimum wage may be higher." : undefined}>
                    <input id="rate" inputMode="decimal" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Regular hours per week" htmlFor="reghours">
                    <input id="reghours" inputMode="decimal" value={regHours} onChange={(e) => setRegHours(e.target.value)} className={inputClass} />
                  </Field>
                  <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="Simple weekly model: hours over 40 at 1.5×. California daily overtime and double time are not modelled here — see the California overtime calculator.">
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
              <Field label="Dependents" htmlFor="dependents" hint="Each dependent adds a $491 California exemption credit.">
                <input id="dependents" inputMode="numeric" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax deductions, annual (USD)" htmlFor="pretax" hint="401(k)-type: lowers income-tax wages, but not Social Security/Medicare wages.">
                <input id="pretax" inputMode="decimal" value={preTax} onChange={(e) => setPreTax(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Post-tax deductions, annual (USD)" htmlFor="posttax" hint="Roth 401(k) and other post-tax deductions — reduce take-home only.">
                <input id="posttax" inputMode="decimal" value={postTax} onChange={(e) => setPostTax(e.target.value)} className={inputClass} />
              </Field>
            </div>

            <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[#4b5563]">Withholding view — DE 4 allowances (optional)</h2>
            <p className="mt-2 text-xs leading-5 text-[#4b5563]">
              Used only for the estimated withholding box below. Assumed 1 regular allowance unless you change it — set it to match your DE 4.
            </p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="DE 4 regular withholding allowances" htmlFor="de4">
                <input id="de4" inputMode="numeric" value={de4Allowances} onChange={(e) => setDe4Allowances(e.target.value)} className={inputClass} />
              </Field>
              <Field label="DE 4 additional allowances for estimated deductions" htmlFor="de4est" hint="Each subtracts $1,000/year from wages subject to withholding and earns no exemption credit.">
                <input id="de4est" inputMode="numeric" value={de4EstDed} onChange={(e) => setDe4EstDed(e.target.value)} className={inputClass} />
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
                    { label: <>Monthly take-home</>, value: <>{formatUSD(result.netAnnual / 12)}</> },
                    { label: <>Effective tax rate</>, value: <>{formatPct(result.effectiveRate)}</> },
                  ]}
                  footnote={<>Marginal federal rate {formatPct(result.marginalFederalRate)} · Marginal California rate {formatPct(result.marginalStateRate)} ·
                    Annual federal tax liability (est.) {formatUSD(result.federalLiabilityAnnual)} · Withheld over the year (est.) {formatUSD(result.federalWithholdingAnnual)}</>}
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
              <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6" aria-label="Estimated withholding">
                <h2 className="font-bold text-[#0f1524]">Estimated withholding — what your paycheck may actually show</h2>
                <p className="mt-2 text-[#4b5563]">
                  Federal withholding (IRS Pub. 15-T Worksheet 1A) {formatUSD(result.federalWithholdingPerPeriod)} per paycheck · California withholding
                  (EDD Method B) {formatUSD(result.stateWithholdingPerPeriod ?? 0)} per paycheck · Social Security {formatUSD(result.socialSecurityPerPeriod)} ·
                  Medicare {formatUSD(result.medicarePerPeriod)}
                  {result.additionalMedicareWithheldAnnual > 0 ? ` · Additional Medicare ${formatUSD(Math.round((result.additionalMedicareWithheldAnnual / result.periods) * 100) / 100)}` : ""}.
                  {withheldNetPerPeriod !== null && <> Estimated withheld take-home: <strong className="text-[#0f1524]">{formatUSD(withheldNetPerPeriod)}</strong> per paycheck.</>}
                </p>
                <p className="mt-2 text-xs leading-5 text-[#4b5563]">
                  Withholding is your employer&apos;s per-paycheck estimate — it is not your final tax. EDD Method B uses the withholding standard deduction
                  ($5,706 single / $11,412 married 2+ allowances or head of household), a $168.30 credit per regular allowance, and rates of 1.10%–14.63%
                  (the FTB liability rates scaled up by 10%). No California tax is withheld when annual wages are at or below the low-income exemption
                  ($18,896 single / $37,791 married 2+ allowances or head of household). Separately-paid bonuses and stock options are withheld at a flat
                  10.23%; other separately-paid supplemental wages (including overtime) at 6.6%.
                </p>
              </section>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="California Paycheck Calculator — Ceruv (2026)"
                  filename="ceruv-california-paycheck-2026"
                  lines={exportLines}
                  url="https://ceruv.com/calculators/california-paycheck"
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid pay amount above $0 (and up to $10,000,000 annualised) to see your estimated take-home pay.</p>
          )}
        </div>
      </div>

      {hourlyBelowFederal && (
        <p role="alert" className="mt-6 text-sm text-red-700">Hourly rate is below the federal minimum wage of $7.25/hour.</p>
      )}

      {result && (
        <AssumptionsPanel
          datasetVersion={result.datasetVersion}
          verifiedAt={result.verifiedAt}
          taxYear={result.taxYear}
          sources={result.sources}
          assumptions={[
            "Annual-liability model: federal brackets on (gross − federal standard deduction); FTB schedules on (gross − California standard deduction), less the exemption credit.",
            "No pre-tax deductions unless you enter them. Entered pre-tax deductions are treated as 401(k)-type: they reduce income-tax wages, not Social Security/Medicare wages.",
            "California does not conform to the federal tips/overtime deductions (P.L. 119-21), so no tip/overtime deduction is subtracted from California taxable income.",
            "Exemption-credit phase-out/limitation rules, blind and senior credits, renter's credit and CalEITC are not modelled.",
            "Withholding view assumes 1 regular DE 4 allowance unless you change it.",
          ]}
          exclusions={[
            "Self-employment tax and DI Elective Coverage.",
            "W-4 / DE 4 form filling, refunds, and amount-owed estimation.",
            "Tip/overtime federal deductions and the enhanced senior deduction.",
            "Local (city/county) minimum-wage lookup — linked out only.",
            "The FTB Tax Table for California taxable income of $100,000 or less — not yet published by FTB, so schedule results carry the footnote above.",
          ]}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3">
          Your gross pay is annualised, then the federal standard deduction ($16,100 single, $32,200 married filing jointly, $24,150 head of
          household) is subtracted and the 2026 federal brackets (10%–37%) are applied. California taxable income uses California&apos;s own standard
          deduction ($5,900 single, $11,800 married filing jointly or head of household) and the FTB rate schedules (1%–12.3%, plus a 1% surtax on
          taxable income over $1,000,000), less the personal exemption credit ($158 single, $316 joint, $491 per dependent). Social Security (6.2%)
          stops at $184,500 of wages for the year; Medicare (1.45%) applies to all wages; CA SDI (1.3%) has no cap and covers Disability Insurance
          and Paid Family Leave — there is no separate PFL deduction. California has no city or county income tax on wages.
        </p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Worked example</h2>
        <p className="mt-3">
          Single, $80,000 salary, biweekly: federal tax $8,770.00 a year, California tax $3,065.12, Social Security $4,960.00, Medicare $1,160.00,
          CA SDI $1,040.00 — take-home $61,004.88 a year, $2,346.34 per paycheck. Because the California taxable income ($74,100) is $100,000 or less,
          the filed return uses the FTB Tax Table instead of the rate schedules, so the filed result may differ by a few dollars.
        </p>
        <h2 className="mt-8 text-lg font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-3 space-y-4">
          <div><p className="font-bold text-[#0f1524]">Why is my withholding different from my annual tax?</p><p>Withholding (IRS Pub. 15-T for federal, EDD Method B for California) is your employer&apos;s per-paycheck estimate. California withholding rates are the liability rates scaled up by 10%, so withholding usually runs slightly higher — the difference is settled when you file Form 540.</p></div>
          <div><p className="font-bold text-[#0f1524]">What is CA SDI?</p><p>State Disability Insurance, withheld at 1.3% of all wages in 2026 with no wage limit. It funds Disability Insurance and Paid Family Leave. It is employee-only; unemployment insurance and the employment training tax are employer-paid and never come out of your pay.</p></div>
          <div><p className="font-bold text-[#0f1524]">Does California tax bonuses differently?</p><p>Bonuses and stock options paid separately from regular wages are withheld at a flat 10.23%. Other separately-paid supplemental wages — including overtime pay, commissions and severance — are withheld at 6.6%.</p></div>
          <div><p className="font-bold text-[#0f1524]">Is there a California city income tax?</p><p>No. California has no city or county income tax on wages. Local minimum wages do exist and can be higher than the $16.90 state rate — check your city.</p></div>
        </div>
      </section>

      <p className="mt-8 text-xs leading-5 text-[#4b5563]">
        Tax year 2026 — figures verified 10 Dec 2026. Dataset {CA_DATASET.version}. The FTB 2026 Tax Table for taxable income of $100,000 or less
        was not yet published when these figures were verified; results at or below $100,000 of California taxable income use the FTB rate schedules
        and may differ by a few dollars from the filed return.
      </p>
    </CalculatorShell>
  );
}
