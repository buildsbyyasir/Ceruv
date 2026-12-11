"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { ES_CCAA_LABELS, type EsAgeBand, type EsCcaa, type EsContractType } from "@/lib/tax/es-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "four-weekly", "fortnightly", "weekly"];
const CCAAS: EsCcaa[] = ["reference", "andalucia", "cataluna", "galicia", "madrid", "valencia"];
const AGE_BANDS: EsAgeBand[] = ["under65", "65-74", "75plus"];
const AGE_LABELS: Record<EsAgeBand, string> = {
  under65: "Under 65",
  "65-74": "65–74 years old (+€1,150 state mínimo)",
  "75plus": "75 or over (+€1,150 + €1,400 state mínimo)",
};
const CONTRACTS: EsContractType[] = ["indefinite", "fixed-term"];
const CONTRACT_LABELS: Record<EsContractType, string> = {
  indefinite: "Indefinite (indefinido) — SS 6.50%",
  "fixed-term": "Fixed-term (temporal) — SS 6.55%",
};
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function SpainTakeHomePayCalculator() {
  const [salary, setSalary] = useState("40000");
  const [salaryBasis, setSalaryBasis] = useState<"annual" | "monthly">("annual");
  const [ccaa, setCcaa] = useState<EsCcaa>("reference");
  const [pagas, setPagas] = useState<"12" | "14">("14");
  const [contractType, setContractType] = useState<EsContractType>("indefinite");
  const [ageBand, setAgeBand] = useState<EsAgeBand>("under65");
  const [childrenUnder25, setChildrenUnder25] = useState("0");
  const [childrenUnder3, setChildrenUnder3] = useState("0");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [otHours, setOtHours] = useState("0");
  const [otRate, setOtRate] = useState("20");
  const [otMultiplier, setOtMultiplier] = useState("100");

  const otHoursWeekly = num(otHours);
  const otHourlyRate = num(otRate);
  const otMultiplierValue = num(otMultiplier, 100) / 100;

  const annualGross = useMemo(() => {
    const s = num(salary);
    if (salaryBasis === "annual") return s;
    return s * Number(pagas);
  }, [salary, salaryBasis, pagas]);

  const buildInput = (frequency: Frequency) => ({
    countryCode: "ES" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // Spain has no filing status for a single employee's IRPF; the ES adapter ignores this.
    annualGross,
    frequency,
    esCcaa: ccaa,
    esPagas: Number(pagas) as 12 | 14,
    esContractType: contractType,
    esAgeBand: ageBand,
    esChildrenUnder25: Math.floor(num(childrenUnder25)),
    esChildrenUnder3: Math.floor(num(childrenUnder3)),
    esOtHoursWeekly: otHoursWeekly,
    esOtHourlyRate: otHourlyRate,
    esOtMultiplier: otMultiplierValue,
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput(freq)), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualGross, freq, ccaa, pagas, contractType, ageBand, childrenUnder25, childrenUnder3, otHoursWeekly, otHourlyRate, otMultiplierValue]);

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
  }, [result, annualGross, ccaa, pagas, contractType, ageBand, childrenUnder25, childrenUnder3, otHoursWeekly, otHourlyRate, otMultiplierValue]);

  return (
    <CalculatorShell
      title="Spain take-home pay calculator"
      intro="Enter your salario bruto and your autonomous community to see an estimated take-home pay (salario neto) for 2026: the IRPF state scale plus your community's autonomous scale, the mínimo personal y familiar, the art. 20 reduction, the DA 61ª low-income deduction, employee Social Security (6.50%) and — the step most calculators hide — the AEAT retención (what your employer actually withholds each month) next to the annual liability (what you owe on Renta), with the 14 pagas split explained, line by line, with official sources."
      breadcrumb="Spain · Take-home pay · 2026"
      related={[
        { href: "/calculators/italy-take-home-pay", name: "Italy take-home pay calculator" },
        { href: "/calculators/france-take-home-pay", name: "France take-home pay calculator" },
        { href: "/calculators/germany-take-home-pay", name: "Germany take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Salario bruto — annual gross salary (EUR)" htmlFor="salary" hint="Your annual gross salary. Enter it annually, or monthly and let the calculator annualise it by the pagas below.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Salary entered as" htmlFor="salarybasis">
            <select id="salarybasis" value={salaryBasis} onChange={(e) => setSalaryBasis(e.target.value as "annual" | "monthly")} className={selectClass}>
              <option value="annual">Annual salary</option>
              <option value="monthly">Monthly salary</option>
            </select>
          </Field>
          <Field label="Comunidad autónoma (CCAA) — for the autonomous IRPF scale" htmlFor="ccaa" hint="Your community of tax residence. Each of the 15 common-regime communities sets its own scale (art. 74) on top of the state scale — the same salary does not pay the same tax in Madrid and in Valencia. Only the five communities whose 2026 scales were verified are offered, plus the reference scale as an illustration. The other 10 common-regime communities are not offered: their 2026 scales were not verified, and the calculator will not copy another community's scale. País Vasco and Navarra are foral (own IRPF scales) and are excluded entirely.">
            <select id="ccaa" value={ccaa} onChange={(e) => setCcaa(e.target.value as EsCcaa)} className={selectClass}>
              {CCAAS.map((c) => <option key={c} value={c}>{ES_CCAA_LABELS[c]}</option>)}
            </select>
          </Field>
          <Field label="Pagas per year" htmlFor="pagas" hint="14 pagas (12 ordinary pays + 2 pagas extraordinarias, usually June and December) is the legal default (ET art. 31). With 12 pagas the extras are prorated into the 12 monthly pays — only if your convenio allows it. The annual figures are identical either way; only the cash calendar changes. The extra pays carry NO Social Security (already paid in the 12 ordinary months) but DO carry IRPF withholding.">
            <select id="pagas" value={pagas} onChange={(e) => setPagas(e.target.value as "12" | "14")} className={selectClass}>
              <option value="14">14 pagas — 12 ordinary + 2 extra (legal default)</option>
              <option value="12">12 pagas — extras prorated into the monthly pay</option>
            </select>
          </Field>
          <Field label="Contract type" htmlFor="contract" hint="Indefinite contracts pay 6.50% employee Social Security (desempleo 1.55%); fixed-term contracts pay 6.55% (desempleo 1.60%). FOGASA (0.20%) and AT/EP are employer-only and never in your total.">
            <select id="contract" value={contractType} onChange={(e) => setContractType(e.target.value as EsContractType)} className={selectClass}>
              {CONTRACTS.map((c) => <option key={c} value={c}>{CONTRACT_LABELS[c]}</option>)}
            </select>
          </Field>
          <Field label="Age band — for the mínimo personal" htmlFor="age" hint="The mínimo personal is €5,550 under 65, +€1,150 at 65–74 and +€1,400 more at 75 or over (state amounts; the communities raise them for their half — Madrid €5,956.65, Valencia €6,105, Andalucía €5,790, Galicia €5,789). The mínimo is NOT subtracted from the base: the scale on the mínimo is deducted from the cuota.">
            <select id="age" value={ageBand} onChange={(e) => setAgeBand(e.target.value as EsAgeBand)} className={selectClass}>
              {AGE_BANDS.map((a) => <option key={a} value={a}>{AGE_LABELS[a]}</option>)}
            </select>
          </Field>
          <Field label="Children under 25 (dependants)" htmlFor="children" hint="Children under 25 (or disabled, any age) who live with you and earn no more than €8,000 a year. First child €2,400, second €2,700, third €4,000, fourth and subsequent €4,500 each (state amounts; the communities raise them). The full amount is shown — it is normally split 50/50 between parents (art. 61), so halve it in your own check if you share it. Ascendientes and disability mínimos are not modelled.">
            <input id="children" inputMode="numeric" value={childrenUnder25} onChange={(e) => setChildrenUnder25(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Of those, children under 3" htmlFor="children3" hint="Extra €2,800 per child under 3 (state amount; the communities raise it — Madrid €3,005.16, Valencia €3,080). Cannot exceed the number of children under 25.">
            <input id="children3" inputMode="numeric" value={childrenUnder3} onChange={(e) => setChildrenUnder3(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Spanish pay is monthly as standard. Monthly figures are the annual net divided by the pagas (14 or 12) — an average. With 14 pagas your ordinary month is lower and the extra-pay months (June and December) are higher, because the extra pays carry no Social Security.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Overtime hours per week" htmlFor="othours" hint="Hours above the 40-hour normal week. There is NO statutory overtime premium in Spain — any premium comes from your convenio colectivo or contract (common: 25% / 50% / 75%). Enter the multiplier below; 100% means the hour is paid at the ordinary rate, never below it. Cap 80 hours a year (ET art. 35.2); hours compensated with rest within 4 months do not count.">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          {otHoursWeekly > 0 && (
            <>
              <Field label="Ordinary gross hourly rate (EUR)" htmlFor="otrate" hint="The rate your overtime is calculated from.">
                <input id="otrate" inputMode="decimal" value={otRate} onChange={(e) => setOtRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime multiplier (% of ordinary rate)" htmlFor="otmult" hint="100% = no premium. 125%, 150% and 175% are the common convenio rates. Paid overtime is ordinary taxable income and bears the additional 4.70% Social Security contribution (non-fuerza-mayor).">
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
                label={`Estimated take-home pay (salario neto) · per ${FREQUENCY_LABELS[freq].toLowerCase()} · average (annual ÷ ${result.esPagas ?? 14} pagas)`}
                value={formatEUR(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatEUR(result.netAnnual) }}
                stats={[
                  { label: "Gross per paga", value: formatEUR(result.grossPerPeriod) },
                  { label: "IRPF, annual (Renta)", value: formatEUR(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "Social Security, annual", value: formatEUR(result.esSsAnnual ?? 0) },
                ]}
                footnote={
                  <>
                    Calendar year 2026 · Base liquidable {formatEUR(result.esBaseLiquidableAnnual ?? 0)} · Social Security {formatEUR(result.esSsAnnual ?? 0)}/yr · Retención (tipo {formatPct(result.esWithholdingRate ?? 0)}) {formatEUR(result.esWithholdingAnnual ?? 0)}/yr withheld · {(result.esRefundOrPayableAnnual ?? 0) < 0 ? `Refund of ${formatEUR(Math.abs(result.esRefundOrPayableAnnual ?? 0))} on Renta` : (result.esRefundOrPayableAnnual ?? 0) > 0 ? `Extra ${formatEUR(result.esRefundOrPayableAnnual ?? 0)} to pay on Renta` : "Withholding matches the liability"}
                    {(result.esPagas ?? 14) === 14 && result.esOrdinaryNetMonthly !== undefined && result.esExtraNetMonthly !== undefined ? ` · Ordinary month ${formatEUR(result.esOrdinaryNetMonthly)} · Extra-pay month ${formatEUR(result.esExtraNetMonthly)} (no Social Security)` : ""}
                    {(result.esDa61Annual ?? 0) > 0 ? ` · DA 61ª deduction ${formatEUR(result.esDa61Annual ?? 0)}` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Spain Take-Home Pay Calculator"
                filename="ceruv-spain-take-home-pay-result"
                lines={[
                  { label: "Annual gross salary (EUR)", value: formatEUR(num(salary)) },
                  { label: "Comunidad autónoma", value: ES_CCAA_LABELS[ccaa] },
                  { label: "Pagas per year", value: pagas },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Gross per paga", value: formatEUR(result.grossPerPeriod) },
                  { label: "Net per paga", value: formatEUR(result.netPerPeriod) },
                  { label: "Net, annual", value: formatEUR(result.netAnnual) },
                  { label: "IRPF, annual (Renta)", value: formatEUR(result.annualFederalLiability) },
                  { label: "Retención withheld, annual", value: formatEUR(result.esWithholdingAnnual ?? 0) },
                  { label: "Social Security, annual", value: formatEUR(result.esSsAnnual ?? 0) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/spain-take-home-pay"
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
          <p className="mt-1 text-sm text-[#4b5563]">Monthly figures are the annual net divided by the pagas (14 or 12) — an average. With 14 pagas your ordinary month is lower and the extra-pay months are higher, because the extra pays carry no Social Security but do carry withholding. The IRPF line is the annual liability; the retención line is what your employer actually withholds each month — the difference is settled on your Renta return in spring 2027.</p>
          <FrequencyTable rows={freqRows} format={formatEUR} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, convenio colectivo, pension plan and benefits can change the result. For an authoritative check, compare against your payslip (nómina) or the AEAT guidance."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Spain take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Spanish take-home pay is built in six steps. First, employee Social Security on the gross: 6.50% for indefinite contracts (contingencias comunes 4.70% + desempleo 1.55% + formación profesional 0.10% + MEI 0.15%), 6.55% for fixed-term contracts (desempleo 1.60%), on a monthly base of gross ÷ 12 — the prorrata of the pagas extraordinarias is always in the base, even when you are paid in 14 pagas — capped at €5,101.20 a month (€61,214.40 a year), with the solidaridad contribution (0.19% / 0.21% / 0.24%) on pay above the cap. FOGASA (0.20%) and AT/EP are employer-only and never in your total. Second, the rendimiento neto: gross minus Social Security minus €2,000 of otros gastos deducibles (art. 19.2.f). Third, the art. 20 reducción por rendimientos del trabajo: €7,302 when the net (before the €2,000) is up to €14,852, tapering to €0 at €19,747.50. Fourth, the base liquidable: rendimiento neto minus the art. 20 reduction.</p>
        <p className="mt-3">Fifth, the cuota íntegra — and this is the step most calculators get wrong. The IRPF has two halves on the same base: the state scale (9.5% to €12,450, 12% to €20,200, 15% to €35,200, 18.5% to €60,000, 22.5% to €300,000, 24.5% above) and your community&apos;s autonomous scale. And the mínimo personal y familiar (€5,550, more with age and children; the communities raise it for their half — Madrid €5,956.65, Valencia €6,105) is NOT subtracted from the base: each half&apos;s scale is applied to the base, then the same scale applied to that half&apos;s mínimo is deducted from the cuota. Subtracting the mínimo from the base instead would understate the tax. Sixth, the DA 61ª low-income deduction: €590.89 when the gross is up to €17,094 (the SMI), tapering 0.2× the excess to €0 at €20,048.45 — so an SMI-only earner ends with €0 annual IRPF.</p>
        <p className="mt-3">Then the part that decides what actually lands in your bank: the retención. Your employer withholds with the COMMON art. 101 scale (19% / 24% / 30% / 37% / 45% / 47%) in every community — not your community&apos;s scale — on the same base liquidable, less the same scale on the state mínimo. The tipo is the cuota de retención ÷ the annual salary, truncated to two decimals (19.3625% becomes 19.36%, never 19.37%). So a Madrid resident on €30,000 has €4,926.04 withheld during the year but owes only €4,598.02, and gets €328.02 back on Renta; a Cataluña resident on the same salary owes €4,958.75 and pays €32.71 more. With 14 pagas the ordinary month is gross ÷ 14 minus Social Security ÷ 12 minus withholding, and the extra-pay month is gross ÷ 14 minus withholding only — no Social Security, because it was already paid in the 12 ordinary months. The SMI case shows the same gap at the bottom: an SMI earner owes €0 of IRPF for the year but still sees about €42.12 of withholding on each paga, refunded in full on Renta.</p>
        <p className="mt-3">Three Spanish traps this calculator handles explicitly. The mínimo: subtracting it from the base instead of applying the scale to it understates the tax by the difference between the two methods. The pagas: dividing the annual net by 14 and calling it the monthly pay hides that the ordinary month is lower and the extra months are higher — and that the extra pays carry no Social Security. And the CCAA scale: the reference scale (state = autonomous) is not any real community&apos;s result — with a €30,000 salary the IRPF is €4,598.02 in Madrid, €4,743.06 in the Comunitat Valenciana, €4,794.60 in Galicia, €4,862.45 in Andalucía and €4,958.75 in Cataluña, against €4,926.00 on the reference scale. País Vasco and Navarra are foral and are excluded entirely; the other ten common-regime communities are not offered because their 2026 scales were not verified.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What are the 14 pagas?</h3><p>12 ordinary monthly pays + 2 pagas extraordinarias (usually June and December). The extra pays carry no Social Security but do carry IRPF withholding.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the retención?</h3><p>What your employer actually withholds each month, using the common art. 101 scale (19% / 24% / 30% / 37% / 45% / 47%) — not your community&apos;s scale. The difference from the annual liability is settled on your Renta return in spring 2027.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the mínimo personal y familiar?</h3><p>€5,550 (more with age and children). It is NOT subtracted from the base: each half&apos;s scale is applied to the base, then the same scale applied to that half&apos;s mínimo is deducted from the cuota.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Why is my community&apos;s scale different?</h3><p>Each of the 15 common-regime communities sets its own autonomous scale on top of the state scale — the same salary does not pay the same tax in Madrid and in Valencia. País Vasco and Navarra are foral and are excluded entirely.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
