"use client";

import { useMemo, useState } from "react";
import { formatGBP, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { GB_NATION_LABELS, PENSION_ARRANGEMENT_LABELS, type GbNation, type PensionArrangement, type StudentLoanPlan } from "@/lib/tax/gb-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "fortnightly", "four-weekly", "monthly"];
const NATIONS: GbNation[] = ["england", "wales", "northern-ireland", "scotland"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[£,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function UkTakeHomePayCalculator() {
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
      title="UK take-home pay calculator"
      intro="Enter your salary and tax code to see an estimated take-home pay for 2026/27 — Income Tax (PAYE) for England, Wales, Northern Ireland or Scotland, Class 1 National Insurance, student loan repayment and workplace pension, line by line."
      breadcrumb="United Kingdom · Take-home pay · 2026/27"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/canada-paycheck", name: "Canada paycheck calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate Take-Home Pay
              </button>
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
                value={formatGBP(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatGBP(result.netAnnual) }}
                stats={[
                  { label: "Gross per payday", value: formatGBP(result.grossPerPeriod) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax + NI rate", value: formatPct(result.effectiveRate) },
                  { label: "Income Tax (est.), annual", value: formatGBP(result.annualFederalLiability) },
                ]}
                footnote={
                  <>
                    Tax year 2026/27 (6 April 2026 – 5 April 2027) · Income Tax (est.): {formatGBP(result.annualFederalLiability)} a year
                    {nation === "scotland" ? " · Scottish bands apply — the same salary in England would pay less tax." : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatGBP} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="UK Take-Home Pay Calculator"
                filename="ceruv-uk-take-home-pay-result"
                lines={[
                  { label: "Annual salary (GBP)", value: formatGBP(num(salary)) },
                  { label: "Nation", value: GB_NATION_LABELS[nation] },
                  { label: "Tax code", value: taxCode },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Gross per payday", value: formatGBP(result.grossPerPeriod) },
                  { label: "Take-home per payday", value: formatGBP(result.netPerPeriod) },
                  { label: "Take-home, annual", value: formatGBP(result.netAnnual) },
                  { label: "Income Tax (est.), annual", value: formatGBP(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Effective tax + NI rate", value: formatPct(result.effectiveRate) },
                ]}
                url="https://ceruv.com/calculators/uk-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid salary above £0 and a standard tax code (for example 1257L or S1257L) to see your estimated take-home pay.</p>
      )}
        </div>
      </div>

      {result && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">National Insurance is worked out per payday, so the annual total can differ by a few pounds between frequencies — that is how HMRC works it out, not an error.</p>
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

      <section className="mt-10" aria-label="How the UK take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Income Tax is cumulative across the tax year: your Personal Allowance (£12,570 on code 1257L, tapered by £1 for every £2 of income over £100,000, down to £0 at £125,140) is taken off your salary, and the rest is taxed through the bands — 20% / 40% / 45% in England, Wales and Northern Ireland, or 19% / 20% / 21% / 42% / 45% / 48% in Scotland. National Insurance is different: it is worked out on each payday on its own (Class 1, Category A — 8% above the Primary Threshold up to the Upper Earnings Limit, 2% above), so a bonus payday pays more NI that month. That is why the annual NI figure can differ by a few pounds from 8% of your annual pay above £12,570 — for example, £45,000 paid monthly gives £2,593.92 of NI, not £2,594.40. Student loan repayment is 9% of pay above your plan threshold (6% above £21,000 for a Postgraduate Loan) and does not reduce your tax or NI. Overtime in the UK has no statutory premium — the rate is whatever your contract says, so it is not assumed here; overtime pay is taxed as ordinary pay.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is a tax code, and what does 1257L mean?</h3><p>Your tax code tells your employer how much tax-free pay to give you. 1257L is the standard code: a £12,570 Personal Allowance, so the first £12,570 of your salary is tax-free. Scottish codes start with S, for example S1257L. BR, D0 and K codes are not supported yet.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How is my student loan repayment worked out?</h3><p>Repayment is 9% of your pay above your plan threshold (Plan 1 £26,900 · Plan 2 £29,385 · Plan 4 £33,795 · Plan 5 £25,000), and 6% above £21,000 for a Postgraduate Loan. It does not reduce your tax or National Insurance.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why does my National Insurance differ between pay frequencies?</h3><p>National Insurance is worked out on each payday on its own (Class 1, Category A — 8% above the Primary Threshold up to the Upper Earnings Limit, 2% above), so the annual total can differ by a few pounds between frequencies. That is how HMRC works it out, not an error.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does overtime pay affect my take-home pay?</h3><p>Overtime in the UK has no statutory premium — the rate is whatever your contract says — and overtime pay is taxed as ordinary pay. It is not assumed here; add it to your salary if you want it included.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
