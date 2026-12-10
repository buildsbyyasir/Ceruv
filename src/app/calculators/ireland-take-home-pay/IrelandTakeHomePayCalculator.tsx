"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { IE_CIRCUMSTANCE_LABELS, type IeCircumstance } from "@/lib/tax/ie-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "four-weekly", "monthly"];
const CIRCUMSTANCES: IeCircumstance[] = ["single", "single-parent", "married-one", "married-two"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function IrelandTakeHomePayCalculator() {
  const [salary, setSalary] = useState("50000");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [circumstance, setCircumstance] = useState<IeCircumstance>("single");
  const [lowerEarner, setLowerEarner] = useState("30000");
  const [myFutureFund, setMyFutureFund] = useState(false);

  const result = useMemo<PaycheckResult | null>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "IE",
        taxYear: 2026,
        filingStatus: "single", // Ireland has no filing status; the IE adapter ignores this.
        annualGross,
        frequency: freq,
        ieCircumstance: circumstance,
        ieLowerEarnerAnnual: circumstance === "married-two" ? num(lowerEarner) : 0,
        ieMyFutureFund: myFutureFund,
      });
    } catch {
      return null;
    }
  }, [salary, freq, circumstance, lowerEarner, myFutureFund]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "IE", taxYear: 2026, filingStatus: "single",
          annualGross: num(salary), frequency: f,
          ieCircumstance: circumstance,
          ieLowerEarnerAnnual: circumstance === "married-two" ? num(lowerEarner) : 0,
          ieMyFutureFund: myFutureFund,
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, circumstance, lowerEarner, myFutureFund]);

  return (
    <CalculatorShell
      title="Ireland take-home pay calculator"
      intro="Enter your salary and household circumstances to see an estimated take-home pay for 2026 — Income Tax (PAYE) with the standard rate cut-off point and tax credits, Universal Social Charge (USC) and PRSI Class A, line by line."
      breadcrumb="Ireland · Take-home pay · 2026"
      related={[
        { href: "/calculators/uk-take-home-pay", name: "UK take-home pay calculator" },
        { href: "/calculators/canada-paycheck", name: "Canada paycheck calculator" },
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary (EUR)" htmlFor="salary">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Fortnightly is every 2 weeks; 4-weekly is every 4 weeks (13 paydays a year). PRSI is assessed on each payday, so the frequency matters near the €352/week threshold.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Household circumstances" htmlFor="circumstance" hint="Your circumstances set the standard rate cut-off point (SRCOP) and your tax credits. Single: €44,000 · single parent: €48,000 · married, one income: €53,000 · married, two incomes: €53,000 plus up to €35,000 from the lower earner.">
            <select id="circumstance" value={circumstance} onChange={(e) => setCircumstance(e.target.value as IeCircumstance)} className={selectClass}>
              {CIRCUMSTANCES.map((c) => <option key={c} value={c}>{IE_CIRCUMSTANCE_LABELS[c]}</option>)}
            </select>
          </Field>
          {circumstance === "married-two" && (
            <Field label="Lower earner's annual pay (EUR)" htmlFor="lowerearner" hint="The SRCOP increase is the lower of €35,000 or the lower earner's pay, and the lower earner gets their own €2,000 Employee Tax Credit. USC and PRSI are worked out on each earner separately — this page shows this earner only.">
              <input id="lowerearner" inputMode="decimal" value={lowerEarner} onChange={(e) => setLowerEarner(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="MyFutureFund (auto-enrolment)" htmlFor="mff" hint="From 1 January 2026, employees aged 23–60 earning over €20,000 a year are automatically enrolled in MyFutureFund. The employee pays 1.5% of gross pay from NET pay, with no income-tax relief — the opposite of a normal pension. Off by default.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="mff" type="checkbox" checked={myFutureFund} onChange={(e) => setMyFutureFund(e.target.checked)} className="h-4 w-4" />
              Include MyFutureFund (1.5% from net pay)
            </label>
          </Field>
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
                label={`Estimated take-home pay · per ${FREQUENCY_LABELS[freq].toLowerCase()}`}
                value={formatEUR(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatEUR(result.netAnnual) }}
                stats={[
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax + USC + PRSI rate", value: formatPct(result.effectiveRate) },
                  { label: "Income Tax (est.), annual", value: formatEUR(result.annualFederalLiability) },
                ]}
                footnote={
                  <>
                    Calendar year 2026 · Income Tax (est.): {formatEUR(result.annualFederalLiability)} a year
                    {result.prsiTaperBand ? " · Your pay is in the PRSI tapered-credit band — see the warning below." : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Ireland Take-Home Pay Calculator"
                filename="ceruv-ireland-take-home-pay-result"
                lines={[
                  { label: "Annual gross salary (EUR)", value: formatEUR(num(salary)) },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "Net per payday", value: formatEUR(result.netPerPeriod) },
                  { label: "Net, annual", value: formatEUR(result.netAnnual) },
                  { label: "Income Tax (est.), annual", value: formatEUR(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax + USC + PRSI rate", value: formatPct(result.effectiveRate) },
                ]}
                url="https://ceruv.com/calculators/ireland-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid salary above €0 to see your estimated take-home pay.</p>
      )}
        </div>
      </div>

      {result && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">PRSI is assessed on each payday, so the annual total can differ between frequencies near the €352/week threshold — that is how Revenue works it out, not an error.</p>
          <FrequencyTable rows={freqRows} format={formatEUR} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, benefits and tax credits can change the result. For an authoritative check, compare against your payslip or use Revenue's myAccount on revenue.ie."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Ireland take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Ireland has no tax-free allowance. Instead, Income Tax is charged from the first euro — 20% up to your standard rate cut-off point (SRCOP) and 40% above it — and then your tax credits are taken off the tax bill. A single person&apos;s SRCOP is €44,000 with €4,000 of credits (€2,000 Personal + €2,000 Employee); a married couple with one income has a €53,000 SRCOP and €6,000 of credits. The Universal Social Charge (USC) is separate: it is charged on your gross pay at 0.5% / 2% / 3% / 8%, with no credits — but if your total income is €13,000 or less you pay no USC at all, and just above €13,000 it is charged on all your income from the first euro. PRSI (Class A) is also separate and is worked out on each payday: nothing at or below €352 a week, then 4.2% of your pay from January to September 2026 and 4.35% from October to December — a single annual rate would overstate PRSI on €50,000 by €56.25, so this calculator blends the two rates (4.2375% for a full year at even pay) and shows the two per-period figures. MyFutureFund, the auto-enrolment pension from 1 January 2026, is different from a normal pension: the employee pays 1.5% of gross pay from net pay, with no income-tax relief. Overtime in Ireland has no statutory premium — the rate is whatever your contract says — and overtime pay is taxed as ordinary pay.</p>
        <p className="mt-3">If your payslip looks very different from this result, one common cause is emergency tax: a new employee who is not registered with Revenue can be taxed at 40% with no credits for the first few weeks. That is a registration issue, not your normal rate — check your tax credits on Revenue&apos;s myAccount.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is the SRCOP?</h3><p>The Standard Rate Cut-Off Point: the amount taxed at 20% — €44,000 for a single person in 2026; income above it is taxed at 40%.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is USC?</h3><p>The Universal Social Charge: 0.5% up to €12,012, 2% to €27,382, 4% above — and 8% above €70,044.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is PRSI?</h3><p>Pay Related Social Insurance, Class A: 4% of gross pay, with a tapered credit between €352 and €424 a week.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What are tax credits?</h3><p>The Personal Tax Credit (€2,000) and Employee Tax Credit (€2,000) are deducted from your tax bill — not from your income.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
