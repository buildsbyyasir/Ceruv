"use client";

import { useMemo, useState } from "react";
import { formatPct, formatUSD, roundToCents } from "@/lib/money";
import { US_NO_INCOME_TAX_STATES, US_STATE_NAMES, type PaycheckLineItem } from "@/lib/tax/engine";
import {
  US_2026_DATASET_VERSION, US_2026_SOURCES, US_2026_TAX_YEAR, US_2026_VERIFIED_AT,
  annualFederalLiability, federalWithholding, ficaAnnual, ficaForPeriod, ssCapPaycheckIndex,
  type FilingStatus,
} from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

/**
 * Tier A state paycheck pages (USA-50 build). This page itself does not
 * model state tax — it says so and points at the state's own calculator
 * where one exists. The seventeen taxed states with a Ceruv state page are
 * California, North Carolina, South Carolina, Indiana, Ohio, Virginia,
 * Michigan, Maryland, Missouri, Oklahoma, Illinois, Georgia, Colorado,
 * Oregon, Minnesota, Pennsylvania and New Jersey.
 */
const TIER_A_STATE_PAGES: Record<string, string> = {
  CA: "california-paycheck",
  IN: "indiana-paycheck",
  MD: "maryland-paycheck",
  MI: "michigan-paycheck",
  MO: "missouri-paycheck",
  NC: "north-carolina-paycheck",
  OH: "ohio-paycheck",
  OK: "oklahoma-paycheck",
  SC: "south-carolina-paycheck",
  VA: "virginia-paycheck",
  IL: "illinois-paycheck",
  GA: "georgia-paycheck",
  CO: "colorado-paycheck",
  OR: "oregon-paycheck",
  MN: "minnesota-paycheck",
  PA: "pennsylvania-paycheck",
  NJ: "new-jersey-paycheck",
};

interface BiweeklyResult {
  periods: number;
  grossAnnual: number;
  grossPerPeriod: number;
  federalAnnual: number;
  federalPerPeriod: number;
  ssAnnual: number;
  ssPerPeriod: number;
  medicareAnnual: number;
  medicarePerPeriod: number;
  addlAnnual: number;
  addlPerPeriod: number;
  pretaxAnnual: number;
  pretaxPerPeriod: number;
  posttaxAnnual: number;
  posttaxPerPeriod: number;
  netAnnual: number;
  netPerPeriod: number;
  liability: number;
  marginal: number;
  effective: number;
  ssCapPaycheck: number | null;
}

function computeBiweekly(args: {
  grossAnnual: number;
  periods: number;
  status: FilingStatus;
  ytd: number;
  pretaxPerPeriod: number;
  posttaxPerPeriod: number;
  step2: boolean;
  step3Annual: number;
  step4bAnnual: number;
  step4cPerPeriod: number;
}): BiweeklyResult {
  const periods = args.periods;
  const grossPerPeriod = roundToCents(args.grossAnnual / periods);
  const pretaxAnnual = roundToCents(args.pretaxPerPeriod * periods);
  const posttaxAnnual = roundToCents(args.posttaxPerPeriod * periods);
  const taxableAnnual = Math.max(0, roundToCents(args.grossAnnual - pretaxAnnual));
  const withholding = federalWithholding({
    annualTaxableWages: taxableAnnual,
    status: args.status,
    frequency: "biweekly",
    step2Checked: args.step2,
    step4bDeductionsAnnual: args.step4bAnnual,
    step3CreditsAnnual: args.step3Annual,
    step4cExtraPerPeriod: args.step4cPerPeriod,
  });
  // Annual withholding is frequency-independent; divide by this page's
  // period count (26, 27, or 24) rather than the engine's fixed 26.
  const federalPerPeriod = Math.max(0, roundToCents(withholding.annualWithholding / periods - args.step3Annual / periods + args.step4cPerPeriod));
  const ficaYear = ficaAnnual(args.grossAnnual);
  const ficaPeriod = ficaForPeriod({ grossPeriod: grossPerPeriod, ytdWagesBefore: args.ytd });
  const liability = annualFederalLiability({ grossAnnual: taxableAnnual, status: args.status });
  return {
    periods,
    grossAnnual: args.grossAnnual,
    grossPerPeriod,
    federalAnnual: withholding.annualWithholding,
    federalPerPeriod,
    ssAnnual: ficaYear.socialSecurity,
    ssPerPeriod: ficaPeriod.socialSecurity,
    medicareAnnual: ficaYear.medicare,
    medicarePerPeriod: ficaPeriod.medicare,
    addlAnnual: ficaYear.additionalMedicare,
    addlPerPeriod: ficaPeriod.additionalMedicare,
    pretaxAnnual,
    pretaxPerPeriod: args.pretaxPerPeriod,
    posttaxAnnual,
    posttaxPerPeriod: args.posttaxPerPeriod,
    netAnnual: roundToCents(args.grossAnnual - withholding.annualWithholding - ficaYear.total - pretaxAnnual - posttaxAnnual),
    netPerPeriod: roundToCents(grossPerPeriod - federalPerPeriod - ficaPeriod.total - args.pretaxPerPeriod - args.posttaxPerPeriod),
    liability: liability.liability,
    marginal: liability.marginal,
    effective: args.grossAnnual > 0 ? roundToCents(liability.liability / args.grossAnnual) : 0,
    ssCapPaycheck: ssCapPaycheckIndex({ grossPerPeriod, periodsPerYear: periods, ytdWagesBefore: args.ytd }),
  };
}

export default function BiweeklyPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("75000");
  const [hourlyRate, setHourlyRate] = useState("25");
  const [hoursWeek, setHoursWeek] = useState("40");
  const [otHoursWeek, setOtHoursWeek] = useState("0");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [stateCode, setStateCode] = useState("");
  const [pretax, setPretax] = useState("0");
  const [posttax, setPosttax] = useState("0");
  const [ytd, setYtd] = useState("0");
  const [step2, setStep2] = useState(false);
  const [step3, setStep3] = useState("0");
  const [step4b, setStep4b] = useState("0");
  const [step4c, setStep4c] = useState("0");
  const [periods27, setPeriods27] = useState(false);
  const [approach27, setApproach27] = useState<"" | "spread" | "same-check">("");
  const [showSemimonthly, setShowSemimonthly] = useState(false);

  const annualGross = useMemo(() => {
    if (payType === "hourly") {
      const rate = num(hourlyRate);
      const regular = num(hoursWeek);
      const ot = num(otHoursWeek);
      return roundToCents(rate * (regular + 1.5 * ot) * 52);
    }
    return num(salary);
  }, [payType, salary, hourlyRate, hoursWeek, otHoursWeek]);

  const baseArgs = useMemo(
    () => ({
      status,
      ytd: num(ytd),
      pretaxPerPeriod: num(pretax),
      posttaxPerPeriod: num(posttax),
      step2,
      step3Annual: num(step3),
      step4bAnnual: num(step4b),
      step4cPerPeriod: num(step4c),
    }),
    [status, ytd, pretax, posttax, step2, step3, step4b, step4c],
  );

  const result26 = useMemo(
    () => (annualGross > 0 ? computeBiweekly({ ...baseArgs, grossAnnual: annualGross, periods: 26 }) : null),
    [annualGross, baseArgs],
  );
  const result27Spread = useMemo(
    () => (annualGross > 0 ? computeBiweekly({ ...baseArgs, grossAnnual: annualGross, periods: 27 }) : null),
    [annualGross, baseArgs],
  );
  const result27SameCheck = useMemo(() => {
    if (annualGross <= 0 || !result26) return null;
    const annual27 = roundToCents((annualGross * 27) / 26);
    return computeBiweekly({ ...baseArgs, grossAnnual: annual27, periods: 27 });
  }, [annualGross, baseArgs, result26]);
  const resultSemimonthly = useMemo(
    () => (annualGross > 0 ? computeBiweekly({ ...baseArgs, grossAnnual: annualGross, periods: 24 }) : null),
    [annualGross, baseArgs],
  );

  const result = periods27
    ? approach27 === "spread"
      ? result27Spread
      : approach27 === "same-check"
        ? result27SameCheck
        : null
    : result26;

  const stateName = stateCode ? US_STATE_NAMES[stateCode] : "";
  const stateIsNoTax = stateCode !== "" && US_NO_INCOME_TAX_STATES[stateCode] !== undefined;

  const lines = useMemo<PaycheckLineItem[]>(() => {
    if (!result) return [];
    const out: PaycheckLineItem[] = [
      { label: "Gross pay", amountAnnual: result.grossAnnual, amountPerPeriod: result.grossPerPeriod, kind: "gross" },
      {
        label: "Federal income tax withheld (Pub. 15-T)",
        amountAnnual: result.federalAnnual,
        amountPerPeriod: result.federalPerPeriod,
        kind: "tax",
        note: "Withholding, not your final tax bill.",
      },
      {
        label: "Social Security (6.2% to $184,500)",
        amountAnnual: result.ssAnnual,
        amountPerPeriod: result.ssPerPeriod,
        kind: "tax",
        note: result.ssCapPaycheck ? `Wage-base cap reached in paycheck #${result.ssCapPaycheck}.` : "Wage-base cap not reached this year.",
      },
      { label: "Medicare (1.45%)", amountAnnual: result.medicareAnnual, amountPerPeriod: result.medicarePerPeriod, kind: "tax", note: "No wage cap." },
    ];
    if (result.addlAnnual > 0 || result.addlPerPeriod > 0) {
      out.push({
        label: "Additional Medicare Tax (0.9% over $200,000 wages)",
        amountAnnual: result.addlAnnual,
        amountPerPeriod: result.addlPerPeriod,
        kind: "tax",
        note: "Withheld on wages over $200,000 regardless of filing status.",
      });
    }
    if (result.pretaxPerPeriod > 0) {
      out.push({
        label: "Pre-tax deductions",
        amountAnnual: result.pretaxAnnual,
        amountPerPeriod: result.pretaxPerPeriod,
        kind: "deduction",
        note: "Reduces federal withholding wages; Social Security and Medicare are figured on your full gross pay.",
      });
    }
    if (result.posttaxPerPeriod > 0) {
      out.push({ label: "Post-tax deductions", amountAnnual: result.posttaxAnnual, amountPerPeriod: result.posttaxPerPeriod, kind: "deduction" });
    }
    if (stateCode === "") {
      out.push({ label: "State income tax", amountAnnual: 0, amountPerPeriod: 0, kind: "info", note: "Select your state — state tax not calculated yet." });
    } else if (stateIsNoTax) {
      out.push({ label: `State income tax — ${stateName}`, amountAnnual: 0, amountPerPeriod: 0, kind: "info", note: `No state income tax in ${stateName}.` });
    } else {
      out.push({
        label: `State income tax — ${stateName}`,
        amountAnnual: 0,
        amountPerPeriod: 0,
        kind: "info",
        note: TIER_A_STATE_PAGES[stateCode]
          ? `Not included on this page — use the ${stateName} paycheck calculator for state tax. Federal tax, Social Security and Medicare are included.`
          : `Not calculated yet — Ceruv doesn't model ${stateName} income tax yet, so no state tax is included in this figure. Federal tax, Social Security and Medicare are included.`,
      });
    }
    return out;
  }, [result, stateCode, stateIsNoTax, stateName]);

  const warnings = useMemo(() => {
    const w: string[] = [];
    if (stateCode !== "" && !stateIsNoTax) {
      w.push(
        TIER_A_STATE_PAGES[stateCode]
          ? `State income tax for ${stateName} is not included on this page — use the ${stateName} paycheck calculator, which models it. Your take-home pay will be lower once state tax is included.`
          : `State income tax for ${stateName} is not modelled yet. Your take-home pay will be lower once state tax is included.`,
      );
    }
    if (num(ytd) > 0 && num(ytd) > annualGross) {
      w.push("Year-to-date wages exceed the entered annual pay — check the YTD figure (it should be part of this year's pay with this employer).");
    }
    if (periods27 && approach27 === "") {
      w.push("You switched on 27 pay periods but have not chosen how your employer handles the extra check — pick one below to see a single take-home figure.");
    }
    return w;
  }, [stateCode, stateIsNoTax, stateName, ytd, annualGross, periods27, approach27]);

  const hourlyNote =
    payType === "hourly"
      ? `Regular pay ${formatUSD(roundToCents(num(hourlyRate) * num(hoursWeek) * 2))} + overtime ${formatUSD(roundToCents(num(hourlyRate) * 1.5 * num(otHoursWeek) * 2))} per check.`
      : undefined;

  return (
    <CalculatorShell
      title="Biweekly paycheck calculator"
      intro="See what lands in your bank account every two weeks — federal withholding, Social Security and Medicare on each of your 26 paychecks, with the annual total beside it."
      breadcrumb="Biweekly paycheck"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/paycheck-tax", name: "Paycheck tax calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; W-4 Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Biweekly paycheck inputs">
            <h3 className={cardTitleClass}>Enter Your Pay &amp; W-4 Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
              <Field label="Regular hours per week" htmlFor="hours">
                <input id="hours" inputMode="decimal" value={hoursWeek} onChange={(e) => setHoursWeek(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="Hours over 40 in a workweek, at 1.5× your regular rate.">
                <input id="othours" inputMode="decimal" value={otHoursWeek} onChange={(e) => setOtHoursWeek(e.target.value)} className={inputClass} />
              </Field>
            </>
          )}
          <Field label="Pay frequency" htmlFor="freq" hint="Fixed to biweekly on this page: 26 paychecks a year, every two weeks.">
            <input id="freq" value="Every 2 weeks (26 paychecks)" readOnly className={inputClass} />
          </Field>
          <Field label="Filing status" htmlFor="status">
            <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
              <option value="single">Single</option>
              <option value="married-joint">Married filing jointly</option>
              <option value="head-of-household">Head of household</option>
              <option value="married-separate">Married filing separately</option>
            </select>
          </Field>
          <Field label="State where you work" htmlFor="state" hint="Work state governs withholding, not residence. No-income-tax states are calculated at $0; state tax is not included on this page — California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma each have their own Ceruv state calculator.">
            <select id="state" value={stateCode} onChange={(e) => setStateCode(e.target.value)} className={selectClass}>
              <option value="">Select your state</option>
              {Object.entries(US_STATE_NAMES)
                .sort((a, b) => a[1].localeCompare(b[1]))
                .map(([code, name]) => (
                  <option key={code} value={code}>
                    {name}
                    {US_NO_INCOME_TAX_STATES[code] ? " — no state income tax" : ""}
                  </option>
                ))}
            </select>
          </Field>
          <Field label="Pre-tax deductions per paycheck (USD)" htmlFor="pretax" hint="e.g. 401(k), health premiums — enter the amount per paycheck. Reduces taxable wages for withholding.">
            <input id="pretax" inputMode="decimal" value={pretax} onChange={(e) => setPretax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Post-tax deductions per paycheck (USD)" htmlFor="posttax" hint="Subtracted after tax, shown as its own line.">
            <input id="posttax" inputMode="decimal" value={posttax} onChange={(e) => setPosttax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Year-to-date wages (USD)" htmlFor="ytd" hint="Optional. Used only to place the Social Security cap and Additional Medicare threshold mid-year. Leave 0 at the start of the year.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
        </div>

        <div className="mt-6 rounded-2xl border border-[#e6eaf0] bg-[#f4f6fa] p-5">
          <label className="flex items-start gap-3 text-sm font-semibold">
            <input type="checkbox" checked={periods27} onChange={(e) => { setPeriods27(e.target.checked); if (!e.target.checked) setApproach27(""); }} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
            <span>
              27 pay periods this year?
              <span className="block text-xs font-normal text-[#4b5563]">26 biweekly periods cover 364 days, so about once every 11 years a 27th payday fits in. Whether your year has 27 paydays depends on your first payday of the year and on holiday shifts — check your employer&apos;s pay calendar. This calculator never assumes a 27-paycheck year for you.</span>
            </span>
          </label>
          {periods27 && (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="How your employer handles the 27th check">
              <button type="button" onClick={() => setApproach27("spread")} className={`rounded-full border px-4 py-2.5 text-sm font-semibold shadow-sm ${approach27 === "spread" ? "border-transparent bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] text-white" : "border-[#e6eaf0] bg-white"}`}>
                Same annual salary spread over 27 checks
              </button>
              <button type="button" onClick={() => setApproach27("same-check")} className={`rounded-full border px-4 py-2.5 text-sm font-semibold shadow-sm ${approach27 === "same-check" ? "border-transparent bg-gradient-to-r from-[#4f46e5] to-[#7c3aed] text-white" : "border-[#e6eaf0] bg-white"}`}>
                Same amount per check, 27 checks
              </button>
            </div>
          )}
        </div>

        <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[#4b5563]">W-4 detail (2020 or later)</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Step 3 — Child / dependent credits, annual (USD)" htmlFor="step3" hint="For reference, the 2026 child tax credit is $2,200 per qualifying child under 17 (Rev. Proc. 2025-32 §4.05), $1,700 refundable.">
            <input id="step3" inputMode="decimal" value={step3} onChange={(e) => setStep3(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Step 4(b) — Deductions, annual (USD)" htmlFor="step4b" hint="Deductions beyond the standard deduction, as on your W-4.">
            <input id="step4b" inputMode="decimal" value={step4b} onChange={(e) => setStep4b(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Extra withholding per paycheck (Step 4(c), USD)" htmlFor="step4c">
            <input id="step4c" inputMode="decimal" value={step4c} onChange={(e) => setStep4c(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex items-end pb-1">
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={step2} onChange={(e) => setStep2(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>Step 2 — Two jobs, or spouse also works <span className="block text-xs font-normal text-[#4b5563]">Uses the separate Pub. 15-T Step 2 checkbox tables (2026) with the line-1g amount set to $0.</span></span>
            </label>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
            Calculate Biweekly Paycheck
          </button>
        </div>
      </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
      {periods27 && approach27 === "" && result27Spread && result27SameCheck ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <h3 className={cardTitleClass}>Choose how your employer handles the 27th check</h3>
              <p className="mt-2 text-sm leading-6 text-[#4b5563]">Two ways a 27-paycheck year can work — pick one above to see a single take-home figure.</p>
              <div className="mt-5 grid gap-4 md:grid-cols-2">
                <div className="rounded-[14px] border border-[#e6eaf0] bg-[#f4f6fa] p-5">
                  <p className="text-sm font-semibold text-[#4b5563]">Same annual salary spread over 27 checks</p>
                  <p className="mt-2 text-3xl font-bold text-[#0f1524]">{formatUSD(result27Spread.netPerPeriod)}</p>
                  <p className="mt-1 text-sm text-[#4b5563]">per paycheck · {formatUSD(result27Spread.netAnnual)} a year · gross {formatUSD(result27Spread.grossPerPeriod)} per check</p>
                </div>
                <div className="rounded-[14px] border border-[#e6eaf0] bg-[#f4f6fa] p-5">
                  <p className="text-sm font-semibold text-[#4b5563]">Same amount per check, 27 checks</p>
                  <p className="mt-2 text-3xl font-bold text-[#0f1524]">{formatUSD(result27SameCheck.netPerPeriod)}</p>
                  <p className="mt-1 text-sm text-[#4b5563]">per paycheck · {formatUSD(result27SameCheck.netAnnual)} a year · gross {formatUSD(result27SameCheck.grossAnnual)} a year</p>
                </div>
              </div>
            </div>
      ) : result ? (
        <div className={`mt-4 ${cardClass} p-6`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className={cardTitleClass}>Take-Home Breakdown</h3>
            <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per biweekly paycheck{periods27 ? " (27-paycheck year)" : ""}</span>
          </div>
          <div className="mt-4">
            <GradientBanner
              label="Estimated Take-Home Pay"
              value={formatUSD(result.netPerPeriod)}
              secondary={{ label: "Take-home, annual", value: formatUSD(result.netAnnual) }}
              stats={[
                { label: "Gross per paycheck", value: formatUSD(result.grossPerPeriod) },
                { label: "Federal withheld / paycheck", value: formatUSD(result.federalPerPeriod) },
                { label: "Marginal tax rate", value: formatPct(result.marginal) },
                { label: "Effective federal rate", value: formatPct(result.effective) },
              ]}
              footnote={`Annual federal tax liability (est.): ${formatUSD(result.liability)} · Withheld over the year (est.): ${formatUSD(result.federalAnnual)}${result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}${hourlyNote ? ` · ${hourlyNote}` : ""}`}
            />
          </div>
          <Breakdown plain lines={lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel="biweekly paycheck" />
          <VisualBreakdownBar
            title="Visual Breakdown"
            rightLabel="Take-Home / Paycheck"
            rightValue={formatUSD(result.netPerPeriod)}
            segments={[
              ...lines
                .filter((l) => l.kind === "tax" || l.kind === "deduction")
                .map((l, i) => ({
                  label: l.label,
                  value: l.amountPerPeriod,
                  color: [SEGMENT_COLORS.indigo, SEGMENT_COLORS.violet, SEGMENT_COLORS.sky, SEGMENT_COLORS.amber, SEGMENT_COLORS.rose, SEGMENT_COLORS.slate][i % 6],
                  display: formatUSD(l.amountPerPeriod),
                })),
              { label: "Take-home pay", value: result.netPerPeriod, color: SEGMENT_COLORS.green, display: formatUSD(result.netPerPeriod) },
            ]}
          />

              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Biweekly Paycheck Calculator — Your take-home pay estimate"
                  filename="ceruv-biweekly-paycheck-2026"
                  url="https://ceruv.com/calculators/biweekly-paycheck"
                  lines={[
                    { label: "Take-home pay per biweekly paycheck", value: formatUSD(result.netPerPeriod) },
                    { label: "Take-home pay per year", value: formatUSD(result.netAnnual) },
                    { label: "Gross pay per biweekly paycheck", value: formatUSD(result.grossPerPeriod) },
                    { label: "Gross pay per year", value: formatUSD(result.grossAnnual) },
                    { label: "Federal income tax withheld (Pub. 15-T) per paycheck", value: formatUSD(result.federalPerPeriod) },
                    { label: "Federal income tax withheld (Pub. 15-T) per year", value: formatUSD(result.federalAnnual) },
                    { label: "Social Security per paycheck", value: formatUSD(result.ssPerPeriod) },
                    { label: "Medicare per paycheck", value: formatUSD(result.medicarePerPeriod) },
                    { label: "Annual federal tax liability (est.) — separate from withholding", value: formatUSD(result.liability) },
                    { label: "Marginal tax rate", value: formatPct(result.marginal) },
                    { label: "Effective federal rate", value: formatPct(result.effective) },
                  ]}
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid amount above $0 to see your estimated biweekly take-home pay.</p>
          )}
        </div>
      </div>

      {result && (
        <>
          <section className="mt-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#0f1524]">Biweekly vs semimonthly: 26 paychecks or 24</h2>
              <button type="button" onClick={() => setShowSemimonthly((v) => !v)} className="rounded-full border border-[#e6eaf0] bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:border-[#4f46e5]">
                {showSemimonthly ? "Hide the comparison" : "Compare with semimonthly"}
              </button>
            </div>
            <p className="mt-1 text-sm text-[#4b5563]">Same salary, same taxes — only the divisor changes. The annual take-home is identical.</p>
            {showSemimonthly && resultSemimonthly && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-[#e6eaf0] bg-white shadow-sm">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#e6eaf0] bg-[#f4f6fa] text-xs uppercase tracking-wider text-[#4b5563]">
                      <th scope="col" className="px-5 py-3 font-semibold">Line</th>
                      <th scope="col" className="px-5 py-3 text-right font-semibold">Biweekly (26)</th>
                      <th scope="col" className="px-5 py-3 text-right font-semibold">Semimonthly (24)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { label: "Gross per paycheck", a: result.grossPerPeriod, b: resultSemimonthly.grossPerPeriod },
                      { label: "Federal withholding per paycheck", a: result.federalPerPeriod, b: resultSemimonthly.federalPerPeriod },
                      { label: "Social Security per paycheck", a: result.ssPerPeriod, b: resultSemimonthly.ssPerPeriod },
                      { label: "Medicare per paycheck", a: result.medicarePerPeriod, b: resultSemimonthly.medicarePerPeriod },
                      { label: "Take-home per paycheck", a: result.netPerPeriod, b: resultSemimonthly.netPerPeriod },
                      { label: "Take-home per year", a: result.netAnnual, b: resultSemimonthly.netAnnual },
                    ].map((row) => (
                      <tr key={row.label} className="border-b border-[#e6eaf0] last:border-0">
                        <td className="px-5 py-3 font-semibold">{row.label}</td>
                        <td className="px-5 py-3 text-right tabular-nums">{formatUSD(row.a)}</td>
                        <td className="px-5 py-3 text-right tabular-nums">{formatUSD(row.b)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <AssumptionsPanel
            datasetVersion={US_2026_DATASET_VERSION}
            verifiedAt={US_2026_VERIFIED_AT}
            taxYear={US_2026_TAX_YEAR}
            sources={US_2026_SOURCES}
            assumptions={[
              `Tax year ${US_2026_TAX_YEAR}; filing status: ${status}; pay frequency: biweekly (${result.periods} periods).`,
              `Standard deduction ${status === "married-joint" ? "$32,200" : status === "head-of-household" ? "$24,150" : "$16,100"} applied in the annual liability calculation.`,
              "Federal withholding uses IRS Pub. 15-T Worksheet 1A (Percentage Method), 2020-or-later W-4.",
              "Social Security 6.2% on the first $184,500 of wages; Medicare 1.45% on all wages (+ 0.9% over $200,000).",
              "Single employer, single job, no other income, no tax credits beyond the W-4 Step 3 amount entered.",
              "Pre-tax deductions reduce federal withholding wages; Social Security and Medicare are figured on your full gross pay.",
            ]}
            exclusions={[
              "State and local income tax (except the no-income-tax states, where it is $0).",
              "Health insurance premiums, HSA/FSA, garnishments, union dues and other post-tax deductions beyond the amount entered.",
              "Tax credits beyond the W-4 Step 3 amount you enter.",
              "Employer payroll taxes — this is the employee's take-home estimate only.",
            ]}
            warnings={warnings}
          />
        </>
      )}



      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">How your biweekly paycheck is calculated</h2>
        <p className="mt-2">Start with your numbers: your annual salary (or hourly rate &times; hours) is divided by 26 to get your gross pay every two weeks. Then the calculator annualises those wages, subtracts your W-4 Step 4(b) deductions and the Worksheet 1A line-1g amount ($8,600, or $12,900 married filing jointly), and looks up the result in the 2026 IRS Publication 15-T Percentage Method tables to get your federal withholding. Social Security (6.2% to $184,500) and Medicare (1.45%) come off next, plus 0.9% Additional Medicare on wages over $200,000. What is left is your take-home pay for that check — and the same steps, run on the annual figures, give your take-home pay for the year.</p>
        <p className="mt-2">Withholding is the per-paycheck estimate under IRS Publication 15-T. Annual tax liability is the once-a-year figure from the brackets and standard deduction. The page shows both, on separate labelled lines, and says they are rarely equal.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Biweekly vs semimonthly: 26 paychecks or 24</h2>
        <p className="mt-2">Biweekly means every two weeks on the same weekday: 26 paychecks a year, and two months a year have three paychecks. Semimonthly means twice a month on fixed dates: 24 paychecks a year, two in every month, never three. On a $52,000 salary, biweekly pays $2,000.00 per check ($1,690.85 take-home) and semimonthly pays $2,166.67 ($1,831.75 take-home) — but the annual take-home is identical at $43,962.00. The frequency changes when the money arrives, not how much you earn in a year. A flat $100-per-check deduction totals $2,600 a year biweekly but $2,400 semimonthly, because the same per-check amount is paid a different number of times.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Three-paycheck months — and the 27th paycheck</h2>
        <p className="mt-2">A biweekly schedule pays every 14 days, and 14 days does not divide evenly into months. Spread over 12 months, 26 paydays average 2.17 a month, so two months a year get a third payday. Which two months depends on your first payday of the year. Those months are not a bonus — your annual salary is the same; the money just arrives earlier that month. Semimonthly pay never has a three-paycheck month.</p>
        <p className="mt-2">Because 26 biweekly periods cover 364 days and a year has 365 (366 in a leap year), the leftover days add up until, about once every 11 years, a 27th payday fits into the calendar for a given schedule. Whether your year has 27 paydays depends on your first payday of the year and on holiday shifts, so check your employer&apos;s pay calendar — this calculator lets you switch to 27 periods and choose how your employer handles the extra check, instead of assuming it for you.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Why your take-home pay changes during the year</h2>
        <p className="mt-2">Social Security tax (6.2%) applies only to the first $184,500 of wages in 2026. Once your year-to-date pay passes that amount, Social Security stops for the rest of the year and those paychecks are larger — the calculator tells you which paycheck the cap is reached in. Medicare (1.45%) has no cap, so it keeps coming out all year, and an extra 0.9% applies to wages over $200,000. A bonus paid with a biweekly check is a supplemental wage: federal withholding on it is a flat 22% (37% on the portion of supplemental wages over $1,000,000 in the year from that employer), while Social Security and Medicare apply to it like any other wage.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Biweekly paycheck FAQ</h2>
        <div className="mt-2 space-y-4">
          <div><h3 className="font-bold text-[#0f1524]">How do I calculate my biweekly paycheck?</h3><p>Divide your annual salary by 26 — that is your gross pay every two weeks. Then take off federal income-tax withholding (figured with IRS Publication 15-T), Social Security at 6.2% up to $184,500 for the year, and Medicare at 1.45%. What is left is your take-home pay for that check. Enter your salary above and the calculator does each step for you, per check and per year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How much is my biweekly paycheck after taxes on a $75,000 salary?</h3><p>A single filer earning $75,000 a year, paid biweekly with no state tax calculated, takes home <strong className="text-[#0f1524]">$2,368.94 per paycheck</strong> — $61,592.50 for the year — after $295.00 of federal withholding, $178.85 of Social Security and $41.83 of Medicare on each check. Enter your own salary above for your exact figure.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the difference between biweekly and semimonthly pay?</h3><p>Biweekly means every two weeks on the same weekday: 26 paychecks a year, and two months a year have three paychecks. Semimonthly means twice a month on fixed dates: 24 paychecks a year, two in every month, never three. On a $52,000 salary, biweekly pays $2,000.00 per check ($1,690.85 take-home) and semimonthly pays $2,166.67 ($1,831.75 take-home) — but the annual take-home is identical at $43,962.00. The frequency changes when the money arrives, not how much you earn in a year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How many biweekly paychecks are there in a year — 26 or 27?</h3><p>Usually 26. Because 26 biweekly periods cover 364 days and a year has 365 (366 in a leap year), the leftover days add up until, about once every 11 years, a 27th payday fits into the calendar for a given schedule. Whether your year has 27 paydays depends on your first payday of the year and on holiday shifts, so check your employer&apos;s pay calendar — this calculator lets you switch to 27 periods and choose how your employer handles the extra check, instead of assuming it for you.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why do I get three paychecks in some months?</h3><p>A biweekly schedule pays every 14 days, and 14 days does not divide evenly into months. Spread over 12 months, 26 paydays average 2.17 a month, so two months a year get a third payday. Which two months depends on your first payday of the year. Those months are not a bonus — your annual salary is the same; the money just arrives earlier that month. Semimonthly pay never has a three-paycheck month.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is this biweekly paycheck calculator free, and is the result exact?</h3><p>Yes, it is free, with no sign-up, and your salary never leaves your browser. The result is an estimate based on the 2026 IRS withholding tables (Publication 15-T) and the 2026 Social Security wage base of $184,500. Your actual paycheck also depends on your W-4, any pre-tax deductions such as a 401(k), and your state tax — Ceruv calculates state tax only for states with no income tax so far, and says so clearly for other states instead of guessing. Treat the result as a planning estimate, not tax advice.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
