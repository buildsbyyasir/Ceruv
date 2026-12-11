"use client";

import { useMemo, useState } from "react";
import { formatSGD, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import type { SgCpfStatus, SgResidency } from "@/lib/tax/sg-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "weekly", "fortnightly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function SingaporeTakeHomePayCalculator() {
  const [monthlySalary, setMonthlySalary] = useState("5000");
  const [bonus, setBonus] = useState("0");
  const [age, setAge] = useState("35");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [residency, setResidency] = useState<SgResidency>("resident");
  const [cpfStatus, setCpfStatus] = useState<SgCpfStatus>("full");
  const [otherReliefs, setOtherReliefs] = useState("0");
  const [directorFees, setDirectorFees] = useState("0");

  const annualGross = useMemo(() => num(monthlySalary) * 12, [monthlySalary]);
  const ageNum = useMemo(() => Math.floor(num(age)), [age]);

  const result = useMemo<PaycheckResult | null>(() => {
    if (monthlySalary.trim() === "" || annualGross <= 0) return null;
    if (age.trim() === "" || ageNum < 16 || ageNum > 100) return null;
    try {
      return calculatePaycheck({
        countryCode: "SG",
        taxYear: 2026, // YA2026 (income year 2025).
        filingStatus: "single", // Singapore has no filing status; the SG adapter ignores this.
        annualGross,
        frequency: freq,
        sgAge: ageNum,
        sgResidency: residency,
        sgCpfStatus: cpfStatus,
        sgBonusAnnual: num(bonus),
        sgOtherReliefsAnnual: num(otherReliefs),
        sgDirectorFeesAnnual: residency === "non-resident" ? num(directorFees) : 0,
      });
    } catch {
      return null;
    }
  }, [annualGross, ageNum, freq, residency, cpfStatus, bonus, otherReliefs, directorFees, monthlySalary, age]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "SG", taxYear: 2026, filingStatus: "single",
          annualGross, frequency: f,
          sgAge: ageNum,
          sgResidency: residency,
          sgCpfStatus: cpfStatus,
          sgBonusAnnual: num(bonus),
          sgOtherReliefsAnnual: num(otherReliefs),
          sgDirectorFeesAnnual: residency === "non-resident" ? num(directorFees) : 0,
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, annualGross, ageNum, residency, cpfStatus, bonus, otherReliefs, directorFees]);

  return (
    <CalculatorShell
      title="Singapore take-home pay calculator"
      intro="Enter your monthly salary to see an estimated take-home pay for Year of Assessment 2026 (income earned in 2025) — IRAS income tax on your chargeable income and your CPF contributions, line by line. Singapore does NOT withhold income tax from your monthly pay: IRAS bills you the following year. So this calculator shows two numbers — what lands in your bank each month, and what to set aside for the tax bill."
      breadcrumb="Singapore · Take-home pay · YA2026"
      related={[
        { href: "/calculators/australia-take-home-pay", name: "Australia take-home pay calculator" },
        { href: "/calculators/uk-take-home-pay", name: "UK take-home pay calculator" },
        { href: "/calculators/ireland-take-home-pay", name: "Ireland take-home pay calculator" },
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Monthly salary (SGD)" htmlFor="salary" hint="Gross monthly salary before CPF and tax — not including your employer's CPF contributions or any bonus. Pay in Singapore is normally monthly.">
            <input id="salary" inputMode="decimal" value={monthlySalary} onChange={(e) => setMonthlySalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Annual bonus / AWS (SGD)" htmlFor="bonus" hint="Annual bonus or Annual Wage Supplement. For CPF it is Additional Wages — CPF applies only up to the $102,000 annual salary ceiling. It is fully taxable. Enter 0 if none.">
            <input id="bonus" inputMode="decimal" value={bonus} onChange={(e) => setBonus(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Age" htmlFor="age" hint="Age sets your Earned Income Relief ($1,000 below 55, $6,000 at 55–59, $8,000 at 60+) and your CPF age band.">
            <input id="age" inputMode="numeric" value={age} onChange={(e) => setAge(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Monthly is the normal Singapore pay frequency. Weekly and fortnightly are offered for comparison; biweekly, semimonthly and 4-weekly pay are not Singapore frequencies.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Tax residency" htmlFor="residency" hint="Residents pay the progressive rates on chargeable income, with personal reliefs. Non-residents pay 15% flat or the resident rates — whichever is higher — with no personal reliefs. Resident means 183+ days in Singapore in the preceding calendar year (plus other IRAS criteria).">
            <select id="residency" value={residency} onChange={(e) => setResidency(e.target.value as SgResidency)} className={selectClass}>
              <option value="resident">Singapore tax resident</option>
              <option value="non-resident">Non-resident</option>
            </select>
          </Field>
          <Field label="CPF status" htmlFor="cpf" hint="Citizens and permanent residents in their 3rd year onwards pay the full 2026 rates. PRs in their 1st/2nd year pay graduated rates (age 55 and below). Foreigners on an Employment/S Pass pay no CPF at all.">
            <select id="cpf" value={cpfStatus} onChange={(e) => setCpfStatus(e.target.value as SgCpfStatus)} className={selectClass}>
              <option value="full">Full rates — citizen / PR 3rd year onwards</option>
              <option value="pr-year1">PR, 1st year (graduated rates)</option>
              <option value="pr-year2">PR, 2nd year (graduated rates)</option>
              <option value="exempt">Exempt — no CPF (e.g. foreigner on Employment/S Pass)</option>
            </select>
          </Field>
          <Field label="Other personal reliefs (SGD per year)" htmlFor="reliefs" hint="Spouse / child / parent reliefs, SRS contributions, CPF cash top-ups — enter the total. Earned Income Relief and CPF Relief are added automatically. ALL reliefs together are capped at $80,000 a year.">
            <input id="reliefs" inputMode="decimal" value={otherReliefs} onChange={(e) => setOtherReliefs(e.target.value)} className={inputClass} />
          </Field>
          {residency === "non-resident" && (
            <Field label="Director's fees (SGD per year)" htmlFor="fees" hint="Non-residents only: director's fees are taxed at 24% flat, separately from salary. Residents include director's fees in their salary instead.">
              <input id="fees" inputMode="decimal" value={directorFees} onChange={(e) => setDirectorFees(e.target.value)} className={inputClass} />
            </Field>
          )}
        </div>
          </section>
        </div>
        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {result ? (
        <>
          <div className={`mt-4 ${cardClass} p-6`}>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className={cardTitleClass}>Earnings Breakdown</h3>
              <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {FREQUENCY_LABELS[freq]}</span>
            </div>
            <div className="mt-4">
              <GradientBanner
                label={`In bank each ${FREQUENCY_LABELS[freq].toLowerCase() === "monthly" ? "month" : "period"} · Tax is NOT withheld from your pay in Singapore — IRAS bills you next year`}
                value={formatSGD(result.inBankPerPeriod ?? result.netPerPeriod)}
                secondary={{ label: "Set aside for tax", value: formatSGD(result.taxSetAsidePerPeriod ?? 0) }}
                stats={[
                  { label: `Gross per ${FREQUENCY_LABELS[freq].toLowerCase()}`, value: formatSGD(result.grossPerPeriod) },
                  { label: "Net after CPF + tax, annual", value: formatSGD(result.netAnnual) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax rate", value: formatPct(result.effectiveRate) },
                ]}
                footnote={
                  <>
                    Gross pay less your CPF share only — this is what your payslip actually pays you. Annual IRAS tax {formatSGD(result.annualFederalLiability)} ÷ {result.periodsPerYear} — put this aside so the bill next year does not surprise you.
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatSGD} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Singapore Take-Home Pay Calculator"
                filename="ceruv-singapore-take-home-pay-result"
                lines={[
                  { label: "Monthly gross salary (SGD)", value: formatSGD(num(monthlySalary)) },
                  { label: "Age", value: age },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: `Gross per ${FREQUENCY_LABELS[freq].toLowerCase()}`, value: formatSGD(result.grossPerPeriod) },
                  { label: "In bank per period", value: formatSGD(result.inBankPerPeriod ?? result.netPerPeriod) },
                  { label: "Set aside for tax per period", value: formatSGD(result.taxSetAsidePerPeriod ?? 0) },
                  { label: "Net after CPF + tax, annual", value: formatSGD(result.netAnnual) },
                  { label: "Annual IRAS tax", value: formatSGD(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax rate", value: formatPct(result.effectiveRate) },
                ]}
                url="https://ceruv.com/calculators/singapore-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid monthly salary above $0 and an age between 16 and 100 to see your estimated take-home pay. Monthly wages of $750 or less use phased CPF rates that are not modelled here.</p>
      )}
        </div>
      </div>

      {result && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">Net here is after your CPF share and after setting aside the annual tax — the same annual total at every frequency. Remember: the tax part is not deducted from your payslip; it is what you should set aside for IRAS&apos;s bill next year.</p>
          <FrequencyTable rows={freqRows} format={formatSGD} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={2026}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, CPF status, reliefs and bonus can change the result. For an authoritative check, use IRAS myTax or the IRAS YA2026 income tax calculator."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Singapore take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Singapore taxes the previous year&apos;s income in the Year of Assessment: YA2026 covers income earned in calendar 2025, filed between 1 March and 18 April 2026. Residents pay progressive rates on chargeable income — your assessable income less personal reliefs. The rates are 0% on the first $20,000, then 2% to $30,000, 3.5% to $40,000, 7% to $80,000, 11.5% to $120,000, 15% to $160,000, 18% to $200,000, 19% to $240,000, 19.5% to $280,000, 20% to $320,000, 22% to $500,000, 23% to $1,000,000 and 24% above. Your reliefs are Earned Income Relief ($1,000 below 55, $6,000 at 55–59, $8,000 at 60+), CPF Relief (your compulsory CPF contributions) and any other reliefs you enter — all capped at $80,000 a year in total. There is no personal income tax rebate for YA2026. Non-residents pay 15% flat or the resident rates, whichever is higher, with no personal reliefs; director&apos;s fees are 24% flat. Separately, CPF is deducted from your monthly pay: at age 55 and below, you pay 20% and your employer pays 17% on ordinary wages up to $8,000 a month, with total wages capped at $102,000 a year (your bonus counts as Additional Wages up to that ceiling). Older age bands pay lower rates. CPF is not tax — it goes into your CPF accounts. Overtime under the Employment Act is at least 1.5× the hourly basic rate — (12 × monthly basic salary) ÷ (52 × 44) — but only for Part IV-covered workers: non-workmen earning basic salary of $2,600 a month or less, and workmen at $4,500 a month or less. Above those salaries, and for managers and executives, overtime is contractual.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">Why isn&apos;t tax withheld from my pay?</h3><p>Singapore has no PAYE withholding — IRAS bills you in the Year of Assessment after the income year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is CPF?</h3><p>The Central Provident Fund: your share (up to 20%, depending on age) is deducted from your pay, and your employer adds 17% on top.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the $80,000 relief cap?</h3><p>Total personal reliefs (earned income, CPF, and the rest) are capped at $80,000 a year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why is my take-home pay shown two ways?</h3><p>&quot;In bank&quot; is what your payslip actually pays you; &quot;set aside for tax&quot; is what you should reserve for IRAS&apos;s bill next year.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
