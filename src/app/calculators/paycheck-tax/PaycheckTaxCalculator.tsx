"use client";

import { useMemo, useState } from "react";
import { formatPct, formatUSD, FREQUENCY_LABELS, roundToCents, type Frequency } from "@/lib/money";
import { calculatePaycheck, US_NO_INCOME_TAX_STATES, US_STATE_NAMES, type PaycheckResult } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function PaycheckTaxCalculator() {
  const [payMode, setPayMode] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("75000");
  const [hourlyRate, setHourlyRate] = useState("28");
  const [hoursWeek, setHoursWeek] = useState("40");
  const [otHoursWeek, setOtHoursWeek] = useState("0");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [stateCode, setStateCode] = useState("");
  const [ytd, setYtd] = useState("0");

  const annualGross = useMemo(() => {
    if (payMode === "hourly") {
      return roundToCents(num(hourlyRate) * (num(hoursWeek) + 1.5 * num(otHoursWeek)) * 52);
    }
    return num(salary);
  }, [payMode, salary, hourlyRate, hoursWeek, otHoursWeek]);

  const result = useMemo<PaycheckResult | null>(() => {
    if (annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "US",
        taxYear: 2026,
        filingStatus: status,
        annualGross,
        frequency: freq,
        stateCode: stateCode || undefined,
        ytdWagesBefore: num(ytd),
      });
    } catch {
      return null;
    }
  }, [annualGross, status, freq, stateCode, ytd]);

  const totalTax = useMemo(() => {
    if (!result) return null;
    const taxLines = result.lines.filter((l) => l.kind === "tax");
    return {
      perPeriod: roundToCents(taxLines.reduce((s, l) => s + l.amountPerPeriod, 0)),
      annual: roundToCents(taxLines.reduce((s, l) => s + l.amountAnnual, 0)),
    };
  }, [result]);

  const hasAddlLine = result?.lines.some((l) => l.label.startsWith("Additional Medicare")) ?? false;
  const hourlyNote =
    payMode === "hourly"
      ? `Hourly: ${formatUSD(num(hourlyRate))}/hr × ${num(hoursWeek)} regular hours/week${num(otHoursWeek) > 0 ? ` + ${num(otHoursWeek)} overtime hours/week at 1.5×` : ""}.`
      : undefined;

  return (
    <CalculatorShell
      title="Paycheck tax calculator"
      intro="Enter your pay and see each tax on its own line — federal withholding, Social Security, Medicare and state — instead of just a single take-home number."
      breadcrumb="Paycheck tax"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
        { href: "/calculators/biweekly-paycheck", name: "Biweekly paycheck calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Paycheck tax inputs">
            <h3 className={cardTitleClass}>Enter Your Pay</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Pay mode" htmlFor="paymode">
            <select id="paymode" value={payMode} onChange={(e) => setPayMode(e.target.value as "salary" | "hourly")} className={selectClass}>
              <option value="salary">Salary (annual)</option>
              <option value="hourly">Hourly</option>
            </select>
          </Field>
          {payMode === "salary" ? (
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
              <Field label="Overtime hours per week" htmlFor="othours" hint="Overtime pay is included in gross at 1.5× the hourly rate and taxed like any other wage income. It is not tax-free on your paycheck.">
                <input id="othours" inputMode="decimal" value={otHoursWeek} onChange={(e) => setOtHoursWeek(e.target.value)} className={inputClass} />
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
          <Field label="State where you work" htmlFor="state" hint="Work state governs withholding, not residence. No-income-tax states are calculated at $0. State tax itself is not included on this page — California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma each have their own Ceruv state calculator.">
            <select id="state" value={stateCode} onChange={(e) => setStateCode(e.target.value)} className={selectClass}>
              <option value="">No state selected</option>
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
          <Field label="Year-to-date wages (USD)" htmlFor="ytd" hint="Optional. Needed for the correct Social Security cap and Additional Medicare behaviour mid-year. Leave 0 at the start of the year.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {result && totalTax ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>Tax Breakdown</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {FREQUENCY_LABELS[freq].toLowerCase()}</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label="Total Tax"
                  value={formatUSD(totalTax.perPeriod)}
                  secondary={{ label: "Take-home per paycheck", value: formatUSD(result.netPerPeriod) }}
                  stats={[
                    { label: "Gross per paycheck", value: formatUSD(result.grossPerPeriod) },
                    { label: "Total tax, annual", value: formatUSD(totalTax.annual) },
                    { label: "Take-home, annual", value: formatUSD(result.netAnnual) },
                    { label: "Marginal tax rate", value: formatPct(result.marginalRate) },
                  ]}
                  footnote={`Effective federal rate: ${formatPct(result.effectiveRate)}${hourlyNote ? ` · ${hourlyNote}` : ""}`}
                />
              </div>
              <h3 className="mt-6 text-base font-bold text-[#0f1524]">Your paycheck, tax by tax</h3>
              <Breakdown plain lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />
              <VisualBreakdownBar
                title="Visual Breakdown"
                rightLabel="Total Tax / Paycheck"
                rightValue={formatUSD(totalTax.perPeriod)}
                segments={[
                  ...result.lines
                    .filter((l) => l.kind === "tax")
                    .map((l, i) => ({
                      label: l.label,
                      value: l.amountPerPeriod,
                      color: [SEGMENT_COLORS.indigo, SEGMENT_COLORS.violet, SEGMENT_COLORS.sky, SEGMENT_COLORS.amber, SEGMENT_COLORS.rose, SEGMENT_COLORS.slate][i % 6],
                      display: formatUSD(l.amountPerPeriod),
                    })),
                  { label: "Take-home pay", value: result.netPerPeriod, color: SEGMENT_COLORS.green, display: formatUSD(result.netPerPeriod) },
                ]}
              />
          {!hasAddlLine && (
            <p className="mt-3 text-sm leading-6 text-[#4b5563]">
              Additional Medicare Tax (0.9% over $200,000 wages): <strong className="text-[#0f1524]">$0.00</strong> — considered, none due at this pay level. It is shown as its own line whenever it applies, never folded into the Medicare line.
            </p>
          )}

          <section className="mt-6 rounded-[14px] border border-[#e6eaf0] bg-[#e4e9fd] p-5 text-sm leading-6">
            <p className="font-bold">Withholding is not your tax bill</p>
            <p className="mt-1">
              Federal income tax withheld (Pub. 15-T, est.): <strong>{formatUSD(result.annualWithholding)}</strong> a year.
              Estimated annual federal tax liability: <strong>{formatUSD(result.annualFederalLiability)}</strong> a year.
              {" "}Your actual tax bill is figured once a year at filing — withholding and liability are rarely equal, which is why a refund or a balance due appears.
              {result.annualWithholding === result.annualFederalLiability
                ? " In this clean case (one job, no W-4 extras, no pre-tax deductions) the two happen to be equal — do not take that as a general rule."
                : ` Here the gap is ${formatUSD(Math.abs(result.annualWithholding - result.annualFederalLiability))} a year — roughly ${result.annualWithholding > result.annualFederalLiability ? "a refund" : "an amount owed"} at filing, before any credits.`}
            </p>
          </section>

              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Paycheck Tax Calculator — Your paycheck tax breakdown"
                  filename="ceruv-paycheck-tax-2026"
                  url="https://ceruv.com/calculators/paycheck-tax"
                  lines={[
                    { label: "Total tax per paycheck", value: formatUSD(totalTax.perPeriod) },
                    { label: "Total tax per year", value: formatUSD(totalTax.annual) },
                    { label: "Take-home pay per paycheck", value: formatUSD(result.netPerPeriod) },
                    { label: "Take-home pay per year", value: formatUSD(result.netAnnual) },
                    { label: "Gross pay per paycheck", value: formatUSD(result.grossPerPeriod) },
                    { label: "Federal income tax withheld (Pub. 15-T) per paycheck", value: formatUSD(result.lines.find((l) => l.label.startsWith("Federal income tax"))?.amountPerPeriod ?? 0) },
                    { label: "Social Security per paycheck", value: formatUSD(result.lines.find((l) => l.label.startsWith("Social Security"))?.amountPerPeriod ?? 0) },
                    { label: "Medicare per paycheck", value: formatUSD(result.lines.find((l) => l.label.startsWith("Medicare"))?.amountPerPeriod ?? 0) },
                    { label: "Estimated annual federal tax liability — separate from withholding", value: formatUSD(result.annualFederalLiability) },
                    { label: "Marginal tax rate", value: formatPct(result.marginalRate) },
                    { label: "Effective federal rate", value: formatPct(result.effectiveRate) },
                  ]}
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid amount above $0 to see every tax on your paycheck.</p>
          )}
        </div>
      </div>

      {result && totalTax && (
        <AssumptionsPanel
          datasetVersion={result.datasetVersion}
          verifiedAt={result.verifiedAt}
          taxYear={result.taxYear}
          sources={result.sources}
          assumptions={result.assumptions}
          exclusions={result.exclusions}
          warnings={result.warnings}
        />
      )}

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">How it works</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5">
          <li><strong className="text-[#0f1524]">Enter your pay.</strong> Salary or hourly rate, pay frequency, filing status, and the state where you work.</li>
          <li><strong className="text-[#0f1524]">See each tax line.</strong> Federal withholding (IRS Publication 15-T), Social Security, Medicare, Additional Medicare Tax, and state tax — each on its own line, per paycheck and per year.</li>
          <li><strong className="text-[#0f1524]">Compare and adjust.</strong> Check the annual liability next to the withholding, and change your inputs to see how each line moves.</li>
        </ol>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">What each tax on your paycheck is</h2>
        <p className="mt-2"><strong className="text-[#0f1524]">Federal income tax withheld.</strong> The federal income tax your employer holds back from each paycheck using IRS Publication 15-T. It is an estimate made per paycheck, not your final tax bill.</p>
        <p className="mt-2"><strong className="text-[#0f1524]">Social Security (OASDI).</strong> 6.2% of your wages, up to the first $184,500 in 2026. It funds retirement, disability and survivor benefits. Once your wages for the year pass $184,500, it stops for the rest of the year.</p>
        <p className="mt-2"><strong className="text-[#0f1524]">Medicare (HI).</strong> 1.45% of all your wages, with no cap. It funds Medicare hospital insurance. <strong className="text-[#0f1524]">Additional Medicare Tax</strong> is an extra 0.9% on wages over $200,000 in a year (the employer&apos;s withholding trigger). It is employee-only and has no cap.</p>
        <p className="mt-2"><strong className="text-[#0f1524]">State income tax.</strong> The income tax of the state where you work. Nine states have no state income tax on wages; California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma each have their own verified Ceruv state calculator — this page shows federal, Social Security and Medicare only, and other states are added only once verified.</p>
        <p className="mt-2"><strong className="text-[#0f1524]">Take-home pay (net pay).</strong> Gross pay minus every tax line (and any deductions). What lands in your bank account.</p>
        <p className="mt-2"><strong className="text-[#0f1524]">Marginal tax rate</strong> is the rate on your next dollar of income. <strong className="text-[#0f1524]">Effective tax rate</strong> is the total tax you pay divided by your gross pay. They are different numbers; the marginal rate is always the higher one.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Withholding is not your tax bill</h2>
        <p className="mt-2">Withholding is what your employer takes from each paycheck, figured per pay period with IRS Publication 15-T. The tax you actually owe is figured once a year from your total income, the 2026 tax brackets and your standard deduction ($16,100 single, $32,200 married filing jointly, $24,150 head of household). The two numbers are related but rarely equal — if withholding was higher you get a refund; if it was lower you owe the difference at filing. This page shows both, so you can see the gap.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Why paychecks get bigger later in the year</h2>
        <p className="mt-2">Social Security tax (6.2%) applies only to the first $184,500 of wages in 2026. Once your year-to-date wages pass that amount, Social Security stops coming out and later paychecks are larger. The calculator tells you which paycheck the cap is reached in, so the jump does not come as a surprise. Medicare has no cap, so it keeps coming out all year.</p>
      </section>

      <section className="mt-10 text-sm leading-7 text-[#4b5563]">
        <h2 className="text-lg font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-2 space-y-4">
          <div><h3 className="font-bold text-[#0f1524]">How much tax is taken out of my paycheck?</h3><p>It depends on your pay, filing status, pay frequency and state — there is no single percentage. Enter your salary or hourly rate above and the calculator shows each tax on its own line: federal withholding, Social Security (6.2% up to $184,500 in 2026), Medicare (1.45%) and state tax. Add the lines together and subtract from your gross pay to get your take-home pay.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the difference between tax withholding and the tax I actually owe?</h3><p>Withholding is what your employer takes from each paycheck, figured per pay period with IRS Publication 15-T. The tax you actually owe is figured once a year from your total income, the 2026 tax brackets and your standard deduction ($16,100 single, $32,200 married filing jointly, $24,150 head of household). The two numbers are related but rarely equal — if withholding was higher you get a refund; if it was lower you owe the difference at filing. This page shows both, so you can see the gap.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why do my paychecks get bigger later in the year?</h3><p>Social Security tax (6.2%) applies only to the first $184,500 of wages in 2026. Once your year-to-date wages pass that amount, Social Security stops coming out and later paychecks are larger. The calculator tells you which paycheck the cap is reached in, so the jump does not come as a surprise. Medicare has no cap, so it keeps coming out all year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does this calculator include state income tax?</h3><p>Not on this page: it shows federal tax, Social Security and Medicare only. The nine states with no income tax on wages are calculated at $0, and California, North Carolina, South Carolina, Indiana, Ohio, Virginia, Michigan, Maryland, Missouri and Oklahoma each have their own Ceruv state paycheck calculator. Other states are not modelled yet — this calculator says so instead of guessing a number.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Can I use this calculator if I am paid hourly?</h3><p>Yes. Switch to hourly mode, enter your hourly rate and your regular hours per week, and add any overtime hours. The calculator annualises your hourly pay, works out each tax line the same way as for a salary, and shows your take-home pay per paycheck and per year. Overtime is taxed like any other wage income — it is not tax-free on your paycheck.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is the number this calculator shows the same as the number on my pay stub?</h3><p>Usually close, rarely identical. Your employer&apos;s payroll system applies your exact W-4, benefits and state and local taxes; Ceruv estimates from the inputs you enter and the verified 2026 rules. Treat the result as a planning estimate, then compare it with your actual pay stub — if they differ by more than a few dollars, check your W-4 and pre-tax deductions first.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
