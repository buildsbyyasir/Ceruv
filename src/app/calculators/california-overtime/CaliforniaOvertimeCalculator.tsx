"use client";

import { useMemo, useState } from "react";
import { formatUSD, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import {
  californiaOvertime,
  salaryToRegularRate,
  caAnnualLiability,
  caSDI,
  caSupplementalWithholding,
  overtimeTakeHome,
  CA_TAX_TABLE_FOOTNOTE,
  CA_MIN_WAGE_2026,
} from "@/lib/tax/us-overtime";
import {
  CalculatorShell,
  Field,
  GradientBanner,
  VisualBreakdownBar,
  SEGMENT_COLORS,
  cardClass,
  cardTitleClass,
  columnTitleClass,
  inputClass,
  primaryButtonClass,
  scrollToResults,
  secondaryButtonClass,
  selectClass,
} from "@/components/calculator/CalculatorShell";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

const WEEKDAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const PERIODS: Record<string, number> = { weekly: 52, biweekly: 26, semimonthly: 24, monthly: 12 };

const DEFAULT_HOURS = ["8", "8", "8", "8", "8", "0", "0"];
const DEFAULT_PTO = [false, false, false, false, false, false, false];

export default function CaliforniaOvertimeCalculator() {
  const [payBasis, setPayBasis] = useState<"hourly" | "salary">("hourly");
  const [rate, setRate] = useState("20");
  const [salary, setSalary] = useState("5200");
  const [startDay, setStartDay] = useState(0); // index into WEEKDAYS for Day 1
  const [hours, setHours] = useState<string[]>(DEFAULT_HOURS);
  const [pto, setPto] = useState<boolean[]>(DEFAULT_PTO);
  const [aws, setAws] = useState(false);
  const [nonexempt, setNonexempt] = useState(true);
  const [frequency, setFrequency] = useState<Frequency>("weekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [step2, setStep2] = useState(false);
  const [step3, setStep3] = useState("0");
  const [step4a, setStep4a] = useState("0");
  const [step4b, setStep4b] = useState("0");
  const [step4c, setStep4c] = useState("0");
  const [ytd, setYtd] = useState("0");
  const [dependents, setDependents] = useState("0");
  const [showTakeHome, setShowTakeHome] = useState(true);

  const setHour = (i: number, v: string) => setHours((hs) => hs.map((h, j) => (j === i ? v : h)));
  const setPtoDay = (i: number, v: boolean) => setPto((ps) => ps.map((p, j) => (j === i ? v : p)));

  const resetForm = () => {
    setPayBasis("hourly");
    setRate("20");
    setSalary("5200");
    setStartDay(0);
    setHours(DEFAULT_HOURS);
    setPto(DEFAULT_PTO);
    setAws(false);
    setNonexempt(true);
    setFrequency("weekly");
    setStatus("single");
    setStep2(false);
    setStep3("0");
    setStep4a("0");
    setStep4b("0");
    setStep4c("0");
    setYtd("0");
    setDependents("0");
    setShowTakeHome(true);
  };

  const out = useMemo(() => {
    const worked = hours.map((h, i) => (pto[i] ? 0 : num(h)));
    if (worked.some((h) => h < 0 || h > 24)) return { error: "Hours per day must be between 0 and 24.", result: null, takeHome: null };
    let r: number;
    try {
      r = payBasis === "hourly" ? num(rate) : salaryToRegularRate(num(salary));
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check your pay.", result: null, takeHome: null };
    }
    if (payBasis === "hourly" && (rate.trim() === "" || r <= 0)) return { error: "Enter an hourly rate.", result: null, takeHome: null };
    if (payBasis === "salary" && num(salary) <= 0) return { error: "Enter a monthly salary.", result: null, takeHome: null };
    try {
      const result = californiaOvertime(r, worked);
      const takeHome = showTakeHome
        ? (() => {
            const fed = overtimeTakeHome({
              grossPeriod: result.gross,
              frequency,
              status,
              step2Checked: step2,
              step3CreditsAnnual: num(step3),
              step4aOtherIncomeAnnual: num(step4a),
              step4bDeductionsAnnual: num(step4b),
              step4cExtraPerPeriod: num(step4c),
              ytdWagesBefore: num(ytd),
            });
            const periods = PERIODS[frequency];
            const caLiab = caAnnualLiability({ grossAnnual: result.gross * periods, status, dependents: num(dependents) });
            const caPerPeriod = Math.round((caLiab.liability / periods) * 100) / 100;
            const sdi = caSDI(result.gross);
            const net = Math.round((result.gross - fed.federalWithholding - fed.ficaTotal - caPerPeriod - sdi) * 100) / 100;
            return { fed, caLiab, caPerPeriod, sdi, net };
          })()
        : null;
      return { error: null, result, takeHome, derivedRate: r };
    } catch (e) {
      return { error: e instanceof Error ? e.message : "Check your hours.", result: null, takeHome: null };
    }
  }, [payBasis, rate, salary, hours, pto, frequency, status, step2, step3, step4a, step4b, step4c, ytd, dependents, showTakeHome]);

  const result = out.result;
  const takeHome = out.takeHome;
  const rateValue = payBasis === "hourly" ? num(rate) : out.derivedRate ?? 0;
  const belowMinWage = payBasis === "hourly" && rate.trim() !== "" && num(rate) > 0 && num(rate) < CA_MIN_WAGE_2026;
  const dayLabels = [0, 1, 2, 3, 4, 5, 6].map((i) => WEEKDAYS[(startDay + i) % 7]);
  const supplemental = result ? caSupplementalWithholding(result.overtimePay + result.doubleTimePay, "overtime") : null;

  const exportLines = result
    ? [
        { label: "Regular rate", value: `${formatUSD(rateValue)}/hr${payBasis === "salary" ? ` (from $${num(salary).toLocaleString("en-US")} / month)` : ""}` },
        { label: "Total hours worked", value: `${result.totalHours.toFixed(2)} hrs` },
        { label: "Regular pay", value: `${formatUSD(result.regularPay)} (${result.regularHours.toFixed(2)} hrs)` },
        { label: "Overtime pay (1.5×)", value: `${formatUSD(result.overtimePay)} (${result.overtimeHours.toFixed(2)} hrs)` },
        { label: "Double-time pay (2×)", value: `${formatUSD(result.doubleTimePay)} (${result.doubleTimeHours.toFixed(2)} hrs)` },
        { label: "Gross pay for the week", value: formatUSD(result.gross) },
        { label: "Federal-only gross (comparison)", value: `${formatUSD(result.federalGross)} — California pays ${formatUSD(result.californiaDifference)} more` },
        ...(takeHome
          ? [
              { label: "Federal withholding (estimate, Pub. 15-T)", value: formatUSD(takeHome.fed.federalWithholding) },
              { label: "Social Security (6.2%)", value: formatUSD(takeHome.fed.socialSecurity) },
              { label: "Medicare (1.45%)", value: formatUSD(takeHome.fed.medicare) },
              { label: "California income tax (estimated annual liability, FTB schedules)", value: formatUSD(takeHome.caPerPeriod) },
              { label: "CA SDI (1.3%)", value: formatUSD(takeHome.sdi) },
              { label: "Take-home pay (estimate)", value: formatUSD(takeHome.net) },
            ]
          : []),
      ]
    : [];

  return (
    <CalculatorShell
      title="California Overtime Calculator"
      intro="Daily overtime, double time, and the 7th-consecutive-day rule — worked out from your hourly rate and each day's hours."
      breadcrumb="California overtime"
      related={[
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/california-paycheck", name: "California paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/weighted-average-overtime", name: "Weighted average overtime calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Pay and hours">
            <h3 className={cardTitleClass}>Enter Your Pay &amp; Hours</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-3">
              <Field label="Pay basis" htmlFor="basis">
                <select id="basis" value={payBasis} onChange={(e) => setPayBasis(e.target.value as "hourly" | "salary")} className={selectClass}>
                  <option value="hourly">Hourly rate</option>
                  <option value="salary">Monthly salary (nonexempt)</option>
                </select>
              </Field>
              {payBasis === "hourly" ? (
                <Field label="Hourly rate (USD)" htmlFor="rate" hint="California's statewide minimum wage is $16.90/hour in 2026. A local rate may be higher.">
                  <input id="rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
                </Field>
              ) : (
                <Field label="Monthly salary (USD)" htmlFor="salary" hint="Converted to a regular rate: salary × 12 ÷ 52 ÷ 40 (DIR Q1).">
                  <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
                </Field>
              )}
              <Field label="Workweek starts on" htmlFor="start">
                <select id="start" value={startDay} onChange={(e) => setStartDay(Number(e.target.value))} className={selectClass}>
                  {WEEKDAYS.map((d, i) => (
                    <option key={d} value={i}>{d}</option>
                  ))}
                </select>
              </Field>
            </div>
            {payBasis === "salary" && out.derivedRate !== undefined && (
              <p className="mt-4 text-sm text-[#0f1524]">Derived regular rate: <strong>{formatUSD(out.derivedRate)}/hour</strong> (${num(salary).toLocaleString("en-US")} × 12 ÷ 52 ÷ 40).</p>
            )}
            {belowMinWage && (
              <p role="alert" className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-[#0f1524]">
                This rate is below California&apos;s statewide minimum wage of $16.90/hour in 2026. A local rate may be higher. The calculation still runs on the number you entered.
              </p>
            )}
            <h3 className="mt-8 text-sm font-bold uppercase tracking-widest text-[#4b5563]">Hours actually worked each day</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {hours.map((h, i) => (
                <div key={i} className="rounded-[14px] border border-[#e6eaf0] p-4">
                  <Field label={`${dayLabels[i]} (Day ${i + 1})`} htmlFor={`day-${i}`}>
                    <input id={`day-${i}`} inputMode="decimal" value={h} disabled={pto[i]} onChange={(e) => setHour(i, e.target.value)} className={inputClass} placeholder="0" />
                  </Field>
                  <label className="mt-2 flex items-center gap-2 text-xs font-semibold text-[#0f1524]">
                    <input type="checkbox" checked={pto[i]} onChange={(e) => setPtoDay(i, e.target.checked)} className="h-4 w-4 accent-[#4f46e5]" />
                    Paid time off, not worked
                  </label>
                </div>
              ))}
            </div>
            <p className="mt-3 text-xs text-[#4b5563]">Paid-but-not-worked time (a paid holiday or sick day) does not count toward overtime — tick the box and those hours are excluded from the overtime count.</p>
            <label className="mt-6 flex items-start gap-3 text-sm font-semibold text-[#0f1524]">
              <input type="checkbox" checked={nonexempt} onChange={(e) => setNonexempt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>I am a nonexempt employee (California overtime applies to me)
                <span className="block text-xs font-normal text-[#4b5563]">Job title alone does not decide exempt status — duties and pay both matter. If you may be exempt, check the DIR exemptions page. This calculator does not decide exempt status.</span>
              </span>
            </label>
            <label className="mt-4 flex items-start gap-3 text-sm font-semibold text-[#0f1524]">
              <input type="checkbox" checked={aws} onChange={(e) => setAws(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>My employer has a valid alternative workweek schedule (e.g. 4×10)</span>
            </label>
            {aws && (
              <p role="alert" className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-[#0f1524]">
                This calculator uses the general California rule. Alternative workweek schedules change the daily thresholds — check your schedule with your employer.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate California Overtime
              </button>
              <button type="button" className={secondaryButtonClass} onClick={resetForm}>
                Reset Form
              </button>
            </div>
          </section>

          <section className={`mt-6 ${cardClass} p-6`} aria-label="Take-home settings">
            <h3 className={cardTitleClass}>Take-home estimate (optional)</h3>
            <label className="mt-4 flex items-start gap-3 text-sm font-semibold text-[#0f1524]">
              <input type="checkbox" checked={showTakeHome} onChange={(e) => setShowTakeHome(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>Show take-home estimate <span className="block text-xs font-normal text-[#4b5563]">Federal withholding (Pub. 15-T 2026) + FICA + estimated California income tax (FTB rate schedules) + CA SDI 1.3%.</span></span>
            </label>
            {showTakeHome && (
              <div className="mt-4 grid gap-5 sm:grid-cols-3">
                <Field label="Pay frequency" htmlFor="freq">
                  <select id="freq" value={frequency} onChange={(e) => setFrequency(e.target.value as Frequency)} className={selectClass}>
                    <option value="weekly">Weekly</option>
                    <option value="biweekly">Biweekly</option>
                    <option value="semimonthly">Semimonthly</option>
                    <option value="monthly">Monthly</option>
                  </select>
                </Field>
                <Field label="Filing status (W-4 Step 1)" htmlFor="status">
                  <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                    <option value="single">Single</option>
                    <option value="married-joint">Married filing jointly</option>
                    <option value="head-of-household">Head of household</option>
                    <option value="married-separate">Married filing separately</option>
                  </select>
                </Field>
                <Field label="Dependents (CA exemption credit)" htmlFor="dep" hint="$491 per dependent.">
                  <input id="dep" inputMode="numeric" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
                </Field>
                <Field label="Year-to-date wages (USD)" htmlFor="ytd" hint="For the Social Security wage base ($184,500) and Additional Medicare threshold ($200,000). Blank assumes below both.">
                  <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
                </Field>
                <Field label="Step 3 credits, annual (USD)" htmlFor="step3">
                  <input id="step3" inputMode="decimal" value={step3} onChange={(e) => setStep3(e.target.value)} className={inputClass} />
                </Field>
                <Field label="Step 4(a) other income, annual (USD)" htmlFor="step4a">
                  <input id="step4a" inputMode="decimal" value={step4a} onChange={(e) => setStep4a(e.target.value)} className={inputClass} />
                </Field>
                <Field label="Step 4(b) deductions, annual (USD)" htmlFor="step4b">
                  <input id="step4b" inputMode="decimal" value={step4b} onChange={(e) => setStep4b(e.target.value)} className={inputClass} />
                </Field>
                <Field label="Step 4(c) extra withholding / period (USD)" htmlFor="step4c">
                  <input id="step4c" inputMode="decimal" value={step4c} onChange={(e) => setStep4c(e.target.value)} className={inputClass} />
                </Field>
              </div>
            )}
            {showTakeHome && (
              <label className="mt-4 flex items-start gap-3 text-sm font-semibold text-[#0f1524]">
                <input type="checkbox" checked={step2} onChange={(e) => setStep2(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
                <span>W-4 Step 2 box checked (two jobs / spouse works)</span>
              </label>
            )}
          </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {out.error ? (
            <p role="alert" className="mt-4 text-sm text-red-700">{out.error}</p>
          ) : result ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>Earnings Breakdown</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Weekly Summary</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label="Gross pay · this week (California rules)"
                  value={formatUSD(result.gross)}
                  stats={[
                    { label: `Regular pay (${result.regularHours.toFixed(2)} hrs)`, value: formatUSD(result.regularPay) },
                    { label: `Overtime 1.5× (${result.overtimeHours.toFixed(2)} hrs)`, value: formatUSD(result.overtimePay) },
                    { label: `Double time 2× (${result.doubleTimeHours.toFixed(2)} hrs)`, value: formatUSD(result.doubleTimePay) },
                    { label: "Total hours", value: `${result.totalHours.toFixed(2)} hrs` },
                  ]}
                  footnote={`Federal (FLSA) only, for comparison: ${formatUSD(result.federalGross)} — California pays ${formatUSD(result.californiaDifference)} more this week. Federal law has no daily overtime and no double time.${result.triggers.length > 0 ? ` Why: ${result.triggers.join(" ")}` : ""}`}
                />
              </div>
              <dl className="mt-5 divide-y divide-[#e6eaf0] text-sm">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Regular pay<span className="block text-xs font-normal text-[#4b5563]">{result.regularHours.toFixed(2)} hrs @ {formatUSD(rateValue)}/hr</span></dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(result.regularPay)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Overtime pay (1.5×)<span className="block text-xs font-normal text-[#4b5563]">{result.overtimeHours.toFixed(2)} hrs</span></dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(result.overtimePay)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Double-time pay (2×)<span className="block text-xs font-normal text-[#4b5563]">{result.doubleTimeHours.toFixed(2)} hrs</span></dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(result.doubleTimePay)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-[#0f1524] py-3">
                  <dt className="font-bold text-[#0f1524]">Gross pay for the week</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(result.gross)}</dd>
                </div>
              </dl>
              <VisualBreakdownBar
                title="Visual Breakdown"
                rightLabel="Gross Pay"
                rightValue={formatUSD(result.gross)}
                segments={[
                  { label: "Regular Pay", value: result.regularPay, color: SEGMENT_COLORS.indigo, display: formatUSD(result.regularPay) },
                  { label: "Overtime", value: result.overtimePay, color: SEGMENT_COLORS.violet, display: formatUSD(result.overtimePay) },
                  { label: "Double-Time", value: result.doubleTimePay, color: SEGMENT_COLORS.sky, display: formatUSD(result.doubleTimePay) },
                ]}
              />
              <p className="mt-4 text-xs leading-5 text-[#4b5563]">Estimate only, based on the 2026 rules cited on this page. It is not legal or tax advice, not a payroll calculation, and your employer may owe a different amount if an exemption, an alternative workweek schedule, a wage order, or a bonus changes your regular rate.</p>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="California Overtime Calculator"
                  filename="ceruv-california-overtime"
                  lines={exportLines}
                  url="https://ceruv.com/calculators/california-overtime"
                />
              </div>
            </div>
          ) : null}
        </div>
      </div>

      {result && (
        <>
          <section className={`mt-6 ${cardClass} p-6`} aria-label="Per-day breakdown">
            <h3 className={cardTitleClass}>Per-day breakdown</h3>
            <div className="mt-3 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-sm">
                <thead><tr className="border-b border-[#e6eaf0] bg-[#f4f6fa] text-xs uppercase tracking-wider text-[#4b5563]"><th className="px-5 py-3">Day</th><th className="px-5 py-3 text-right">Hours</th><th className="px-5 py-3 text-right">Regular</th><th className="px-5 py-3 text-right">1.5×</th><th className="px-5 py-3 text-right">2×</th><th className="px-5 py-3 text-right">Day pay</th></tr></thead>
                <tbody>
                  {result.days.map((d, i) => (
                    <tr key={i} className="border-b border-[#e6eaf0] last:border-0">
                      <td className="px-5 py-3 font-semibold text-[#0f1524]">{dayLabels[i]}{i === result.seventhDayIndex ? " (7th day)" : ""}{pto[i] ? " — paid time off" : ""}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{d.hours.toFixed(2)}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{d.regularHours.toFixed(2)}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{d.overtimeHours.toFixed(2)}</td>
                      <td className="px-5 py-3 text-right tabular-nums text-[#0f1524]">{d.doubleTimeHours.toFixed(2)}</td>
                      <td className="px-5 py-3 text-right tabular-nums font-semibold text-[#0f1524]">{formatUSD(d.dayPay)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {takeHome && (
            <section className={`mt-6 ${cardClass} p-6`} aria-label="Take-home estimate">
              <h3 className={cardTitleClass}>Take-home estimate</h3>
              <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3">
                <div><p className="text-xs text-[#4b5563]">Federal withholding (Pub. 15-T, estimate)</p><p className="mt-1 font-bold text-[#0f1524]">{formatUSD(takeHome.fed.federalWithholding)}</p></div>
                <div><p className="text-xs text-[#4b5563]">Social Security (6.2%)</p><p className="mt-1 font-bold text-[#0f1524]">{formatUSD(takeHome.fed.socialSecurity)}</p></div>
                <div><p className="text-xs text-[#4b5563]">Medicare (1.45%){takeHome.fed.additionalMedicare > 0 ? " + 0.9% Additional Medicare" : ""}</p><p className="mt-1 font-bold text-[#0f1524]">{formatUSD(takeHome.fed.medicare + takeHome.fed.additionalMedicare)}</p></div>
                <div><p className="text-xs text-[#4b5563]">California income tax — estimated annual liability (FTB schedules)</p><p className="mt-1 font-bold text-[#0f1524]">{formatUSD(takeHome.caPerPeriod)}</p></div>
                <div><p className="text-xs text-[#4b5563]">CA SDI (1.3%, no cap)</p><p className="mt-1 font-bold text-[#0f1524]">{formatUSD(takeHome.sdi)}</p></div>
                <div><p className="text-xs text-[#4b5563]">Net pay (estimate)</p><p className="mt-1 font-bold text-[#0f1524]">{formatUSD(takeHome.net)}</p></div>
              </div>
              <p className="mt-3 text-xs leading-5 text-[#4b5563]">
                Withholding is a per-paycheck estimate, not the annual tax liability. The California line is the estimated annual liability from the FTB rate schedules (taxable income {formatUSD(takeHome.caLiab.taxableIncome)}), divided to this period — it is not the per-paycheck EDD Method B withholding, which runs on a different base and usually withholds slightly more; the difference settles on Form 540. {takeHome.caLiab.usesTaxTableFootnote ? CA_TAX_TABLE_FOOTNOTE : ""}
              </p>
              {supplemental && (
                <p className="mt-2 text-xs leading-5 text-[#4b5563]">
                  Separately-paid overtime: if this week&apos;s overtime pay ({formatUSD(result.overtimePay + result.doubleTimePay)}) were paid separately from regular wages, California withholding on it would be 6.6% = {formatUSD(supplemental.withholding)} (EDD DE 44). The 10.23% flat rate applies only to bonuses and stock options paid separately — never to overtime. The federal flat rate on separately-paid supplemental wages is 22%.
                </p>
              )}
              <p className="mt-2 text-xs leading-5 text-[#4b5563]">
                The federal &ldquo;no tax on overtime&rdquo; deduction is claimed on your return, only on the premium part of overtime the federal FLSA requires ({formatUSD(result.flsaPremium)} this week). California-only daily overtime and double-time premium above the FLSA requirement ({formatUSD(result.caOnlyPremium)} this week) do not qualify. It is never subtracted from withholding here, and FICA still applies in full. California does not conform to the federal tips/overtime deductions.
              </p>
            </section>
          )}
        </>
      )}

      <section className="mt-12" aria-label="How it works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <ol className="mt-4 list-decimal space-y-2 pl-6 text-sm leading-7 text-[#4b5563]">
          <li>Enter your hourly rate (or monthly salary, for a nonexempt salaried worker) and the hours you actually worked each day of one workweek.</li>
          <li>California splits each day: the first 8 hours at your regular rate, hours 9–12 at 1.5×, hours over 12 at double time — and the 7th consecutive day at 1.5× for the first 8 hours, double time after that.</li>
          <li>Any regular hours left over 40 in the week move to 1.5× as weekly overtime. Gross pay is regular pay + overtime pay + double-time pay.</li>
        </ol>
      </section>

      <section className="mt-10" aria-label="California versus federal">
        <h2 className="text-2xl font-bold text-[#0f1524]">California vs federal overtime</h2>
        <div className={`mt-4 overflow-x-auto ${cardClass}`}>
          <table className="w-full min-w-[480px] text-left text-sm">
            <thead><tr className="border-b border-[#e6eaf0] bg-[#f4f6fa] text-xs uppercase tracking-wider text-[#4b5563]"><th className="px-5 py-3">Rule</th><th className="px-5 py-3">California</th><th className="px-5 py-3">Federal (FLSA)</th></tr></thead>
            <tbody>
              <tr className="border-b border-[#e6eaf0]"><td className="px-5 py-3 font-semibold text-[#0f1524]">Daily overtime</td><td className="px-5 py-3 text-[#0f1524]">1.5× over 8 hours a day (up to 12)</td><td className="px-5 py-3 text-[#0f1524]">None</td></tr>
              <tr className="border-b border-[#e6eaf0]"><td className="px-5 py-3 font-semibold text-[#0f1524]">Double time</td><td className="px-5 py-3 text-[#0f1524]">2× over 12 hours a day; over 8 on the 7th day</td><td className="px-5 py-3 text-[#0f1524]">None</td></tr>
              <tr className="border-b border-[#e6eaf0]"><td className="px-5 py-3 font-semibold text-[#0f1524]">Weekly overtime</td><td className="px-5 py-3 text-[#0f1524]">1.5× over 40 hours a week</td><td className="px-5 py-3 text-[#0f1524]">1.5× over 40 hours a week</td></tr>
              <tr><td className="px-5 py-3 font-semibold text-[#0f1524]">7th consecutive day</td><td className="px-5 py-3 text-[#0f1524]">First 8 hours 1.5×, over 8 double time</td><td className="px-5 py-3 text-[#0f1524]">No special rule</td></tr>
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm leading-7 text-[#4b5563]">So a California worker can earn overtime in a week that never reaches 40 hours — four 10-hour days is 8 daily-overtime hours and no weekly overtime — and can earn double time, which federal law never requires. Where both laws apply, you are entitled to the higher standard. Paid time off that you did not work does not count toward overtime. Alternative workweek schedules, healthcare and agricultural schedules, and collective-bargaining exceptions are not modelled here. Compare with the <a className="text-[#4f46e5] underline" href="/calculators/overtime">federal overtime calculator</a> — the 40-hour weekly rule only.</p>
        <h3 className="mt-6 text-lg font-bold text-[#0f1524]">Worked examples</h3>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]"><strong className="text-[#0f1524]">One 13-hour day ($20/hour):</strong> Monday 13 hours, Tuesday–Friday 8 hours each = 45 hours. Regular 40 hrs $800.00, overtime 4 hrs $120.00, double time 1 hr $40.00 — gross $960.00. Federal-only would pay $950.00.</p>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]"><strong>Four 10-hour days ($30/hour):</strong> 40 hours in the week, but 8 are daily overtime — gross $1,320.00, while federal law alone would pay $1,200.00 with no overtime at all. Those 8 hours are California-only overtime, so their $120.00 premium does not count toward the federal &ldquo;no tax on overtime&rdquo; deduction.</p>
        <p className="mt-2 text-sm leading-7 text-[#4b5563]"><strong>Seven consecutive days ($25/hour):</strong> 6 × 8 hours + 10 hours on the 7th day = 58 hours. Regular 40 hrs $1,000.00, overtime 16 hrs $600.00, double time 2 hrs $100.00 — gross $1,700.00 (federal-only $1,675.00).</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">How is overtime calculated in California?</h3><p>California pays 1.5 times your regular rate for hours over 8 up to 12 in a workday, hours over 40 in a workweek, and the first 8 hours on the 7th consecutive day of work in a workweek. Hours over 12 in a day, and hours over 8 on that 7th day, are paid at double your regular rate. (DIR DLSE Overtime FAQ.)</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is double time in California?</h3><p>Double time is twice your regular hourly rate. You earn it for every hour over 12 in a single workday, and for every hour over 8 on the 7th consecutive day you work in a workweek. Federal law has no double-time rule — this is California-only.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Do I get overtime in California if I work under 40 hours in a week?</h3><p>Yes, if a single day goes over 8 hours. Four 10-hour days is 40 hours in the week, but 8 of those hours are daily overtime at 1.5 times your rate. Federal law alone would pay no overtime for that week.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How does the 7th consecutive day rule work?</h3><p>If you work all 7 days in one workweek, the 7th day is paid at 1.5 times your rate for the first 8 hours and double time after that — even if no single day before it went over 8 hours. The rule is measured inside one workweek, not across two workweeks.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is California overtime tax-free?</h3><p>No. Overtime pay is taxed like other wages — federal income tax is withheld on it, and Social Security and Medicare apply. The federal &ldquo;no tax on overtime&rdquo; deduction is claimed on your tax return, only on the premium part of overtime the federal FLSA requires, and California-only daily overtime does not qualify. This calculator does not subtract any deduction from your withholding.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does this calculator include California state income tax?</h3><p>It shows an estimated California income-tax liability (FTB rate schedules) and CA SDI at 1.3% in the take-home section — not the per-paycheck EDD Method B withholding, which runs on a different base and usually withholds slightly more; the difference settles on Form 540. {CA_TAX_TABLE_FOOTNOTE} See the <a className="text-[#4f46e5] underline" href="/calculators/california-paycheck">California paycheck calculator</a> for take-home pay.</p></div>
        </div>
      </section>

      <AssumptionsPanel
        datasetVersion="v2026.1"
        verifiedAt="2026-12-10"
        taxYear={2026}
        sources={[
          { label: "California DIR — DLSE Overtime FAQ", url: "http://www.dir.ca.gov/dlse/FAQ_overtime.htm" },
          { label: "California Labor Code §510", url: "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=LAB&sectionNum=510" },
          { label: "DOL Fact Sheet #23 — FLSA overtime pay", url: "https://www.dol.gov/agencies/whd/fact-sheets/23-flsa-overtime-pay" },
          { label: "IRS Publication 15-T (2026) — withholding methods", url: "https://www.irs.gov/publications/p15t/index.html" },
          { label: "IRS Publication 15 (2026) — FICA, supplemental wages §7", url: "https://www.irs.gov/publications/p15" },
          { label: "EDD 2026 Withholding Schedules — Method B", url: "https://edd.ca.gov/siteassets/files/pdf_pub_ctr/26methb.pdf" },
          { label: "FTB 2026 Tax Rate Schedules", url: "https://www.ftb.ca.gov/forms/2026/2026-540-tax-rate-schedules.pdf" },
        ]}
        assumptions={[
          "You are a nonexempt employee, 18 or older, on the general California rule (Labor Code §510).",
          "Overtime is calculated on hours actually worked; paid time off not worked is excluded.",
          "The California income-tax line is the FTB annual-liability estimate, not EDD Method B per-paycheck withholding.",
          "CA SDI is 1.3% of all wages, no cap; it covers Disability Insurance and Paid Family Leave.",
        ]}
        exclusions={[
          "Alternative workweek schedules, healthcare and agricultural schedules, and wage-order exceptions.",
          "Bonus, commission and piece-rate inputs (they can raise the regular rate — see the DIR FAQ).",
          "EDD Method B per-paycheck withholding (shown as the annual-liability estimate instead).",
          "Local (city/county) tax and local minimum wages.",
        ]}
        warnings={[
          "Estimate only — not legal or tax advice, not a payroll calculation.",
          CA_TAX_TABLE_FOOTNOTE,
          "California minimum wage $16.90/hour (2026); exempt salary threshold $70,304/year. Local rates may be higher.",
        ]}
      />
    </CalculatorShell>
  );
}
