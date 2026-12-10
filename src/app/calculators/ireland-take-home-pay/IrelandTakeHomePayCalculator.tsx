"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { IE_CIRCUMSTANCE_LABELS, type IeCircumstance } from "@/lib/tax/ie-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "four-weekly", "monthly"];
const CIRCUMSTANCES: IeCircumstance[] = ["single", "single-parent", "married-one", "married-two"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function IrelandTakeHomePayCalculator({ embedded = false }: { embedded?: boolean } = {}) {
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
      embedded={embedded}
      title={embedded ? undefined : "Ireland take-home pay calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary and household circumstances to see an estimated take-home pay for 2026 — Income Tax (PAYE) with the standard rate cut-off point and tax credits, Universal Social Charge (USC) and PRSI Class A, line by line."
      }
      breadcrumb={embedded ? undefined : "Ireland · Take-home pay · 2026"}
      related={
        embedded
          ? undefined
          : [{ href: "/calculators", name: "All calculators" }]
      }
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Take-home pay inputs">
        <div className="grid gap-5 sm:grid-cols-2">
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

      {result ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatEUR(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross per payday</p><p className="mt-1 font-bold">{formatEUR(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home, annual</p><p className="mt-1 font-bold">{formatEUR(result.netAnnual)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Marginal rate</p><p className="mt-1 font-bold">{formatPct(result.marginalRate)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Effective tax + USC + PRSI rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Calendar year 2026 · Income Tax (est.): {formatEUR(result.annualFederalLiability)} a year
              {result.prsiTaperBand ? " · Your pay is in the PRSI tapered-credit band — see the warning below." : ""}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} />

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/ireland-take-home-pay" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                Open the full calculator
              </a>
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">PRSI is assessed on each payday, so the annual total can differ between frequencies near the €352/week threshold — that is how Revenue works it out, not an error.</p>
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
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary above €0 to see your estimated take-home pay.</p>
      )}

      {!embedded && (
        <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
          <p className="mt-2">Ireland has no tax-free allowance. Instead, Income Tax is charged from the first euro — 20% up to your standard rate cut-off point (SRCOP) and 40% above it — and then your tax credits are taken off the tax bill. A single person&apos;s SRCOP is €44,000 with €4,000 of credits (€2,000 Personal + €2,000 Employee); a married couple with one income has a €53,000 SRCOP and €6,000 of credits. The Universal Social Charge (USC) is separate: it is charged on your gross pay at 0.5% / 2% / 3% / 8%, with no credits — but if your total income is €13,000 or less you pay no USC at all, and just above €13,000 it is charged on all your income from the first euro. PRSI (Class A) is also separate and is worked out on each payday: nothing at or below €352 a week, then 4.2% of your pay from January to September 2026 and 4.35% from October to December — a single annual rate would overstate PRSI on €50,000 by €56.25, so this calculator blends the two rates (4.2375% for a full year at even pay) and shows the two per-period figures. MyFutureFund, the auto-enrolment pension from 1 January 2026, is different from a normal pension: the employee pays 1.5% of gross pay from net pay, with no income-tax relief. Overtime in Ireland has no statutory premium — the rate is whatever your contract says — and overtime pay is taxed as ordinary pay.</p>
          <p className="mt-3">If your payslip looks very different from this result, one common cause is emergency tax: a new employee who is not registered with Revenue can be taxed at 40% with no credits for the first few weeks. That is a registration issue, not your normal rate — check your tax credits on Revenue&apos;s myAccount.</p>
        </section>
      )}
    </CalculatorShell>
  );
}
