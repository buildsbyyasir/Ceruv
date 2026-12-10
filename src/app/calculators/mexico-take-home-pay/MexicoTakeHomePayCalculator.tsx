"use client";

import { useMemo, useState } from "react";
import { formatMXN, formatPct } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$\s,]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function MexicoTakeHomePayCalculator() {
  const [salary, setSalary] = useState("10000");
  const [zone, setZone] = useState<"general" | "zlfm">("general");
  const [frequency, setFrequency] = useState<"monthly" | "semimonthly" | "weekly">("semimonthly");
  const [month, setMonth] = useState("2");
  const [aguinaldoDays, setAguinaldoDays] = useState("15");
  const [includeAguinaldo, setIncludeAguinaldo] = useState<"yes" | "no">("yes");
  const [monthsWorked, setMonthsWorked] = useState("12");
  const [vacationDays, setVacationDays] = useState("12");
  const [primaVacacional, setPrimaVacacional] = useState("25");
  const [sbcOverride, setSbcOverride] = useState("");
  const [otHours, setOtHours] = useState("0");
  const [sundayHours, setSundayHours] = useState("0");
  const [restDayHours, setRestDayHours] = useState("0");
  const [otIntegrated, setOtIntegrated] = useState<"yes" | "no">("no");
  const [riskPremium, setRiskPremium] = useState("0");

  const monthlySalary = num(salary);
  const otHoursWeekly = num(otHours);
  const sundayHoursWeekly = num(sundayHours);
  const restDayHoursWeekly = num(restDayHours);

  const periodLabel = frequency === "monthly" ? "month" : frequency === "semimonthly" ? "quincena" : "week";

  const buildInput = () => ({
    countryCode: "MX" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // Mexico has no filing status for a salaried employee's withholding; the MX adapter ignores this.
    annualGross: monthlySalary * 12,
    frequency,
    mxZone: zone,
    mxMonth: num(month, 2),
    mxAguinaldoDays: Math.max(15, num(aguinaldoDays, 15)),
    mxVacationDays: num(vacationDays, 12),
    mxPrimaVacacionalPercent: num(primaVacacional, 25),
    mxSbcDaily: sbcOverride.trim() === "" ? undefined : num(sbcOverride),
    mxIncludeAguinaldo: includeAguinaldo === "yes",
    mxMonthsWorked: Math.min(12, Math.floor(num(monthsWorked, 12))),
    mxOtHoursWeekly: otHoursWeekly,
    mxSundayHoursWeekly: sundayHoursWeekly,
    mxRestDayHoursWeekly: restDayHoursWeekly,
    mxOtIntegrated: otIntegrated === "yes",
    mxRiskPremiumPercent: num(riskPremium),
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || monthlySalary <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput()), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlySalary, zone, frequency, month, aguinaldoDays, includeAguinaldo, monthsWorked, vacationDays, primaVacacional, sbcOverride, otHoursWeekly, sundayHoursWeekly, restDayHoursWeekly, otIntegrated, riskPremium]);

  return (
    <CalculatorShell
      title="Mexico take-home pay calculator"
      intro="Enter your monthly gross salary (salario bruto) to see an estimated Mexican take-home pay (sueldo neto) for calendar 2026: ISR withholding from the Anexo 8 tariff for your pay period (monthly, quincenal or weekly — each has its own table, read row-for-row from the SAT's own PDF), the subsidio para el empleo — a cliff at $11,492.66/month, not a taper — employee IMSS at 2.375% of the SBC plus 0.40% above 3 UMA, the minimum-wage exemption, the 2026 overtime bands (first 9 hours a week at double, the next 4 at triple, hard stop 13 hours) and the aguinaldo (minimum 15 days, exempt up to 30 UMA = $3,519.30), taxed in the annual view. The annual view is 12 monthly nets + the aguinaldo net — never '12 × monthly' alone."
      breadcrumb="Mexico · Take-home pay · Calendar 2026"
      related={[
        { href: "/calculators/brazil-take-home-pay", name: "Brazil take-home pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/spain-take-home-pay", name: "Spain take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Monthly gross salary — salario bruto (MXN $)" htmlFor="salary" hint="Your monthly gross salary before any deductions (the salary on your nómina/recibo). Mexican pay is usually quincenal (every 15 days) — enter the MONTHLY salary here and pick quincenal below. The 2026 minimum wage is $9,582.47/month ($315.04/day) in the general zone and $13,409.80/month ($440.87/day) in the Zona Libre de la Frontera Norte.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Minimum-wage zone" htmlFor="zone" hint="The Zona Libre de la Frontera Norte (ZLFN) is the northern border strip (Baja California and border municipalities in Sonora, Tamaulipas and others) with a higher minimum wage: $440.87/day vs $315.04/day in the rest of Mexico. The zone sets your minimum wage and the minimum-wage exemption.">
            <select id="zone" value={zone} onChange={(e) => setZone(e.target.value as "general" | "zlfm")} className={selectClass}>
              <option value="general">Zona del Salario Mínimo General (rest of Mexico) — $315.04/day</option>
              <option value="zlfm">Zona Libre de la Frontera Norte (ZLFN) — $440.87/day</option>
            </select>
          </Field>
          <Field label="Pay frequency" htmlFor="frequency" hint="Quincenal (every 15 days, 24 pays a year) is the common Mexican frequency. Each frequency uses its OWN Anexo 8 ISR table — the quincenal table is NOT the monthly table halved, so a quincenal net is not half the monthly net. Catorcenal (14-day) pay is not offered: no Anexo 8 14-day table exists.">
            <select id="frequency" value={frequency} onChange={(e) => setFrequency(e.target.value as "monthly" | "semimonthly" | "weekly")} className={selectClass}>
              <option value="semimonthly">Quincenal — every 15 days (24 pays/year, the common one)</option>
              <option value="monthly">Monthly — 12 pays/year</option>
              <option value="weekly">Weekly — 52 pays/year</option>
            </select>
          </Field>
          <Field label="Month of the payslip" htmlFor="month" hint="January 2026 still uses the 2025 UMA ($113.14/day) and the January subsidio ($536.21); February–December use the 2026 UMA ($117.31/day) and the $535.65 subsidio. The month also sets the 3 UMA / 25 UMA IMSS thresholds.">
            <select id="month" value={month} onChange={(e) => setMonth(e.target.value)} className={selectClass}>
              {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m} 2026{i === 0 ? " — UMA 2025 ($113.14/day), subsidio $536.21" : " — UMA 2026 ($117.31/day), subsidio $535.65"}</option>)}
            </select>
          </Field>
          <Field label="Aguinaldo days" htmlFor="aguinaldodays" hint="The aguinaldo (13th-month bonus) is a minimum of 15 days of salary per year (LFT art. 87), paid before 20 December; your contract or collective agreement may give more. Proportional if you worked less than a full year (see months worked).">
            <input id="aguinaldodays" inputMode="decimal" value={aguinaldoDays} onChange={(e) => setAguinaldoDays(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Include the aguinaldo in the annual view?" htmlFor="includeaguinaldo" hint="The aguinaldo is a full extra payment: 15 days of salary (more if your contract gives more), exempt from ISR up to 30 UMA ($3,519.30 in 2026); the taxable excess is taxed in the annual view at the art. 152 table. No separate IMSS is charged on the aguinaldo — it is already integrated into the SBC.">
            <select id="includeaguinaldo" value={includeAguinaldo} onChange={(e) => setIncludeAguinaldo(e.target.value as "yes" | "no")} className={selectClass}>
              <option value="yes">Yes — annual view = 12 months + aguinaldo</option>
              <option value="no">No — annual view is 12 monthly nets only</option>
            </select>
          </Field>
          <Field label="Months worked this year (for the aguinaldo)" htmlFor="monthsworked" hint="The aguinaldo is proportional: 15 days × months worked ÷ 12. A month counts if you were employed for it. 12 = the full aguinaldo; 6 = half. The annual view still assumes the current monthly salary for the whole year.">
            <input id="monthsworked" inputMode="decimal" value={monthsWorked} onChange={(e) => setMonthsWorked(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Vacation days (for the SBC factor)" htmlFor="vacationdays" hint="The SBC integration factor grows with your vacation days: the legal minimum is 12 days in the first year (LFT art. 76), rising with seniority. The factor is computed from these days — never hard-coded — and is 1.0493 at the minimum legal benefits (15 days aguinaldo, 12 vacation days, 25% prima).">
            <input id="vacationdays" inputMode="decimal" value={vacationDays} onChange={(e) => setVacationDays(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Prima vacacional (%)" htmlFor="primavacacional" hint="The vacation premium: 25% of the vacation days' salary (LFT art. 80), paid on top of the salary during vacation. The legal minimum is 25%; your contract may give more. It enters the SBC through the integration factor.">
            <input id="primavacacional" inputMode="decimal" value={primaVacacional} onChange={(e) => setPrimaVacacional(e.target.value)} className={inputClass} />
          </Field>
          <Field label="SBC daily override (MXN $/day) — optional" htmlFor="sbcoverride" hint="If your employer's payroll reports a different salario base de cotización (e.g. a fixed SBC, or a variable SBC that averages variable perceptions over the previous two months), enter it here and the IMSS is charged on it instead. Leave blank to compute the SBC from your salary (daily salary × the integration factor, capped at 25 UMA).">
            <input id="sbcoverride" inputMode="decimal" value={sbcOverride} onChange={(e) => setSbcOverride(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Overtime hours per week (above the 48 h week)" htmlFor="othours" hint="Hours above the ordinary 48-hour week (LFT, as reformed 1 May 2026): the first 9 hours a week are paid DOUBLE (×2), the next 4 hours a week TRIPLE (×3), and 13 hours a week is a hard stop — hours beyond it are not priced and are warned. Hourly rate = daily salary ÷ 8. Overtime is ordinary taxable income (ISR + IMSS apply).">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Sunday hours per week (prima dominical)" htmlFor="sundayhours" hint="Hours worked on Sunday earn the prima dominical: +25% on top of the ordinary pay for those hours (LFT art. 71) — the premium for a full 8-hour Sunday is 25% of a day's salary. Enter the Sunday hours worked in the week.">
            <input id="sundayhours" inputMode="decimal" value={sundayHours} onChange={(e) => setSundayHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Rest-day / mandatory-holiday hours per week" htmlFor="restdayhours" hint="Hours worked on your weekly rest day or a mandatory holiday (LFT arts. 73, 75) are paid DOUBLE in addition to the rest-day salary already in your monthly pay — so the extra pay is 2× the hourly rate for those hours.">
            <input id="restdayhours" inputMode="decimal" value={restDayHours} onChange={(e) => setRestDayHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Is the overtime habitual (integrated into the SBC)?" htmlFor="otintegrated" hint="Occasional overtime is NOT integrated into the SBC (LSS art. 27) — the SBC is computed on the salary alone. Habitual overtime IS integrated: the SBC is computed on the salary + overtime pay, which raises the IMSS. Leave 'No' unless your overtime is regular and your employer integrates it.">
            <select id="otintegrated" value={otIntegrated} onChange={(e) => setOtIntegrated(e.target.value as "yes" | "no")} className={selectClass}>
              <option value="no">No — occasional overtime, not integrated into the SBC</option>
              <option value="yes">Yes — habitual overtime, integrated into the SBC</option>
            </select>
          </Field>
          <Field label="Employer riesgos de trabajo premium (%) — optional" htmlFor="riskpremium" hint="The employer's work-risk premium (LSS arts. 72–74) is company-specific, 0.5%–15% of the SBC, and is shown only as an employer info line — it is never deducted from your net pay. Enter your employer's premium (it is on your IMSS registration) or leave 0 to leave it out.">
            <input id="riskpremium" inputMode="decimal" value={riskPremium} onChange={(e) => setRiskPremium(e.target.value)} className={inputClass} />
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
              <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per {periodLabel}</span>
            </div>
            <div className="mt-4">
              <GradientBanner
                label={`Estimated take-home pay (sueldo neto) · per ${periodLabel} · calendar 2026 · asalariado`}
                value={formatMXN(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatMXN(result.netAnnual) }}
                stats={[
                  { label: `Gross per ${periodLabel}`, value: formatMXN(result.grossPerPeriod) },
                  { label: "IMSS (employee), annual", value: formatMXN((result.mxImssMonthly ?? 0) * 12) },
                  { label: "Marginal rate (ISR + IMSS)", value: formatPct(result.marginalRate) },
                  { label: "ISR, annual", value: formatMXN(result.annualFederalLiability) },
                ]}
                footnote={
                  <>
                    ISR {formatMXN(result.annualFederalLiability)}/yr (after the subsidio credit {formatMXN(result.mxSubsidioAnnualCredit ?? 0)}/yr) · Aguinaldo net {formatMXN(result.mxAguinaldoNetAnnual ?? 0)}/yr (gross {formatMXN(result.mxAguinaldoGrossAnnual ?? 0)}, exempt {formatMXN(result.mxAguinaldoExemptAnnual ?? 0)}) · Employer IMSS {formatMXN((result.mxImssEmployerMonthly ?? 0) * 12)}/yr — display-only, never deducted · SBC daily {formatMXN(result.mxSbcDaily ?? 0)} (monthly {formatMXN(result.mxSbcMonthly ?? 0)})
                    {(result.mxOtPayMonthly ?? 0) > 0 ? ` · Overtime pay ${formatMXN(result.mxOtPayMonthly ?? 0)}/mo (hourly ${formatMXN(result.mxHourlyRate ?? 0)})` : ""}
                    {(result.mxRefundOrPayableAnnual ?? 0) !== 0 ? ` · Annual return: ${result.mxRefundOrPayableAnnual! > 0 ? `about ${formatMXN(result.mxRefundOrPayableAnnual ?? 0)} payable` : `about ${formatMXN(-(result.mxRefundOrPayableAnnual ?? 0))} refund`}` : " · Annual return: balanced"}
                    {result.mxMinimumWageExempt ? " · Minimum-wage exemption applied (ISR $0, employee IMSS $0)" : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={periodLabel} format={formatMXN} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Mexico Take-Home Pay Calculator"
                filename="ceruv-mexico-take-home-pay-result"
                lines={[
                  { label: "Monthly gross salary (MXN)", value: formatMXN(num(salary)) },
                  { label: "Minimum-wage zone", value: zone === "zlfm" ? "Zona Libre de la Frontera Norte" : "General zone" },
                  { label: "Pay frequency", value: frequency === "monthly" ? "Monthly" : frequency === "semimonthly" ? "Quincenal (every 15 days)" : "Weekly" },
                  { label: `Gross per ${periodLabel}`, value: formatMXN(result.grossPerPeriod) },
                  { label: "Net per period", value: formatMXN(result.netPerPeriod) },
                  { label: "Net, annual", value: formatMXN(result.netAnnual) },
                  { label: "ISR, annual", value: formatMXN(result.annualFederalLiability) },
                  { label: "IMSS (employee), annual", value: formatMXN((result.mxImssMonthly ?? 0) * 12) },
                  { label: "Aguinaldo net, annual", value: formatMXN(result.mxAguinaldoNetAnnual ?? 0) },
                  { label: "Marginal rate (ISR + IMSS)", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/mexico-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm leading-6 text-red-700">
          {error ?? "Enter a valid monthly salary above MXN $0 to see your estimated take-home pay."}
        </p>
      )}
        </div>
      </div>

      {result && (
        <AssumptionsPanel
          datasetVersion={result.datasetVersion}
          verifiedAt={result.verifiedAt}
          taxYear={result.taxYear}
          sources={result.sources}
          assumptions={result.assumptions}
          exclusions={result.exclusions}
          warnings={result.warnings}
          footerNote="This is an estimate based on the rules above, not tax or legal advice and not a guarantee of your actual pay. Your employer's payroll system, collective agreement and benefits can change the result. For an authoritative check, compare against your nómina (payslip) or the SAT's guidance. All amounts are in Mexican pesos (MXN)."
        />
      )}

      <section className="mt-10" aria-label="How the Mexico take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Mexican take-home pay (sueldo neto) is built in seven steps. First, the monthly gross: your salary plus any overtime pay. The ordinary week is 48 hours and the hourly rate is the daily salary ÷ 8 (daily salary = monthly salary ÷ 30). Second, ISR (income tax) withholding (LISR art. 96): the tariff for your pay period, taken from the Anexo 8 of the Resolución Miscelánea Fiscal 2026 — the monthly table (B-V), the quincenal 15-day table (B-IV) or the weekly 7-day table (B-II). Each table is transcribed row-for-row from the SAT&apos;s own PDF: cuota fija + rate × (income − límite inferior). The tables are NOT exact multiples of each other, so a quincenal net is not half the monthly net — a calculator that divides the monthly table by two is wrong.</p>
        <p className="mt-3">Third, the subsidio para el empleo (Decreto DOF 31/12/2025): $535.65 a month from February to December ($536.21 in January), subtracted from the ISR — but only when the month&apos;s ISR-base income is $11,492.66 or less. It is a CLIFF: $1 over the limit loses the whole amount, it is never tapered, never paid in cash, and any part above the ISR is lost. For periods shorter than a month the monthly amount is divided by 30.4 and multiplied by the days of the period (quincenal $264.30, weekly $123.34). In the annual calculation (the ajuste anual, LISR art. 97) the subsidio amounts that corresponded to you in the year are credited against the annual ISR — so the subsidio is not clawed back at year-end, it is the monthly tables that drift a few pesos from the annual table.</p>
        <p className="mt-3">Fourth, IMSS (employee social security): 2.375% of the monthly SBC plus 0.40% of the part of the SBC above 3 UMA. The SBC (salario base de cotización, LSS art. 27) is your daily salary × an integration factor that adds the proportional aguinaldo and prima vacacional — computed from your inputs, never hard-coded (1.0493 at the minimum legal benefits: 15 days aguinaldo, 12 vacation days, 25% prima) — capped at 25 UMA ($2,932.75/day in 2026). The day-count convention is: daily salary = monthly salary ÷ 30; monthly SBC = SBC daily × 30.4. The employer&apos;s IMSS (cuota fija, cesantía scale, riesgos, Infonavit 5%) is shown as an info line only — it is never deducted from your net pay.</p>
        <p className="mt-3">Fifth, the minimum-wage exemption: a worker whose ONLY income in the month is exactly the minimum wage ($9,582.47/month general, $13,409.80/month ZLFN) pays no ISR (LISR art. 96) and no employee IMSS — the employer covers the IMSS share (LSS art. 36). Any overtime, commission or other extra income breaks the exemption. Sixth, overtime (LFT arts. 66/68, as reformed 1 May 2026): the first 9 overtime hours a week are paid double (×2), the next 4 hours triple (×3), and 13 hours a week is a hard stop — hours beyond it are not priced. Sunday work earns the prima dominical (+25%, art. 71); work on a rest day or mandatory holiday earns double pay in addition to the rest-day salary (arts. 73, 75). The old &quot;3 hours a day, 3 times a week&quot; rule ended on 30 April 2026, and the ordinary week falls from 48 to 40 hours in stages to 2030 — this calculator is 2026 only.</p>
        <p className="mt-3">Seventh, the aguinaldo: a minimum of 15 days of salary per year (LFT art. 87), paid before 20 December, proportional if you worked less than a full year. It is exempt from ISR up to 30 UMA ($3,519.30 in 2026); the taxable excess is taxed in the annual view at the art. 152 table — the monthly withholding never includes it. The annual view is therefore 12 monthly nets + the aguinaldo net. One thing to know: the monthly tables and the annual table do not add up exactly, so the annual return (or your employer&apos;s ajuste anual in December) usually shows a small refund or a small amount payable — a few pesos of table drift, not a mistake.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is the aguinaldo?</h3><p>A minimum of 15 days of salary per year, paid before 20 December; exempt from ISR up to 30 UMA ($3,519.30 in 2026).</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the subsidio para el empleo?</h3><p>$535.65 a month (February to December) subtracted from ISR — but only when the month&apos;s ISR-base income is $11,492.66 or less. It is a cliff: $1 over the limit loses the whole amount; it is never tapered and never paid in cash.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How is overtime paid?</h3><p>The first 9 overtime hours a week are paid double (×2), the next 4 triple (×3); 13 hours a week is a hard stop.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the SBC?</h3><p>The salario base de cotización: your daily salary × an integration factor that adds the proportional aguinaldo and prima vacacional, capped at 25 UMA ($2,932.75 a day in 2026).</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why does my annual return show a small refund or amount payable?</h3><p>The monthly tables and the annual table do not add up exactly — a few pesos of table drift, not a mistake.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
