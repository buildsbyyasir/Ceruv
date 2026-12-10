"use client";

import { useMemo, useState } from "react";
import { formatAUD, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import type { AuMedicareHousehold, AuResidency } from "@/lib/tax/au-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function AustraliaTakeHomePayCalculator({ embedded = false }: { embedded?: boolean } = {}) {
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
      embedded={embedded}
      title={embedded ? undefined : "Australia take-home pay calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary to see an estimated take-home pay for financial year 2025–26 — income tax, the Low Income Tax Offset, the Medicare levy and, if you have one, your HELP/HECS repayment, line by line. Fortnightly is the most common Australian pay frequency."
      }
      breadcrumb={embedded ? undefined : "Australia · Take-home pay · 2025–26"}
      related={
        embedded
          ? undefined
          : [{ href: "/calculators", name: "All calculators" }]
      }
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Take-home pay inputs">
        <div className="grid gap-5 sm:grid-cols-2">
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
      </section>

      {residency === "working-holiday" ? (
        <div role="alert" className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6">
          <p className="font-bold">Working-holiday makers are not supported yet</p>
          <p className="mt-1">Working-holiday makers have a separate tax schedule (15% on the first $45,000, then resident rates). Ceruv does not model it yet, so no estimate is shown rather than applying the resident or foreign-resident rates to you.</p>
        </div>
      ) : result ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatAUD(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross per payday</p><p className="mt-1 font-bold">{formatAUD(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home, annual</p><p className="mt-1 font-bold">{formatAUD(result.netAnnual)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Marginal rate</p><p className="mt-1 font-bold">{formatPct(result.marginalRate)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Effective tax + levy rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Financial year 2025–26 (1 July 2025 – 30 June 2026) · Annual income-tax liability (est.): {formatAUD(result.annualFederalLiability)} a year
              {result.superGuaranteeAnnual ? ` · Employer super (12%, not deducted): ${formatAUD(result.superGuaranteeAnnual)} a year` : ""}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatAUD} />

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/australia-take-home-pay" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                Open the full calculator
              </a>
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">These are the annual liability divided by the pay periods — the same annual total at every frequency. Your employer&apos;s PAYG withholding can differ from these figures; the annual return reconciles the difference.</p>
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
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary above $0 to see your estimated take-home pay.</p>
      )}

      {!embedded && (
        <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
          <p className="mt-2">Australia taxes the financial year&apos;s taxable income: your gross salary less deductions such as salary sacrifice. Residents pay nothing on the first $18,200, then 16% to $45,000, 30% to $135,000, 37% to $190,000 and 45% above. The Low Income Tax Offset ($700 up to $37,500, tapering to $0 at $66,667) is then subtracted from the tax bill. The Medicare levy is 2% of taxable income, with a shade-in for low incomes — a single person pays nothing up to $28,011 and the full 2% above $35,013; between the two, the levy is the smaller of 2% of income and 10% of income above $28,011. If you have a HELP/HECS debt, repayment uses the new marginal system from 2025–26: nothing up to $67,000 of repayment income, then 15% of the income above $67,000. Your employer also pays Super Guarantee of 12% of your ordinary-time earnings (up to $250,000 a year) into your super fund — that is on top of your pay, never deducted from it, so it is shown for information only. Per-pay figures here are the annual liability divided by the pay periods. Your employer withholds tax each payday using the ATO PAYG tables, which can differ — the annual return reconciles the difference. Overtime in Australia has no single statutory rate: it comes from your award, agreement or contract, usually 150% for the first 2 hours Monday to Saturday and 200% after that, with Sunday usually at 200%.</p>
        </section>
      )}
    </CalculatorShell>
  );
}
