"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { NL_AOW_STATUS_LABELS, type NlAowStatus } from "@/lib/tax/nl-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "four-weekly", "weekly"];
const AOW_STATUSES: NlAowStatus[] = ["below", "at-aow", "born-before-1946", "transition"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function NetherlandsTakeHomePayCalculator() {
  const [salary, setSalary] = useState("60000");
  const [salaryBasis, setSalaryBasis] = useState<"annual" | "monthly">("annual");
  const [vakantiegeldIncluded, setVakantiegeldIncluded] = useState(true);
  const [thirteenthMonth, setThirteenthMonth] = useState(false);
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [aowStatus, setAowStatus] = useState<NlAowStatus>("below");
  const [pension, setPension] = useState("0");
  const [ruling30, setRuling30] = useState(false);
  const [under30Masters, setUnder30Masters] = useState(false);
  const [otHours, setOtHours] = useState("0");
  const [otRate, setOtRate] = useState("20");
  const [otMultiplier, setOtMultiplier] = useState("100");

  const pensionAnnual = num(pension);
  const otHoursWeekly = num(otHours);
  const otHourlyRate = num(otRate);
  const otMultiplierValue = num(otMultiplier, 100) / 100;

  const annualGross = useMemo(() => {
    const s = num(salary);
    if (salaryBasis === "annual") return s;
    return s * (thirteenthMonth ? 13 : 12);
  }, [salary, salaryBasis, thirteenthMonth]);

  const buildInput = (frequency: Frequency) => ({
    countryCode: "NL" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // The Netherlands has no filing status; the NL adapter ignores this.
    annualGross,
    frequency,
    nlAowStatus: aowStatus,
    nlVakantiegeldIncluded: vakantiegeldIncluded,
    nlPensionAnnual: pensionAnnual,
    nlRuling30: ruling30,
    nlRuling30Under30Masters: under30Masters,
    nlOtHoursWeekly: otHoursWeekly,
    nlOtHourlyRate: otHourlyRate,
    nlOtMultiplier: otMultiplierValue,
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput(freq)), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualGross, freq, aowStatus, vakantiegeldIncluded, pensionAnnual, ruling30, under30Masters, otHoursWeekly, otHourlyRate, otMultiplierValue]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck(buildInput(f));
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [result, annualGross, aowStatus, vakantiegeldIncluded, pensionAnnual, ruling30, under30Masters, otHoursWeekly, otHourlyRate, otMultiplierValue]);

  return (
    <CalculatorShell
      title="Netherlands take-home pay calculator"
      intro="Enter your salary and answer one question every Dutch calculator has to ask — does your salary include vakantiegeld (holiday allowance, 8%) or not? — to see an estimated take-home pay (netto salaris) for 2026: Box 1 tax (35.75% / 37.56% / 49.50%) with the algemene heffingskorting and arbeidskorting, the optional 30% ruling, and your pension contribution, line by line."
      breadcrumb="Netherlands · Take-home pay · 2026"
      related={[
        { href: "/calculators/germany-take-home-pay", name: "Germany take-home pay calculator" },
        { href: "/calculators/france-take-home-pay", name: "France take-home pay calculator" },
        { href: "/calculators/uk-take-home-pay", name: "UK take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Salary — bruto (EUR)" htmlFor="salary" hint="The salary your employer quotes. Enter it annually, or monthly and let the calculator annualise it.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Salary entered as" htmlFor="salarybasis">
            <select id="salarybasis" value={salaryBasis} onChange={(e) => setSalaryBasis(e.target.value as "annual" | "monthly")} className={selectClass}>
              <option value="annual">Annual salary</option>
              <option value="monthly">Monthly salary</option>
            </select>
          </Field>
          <Field label="Vakantiegeld (holiday allowance, 8%) — included or not?" htmlFor="vakantiegeld" hint="This is the question that changes the answer. Dutch offers quote annual gross either INCLUDING vakantiegeld (the 8% is already inside the figure) or EXCLUDING it (the 8% comes on top). If your €60,000 excludes it, your taxable wage is €64,800 — a €4,800 difference. Most contracts pay 8% on the full salary; the statutory minimum only guarantees 8% up to three times the minimum wage (€7,011/month from 1 July 2026).">
            <select id="vakantiegeld" value={vakantiegeldIncluded ? "included" : "excluded"} onChange={(e) => setVakantiegeldIncluded(e.target.value === "included")} className={selectClass}>
              <option value="included">Salary INCLUDES vakantiegeld (8% is inside it)</option>
              <option value="excluded">Salary EXCLUDES vakantiegeld (8% comes on top)</option>
            </select>
          </Field>
          {salaryBasis === "monthly" && (
            <Field label="13th month (dertiende maand)" htmlFor="thirteenth" hint="Not statutory — only if your contract, collective agreement or company practice provides it. If it applies, your annual salary is the monthly salary × 13, not × 12.">
              <label className="flex items-center gap-2 py-3 text-sm font-semibold">
                <input id="thirteenth" type="checkbox" checked={thirteenthMonth} onChange={(e) => setThirteenthMonth(e.target.checked)} className="h-4 w-4" />
                I receive a 13th month
              </label>
            </Field>
          )}
          <Field label="Pay frequency" htmlFor="freq" hint="Dutch pay is monthly as standard (also 4-weekly). Monthly figures are the annual amounts divided by 12 — an average, because the vakantiegeld arrives as a lump sum in May/June; your regular monthly pay is lower.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="AOW age (state pension age)" htmlFor="aow" hint="Below AOW age, bracket 1 is 35.75% (income tax 8.10% + national insurance 27.65%). At AOW age all year it is 17.85% — no AOW premium. Born before 1 January 1946, bracket 1 runs to €41,123. Reaching AOW age DURING 2026 is not supported: the first-bracket rate is month-dependent and was not verified, so the calculator refuses it rather than guessing.">
            <select id="aow" value={aowStatus} onChange={(e) => setAowStatus(e.target.value as NlAowStatus)} className={selectClass}>
              {AOW_STATUSES.map((s) => <option key={s} value={s}>{NL_AOW_STATUS_LABELS[s]}</option>)}
            </select>
          </Field>
          <Field label="Pension contribution — employee, per year (EUR)" htmlFor="pension" hint="Your occupational pension contribution, deducted from gross pay before Box 1 tax. Scheme-specific — enter the amount from your payslip or contract. Never a default %: there is no statutory employee rate in the Netherlands. €0 means no pension.">
            <input id="pension" inputMode="decimal" value={pension} onChange={(e) => setPension(e.target.value)} className={inputClass} />
          </Field>
          <Field label="30% ruling" htmlFor="ruling" hint="For employees recruited from abroad: up to 30% of the wage is tax-free as extraterritorial-costs reimbursement (max €78,600), but only if the taxable wage excluding the reimbursement is more than €48,013 — or €36,497 if you are under 30 with a Dutch/equivalent master's degree. Decision lasts max 5 years; your employer must apply to the Belastingdienst. Off by default.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="ruling" type="checkbox" checked={ruling30} onChange={(e) => setRuling30(e.target.checked)} className="h-4 w-4" />
              The 30% ruling applies to me
            </label>
          </Field>
          {ruling30 && (
            <Field label="Under 30 with a masters degree?" htmlFor="under30" hint="The salary threshold is €36,497 instead of €48,013 for employees under 30 with a Dutch or equivalent masters degree.">
              <label className="flex items-center gap-2 py-3 text-sm font-semibold">
                <input id="under30" type="checkbox" checked={under30Masters} onChange={(e) => setUnder30Masters(e.target.checked)} className="h-4 w-4" />
                Under 30 with a Dutch/equivalent masters degree
              </label>
            </Field>
          )}
          <Field label="Overtime hours per week" htmlFor="othours" hint="Hours above your contract week. There is NO statutory overtime premium in the Netherlands — any premium comes from your contract or CAO (commonly 125–150%, or time off in lieu). Enter the multiplier below; 100% means the hour is paid at the ordinary rate.">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          {otHoursWeekly > 0 && (
            <>
              <Field label="Ordinary gross hourly rate (EUR)" htmlFor="otrate" hint="The rate your overtime is calculated from.">
                <input id="otrate" inputMode="decimal" value={otRate} onChange={(e) => setOtRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime multiplier (% of ordinary rate)" htmlFor="otmult" hint="100% = no premium (the legal default). 125% and 150% are the common CAO rates. Time off in lieu (tijd voor tijd) is not pay — leave the hours out if you take time off instead.">
                <input id="otmult" inputMode="decimal" value={otMultiplier} onChange={(e) => setOtMultiplier(e.target.value)} className={inputClass} />
              </Field>
            </>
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
                label={`Estimated take-home pay (netto salaris) · per ${FREQUENCY_LABELS[freq].toLowerCase()} · average (annual ÷ ${result.periodsPerYear})`}
                value={formatEUR(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatEUR(result.netAnnual) }}
                stats={[
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "Box 1 tax, annual", value: formatEUR(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Vakantiegeld, annual", value: formatEUR(result.nlVakantiegeldAnnual ?? 0) },
                ]}
                footnote={
                  <>
                    Calendar year 2026 · Taxable wage {formatEUR(result.nlTaxableWage ?? 0)} · Vakantiegeld {formatEUR(result.nlVakantiegeldAnnual ?? 0)}/yr ({vakantiegeldIncluded ? "inside the salary" : "on top of the salary"}) · Algemene heffingskorting {formatEUR(result.nlAlgemeneAnnual ?? 0)} · Arbeidskorting {formatEUR(result.nlArbeidskortingAnnual ?? 0)}
                    {result.nlRuling30TaxFreeAnnual ? ` · 30% ruling tax-free ${formatEUR(result.nlRuling30TaxFreeAnnual)}` : ""}
                    {result.nlPensionAnnual ? ` · Pension ${formatEUR(result.nlPensionAnnual)}/yr` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Netherlands Take-Home Pay Calculator"
                filename="ceruv-netherlands-take-home-pay-result"
                lines={[
                  { label: "Annual gross salary (EUR)", value: formatEUR(num(salary)) },
                  { label: "Vakantiegeld (8%)", value: vakantiegeldIncluded ? "Included in the salary" : "On top of the salary" },
                  { label: "30% ruling", value: result.nlRuling30TaxFreeAnnual ? "Yes" : "No" },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "Net per payday", value: formatEUR(result.netPerPeriod) },
                  { label: "Net, annual", value: formatEUR(result.netAnnual) },
                  { label: "Box 1 tax, annual", value: formatEUR(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/netherlands-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm leading-6 text-red-700">
          {error ?? "Enter a valid salary above €0 to see your estimated take-home pay."}
        </p>
      )}
        </div>
      </div>

      {result && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">Monthly figures are the annual amounts divided by 12 — an average. Your regular monthly pay is lower, because the vakantiegeld (8%) arrives as a lump sum, usually in May/June. The loonheffing your employer withholds each payday uses the payroll tables and can differ by a few euros over the year; the annual return reconciles it.</p>
          <FrequencyTable rows={freqRows} format={formatEUR} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, pension scheme, CAO and benefits can change the result. For an authoritative check, compare against your payslip (loonstrookje) or the Belastingdienst payroll tax tables."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Netherlands take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Dutch take-home pay is built in four steps. First, the taxable wage: your gross cash pay — salary, vakantiegeld (8%), a 13th month or bonus if you have one, and overtime pay — minus your employee pension contribution. Pension is scheme-specific, so it is always your input, never a default percentage. With the 30% ruling, 30% of the wage (capped at €78,600) is tax-free as extraterritorial-costs reimbursement, and the rest is taxable — but only if the taxable wage excluding the reimbursement is more than €48,013 (€36,497 if you are under 30 with a Dutch or equivalent master&apos;s degree).</p>
        <p className="mt-3">Second, Box 1 (werk en woning): 35.75% to €38,883, 37.56% to €78,426, 49.50% above. Bracket 1 is income tax (8.10%) plus national insurance (27.65% — AOW 17.90%, Anw 0.10%, Wlz 9.65%); brackets 2 and 3 are income tax only, because the national-insurance cap is reached at €38,883. At AOW age all year, bracket 1 is 17.85% — no AOW premium. Third, the heffingskortingen (tax credits) come off the tax bill: the algemene heffingskorting (max €3,115, phasing out 6.398% above €29,736, gone at €78,426) and the arbeidskorting (max €5,685 at €45,592, phasing out 6.510% above it, gone at €132,920). Credits never take the tax below €0. The phase-outs are why the marginal rate at €60,000 is about 50.5% — 37.56% Box 1 plus 6.398% plus 6.510% — not 37.56%.</p>
        <p className="mt-3">Fourth, what is NOT deducted. The employer pays the Zvw health-insurance levy (werkgeversheffing, 6.10% up to €79,409 a year) and the UWV schemes (WW, WIA, ZW) — none of them come out of your net. The 4.85% Zvw withholding you may see in the Belastingdienst tables applies to specific non-regular-employee categories, not to a regular employee&apos;s payslip, so it is not deducted here. Your own health-insurance premium is paid directly to your insurer and is not a payroll item either. And the monthly figure is an average: the loonheffing your employer withholds each payday follows the payroll tables, one-off payments like vakantiegeld are withheld at the special rate (bijzonder tarief), and the annual return reconciles the difference — the monthly withholding is not your final tax.</p>
        <p className="mt-3">Two Dutch traps this calculator handles explicitly. The vakantiegeld question: a €60,000 salary that excludes vakantiegeld is really €64,800 of taxable pay, and the net is €33,064.55 a year at €36,000 excluding it versus €31,342.25 at €36,000 including it — the same number means two different salaries, so the calculator asks every time. And overtime: Dutch law sets no premium at all. Every hour must be paid at least at minimum wage, and any premium — commonly 125% or 150% in a CAO, or time off in lieu — comes from your contract or CAO, so the multiplier is your input and defaults to 100%.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is Box 1 tax?</h3><p>Box 1 taxes your income from work and your home: 35.75% up to €38,997, 37.56% to €80,000, 49.50% above (2026).</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is vakantiegeld?</h3><p>Holiday allowance of 8% of your gross salary, usually paid as a lump sum in May/June.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What are the heffingskortingen?</h3><p>The algemene heffingskorting (general tax credit) and arbeidskorting (employed person&apos;s tax credit), deducted from your tax bill.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the 30% ruling?</h3><p>Skilled migrants can receive 30% of their salary tax-free for 5 years.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
