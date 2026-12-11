"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, US_NO_INCOME_TAX_STATES, US_STATE_NAMES, type PaycheckResult } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

/**
 * State paycheck pages (USA-50 build, Tiers A+B). Choosing one of these states
 * opens that state's own calculator, which adds state tax to the federal +
 * FICA result shown here. Any other taxed state is not modelled yet:
 * no-income-tax states are $0, other states show as "not modelled yet".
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
  TN: "tennessee-paycheck",
  VA: "virginia-paycheck",
  TX: "texas-paycheck",
  FL: "florida-paycheck",
  IL: "illinois-paycheck",
  GA: "georgia-paycheck",
  CO: "colorado-paycheck",
  OR: "oregon-paycheck",
  MN: "minnesota-paycheck",
  PA: "pennsylvania-paycheck",
  NJ: "new-jersey-paycheck",
};

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function PaycheckCalculator({ embedded = false }: { embedded?: boolean } = {}) {
  const router = useRouter();
  const [salary, setSalary] = useState("75000");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [stateCode, setStateCode] = useState("");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [step2, setStep2] = useState(false);
  const [step3, setStep3] = useState("0");
  const [step4b, setStep4b] = useState("0");
  const [extra, setExtra] = useState("0");
  const [otPremium, setOtPremium] = useState("0");
  const [magi, setMagi] = useState("");
  const [otInW4, setOtInW4] = useState(false);

  const result = useMemo<PaycheckResult | null>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "US",
        taxYear: 2026,
        filingStatus: status,
        annualGross,
        frequency: freq,
        stateCode: stateCode || undefined,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        step2Checked: step2,
        step3CreditsAnnual: num(step3),
        step4bDeductionsAnnual: num(step4b),
        extraWithholdingPerPeriod: num(extra),
        qualifiedOTPremiumAnnual: num(otPremium),
        magiAnnual: magi.trim() === "" ? annualGross : num(magi),
        otDeductionInW4: otInW4,
      });
    } catch {
      return null;
    }
  }, [salary, freq, status, stateCode, ytd, k401Pct, step2, step3, step4b, extra, otPremium, magi, otInW4]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "US", taxYear: 2026, filingStatus: status,
          annualGross: num(salary), frequency: f,
          stateCode: stateCode || undefined,
          ytdWagesBefore: num(ytd),
          preTax401kAnnual: (num(salary) * num(k401Pct)) / 100,
          step2Checked: step2, step3CreditsAnnual: num(step3),
          step4bDeductionsAnnual: num(step4b), extraWithholdingPerPeriod: num(extra),
          qualifiedOTPremiumAnnual: num(otPremium),
          magiAnnual: magi.trim() === "" ? num(salary) : num(magi),
          otDeductionInW4: otInW4,
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, status, stateCode, ytd, k401Pct, step2, step3, step4b, extra, otPremium, magi, otInW4]);

  const stateOptions = useMemo(
    () =>
      Object.entries(US_STATE_NAMES).sort((a, b) => a[1].localeCompare(b[1])),
    [],
  );

  return (
    <CalculatorShell
      embedded={embedded}
      title={embedded ? undefined : "Paycheck calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary and W-4 details to see an estimated take-home paycheck for 2026 — federal withholding (IRS Pub. 15-T), Social Security, and Medicare, line by line."
      }
      breadcrumb={embedded ? undefined : "Take-home pay"}
      related={
        embedded
          ? undefined
          : [
              { href: "/calculators/biweekly-paycheck", name: "Biweekly paycheck calculator" },
              { href: "/calculators/paycheck-tax", name: "Paycheck tax calculator" },
              { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
              { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
              { href: "/calculators/overtime", name: "Overtime calculator" },
              { href: "/calculators/bonus", name: "Bonus calculator" },
              { href: "/calculators/pay-raise", name: "Pay raise calculator" },
              { href: "/calculators/california-paycheck", name: "California paycheck calculator" },
              { href: "/calculators/north-carolina-paycheck", name: "North Carolina paycheck calculator" },
              { href: "/calculators/tennessee-paycheck", name: "Tennessee paycheck calculator" },
            ]
      }
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          {!embedded && <h2 className={columnTitleClass}>Pay &amp; W-4 Input</h2>}
          <section className={embedded ? "" : `mt-4 ${cardClass} p-6`} aria-label="Paycheck inputs">
            {!embedded && <h3 className={cardTitleClass}>Enter Your Salary &amp; W-4 Details</h3>}
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary (USD)" htmlFor="salary">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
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
          <Field label="State where you work" htmlFor="state" hint="Work state governs withholding, not residence. No-income-tax states are calculated at $0. Choosing California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri or Oklahoma opens that state's own calculator; other taxed states are not modelled yet — the result will say so clearly instead of guessing.">
            <select
              id="state"
              value={stateCode}
              onChange={(e) => {
                const code = e.target.value;
                const slug = TIER_A_STATE_PAGES[code];
                if (slug) {
                  router.push(`/calculators/${slug}`);
                  return;
                }
                setStateCode(code);
              }}
              className={selectClass}
            >
              <option value="">Federal only (no state selected)</option>
              {stateOptions.map(([code, name]) => (
                <option key={code} value={code}>{name}{US_NO_INCOME_TAX_STATES[code] ? " — no state income tax" : ""}</option>
              ))}
            </select>
          </Field>
          {!embedded && (
            <>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages. Still subject to Social Security and Medicare.">
                <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
              </Field>
            </>
          )}
        </div>

        {!embedded && (
          <>
            <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[#4b5563]">W-4 (2020 or later)</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Step 3 — Child / dependent credits, annual (USD)" htmlFor="step3" hint="Enter the dollar amount from your W-4 Step 3. For reference, the 2026 child tax credit is $2,200 per qualifying child under 17 (Rev. Proc. 2025-32 §4.05), $1,700 refundable.">
            <input id="step3" inputMode="decimal" value={step3} onChange={(e) => setStep3(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Step 4(b) — Deductions, annual (USD)" htmlFor="step4b" hint="Deductions beyond the standard deduction, as on your W-4.">
            <input id="step4b" inputMode="decimal" value={step4b} onChange={(e) => setStep4b(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Extra withholding per paycheck (Step 4(c), USD)" htmlFor="extra">
            <input id="extra" inputMode="decimal" value={extra} onChange={(e) => setExtra(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex items-end pb-1">
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={step2} onChange={(e) => setStep2(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>Step 2 — Two jobs, or spouse also works <span className="block text-xs font-normal text-[#4b5563]">Uses the separate Pub. 15-T Step 2 checkbox tables (2026) with the line-1g amount set to $0.</span></span>
            </label>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[#4b5563]">Qualified overtime (optional)</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Qualified overtime premium, annual (USD)" htmlFor="ot" hint="The FLSA “half” of time-and-a-half only — from W-2 Box 12, Code TT. This is a deduction claimed at filing, not in withholding.">
            <input id="ot" inputMode="decimal" value={otPremium} onChange={(e) => setOtPremium(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Modified AGI, annual (USD)" htmlFor="magi" hint="For the deduction phase-out (over $150,000 single / $300,000 joint). Defaults to your salary.">
            <input id="magi" inputMode="decimal" value={magi} onChange={(e) => setMagi(e.target.value)} className={inputClass} placeholder="Same as salary" />
          </Field>
          <div className="flex items-end pb-1 sm:col-span-2">
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={otInW4} onChange={(e) => setOtInW4(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>I already put this overtime deduction on W-4 Step 4(b) <span className="block text-xs font-normal text-[#4b5563]">Only check this if you filed a new W-4 with the expected deduction — otherwise the saving shows at filing, not in your paycheck.</span></span>
            </label>
          </div>
        </div>
          </>
        )}
        {!embedded && (
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
              Calculate Paycheck
            </button>
          </div>
        )}
      </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>

      {result ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>Take-Home Breakdown</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {FREQUENCY_LABELS[freq].toLowerCase()}</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label="Estimated Take-Home Pay"
                  value={formatUSD(result.netPerPeriod)}
                  secondary={{ label: "Take-home, annual", value: formatUSD(result.netAnnual) }}
                  stats={[
                    { label: "Gross per paycheck", value: formatUSD(result.grossPerPeriod) },
                    { label: "Marginal tax rate", value: formatPct(result.marginalRate) },
                    { label: "Effective federal rate", value: formatPct(result.effectiveRate) },
                  ]}
                  footnote={`Annual federal tax liability (est.): ${formatUSD(result.annualFederalLiability)} · Withheld over the year (est.): ${formatUSD(result.annualWithholding)}${result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}`}
                />
              </div>
              <Breakdown plain lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />
              <VisualBreakdownBar
                title="Visual Breakdown"
                rightLabel="Take-Home / Paycheck"
                rightValue={formatUSD(result.netPerPeriod)}
                segments={[
                  ...result.lines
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
          {!embedded && (
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Paycheck Calculator — Your take-home pay estimate"
                filename="ceruv-paycheck-2026-take-home"
                url="https://ceruv.com/calculators/paycheck"
                lines={[
                  { label: "Take-home pay per paycheck", value: formatUSD(result.netPerPeriod) },
                  { label: "Take-home pay per year", value: formatUSD(result.netAnnual) },
                  { label: "Gross pay per paycheck", value: formatUSD(result.grossPerPeriod) },
                  { label: "Gross pay per year", value: formatUSD(result.grossAnnual) },
                  { label: "Federal income tax withheld (Pub. 15-T) per paycheck", value: formatUSD(result.lines.find((l) => l.label.startsWith("Federal income tax"))?.amountPerPeriod ?? 0) },
                  { label: "Federal income tax withheld (Pub. 15-T) per year", value: formatUSD(result.annualWithholding) },
                  { label: "Social Security per paycheck", value: formatUSD(result.lines.find((l) => l.label.startsWith("Social Security"))?.amountPerPeriod ?? 0) },
                  { label: "Medicare per paycheck", value: formatUSD(result.lines.find((l) => l.label.startsWith("Medicare"))?.amountPerPeriod ?? 0) },
                  { label: "Annual federal tax liability (est.) — separate from withholding", value: formatUSD(result.annualFederalLiability) },
                  { label: "Marginal tax rate", value: formatPct(result.marginalRate) },
                  { label: "Effective federal rate", value: formatPct(result.effectiveRate) },
                ]}
              />
            </div>
          )}

            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid salary above $0 to see your estimated take-home pay.</p>
          )}
        </div>
      </div>

      {result && (
        <>
          {result.otDeductionAnnual > 0 && (
            <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6">
              <p className="font-bold">Qualified overtime — claimed at filing, not in your paycheck</p>
              <p className="mt-1">Deductible overtime premium: <strong>{formatUSD(result.otDeductionAnnual)}</strong> a year. Estimated tax saving at filing: <strong>{formatUSD(result.otTaxSavingAnnual)}</strong> a year. Overtime pay is still subject to withholding, Social Security and Medicare. {otInW4 ? "You indicated this is already on your W-4 Step 4(b), so it is reflected in the withholding above." : "To get it in your paycheck instead, file a new W-4 with the expected deduction on Step 4(b) — then check the box above."}</p>
            </section>
          )}

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[#4b5563]">
              2026 rules · IRS Pub. 15-T · Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/paycheck" className="font-semibold text-[#0f1524] underline underline-offset-2">
                Open the full calculator
              </a>{" "}
              to add 401(k), year-to-date wages and W-4 details.
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[#4b5563]">Biweekly pay means 26 paychecks — in some years you get three paychecks in a month.</p>
              <FrequencyTable rows={freqRows} />

              <AssumptionsPanel
                datasetVersion={result.datasetVersion}
                verifiedAt={result.verifiedAt}
                taxYear={result.taxYear}
                sources={result.sources}
                assumptions={result.assumptions}
                exclusions={result.exclusions}
                warnings={result.warnings}
              />
            </>
          )}
        </>
      )}

      {!embedded && (
        <>
        <section className="mt-10 text-sm leading-7 text-[#4b5563]">
          <h2 className="text-lg font-bold text-[#0f1524]">How it works</h2>
          <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. The annual liability next to the result uses the 2026 brackets and your standard deduction — withholding and liability are related but not the same number.</p>
        </section>

        <section className="mt-10 text-sm leading-7 text-[#4b5563]">
          <h2 className="text-lg font-bold text-[#0f1524]">What these numbers mean</h2>
          <p className="mt-2"><strong className="text-[#0f1524]">Paycheck calculator.</strong> A tool that estimates what you take home from one paycheck after federal income-tax withholding, Social Security, Medicare, and (where implemented) state income tax, from your gross pay and your Form W-4 entries. It is an estimate, not your employer&apos;s payroll run and not tax advice.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">Take-home pay (net pay).</strong> Gross pay for the period minus all taxes withheld and minus the pre-tax and post-tax deductions you entered. The page shows it per paycheck and annualised. It is not &ldquo;salary after tax&rdquo; in the filing sense — filing-time credits, refunds, and amounts owed are not in it.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">Gross pay.</strong> Pay before any tax or deduction. Salary divided by pay periods, or (hourly rate &times; hours) plus overtime premium plus bonus, as entered.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">Federal income-tax withholding.</strong> The amount held back per paycheck under IRS Publication 15-T. It is not your final tax bill.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">Annual federal income-tax liability.</strong> The tax on (annual gross &minus; standard deduction) at the 2026 brackets. Shown next to withholding, separately labelled, so you can see whether you are roughly on track — not as a promise of a refund or an amount owed.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">FICA.</strong> Federal Insurance Contributions Act — Social Security (6.2% to the $184,500 wage base) + Medicare (1.45% on all wages, + 0.9% Additional Medicare over $200,000 single). Employee share only.</p>
        </section>

        <section className="mt-10 text-sm leading-7 text-[#4b5563]">
          <h2 className="text-lg font-bold text-[#0f1524]">The formula, step by step</h2>
          <ol className="mt-2 list-decimal space-y-1 pl-5">
            <li><strong className="text-[#0f1524]">Annualise gross.</strong> Salary mode: annual gross is your salary. Hourly mode: (rate &times; regular hours &times; 52) + (overtime hours &times; rate &times; 1.5 &times; 52) + any bonus.</li>
            <li><strong className="text-[#0f1524]">Withholding wages per period.</strong> Gross per period minus your 401(k) per period — the only pre-tax deduction modelled here.</li>
            <li><strong className="text-[#0f1524]">Worksheet 1A (Pub. 15-T).</strong> Annualise the per-period wages, subtract W-4 Step 4(b) and line 1g ($8,600, or $12,900 married filing jointly; $0 if the Step 2 box is checked), floor at $0.</li>
            <li><strong className="text-[#0f1524]">Table lookup.</strong> Find the row for your filing status — the standard table, or the Step 2 checkbox table if checked. Tentative annual withholding = base + rate &times; (adjusted wage &minus; row floor).</li>
            <li><strong className="text-[#0f1524]">Per-period withholding.</strong> Tentative annual withholding divided by pay periods, minus Step 3 credits per period (floored at $0), plus Step 4(c) extra withholding per period.</li>
            <li><strong className="text-[#0f1524]">Annual liability (separate track).</strong> Taxable income = annual gross &minus; standard deduction ($16,100 single / $32,200 married filing jointly / $24,150 head of household in 2026), taxed at the seven federal brackets. This is the liability figure — withholding and liability are different numbers.</li>
            <li><strong className="text-[#0f1524]">FICA, with the year-to-date split.</strong> Social Security 6.2% on wages up to the $184,500 wage base, using the wages you already earned this year; Medicare 1.45% on all wages; Additional Medicare 0.9% on the part of a paycheck that pushes year-to-date wages over $200,000.</li>
            <li><strong className="text-[#0f1524]">Take-home pay.</strong> Gross minus federal withheld, Social Security, Medicare, Additional Medicare, state tax, and 401(k). Annual figures are computed from annual amounts; per-paycheck figures are rounded to the cent, so 26 rounded paychecks can differ from the annual total by a few cents — the annual figure is authoritative.</li>
          </ol>
          <p className="mt-2">Sources: IRS Publication 15-T (2026), IRS Rev. Proc. 2025-32, Social Security Administration. This is an estimate based on the rules above, not tax advice. For an authoritative withholding check, use the <a href="https://www.irs.gov/individuals/tax-withholding-estimator" target="_blank" rel="noreferrer" className="font-semibold text-[#0f1524] underline underline-offset-2">IRS Tax Withholding Estimator</a>.</p>
        </section>

        <section className="mt-10 text-sm leading-7 text-[#4b5563]">
          <h2 className="text-lg font-bold text-[#0f1524]">What affects your paycheck</h2>
          <p className="mt-2"><strong className="text-[#0f1524]">Filing status.</strong> Single, married filing jointly, head of household, and married filing separately each use different brackets and withholding tables, so the same salary withholds differently.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">Your W-4, Steps 2–4.</strong> Step 2 (two jobs, or a working spouse) uses narrower withholding tables. Step 3 credits lower withholding by the dollar amount you enter. Step 4(b) deductions lower the wages withholding is figured on; Step 4(c) adds extra withholding per paycheck.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">401(k).</strong> A pre-tax 401(k) contribution lowers the wages your federal withholding is figured on, so less federal tax is withheld. It does not lower your Social Security or Medicare wages — those are still figured on your full pay.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">Overtime.</strong> Overtime pay is taxable income, and it is also subject to Social Security and Medicare. A separate 2026 deduction for qualified overtime (up to $12,500, or $25,000 if married filing jointly) is claimed when you file your return, not taken out of your paycheck — unless you put it on a new W-4. Overtime is never &ldquo;tax-free&rdquo; in your paycheck.</p>
          <p className="mt-2"><strong className="text-[#0f1524]">State.</strong> Your work state decides the state line. The nine no-income-tax states are $0 on wages; California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma each have their own verified Ceruv state page and add their own state tax; other states are not modelled yet and show as such instead of a guessed number.</p>
        </section>

        <section className="mt-10 text-sm leading-7 text-[#4b5563]">
          <h2 className="text-lg font-bold text-[#0f1524]">Frequently asked questions</h2>
          <div className="mt-2 space-y-4">
            <div><h3 className="font-bold text-[#0f1524]">How much of my paycheck will I bring home?</h3><p>It depends on your gross pay, filing status, pay frequency, W-4 entries, and state. Enter your salary and state above — the calculator shows your take-home pay per paycheck and for the year, with every deduction on its own line, so you can see exactly where the money goes.</p></div>
            <div><h3 className="font-bold text-[#0f1524]">What is the difference between tax withholding and my actual tax bill?</h3><p>Withholding is what your employer holds back each payday using IRS Publication 15-T. Your actual tax bill (liability) is figured at filing from your annual income minus the standard deduction ($16,100 single / $32,200 married filing jointly in 2026) at the seven federal brackets. They are related but not the same number — this page shows both, side by side.</p></div>
            <div><h3 className="font-bold text-[#0f1524]">Why does my take-home pay go up later in the year?</h3><p>Social Security tax (6.2%) only applies to the first $184,500 of wages in 2026. Once your year-to-date pay passes that amount, Social Security stops for the rest of the year and those paychecks are larger. Medicare (1.45%) has no cap, and an extra 0.9% applies to wages over $200,000.</p></div>
            <div><h3 className="font-bold text-[#0f1524]">Does this calculator include state tax?</h3><p>It includes state tax for the nine no-income-tax states (Alaska, Florida, Nevada, New Hampshire, South Dakota, Tennessee, Texas, Washington wages, Wyoming — $0 on wages) and for California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma, each of which has its own verified Ceruv state page. For other states it says so clearly instead of guessing, and shows your federal + Social Security + Medicare result only. Pick your work state in the calculator to see which applies to you.</p></div>
            <div><h3 className="font-bold text-[#0f1524]">Is a 401(k) contribution taken out before tax?</h3><p>A pre-tax 401(k) contribution lowers the wages your federal withholding is figured on, so less federal tax is withheld. It does not lower your Social Security or Medicare wages — those are still figured on your full pay. Enter your contribution percentage above and the calculator applies that split.</p></div>
            <div><h3 className="font-bold text-[#0f1524]">Is overtime taxed?</h3><p>Yes — overtime pay is taxable income, and it is also subject to Social Security and Medicare. A separate 2026 deduction for qualified overtime (up to $12,500, or $25,000 if married filing jointly) is claimed when you file your return, not taken out of your paycheck — unless you put it on a new W-4. Overtime is never &ldquo;tax-free&rdquo; in your paycheck.</p></div>
          </div>
        </section>
        </>
      )}
    </CalculatorShell>
  );
}
