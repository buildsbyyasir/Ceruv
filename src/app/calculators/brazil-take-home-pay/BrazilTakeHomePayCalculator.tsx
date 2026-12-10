"use client";

import { useMemo, useState } from "react";
import { formatBRL, formatPct } from "@/lib/money";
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
  const n = Number(raw.replace(/[R$\s,]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function BrazilTakeHomePayCalculator() {
  const [salary, setSalary] = useState("6000");
  const [dependants, setDependants] = useState("0");
  const [alimony, setAlimony] = useState("0");
  const [otherDeductions, setOtherDeductions] = useState("0");
  const [monthsWorked, setMonthsWorked] = useState("12");
  const [include13th, setInclude13th] = useState<"yes" | "no">("yes");
  const [includeVacation, setIncludeVacation] = useState<"yes" | "no">("yes");
  const [regionalFloor, setRegionalFloor] = useState("");
  const [otMonth, setOtMonth] = useState("1");
  const [otHours, setOtHours] = useState("0");
  const [sundayHours, setSundayHours] = useState("0");
  const [nightOtHours, setNightOtHours] = useState("0");
  const [customOtHours, setCustomOtHours] = useState("0");
  const [customOtMultiplier, setCustomOtMultiplier] = useState("2");

  const monthlySalary = num(salary);
  const otHoursMonthly = num(otHours);
  const sundayHoursMonthly = num(sundayHours);
  const nightOtHoursMonthly = num(nightOtHours);
  const customOtHoursMonthly = num(customOtHours);

  const buildInput = () => ({
    countryCode: "BR" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // Brazil has no filing status for a CLT employee's withholding; the BR adapter ignores this.
    annualGross: monthlySalary * 12,
    frequency: "monthly" as const,
    brDependants: Math.floor(num(dependants)),
    brAlimonyMonthly: num(alimony),
    brOtherDeductionsMonthly: num(otherDeductions),
    brMonthsWorked: Math.min(12, Math.floor(num(monthsWorked, 12))),
    brInclude13th: include13th === "yes",
    brIncludeVacation: includeVacation === "yes",
    brRegionalFloorMonthly: regionalFloor.trim() === "" ? undefined : num(regionalFloor),
    brOtMonth: num(otMonth, 1),
    brOtHoursMonthly: otHoursMonthly,
    brSundayHoursMonthly: sundayHoursMonthly,
    brNightOtHoursMonthly: nightOtHoursMonthly,
    brCustomOtHoursMonthly: customOtHoursMonthly,
    brCustomOtMultiplier: num(customOtMultiplier, 1.5),
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || monthlySalary <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput()), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [monthlySalary, dependants, alimony, otherDeductions, monthsWorked, include13th, includeVacation, regionalFloor, otMonth, otHoursMonthly, sundayHoursMonthly, nightOtHoursMonthly, customOtHoursMonthly, customOtMultiplier]);

  return (
    <CalculatorShell
      title="Brazil take-home pay calculator"
      intro="Enter your monthly gross salary (salário bruto) to see an estimated Brazilian take-home pay (salário líquido) for calendar 2026: progressive INSS to the R$ 8,475.55 ceiling, monthly IRRF with the R$ 607.20 simplified discount or your legal deductions (whichever is larger) and the Lei 15.270/2025 reduction — computed on the gross salary, as Receita Federal's own published examples confirm — FGTS at 8% shown as an employer deposit (never a deduction), the 13th salary (décimo terceiro) with its two instalments, the vacation month (salary + 1/3), and banded overtime (+50%, double on Sundays and holidays, +20% at night). The annual view is 11 monthly nets + the vacation month + the 13th — never '12 × monthly', which understates CLT pay."
      breadcrumb="Brazil · Take-home pay · Calendar 2026"
      related={[
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/spain-take-home-pay", name: "Spain take-home pay calculator" },
        { href: "/calculators/japan-take-home-pay", name: "Japan take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Monthly gross salary — salário bruto (R$)" htmlFor="salary" hint="Your monthly gross salary before any deductions (the salary on your holerite/contracheque). CLT pay is monthly (art. 459: pay by the 5th working day of the following month). The national minimum wage is R$ 1,621.00/month in 2026 (Decreto nº 12.797/2025) — some states have higher regional floors (pisos regionais).">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Dependants (dependentes)" htmlFor="dependants" hint="R$ 189.59/month off the IRRF base per dependant — part of the legal deductions. The calculator takes the larger of the legal deductions (INSS + dependants + alimony) or the R$ 607.20 simplified discount (desconto simplificado) — never both.">
            <input id="dependants" inputMode="decimal" value={dependants} onChange={(e) => setDependants(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Court-ordered alimony — pensão alimentícia (R$/month)" htmlFor="alimony" hint="Court-ordered alimony is part of the legal deductions from the IRRF base (in addition to INSS and dependants).">
            <input id="alimony" inputMode="decimal" value={alimony} onChange={(e) => setAlimony(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Other deductions (R$/month)" htmlFor="otherdeductions" hint="Vale-transporte (up to 6% of gross), vale-refeição/alimentação, health plan and similar contract-specific items. These are deducted from your net pay — they are NOT statutory IRRF deductions, so they never reduce the tax base.">
            <input id="otherdeductions" inputMode="decimal" value={otherDeductions} onChange={(e) => setOtherDeductions(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Months worked this year (for the 13th salary)" htmlFor="monthsworked" hint="The 13th salary is 1/12 of the December remuneration per month worked (a month counts if ≥15 days were worked). 12 = the full 13th; 6 = half. The annual view still assumes the current monthly salary for the whole year.">
            <input id="monthsworked" inputMode="decimal" value={monthsWorked} onChange={(e) => setMonthsWorked(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Regional floor (piso regional, R$/month) — optional" htmlFor="regionalfloor" hint="Some states set higher regional floors than the national R$ 1,621. No verified regional floor is hard-coded — enter your state's floor and the calculator warns if your salary is below it. Leave blank to check only the national floor.">
            <input id="regionalfloor" inputMode="decimal" value={regionalFloor} onChange={(e) => setRegionalFloor(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Include the 13th salary in the annual view?" htmlFor="include13th" hint="The 13th (décimo terceiro) is a full extra monthly salary for a full year worked: 1st instalment 50% of the gross with no deductions (by 30 Nov), 2nd instalment the remainder less INSS + IRRF (by 20 Dec — Fri 18 Dec in 2026, as the 20th is a Sunday).">
            <select id="include13th" value={include13th} onChange={(e) => setInclude13th(e.target.value as "yes" | "no")} className={selectClass}>
              <option value="yes">Yes — annual view = 11 months + vacation + 13th</option>
              <option value="no">No — annual view is 12 monthly nets only</option>
            </select>
          </Field>
          <Field label="Include the vacation month in the annual view?" htmlFor="includevacation" hint="After 12 months you get 30 days of vacation plus a 1/3 salary bonus (Constitution art. 7º, XVII). The vacation month pays salary + 1/3, taxed in its own month, and replaces one regular month in the annual view.">
            <select id="includevacation" value={includeVacation} onChange={(e) => setIncludeVacation(e.target.value as "yes" | "no")} className={selectClass}>
              <option value="yes">Yes — vacation month (salary + 1/3) included</option>
              <option value="no">No — annual view is 12 monthly nets only</option>
            </select>
          </Field>
          <Field label="Month the overtime is worked in" htmlFor="otmonth" hint="Sets the hourly divisor: 220 for January–November 2026 (44 h week), 210 for December 2026 — EC 141/2026 cuts the maximum week to 42 hours from 16 December 2026 (Decreto 13.173/2026), so December overtime is priced at 210 for the whole month, an approximation for the first half of December.">
            <select id="otmonth" value={otMonth} onChange={(e) => setOtMonth(e.target.value)} className={selectClass}>
              {MONTHS.map((m, i) => <option key={m} value={String(i + 1)}>{m} 2026{ i === 11 ? " — divisor 210 (42 h week from 16 Dec)" : " — divisor 220 (44 h week)"}</option>)}
            </select>
          </Field>
          <Field label="Overtime hours per month (+50%)" htmlFor="othours" hint="Hours beyond the normal working day, at the +50% constitutional minimum (Constitution art. 7º, XVI; CLT art. 59, §1º). Cap: max 2 extra hours/day (CLT art. 59). Hourly rate = monthly salary ÷ 220 (÷ 210 in December 2026).">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Sunday / holiday hours per month (double, ×2)" htmlFor="sundayhours" hint="Hours worked on Sundays or holidays without compensatory time off — paid double (Lei 605/1949, art. 9º; TST Súmula 146). If you get the day off in lieu instead, it is not paid as overtime.">
            <input id="sundayhours" inputMode="decimal" value={sundayHours} onChange={(e) => setSundayHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Night overtime hours per month (×1.7)" htmlFor="nightothours" hint="Overtime worked at night (22:00–05:00) — the +20% night premium (CLT art. 73) stacks on the +50% overtime premium, so night overtime is ×1.7. The night hour counts as 52 min 30 s — the engine charges +20% on the hour worked, it does not convert night hours to 52.5-minute hours.">
            <input id="nightothours" inputMode="decimal" value={nightOtHours} onChange={(e) => setNightOtHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Hours at a custom multiplier (collective agreement)" htmlFor="customothours" hint="Hours paid at a higher percentage set by your collective agreement (convenção/acordo coletivo) — many agreements pay more than the +50% legal minimum. Enter the hours here and the multiplier in the next box.">
            <input id="customothours" inputMode="decimal" value={customOtHours} onChange={(e) => setCustomOtHours(e.target.value)} className={inputClass} />
          </Field>
          {num(customOtHours) > 0 && (
            <Field label="Custom overtime multiplier (×)" htmlFor="customotmultiplier" hint="The multiplier from your collective agreement — e.g. 2 for double time, 1.75 for +75%. Must be at least 1.0 (the ordinary rate).">
              <input id="customotmultiplier" inputMode="decimal" value={customOtMultiplier} onChange={(e) => setCustomOtMultiplier(e.target.value)} className={inputClass} />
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
              <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Per month</span>
            </div>
            <div className="mt-4">
              <GradientBanner
                label="Estimated take-home pay (salário líquido) · per month · calendar 2026 · CLT"
                value={formatBRL(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatBRL(result.netAnnual) }}
                stats={[
                  { label: "Gross per month", value: formatBRL(result.grossPerPeriod) },
                  { label: "INSS, annual", value: formatBRL(result.brInssAnnual ?? 0) },
                  { label: "Marginal IRRF rate", value: formatPct(result.marginalRate) },
                  { label: "IRRF, annual", value: formatBRL(result.brIrrfAnnual ?? 0) },
                ]}
                footnote={
                  <>
                    IRRF {formatBRL(result.brIrrfAnnual ?? 0)}/yr (after Lei 15.270 reduction {formatBRL(result.brIrrfReductionAnnual ?? 0)}/yr) · FGTS {formatBRL(result.brFgtsAnnual ?? 0)}/yr — employer deposit, never deducted · 13th net {formatBRL(result.brThirteenthNetAnnual ?? 0)}/yr (1st instalment {formatBRL(result.brThirteenthFirstInstalment ?? 0)}, 2nd {formatBRL(result.brThirteenthSecondInstalment ?? 0)}) · Vacation month net {formatBRL(result.brVacationNetAnnual ?? 0)}
                    {(result.brOtPayAnnual ?? 0) > 0 ? ` · Overtime pay ${formatBRL(result.brOtPayAnnual ?? 0)}/yr (hourly ${formatBRL((result.brMonthlySalary ?? 0) / (result.brDivisor ?? 220))}, divisor ${result.brDivisor ?? 220})` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel="month" format={formatBRL} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Brazil Take-Home Pay Calculator"
                filename="ceruv-brazil-take-home-pay-result"
                lines={[
                  { label: "Monthly gross salary (BRL)", value: formatBRL(num(salary)) },
                  { label: "Gross per month", value: formatBRL(result.grossPerPeriod) },
                  { label: "Net per month", value: formatBRL(result.netPerPeriod) },
                  { label: "Net, annual", value: formatBRL(result.netAnnual) },
                  { label: "INSS, annual", value: formatBRL(result.brInssAnnual ?? 0) },
                  { label: "IRRF, annual", value: formatBRL(result.brIrrfAnnual ?? 0) },
                  { label: "FGTS (employer), annual", value: formatBRL(result.brFgtsAnnual ?? 0) },
                  { label: "13th salary net, annual", value: formatBRL(result.brThirteenthNetAnnual ?? 0) },
                  { label: "Marginal IRRF rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/brazil-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm leading-6 text-red-700">
          {error ?? "Enter a valid monthly salary above R$ 0 to see your estimated take-home pay."}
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
          footerNote="This is an estimate based on the rules above, not tax or legal advice and not a guarantee of your actual pay. Your employer's payroll system, collective agreement and benefits can change the result. For an authoritative check, compare against your holerite (payslip) or Receita Federal's guidance."
        />
      )}

      <section className="mt-10" aria-label="How the Brazil take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Brazilian take-home pay (salário líquido) is built in seven steps. First, the monthly gross: your salary plus any overtime pay. The hourly rate is the monthly salary ÷ 220 for a 44-hour week (÷ 210 in December 2026 — see below); overtime pays at least +50% on the normal rate (Constitution art. 7º, XVI), Sundays and holidays worked without time off in lieu pay double, night work (22:00–05:00) adds +20%, stacking so night overtime is ×1.7, and your collective agreement may set a higher percentage. Habitual overtime also earns a DSR reflex (descanso semanal remunerado): overtime ÷ working days × Sundays and holidays in the month — an estimate, because the exact DSR depends on the month&apos;s calendar.</p>
        <p className="mt-3">Second, INSS (employee social security), progressive by bracket on the monthly gross: 7.5% to R$ 1,621.00, 9% to R$ 2,902.84, 12% to R$ 4,354.27, 14% to the R$ 8,475.55 ceiling — a maximum of R$ 988.09 a month. Each rate applies only to the slice in that band (the official &quot;parcela a deduzir&quot; shortcut gives the same figures). The 13th salary&apos;s INSS is calculated separately on the 13th, not added to December&apos;s salary for banding. Third, IRRF (income tax withheld at source): the base is the gross minus the larger of the legal deductions (INSS + R$ 189.59 per dependant + court-ordered alimony) or the R$ 607.20 simplified discount — never both. The tax is base × rate − parcela a deduzir (7.5% above R$ 2,428.80, 15%, 22.5%, 27.5% above R$ 4,664.68). Fourth, the Lei 15.270/2025 reduction, applied after the table: the tax is zeroed up to a gross of R$ 5,000 a month, then the reduction falls linearly — R$ 978,62 − 0,133145 × gross — to zero at R$ 7,350.</p>
        <p className="mt-3">The reduction is the trap most calculators get wrong, so it is worth stating plainly: it is computed on the GROSS SALARY, not on the post-deduction tax base. Receita Federal&apos;s own published examples prove it — Example 4 (R$ 6,000 salary) computes the reduction as 978,62 − 0,133145 × R$ 6.000,00 = R$ 179,75 even though the tax base in that example is R$ 5.350,40, and Example 5 states the table uses the salary value, &quot;e não o da base de cálculo&quot;. Using the base instead would give R$ 299,68 on a R$ 6,000 salary — R$ 119,93 too much reduction. Fifth, FGTS: 8% of gross, deposited by the EMPLOYER in your linked FGTS account — it is never deducted from your net pay, and any calculator that subtracts it is wrong.</p>
        <p className="mt-3">Sixth, the 13th salary (décimo terceiro): one extra monthly salary for a full year worked (1/12 per month worked, a month counting if ≥15 days were worked). The first instalment — 50% of the gross, with no deductions — is paid by 30 November; the second instalment, the remainder less INSS and IRRF calculated separately on the full 13th, is paid by 20 December (in 2026 the 20th is a Sunday, so Friday 18 December). Seventh, the vacation month: after 12 months you get 30 days of vacation plus a 1/3 salary bonus, taxed in its own month. The annual view is therefore 11 monthly nets + the vacation-month net + the 13th net — a &quot;12 × monthly&quot; annual figure understates CLT pay by a full month plus a third, and this calculator never presents it as the annual figure.</p>
        <p className="mt-3">One 2026 change to know about: Emenda Constitucional 141/2026, regulated by Decreto 13.173/2026, cuts the maximum working week from 44 to 42 hours from 16 December 2026 (and to 40 hours from 16 December 2027), without any salary reduction — so the hourly divisor moves from 220 to 210 (and later 200), which makes overtime more expensive. This calculator is date-aware: overtime in January–November 2026 uses divisor 220, December 2026 uses 210, with a warning that the 42-hour rule applies only from 16 December, so December overtime priced at 210 for the whole month is an approximation. The Supreme Court&apos;s liminar (12 November 2026) transition rule is not modelled, and its Plenary had not confirmed the liminar when this was written.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is INSS?</h3><p>Progressive social security: 7.5% / 9% / 12% / 14% up to the R$ 8,475.55 ceiling.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is FGTS?</h3><p>8% of your gross salary deposited by your employer into your FGTS account — never deducted from your pay.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the 13th salary?</h3><p>An extra month&apos;s pay in two instalments (November and December); the second instalment is taxed.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How is overtime paid?</h3><p>At least +50% on the normal rate; double on Sundays and holidays; +20% at night.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
