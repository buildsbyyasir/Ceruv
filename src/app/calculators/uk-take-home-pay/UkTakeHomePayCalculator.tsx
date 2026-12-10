"use client";

import { useMemo, useState } from "react";
import { formatGBP, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { GB_NATION_LABELS, PENSION_ARRANGEMENT_LABELS, type GbNation, type PensionArrangement, type StudentLoanPlan } from "@/lib/tax/gb-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "four-weekly", "monthly"];
const NATIONS: GbNation[] = ["england", "wales", "northern-ireland", "scotland"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[£,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function UkTakeHomePayCalculator({ embedded = false }: { embedded?: boolean } = {}) {
  const [salary, setSalary] = useState("45000");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [nation, setNation] = useState<GbNation>("england");
  const [taxCode, setTaxCode] = useState("1257L");
  const [pensionOn, setPensionOn] = useState(false);
  const [pensionPercent, setPensionPercent] = useState("5");
  const [pensionArrangement, setPensionArrangement] = useState<PensionArrangement>("relief-at-source");
  const [studentLoan, setStudentLoan] = useState<StudentLoanPlan>("none");
  const [postgraduate, setPostgraduate] = useState(false);

  const onNationChange = (n: GbNation) => {
    setNation(n);
    setTaxCode(n === "scotland" ? "S1257L" : "1257L");
  };

  const result = useMemo<PaycheckResult | null>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "GB",
        taxYear: 2026,
        filingStatus: "single", // the UK has no filing status; the GB adapter ignores this.
        annualGross,
        frequency: freq,
        gbNation: nation,
        taxCode: taxCode.trim() || undefined,
        pensionPercent: pensionOn ? num(pensionPercent) : 0,
        pensionArrangement,
        studentLoanPlan: studentLoan,
        postgraduateLoan: postgraduate,
      });
    } catch {
      return null;
    }
  }, [salary, freq, nation, taxCode, pensionOn, pensionPercent, pensionArrangement, studentLoan, postgraduate]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "GB", taxYear: 2026, filingStatus: "single",
          annualGross: num(salary), frequency: f,
          gbNation: nation,
          taxCode: taxCode.trim() || undefined,
          pensionPercent: pensionOn ? num(pensionPercent) : 0,
          pensionArrangement,
          studentLoanPlan: studentLoan,
          postgraduateLoan: postgraduate,
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, nation, taxCode, pensionOn, pensionPercent, pensionArrangement, studentLoan, postgraduate]);

  return (
    <CalculatorShell
      embedded={embedded}
      title={embedded ? undefined : "UK take-home pay calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary and tax code to see an estimated take-home pay for 2026/27 — Income Tax (PAYE) for England, Wales, Northern Ireland or Scotland, Class 1 National Insurance, student loan repayment and workplace pension, line by line."
      }
      breadcrumb={embedded ? undefined : "United Kingdom · Take-home pay · 2026/27"}
      related={
        embedded
          ? undefined
          : [{ href: "/calculators", name: "All calculators" }]
      }
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Take-home pay inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary (GBP)" htmlFor="salary">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Fortnightly is every 2 weeks; 4-weekly is every 4 weeks (13 paydays a year).">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Nation" htmlFor="nation" hint="Scotland has its own Income Tax bands (19%–48%). England, Wales and Northern Ireland use the same 20% / 40% / 45% bands in 2026/27.">
            <select id="nation" value={nation} onChange={(e) => onNationChange(e.target.value as GbNation)} className={selectClass}>
              {NATIONS.map((n) => <option key={n} value={n}>{GB_NATION_LABELS[n]}</option>)}
            </select>
          </Field>
          <Field label="Tax code" htmlFor="taxcode" hint="From your payslip or P45. 1257L is the standard code (£12,570 Personal Allowance); Scottish codes start with S, for example S1257L. BR, D0 and K codes are not supported yet.">
            <input id="taxcode" value={taxCode} onChange={(e) => setTaxCode(e.target.value)} className={inputClass} autoCapitalize="characters" spellCheck={false} />
          </Field>
          <Field label="Student loan plan" htmlFor="studentloan" hint="Repayment is 9% of income above the plan threshold (Plan 1 £26,900 · Plan 2 £29,385 · Plan 4 £33,795 · Plan 5 £25,000). It does not reduce your tax or National Insurance.">
            <select id="studentloan" value={studentLoan} onChange={(e) => setStudentLoan(e.target.value as StudentLoanPlan)} className={selectClass}>
              <option value="none">No student loan</option>
              <option value="plan-1">Plan 1</option>
              <option value="plan-2">Plan 2</option>
              <option value="plan-4">Plan 4 (Scotland)</option>
              <option value="plan-5">Plan 5</option>
            </select>
          </Field>
          <Field label="Postgraduate Loan" htmlFor="postgrad" hint="Master's or Doctoral Loan: 6% of income above £21,000, charged on top of any undergraduate plan.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="postgrad" type="checkbox" checked={postgraduate} onChange={(e) => setPostgraduate(e.target.checked)} className="h-4 w-4" />
              Also repaying a Postgraduate Loan
            </label>
          </Field>
          <Field label="Workplace pension" htmlFor="pensionon" hint="Auto-enrolment is optional here — no pension is applied unless you turn it on. The % applies to qualifying earnings (£6,240–£50,270), not to your whole salary; the typical employee rate is 5%.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="pensionon" type="checkbox" checked={pensionOn} onChange={(e) => setPensionOn(e.target.checked)} className="h-4 w-4" />
              Include a workplace pension contribution
            </label>
          </Field>
          {pensionOn && (
            <>
              <Field label="Employee pension contribution (% of qualifying earnings)" htmlFor="pensionpct">
                <input id="pensionpct" inputMode="decimal" value={pensionPercent} onChange={(e) => setPensionPercent(e.target.value)} className={inputClass} />
              </Field>
              <Field label="How the pension is paid" htmlFor="pensionarr" hint="Salary sacrifice reduces tax and National Insurance; net-pay reduces tax only; relief at source comes out of net pay (you pay 80%, the scheme adds basic-rate relief).">
                <select id="pensionarr" value={pensionArrangement} onChange={(e) => setPensionArrangement(e.target.value as PensionArrangement)} className={selectClass}>
                  {(Object.keys(PENSION_ARRANGEMENT_LABELS) as PensionArrangement[]).map((a) => (
                    <option key={a} value={a}>{PENSION_ARRANGEMENT_LABELS[a]}</option>
                  ))}
                </select>
              </Field>
            </>
          )}
        </div>
      </section>

      {result ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatGBP(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross per payday</p><p className="mt-1 font-bold">{formatGBP(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home, annual</p><p className="mt-1 font-bold">{formatGBP(result.netAnnual)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Marginal rate</p><p className="mt-1 font-bold">{formatPct(result.marginalRate)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Effective tax + NI rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Tax year 2026/27 (6 April 2026 – 5 April 2027) · Income Tax (est.): {formatGBP(result.annualFederalLiability)} a year
              {nation === "scotland" ? " · Scottish bands apply — the same salary in England would pay less tax." : ""}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatGBP} />

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/uk-take-home-pay" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                Open the full calculator
              </a>
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">National Insurance is worked out per payday, so the annual total can differ by a few pounds between frequencies — that is how HMRC works it out, not an error.</p>
              <FrequencyTable rows={freqRows} format={formatGBP} />

              <AssumptionsPanel
                datasetVersion={result.datasetVersion}
                verifiedAt={result.verifiedAt}
                taxYear={result.taxYear}
                sources={result.sources}
                assumptions={result.assumptions}
                exclusions={result.exclusions}
                warnings={result.warnings}
                footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, benefits, tax code and pension arrangement can change the result. For an authoritative check, compare against your payslip or use HMRC's PAYE tools on GOV.UK."
              />
            </>
          )}
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary above £0 and a standard tax code (for example 1257L or S1257L) to see your estimated take-home pay.</p>
      )}

      {!embedded && (
        <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
          <p className="mt-2">Income Tax is cumulative across the tax year: your Personal Allowance (£12,570 on code 1257L, tapered by £1 for every £2 of income over £100,000, down to £0 at £125,140) is taken off your salary, and the rest is taxed through the bands — 20% / 40% / 45% in England, Wales and Northern Ireland, or 19% / 20% / 21% / 42% / 45% / 48% in Scotland. National Insurance is different: it is worked out on each payday on its own (Class 1, Category A — 8% above the Primary Threshold up to the Upper Earnings Limit, 2% above), so a bonus payday pays more NI that month. That is why the annual NI figure can differ by a few pounds from 8% of your annual pay above £12,570 — for example, £45,000 paid monthly gives £2,593.92 of NI, not £2,594.40. Student loan repayment is 9% of pay above your plan threshold (6% above £21,000 for a Postgraduate Loan) and does not reduce your tax or NI. Overtime in the UK has no statutory premium — the rate is whatever your contract says, so it is not assumed here; overtime pay is taxed as ordinary pay.</p>
        </section>
      )}
    </CalculatorShell>
  );
}
