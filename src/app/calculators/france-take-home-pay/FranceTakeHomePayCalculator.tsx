"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { FR_HOUSEHOLD_LABELS, smicMonthlyBrut, type FrHousehold } from "@/lib/tax/fr-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, primaryButtonClass, scrollToResults, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "weekly"];
const HOUSEHOLDS: FrHousehold[] = ["single", "single-parent", "couple"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function FranceTakeHomePayCalculator() {
  const [salary, setSalary] = useState("45000");
  const [salaryBasis, setSalaryBasis] = useState<"annual" | "monthly">("annual");
  const [thirteenthMonth, setThirteenthMonth] = useState(false);
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [household, setHousehold] = useState<FrHousehold>("single");
  const [children, setChildren] = useState("0");
  const [cadre, setCadre] = useState(false);
  const [pasMode, setPasMode] = useState<"personnalise" | "neutre">("personnalise");
  const [month, setMonth] = useState(1);
  const [otHours, setOtHours] = useState("0");
  const [otRate, setOtRate] = useState("20");

  const childrenCount = num(children);
  const otHoursWeekly = num(otHours);
  const otHourlyRate = num(otRate);

  const annualGross = useMemo(() => {
    const s = num(salary);
    if (salaryBasis === "annual") return s;
    return s * (thirteenthMonth ? 13 : 12);
  }, [salary, salaryBasis, thirteenthMonth]);

  const buildInput = (frequency: Frequency) => ({
    countryCode: "FR" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // France has no filing status; the FR adapter ignores this.
    annualGross,
    frequency,
    frHousehold: household,
    frChildren: childrenCount,
    frCadre: cadre,
    frPasMode: pasMode,
    frMonth: month,
    frOtHoursWeekly: otHoursWeekly,
    frOtHourlyRate: otHourlyRate,
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput(freq)), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualGross, freq, household, childrenCount, cadre, pasMode, month, otHoursWeekly, otHourlyRate]);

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
  }, [result, annualGross, household, childrenCount, cadre, pasMode, month, otHoursWeekly, otHourlyRate]);

  const useSmic = () => {
    setSalaryBasis("monthly");
    setThirteenthMonth(false);
    setSalary(String(smicMonthlyBrut(month)));
  };

  return (
    <CalculatorShell
      title="France take-home pay calculator"
      intro="Enter your salary and household to see an estimated take-home pay (salaire net après impôt) for 2026 — the barème 2026 with quotient familial, plafonnement and décote, employee social contributions (vieillesse, retraite complémentaire Agirc-Arrco, CSG/CRDS) and the prélèvement à la source, line by line."
      breadcrumb="France · Take-home pay · 2026"
      related={[
        { href: "/calculators/germany-take-home-pay", name: "Germany take-home pay calculator" },
        { href: "/calculators/uk-take-home-pay", name: "UK take-home pay calculator" },
        { href: "/calculators/ireland-take-home-pay", name: "Ireland take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Salary — brut (EUR)" htmlFor="salary" hint="The salary your employer quotes. Enter it annually, or monthly and let the calculator annualise it.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Salary entered as" htmlFor="salarybasis">
            <select id="salarybasis" value={salaryBasis} onChange={(e) => setSalaryBasis(e.target.value as "annual" | "monthly")} className={selectClass}>
              <option value="annual">Annual salary</option>
              <option value="monthly">Monthly salary</option>
            </select>
          </Field>
          {salaryBasis === "monthly" && (
            <Field label="13th month (13e mois)" htmlFor="thirteenth" hint="Not statutory — only if your contract, collective agreement or employer commitment provides it. If it applies, your annual salary is the monthly salary × 13, not × 12.">
              <label className="flex items-center gap-2 py-3 text-sm font-semibold">
                <input id="thirteenth" type="checkbox" checked={thirteenthMonth} onChange={(e) => setThirteenthMonth(e.target.checked)} className="h-4 w-4" />
                I receive a 13th month
              </label>
            </Field>
          )}
          <Field label="Pay frequency" htmlFor="freq" hint="French pay is monthly as standard. Weekly figures are the annual amounts divided by 52.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Household (foyer fiscal)" htmlFor="household" hint="Single: 1 part. Single parent (parent isolé): 1 part + 0.5 for living alone with a child. Married / PACS couple, joint taxation: 2 parts. Children add +0.5 part for each of the first two, +1 part from the third.">
            <select id="household" value={household} onChange={(e) => setHousehold(e.target.value as FrHousehold)} className={selectClass}>
              {HOUSEHOLDS.map((h) => <option key={h} value={h}>{FR_HOUSEHOLD_LABELS[h]}</option>)}
            </select>
          </Field>
          {household !== "single" && (
            <Field label="Children in the household" htmlFor="children" hint="The advantage of the extra parts is capped (plafonnement): €1,807 per demi-part — €4,262 for a single parent's first child.">
              <input id="children" inputMode="numeric" value={children} onChange={(e) => setChildren(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Cadre / non-cadre" htmlFor="cadre" hint="Cadres pay APEC (0.024% up to €16,020/month). Everyone else is non-cadre — the Agirc-Arrco, CEG and CET rates are the same.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="cadre" type="checkbox" checked={cadre} onChange={(e) => setCadre(e.target.checked)} className="h-4 w-4" />
              I am a cadre (executive)
            </label>
          </Field>
          <Field label="Prélèvement à la source (PAS)" htmlFor="pas" hint="Taux personnalisé: your household rate from the last tax return, about the annual IR ÷ 12. Taux neutre: the default grid applied to your monthly net imposable — the annual IR is the same either way; only the timing changes.">
            <select id="pas" value={pasMode} onChange={(e) => setPasMode(e.target.value as "personnalise" | "neutre")} className={selectClass}>
              <option value="personnalise">Taux personnalisé (household rate)</option>
              <option value="neutre">Taux neutre (default grid)</option>
            </select>
          </Field>
          <Field label="Month the salary applies to" htmlFor="month" hint="The SMIC changed three times in 2026 (Jan–May €1,823.03/mo, Jun–Nov €1,867.02/mo, Dec €1,897.35/mo) and the taux neutre grid applies from 1 May 2026. Pick the month so the right period is used.">
            <select id="month" value={month} onChange={(e) => setMonth(Number(e.target.value))} className={selectClass}>
              {MONTHS.map((m, i) => <option key={m} value={i + 1}>{m} 2026</option>)}
            </select>
          </Field>
          <Field label="SMIC preset" htmlFor="smic" hint="Sets the monthly salary to the SMIC brut for the month above (35-hour week).">
            <button id="smic" type="button" onClick={useSmic} className="mt-1 rounded-full border border-[#4f46e5] bg-[#e4e9fd] px-4 py-2 text-sm font-bold text-[#4f46e5]">
              Use the SMIC for {MONTHS[month - 1]} — €{smicMonthlyBrut(month).toLocaleString("fr-FR")}/mo brut
            </button>
          </Field>
          <Field label="Overtime hours per week (above 35 h)" htmlFor="othours" hint="Legal week 35 h. The first 8 overtime hours (36th–43rd) are paid +25%, from the 44th +50% (no collective agreement). There is no flat 1.5× in France. Overtime pay is exempt from income tax up to €7,500 a year.">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          {otHoursWeekly > 0 && (
            <Field label="Ordinary gross hourly rate (EUR)" htmlFor="otrate" hint="The rate your overtime is calculated from.">
              <input id="otrate" inputMode="decimal" value={otRate} onChange={(e) => setOtRate(e.target.value)} className={inputClass} />
            </Field>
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
                label={`Estimated take-home pay (net après impôt) · per ${FREQUENCY_LABELS[freq].toLowerCase()} · ${pasMode === "neutre" ? "taux neutre" : "taux personnalisé"}`}
                value={formatEUR(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatEUR(result.netAnnual) }}
                stats={[
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "Income tax (IR), annual", value: formatEUR(result.frIrAnnual ?? 0) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Parts (quotient familial)", value: `${result.frParts} part${result.frParts !== 1 ? "s" : ""}` },
                ]}
                footnote={
                  <>
                    Calendar year 2026 · {result.frParts} part{result.frParts !== 1 ? "s" : ""} · RNI {formatEUR(result.frRniAnnual ?? 0)} · PAS personnalisé {formatEUR(result.frPasPersonnaliseMonthly ?? 0)}/mo · PAS taux neutre {formatEUR(result.frPasNeutreMonthly ?? 0)}/mo
                    {result.frQfCapped ? " · Quotient familial capped (plafonnement) — see the warning below." : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="France Take-Home Pay Calculator"
                filename="ceruv-france-take-home-pay-result"
                lines={[
                  { label: "Annual gross salary (EUR)", value: formatEUR(num(salary)) },
                  { label: "Household (foyer fiscal)", value: FR_HOUSEHOLD_LABELS[household] },
                  { label: "Children in the household", value: children },
                  { label: "13th month", value: thirteenthMonth ? "Yes" : "No" },
                  { label: "Overtime hours per week", value: otHours },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Gross per period", value: formatEUR(result.grossPerPeriod) },
                  { label: "Net per period", value: formatEUR(result.netPerPeriod) },
                  { label: "Net, annual", value: formatEUR(result.netAnnual) },
                  { label: "Income tax (IR), annual", value: formatEUR(result.frIrAnnual ?? 0) },
                  { label: "Parts (quotient familial)", value: `${result.frParts} part${result.frParts !== 1 ? "s" : ""}` },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/france-take-home-pay"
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
          <p className="mt-1 text-sm text-[#4b5563]">Monthly figures are the annual amounts divided by 12 — a payroll run computes the monthly PAS from the monthly net imposable, so a payslip can differ by a few euros over the year.</p>
          <FrequencyTable rows={freqRows} format={formatEUR} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, benefits and household situation can change the result. For an authoritative check, compare against your payslip or use the official impots.gouv.fr simulator."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the France take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">French take-home pay is built in five steps. First, employee social contributions come off the monthly brut: old-age pension (vieillesse) 6.90% up to one monthly social-security ceiling (PMSS, €4,005 in 2026) plus 0.40% on the whole salary; supplementary pension (retraite complémentaire Agirc-Arrco) 3.15% up to 1 PMSS and 8.64% from 1 to 8 PMSS, plus the CEG balance contribution (0.86% / 1.08%) and the CET technical balance (0.14% above 1 PMSS); cadres also pay APEC (0.024% up to €16,020 a month). Then the CSG (9.2%) and CRDS (0.5%) are charged on 98.25% of the brut (up to €192,240 a year). Employee health and unemployment contributions are 0% — both are employer-only. What is left is the net à payer avant impôt.</p>
        <p className="mt-3">Second, the salaire net imposable adds back the non-deductible CSG (2.4 points) and the CRDS (0.5%) — only the deductible CSG (6.8 points) reduces taxable income. Third, the revenu net imposable subtracts the 10% abattement for professional expenses (minimum €509, maximum €14,555) and any overtime pay exempt from income tax (up to €7,500 a year). Fourth, the impôt sur le revenu applies the barème 2026 per part of quotient familial — 0% to €11,600, 11% to €29,579, 30% to €84,577, 41% to €181,917, 45% above — to the RNI divided by your parts (1 for a single person, 2 for a couple, plus 0.5 per child for the first two and 1 per child from the third; a single parent gets an extra 0.5 part). The advantage of the extra parts is capped at €1,807 per demi-part (€4,262 for a single parent&apos;s first child), and the décote then reduces the tax for low bills (€897 minus 45.25% of the tax for a single person, €1,483 for a couple). Fifth, the prélèvement à la source withholds the tax monthly on account: at your household&apos;s taux personnalisé (about the annual IR divided by 12) or at the taux neutre from the default grid — the annual IR is the same either way, and the return regularises any difference.</p>
        <p className="mt-3">Two French traps this calculator handles explicitly. The SMIC changed three times in 2026 — €12.02 an hour (€1,823.03 a month) from January, €12.31 (€1,867.02) from June, €12.51 (€1,897.35) from December — so a single SMIC figure for the year would be wrong; pick the month your salary applies to. And overtime is banded, not flat: the first 8 overtime hours a week (36th to 43rd) are paid at +25%, from the 44th at +50%, and up to €7,500 a year of net taxable overtime pay is exempt from income tax — but overtime pay still carries the ordinary social contributions.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is the SMIC?</h3><p>The SMIC (minimum wage) is €1,823.03 gross a month / €11.91 an hour since 1 January 2026 — €21,876.36 a year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">How is income tax applied?</h3><p>Tax is calculated with the household quotient (quotient familial): joint tax for couples and a half-share per child.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What are the employee social contributions?</h3><p>About 22% of gross salary: health 0.75%, retirement 6.90% up to the PASS (annual Social Security ceiling) + 0.40% above, unemployment 0%, and CSG/CRDS 9.7% of 98.25% of gross pay.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is overtime paid at a higher rate?</h3><p>The first 8 overtime hours a week pay 25% more, after that 50% more — and overtime pay is income-tax-exempt up to €7,500 a year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">When do I get my tax refund?</h3><p>Withholding is estimated by the employer; the final liability is settled on the annual return in May.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
