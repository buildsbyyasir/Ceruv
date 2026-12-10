"use client";

import { useMemo, useState } from "react";
import { formatAUD, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import type { AuMedicareHousehold, AuResidency } from "@/lib/tax/au-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function AustraliaTakeHomePayCalculator() {
  const [salary, setSalary] = useState("90000");
  const [freq, setFreq] = useState<Frequency>("fortnightly");
  const [residency, setResidency] = useState<AuResidency>("resident");
  const [helpDebt, setHelpDebt] = useState(false);
  const [sacrificeOn, setSacrificeOn] = useState(false);
  const [sacrifice, setSacrifice] = useState("10000");
  const [household, setHousehold] = useState<AuMedicareHousehold>("single");
  const [children, setChildren] = useState("0");

  const result = useMemo<PaycheckResult | null>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "AU",
        taxYear: 2025, // FY 2025–26: taxYear is the year the financial year starts.
        filingStatus: "single", // Australia has no filing status; the AU adapter ignores this.
        annualGross,
        frequency: freq,
        auResidency: residency,
        auHasHelpDebt: helpDebt,
        auSalarySacrificeAnnual: sacrificeOn ? num(sacrifice) : 0,
        auMedicareHousehold: household,
        auMedicareChildren: num(children),
      });
    } catch {
      return null;
    }
  }, [salary, freq, residency, helpDebt, sacrificeOn, sacrifice, household, children]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "AU", taxYear: 2025, filingStatus: "single",
          annualGross: num(salary), frequency: f,
          auResidency: residency,
          auHasHelpDebt: helpDebt,
          auSalarySacrificeAnnual: sacrificeOn ? num(sacrifice) : 0,
          auMedicareHousehold: household,
          auMedicareChildren: num(children),
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, residency, helpDebt, sacrificeOn, sacrifice, household, children]);

  return (
    <CalculatorShell
      title="Australia take-home pay calculator"
      intro="Enter your salary to see an estimated take-home pay for financial year 2025–26 — income tax, the Low Income Tax Offset, the Medicare levy and, if you have one, your HELP/HECS repayment, line by line. Fortnightly is the most common Australian pay frequency."
      breadcrumb="Australia · Take-home pay · 2025–26"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/canada-paycheck", name: "Canada paycheck calculator" },
        { href: "/calculators/uk-take-home-pay", name: "UK take-home pay calculator" },
        { href: "/calculators/ireland-take-home-pay", name: "Ireland take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary (AUD)" htmlFor="salary" hint="Gross salary before tax — not including your employer's super contributions.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Fortnightly (every 2 weeks, 26 paydays) is the most common Australian pay frequency. Semimonthly pay is rare in Australia and is not offered.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Tax residency" htmlFor="residency" hint="Australian residents get the $18,200 tax-free threshold, the Low Income Tax Offset and the Medicare levy. Foreign residents pay 30% from the first dollar, with no threshold, offset or levy.">
            <select id="residency" value={residency} onChange={(e) => setResidency(e.target.value as AuResidency)} className={selectClass}>
              <option value="resident">Australian resident for tax purposes</option>
              <option value="non-resident">Foreign resident</option>
              <option value="working-holiday">Working-holiday maker (not supported)</option>
            </select>
          </Field>
          <Field label="HELP / HECS debt" htmlFor="help" hint="Study and training loan repayment uses the NEW marginal system from 2025–26: nothing up to $67,000 of repayment income, then 15% of the income above $67,000. The old system (1% of your whole income from $54,435) no longer applies.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="help" type="checkbox" checked={helpDebt} onChange={(e) => setHelpDebt(e.target.checked)} className="h-4 w-4" />
              I have a HELP / HECS debt to repay
            </label>
          </Field>
          <Field label="Medicare levy household" htmlFor="household" hint="The levy shade-in thresholds depend on your household. Single: no levy up to $28,011, full 2% above $35,013. SAPTO thresholds apply to seniors and pensioners — the SAPTO income-tax offset itself is not modelled here.">
            <select id="household" value={household} onChange={(e) => setHousehold(e.target.value as AuMedicareHousehold)} className={selectClass}>
              <option value="single">Single</option>
              <option value="single-sapto">Single, with SAPTO (seniors/pensioners)</option>
              <option value="family">Family</option>
              <option value="family-sapto">Family, with SAPTO (seniors/pensioners)</option>
            </select>
          </Field>
          {(household === "family" || household === "family-sapto") && (
            <Field label="Dependent children / students" htmlFor="children" hint="Each dependent child raises the family Medicare thresholds (lower +$4,338, upper +$5,423).">
              <input id="children" inputMode="numeric" value={children} onChange={(e) => setChildren(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Salary sacrifice into super" htmlFor="sacrificeon" hint="Optional. Sacrificed pay goes into your super fund instead of your bank account — it reduces your taxable income and Medicare levy, but it counts back towards HELP repayment income. Concessional caps are not checked here.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="sacrificeon" type="checkbox" checked={sacrificeOn} onChange={(e) => setSacrificeOn(e.target.checked)} className="h-4 w-4" />
              I salary-sacrifice into super
            </label>
          </Field>
          {sacrificeOn && (
            <Field label="Salary sacrifice (AUD per year)" htmlFor="sacrifice">
              <input id="sacrifice" inputMode="decimal" value={sacrifice} onChange={(e) => setSacrifice(e.target.value)} className={inputClass} />
            </Field>
          )}
        </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate Take-Home Pay
              </button>
            </div>
          </section>
        </div>
        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {residency === "working-holiday" ? (
        <div role="alert" className="mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6">
          <p className="font-bold">Working-holiday makers are not supported yet</p>
          <p className="mt-1">Working-holiday makers have a separate tax schedule (15% on the first $45,000, then resident rates). Ceruv does not model it yet, so no estimate is shown rather than applying the resident or foreign-resident rates to you.</p>
        </div>
      ) : result ? (
        <>
          <div className={`mt-4 ${cardClass} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className={cardTitleClass}>Earnings Breakdown</h3>
              <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {FREQUENCY_LABELS[freq]}</span>
            </div>
            <div className="mt-4">
              <GradientBanner
                label={`Estimated take-home pay · per ${FREQUENCY_LABELS[freq].toLowerCase()}`}
                value={formatAUD(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatAUD(result.netAnnual) }}
                stats={[
                  { label: "Gross per payday", value: formatAUD(result.grossPerPeriod) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax + levy rate", value: formatPct(result.effectiveRate) },
                  { label: "Income tax (est.), annual", value: formatAUD(result.annualFederalLiability) },
                ]}
                footnote={
                  <>
                    Financial year 2025–26 (1 July 2025 – 30 June 2026) · Annual income-tax liability (est.): {formatAUD(result.annualFederalLiability)} a year
                    {result.superGuaranteeAnnual ? ` · Employer super (12%, not deducted): ${formatAUD(result.superGuaranteeAnnual)} a year` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatAUD} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Australia Take-Home Pay Calculator"
                filename="ceruv-australia-take-home-pay-result"
                lines={[
                  { label: "Annual salary (AUD)", value: formatAUD(num(salary)) },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Tax residency", value: residency === "resident" ? "Australian resident" : residency === "non-resident" ? "Foreign resident" : "Working-holiday maker" },
                  { label: "Gross per payday", value: formatAUD(result.grossPerPeriod) },
                  { label: "Take-home per payday", value: formatAUD(result.netPerPeriod) },
                  { label: "Take-home, annual", value: formatAUD(result.netAnnual) },
                  { label: "Income tax (est.), annual", value: formatAUD(result.annualFederalLiability) },
                  { label: "Employer super (12%), annual", value: formatAUD(result.superGuaranteeAnnual ?? 0) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax + levy rate", value: formatPct(result.effectiveRate) },
                ]}
                url="https://ceruv.com/calculators/australia-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid salary above $0 to see your estimated take-home pay.</p>
      )}
        </div>
      </div>

      {result && residency !== "working-holiday" && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">These are the annual liability divided by the pay periods — the same annual total at every frequency. Your employer&apos;s PAYG withholding can differ from these figures; the annual return reconciles the difference.</p>
          <FrequencyTable rows={freqRows} format={formatAUD} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={2025}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, salary sacrifice, deductions, private health cover and PAYG withholding can change the result. For an authoritative check, compare against your payslip or use the ATO's Tax Withheld Calculator."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Australia take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Australia taxes the financial year&apos;s taxable income: your gross salary less deductions such as salary sacrifice. Residents pay nothing on the first $18,200, then 16% to $45,000, 30% to $135,000, 37% to $190,000 and 45% above. The Low Income Tax Offset ($700 up to $37,500, tapering to $0 at $66,667) is then subtracted from the tax bill. The Medicare levy is 2% of taxable income, with a shade-in for low incomes — a single person pays nothing up to $28,011 and the full 2% above $35,013; between the two, the levy is the smaller of 2% of income and 10% of income above $28,011. If you have a HELP/HECS debt, repayment uses the new marginal system from 2025–26: nothing up to $67,000 of repayment income, then 15% of the income above $67,000. Your employer also pays Super Guarantee of 12% of your ordinary-time earnings (up to $250,000 a year) into your super fund — that is on top of your pay, never deducted from it, so it is shown for information only. Per-pay figures here are the annual liability divided by the pay periods. Your employer withholds tax each payday using the ATO PAYG tables, which can differ — the annual return reconciles the difference. Overtime in Australia has no single statutory rate: it comes from your award, agreement or contract, usually 150% for the first 2 hours Monday to Saturday and 200% after that, with Sunday usually at 200%.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">How is the Medicare levy worked out?</h3><p>The levy is 2% of taxable income, with a shade-in for low incomes: a single person pays nothing up to $28,011 and the full 2% above $35,013. Between the two, the levy is the smaller of 2% of income and 10% of income above $28,011.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How does HELP / HECS repayment work?</h3><p>Repayment uses the new marginal system from 2025–26: nothing up to $67,000 of repayment income, then 15% of the income above $67,000. The old system (1% of your whole income from $54,435) no longer applies.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why does my payslip differ from this result?</h3><p>Your employer withholds tax each payday using the ATO PAYG tables, which can differ from the annual liability shown here — the annual return reconciles the difference. Per-pay figures here are the annual liability divided by the pay periods.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is superannuation deducted from my pay?</h3><p>No. Your employer pays Super Guarantee of 12% of your ordinary-time earnings (up to $250,000 a year) into your super fund — that is on top of your pay, never deducted from it, so it is shown for information only.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
