"use client";

import { useMemo, useState } from "react";
import { formatEUR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { IT_MUNICIPALITY_LABELS, IT_REGION_LABELS, type ItInpsVariant, type ItMunicipality, type ItRegion } from "@/lib/tax/it-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "four-weekly", "fortnightly", "weekly"];
const REGIONS: ItRegion[] = ["lombardia", "lazio", "emilia-romagna", "campania", "puglia", "toscana", "veneto", "sicilia", "sardegna", "basilicata", "custom"];
const MUNICIPALITIES: ItMunicipality[] = ["milano", "custom", "none"];
const INPS_VARIANTS: ItInpsVariant[] = ["standard", "cigs", "apprentice"];
const INPS_VARIANT_LABELS: Record<ItInpsVariant, string> = {
  standard: "Standard — 9.19%",
  cigs: "CIGS firm (extraordinary wage-guarantee fund) — 9.49%",
  apprentice: "Apprentice — 5.84%",
};
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[€,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function ItalyTakeHomePayCalculator() {
  const [salary, setSalary] = useState("40000");
  const [salaryBasis, setSalaryBasis] = useState<"annual" | "monthly">("annual");
  const [region, setRegion] = useState<ItRegion>("lombardia");
  const [customRegionalRate, setCustomRegionalRate] = useState("1.23");
  const [municipality, setMunicipality] = useState<ItMunicipality>("milano");
  const [customMunicipalRate, setCustomMunicipalRate] = useState("0.8");
  const [customMunicipalExemption, setCustomMunicipalExemption] = useState("0");
  const [inpsVariant, setInpsVariant] = useState<ItInpsVariant>("standard");
  const [post1995, setPost1995] = useState(true);
  const [children21to29, setChildren21to29] = useState("0");
  const [mensilita, setMensilita] = useState<"12" | "13" | "14">("13");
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
    return s * Number(mensilita);
  }, [salary, salaryBasis, mensilita]);

  const buildInput = (frequency: Frequency) => ({
    countryCode: "IT" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // Italy has no filing status; the IT adapter ignores this.
    annualGross,
    frequency,
    itRegion: region,
    itCustomRegionalRatePercent: num(customRegionalRate),
    itMunicipality: municipality,
    itCustomMunicipalRatePercent: num(customMunicipalRate),
    itCustomMunicipalExemption: num(customMunicipalExemption),
    itInpsVariant: inpsVariant,
    itPost1995: post1995,
    itChildren21to29: Math.floor(num(children21to29)),
    itMensilita: Number(mensilita) as 12 | 13 | 14,
    itOtHoursWeekly: otHoursWeekly,
    itOtHourlyRate: otHourlyRate,
    itOtMultiplier: otMultiplierValue,
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput(freq)), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualGross, freq, region, customRegionalRate, municipality, customMunicipalRate, customMunicipalExemption, inpsVariant, post1995, children21to29, mensilita, otHoursWeekly, otHourlyRate, otMultiplierValue]);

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
  }, [result, annualGross, region, customRegionalRate, municipality, customMunicipalRate, customMunicipalExemption, inpsVariant, post1995, children21to29, mensilita, otHoursWeekly, otHourlyRate, otMultiplierValue]);

  return (
    <CalculatorShell
      title="Italy take-home pay calculator"
      intro="Enter your RAL (retribuzione annua lorda) and your region and comune to see an estimated take-home pay (stipendio netto) for 2026: IRPEF 23% / 33% / 43%, the detrazione per lavoro dipendente, the cuneo fiscale, the trattamento integrativo, INPS contributions and the regional and municipal surcharges — line by line, with the surcharge timing explained, because the addizionali are withheld the following year, not from this year's monthly pay."
      breadcrumb="Italy · Take-home pay · 2026"
      related={[
        { href: "/calculators/france-take-home-pay", name: "France take-home pay calculator" },
        { href: "/calculators/germany-take-home-pay", name: "Germany take-home pay calculator" },
        { href: "/calculators/netherlands-take-home-pay", name: "Netherlands take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="RAL — retribuzione annua lorda (EUR)" htmlFor="salary" hint="Your annual gross salary, including the 13th month (tredicesima) — the RAL your employer quotes. Enter it annually, or monthly and let the calculator annualise it by the mensilità below.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Salary entered as" htmlFor="salarybasis">
            <select id="salarybasis" value={salaryBasis} onChange={(e) => setSalaryBasis(e.target.value as "annual" | "monthly")} className={selectClass}>
              <option value="annual">Annual salary (RAL)</option>
              <option value="monthly">Monthly salary</option>
            </select>
          </Field>
          <Field label="Region (regione) — for the addizionale regionale" htmlFor="region" hint="Your region of tax domicile on 1 January. The surcharge is banded by the IRPEF bands (€15,000 / €28,000 / €50,000) in most regions. Lazio is special: an imponibile up to €28,000 is charged 1.73% on the whole income, and above €28,000 the ordinary scale applies from the first euro — a €148 cliff at the threshold. Regions whose 2026 bands were not verified are not listed: use the custom flat rate with a rate you verified, or wait for the region to be added.">
            <select id="region" value={region} onChange={(e) => setRegion(e.target.value as ItRegion)} className={selectClass}>
              {REGIONS.map((r) => <option key={r} value={r}>{IT_REGION_LABELS[r]}</option>)}
            </select>
          </Field>
          {region === "custom" && (
            <Field label="Regional surcharge rate — flat, % (verified by you)" htmlFor="customregional" hint="The flat regional rate for your region, in percent (e.g. 1.23). Enter only a rate you verified on the MEF Dipartimento delle Finanze tables — the calculator does not guess one.">
              <input id="customregional" inputMode="decimal" value={customRegionalRate} onChange={(e) => setCustomRegionalRate(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Comune — for the addizionale comunale" htmlFor="municipality" hint="Your comune of tax domicile on 1 January. Milano charges 0.8% flat and exempts imponibile up to €23,000 — above that threshold the 0.8% applies to the whole imponibile, not just the part above it. Most comuni charge up to 0.8% (Roma 0.9% by derogation); many have an exemption threshold.">
            <select id="municipality" value={municipality} onChange={(e) => setMunicipality(e.target.value as ItMunicipality)} className={selectClass}>
              {MUNICIPALITIES.map((m) => <option key={m} value={m}>{IT_MUNICIPALITY_LABELS[m]}</option>)}
            </select>
          </Field>
          {municipality === "custom" && (
            <>
              <Field label="Municipal surcharge rate — flat, % (verified by you)" htmlFor="custommunicipal" hint="The flat municipal rate for your comune, in percent (e.g. 0.8). Enter only a rate you verified in your comune's delibera on the MEF portal — the calculator does not guess one.">
                <input id="custommunicipal" inputMode="decimal" value={customMunicipalRate} onChange={(e) => setCustomMunicipalRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Municipal exemption threshold (EUR, 0 = none)" htmlFor="customexemption" hint="The imponibile up to which your comune exempts the surcharge entirely (e.g. 23,000 for Milano). Enter 0 if your comune has no exemption.">
                <input id="customexemption" inputMode="decimal" value={customMunicipalExemption} onChange={(e) => setCustomMunicipalExemption(e.target.value)} className={inputClass} />
              </Field>
            </>
          )}
          <Field label="Mensilità (pay months per year)" htmlFor="mensilita" hint="The 13th month (tredicesima) is effectively universal and already included in the RAL — the monthly figure is the annual net ÷ 13. The 14th month (quattordicesima) exists only if your CCNL provides it (e.g. Commercio/Terziario, Turismo, Alimentare — absent in Metalmeccanici). Mensilità changes the monthly net, never the annual net.">
            <select id="mensilita" value={mensilita} onChange={(e) => setMensilita(e.target.value as "12" | "13" | "14")} className={selectClass}>
              <option value="12">12 — no 13th month</option>
              <option value="13">13 — with the 13th month (tredicesima)</option>
              <option value="14">14 — with the 13th and 14th months (CCNL only)</option>
            </select>
          </Field>
          <Field label="INPS variant" htmlFor="inpsvariant" hint="Standard employee rate 9.19%. Firms subject to the extraordinary wage-guarantee fund (CIGS, e.g. industrial firms with more than 15 employees) charge 9.49%; apprentices 5.84%. All variants add 1% IVS on pay above €56,224 a year, capped at the €122,295 massimale.">
            <select id="inpsvariant" value={inpsVariant} onChange={(e) => setInpsVariant(e.target.value as ItInpsVariant)} className={selectClass}>
              {INPS_VARIANTS.map((v) => <option key={v} value={v}>{INPS_VARIANT_LABELS[v]}</option>)}
            </select>
          </Field>
          <Field label="First insured after 31 December 1995?" htmlFor="post1995" hint="The €122,295 massimale (no INPS above it) applies only to workers first insured after 31 December 1995. Workers first insured before 1 January 1996 have no massimale. Most workers today are post-1995.">
            <label className="flex items-center gap-2 py-3 text-sm font-semibold">
              <input id="post1995" type="checkbox" checked={post1995} onChange={(e) => setPost1995(e.target.checked)} className="h-4 w-4" />
              First insured after 31 December 1995 (massimale applies)
            </label>
          </Field>
          <Field label="Children aged 21–29 (dependants)" htmlFor="children" hint="Children under 21 have NO IRPEF detrazione — replaced by the INPS Assegno Unico, paid by INPS, not in the payslip. Children 21–29 get up to €950 each, scaled by (threshold − reddito)/threshold. The full amount is shown — it is normally split 50/50 between parents, so halve it in your own check if you share it. Spouse and other dependants' detrazioni are not modelled (formulas unverified).">
            <input id="children" inputMode="numeric" value={children21to29} onChange={(e) => setChildren21to29(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pay frequency" htmlFor="freq" hint="Italian pay is monthly as standard. Monthly figures are the annual net divided by the mensilità (13 or 14) — an average, because the 13th month is paid in December; your regular monthly pay is lower.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Overtime hours per week" htmlFor="othours" hint="Hours above the 40-hour normal week. There is NO statutory overtime premium in Italy — any premium comes from your CCNL (typical: 25% first hour / 35% after, 50% festive/night — varies by sector). Enter the multiplier below; 100% means the hour is paid at the ordinary rate.">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          {otHoursWeekly > 0 && (
            <>
              <Field label="Ordinary gross hourly rate (EUR)" htmlFor="otrate" hint="The rate your overtime is calculated from.">
                <input id="otrate" inputMode="decimal" value={otRate} onChange={(e) => setOtRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime multiplier (% of ordinary rate)" htmlFor="otmult" hint="100% = no premium. 125% and 150% are the common CCNL rates. The 15% substitute tax on night/holiday supplements was not verified for scope and is not applied — overtime pay is taxed here as ordinary income.">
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
                label={`Estimated take-home pay (stipendio netto) · per ${FREQUENCY_LABELS[freq].toLowerCase()} · average (annual ÷ ${result.itMensilita ?? 13} mensilità)`}
                value={formatEUR(result.netPerPeriod)}
                secondary={{ label: "Take-home, annual", value: formatEUR(result.netAnnual) }}
                stats={[
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "IRPEF netta, annual", value: formatEUR(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "INPS, annual", value: formatEUR(result.itInpsAnnual ?? 0) },
                ]}
                footnote={
                  <>
                    Calendar year 2026 · Imponibile {formatEUR(result.itImponibileAnnual ?? 0)} · INPS {formatEUR(result.itInpsAnnual ?? 0)}/yr · Addizionale regionale {formatEUR(result.itRegionalAnnual ?? 0)}/yr · Addizionale comunale {formatEUR(result.itComunaleAnnual ?? 0)}/yr (withheld next year, not from this year&apos;s monthly pay) · TFR accrued {formatEUR(result.itTfrAccruedAnnual ?? 0)}/yr (not paid monthly)
                    {(result.itSommaEsenteAnnual ?? 0) > 0 ? ` · Cuneo somma esente ${formatEUR(result.itSommaEsenteAnnual ?? 0)}` : ""}
                    {(result.itTrattamentoIntegrativoAnnual ?? 0) > 0 ? ` · Trattamento integrativo ${formatEUR(result.itTrattamentoIntegrativoAnnual ?? 0)}` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatEUR} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="Italy Take-Home Pay Calculator"
                filename="ceruv-italy-take-home-pay-result"
                lines={[
                  { label: "Annual gross salary (EUR)", value: formatEUR(num(salary)) },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: "Mensilità", value: String(result.itMensilita ?? 13) },
                  { label: "Gross per payday", value: formatEUR(result.grossPerPeriod) },
                  { label: "Net per payday", value: formatEUR(result.netPerPeriod) },
                  { label: "Net, annual", value: formatEUR(result.netAnnual) },
                  { label: "IRPEF netta, annual", value: formatEUR(result.annualFederalLiability) },
                  { label: "INPS, annual", value: formatEUR(result.itInpsAnnual ?? 0) },
                  { label: "Regional surcharge, annual", value: formatEUR(result.itRegionalAnnual ?? 0) },
                  { label: "Municipal surcharge, annual", value: formatEUR(result.itComunaleAnnual ?? 0) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/italy-take-home-pay"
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
          <p className="mt-1 text-sm text-[#4b5563]">Monthly figures are the annual net divided by the mensilità (13 or 14) — an average. The 13th month is paid in December, so your regular monthly pay is lower and the December payslip is higher. The surcharges are withheld the following year (January to November), so your 2026 monthly cash pay is higher than the average shown here by roughly the surcharges ÷ 13 — next year the 2026 surcharges will be withheld from your 2027 pay.</p>
          <FrequencyTable rows={freqRows} format={formatEUR} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, CCNL, pension fund and benefits can change the result. For an authoritative check, compare against your payslip (busta paga) or the Agenzia delle Entrate guidance."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the Italy take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Italian take-home pay is built in eight steps. First, INPS employee contributions on the RAL: 9.19% standard (9.49% in CIGS firms, 5.84% for apprentices), plus 1% IVS on the part above €56,224 a year, capped at the €122,295 massimale for workers first insured after 31 December 1995. Second, the imponibile IRPEF: the RAL minus INPS — for a single-income employee this is also the reddito complessivo the detrazioni are computed on. Third, the IRPEF lorda by bands: 23% to €28,000, 33% to €50,000 (cut from 35% by Budget Law 2026), 43% above. Fourth, the detrazioni: the detrazione per lavoro dipendente (€1,955 to €15,000, then tapering to €0 at €50,000, plus €65 for reddito €25,000–€35,000) and the cuneo fiscale — either a tax-free somma esente added to the net (7.1% / 5.3% / 4.8% of the employment income to €20,000) or a further detrazione of €1,000, phased out to €40,000. Fifth, the trattamento integrativo (ex Bonus Renzi): up to €1,200 a year, tax-free — but only when the conditions are met, never a flat €100 a month. Sixth, the IRPEF netta: lorda minus detrazioni, floored at €0.</p>
        <p className="mt-3">Seventh, the addizionali — and this is the step most calculators get wrong. The regional and municipal surcharges are charged on the same imponibile as IRPEF, with no detrazioni of their own, and they are withheld the FOLLOWING year, in 11 instalments from January to November (plus a 30% comunale acconto). So the monthly cash pay in 2026 does not include the 2026 surcharges at all: a €40,000 RAL in Lombardy/Milan carries €533.07 of regional and €290.59 of municipal surcharge for the year, but those €823.66 are withheld from your 2027 pay, not your 2026 pay. Presenting them as a current-month deduction — as most rivals do — understates the current year&apos;s monthly pay by about €63. And they are not due at all when the IRPEF netta of the year is zero. Eighth, the TFR: about 6.91% of gross accrues as severance, paid on termination — never in your monthly pay, so it is shown as an info line, not a deduction.</p>
        <p className="mt-3">Three Italian traps this calculator handles explicitly. The trattamento integrativo: many rivals apply €100 a month flat up to €28,000, but the law only pays it when the gross tax exceeds the detrazioni (up to €15,000) or the detrazioni exceed the gross tax (€15,001–€28,000) — at a €30,000 RAL it is €0, not €1,200. The Lazio cliff: an imponibile up to €28,000 is charged 1.73% on the whole income (€484.40 at €28,000), but at €28,001 the ordinary scale applies from the first euro (€692.43, softened only by a €60 detrazione to €632.43) — one euro of extra income costs about €148 of extra regional surcharge. And the Milano exemption: the 0.8% comunale is €0 up to €23,000 of imponibile, but above it the 0.8% applies to the whole imponibile — at €23,001 the surcharge is €184.01, not €0.01.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">What is IRPEF?</h3><p>Italy&apos;s personal income tax: 23% up to €28,000, 33% to €50,000, 43% above — after the detrazione per lavoro dipendente (employment tax credit).</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the cuneo fiscale?</h3><p>The tax-wedge reduction: a somma esente for low incomes and a trattamento integrativo (extra payment) of up to €1,000 a year.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What are the regional and municipal surcharges?</h3><p>The addizionale regionale and comunale are withheld the FOLLOWING year (January to November) — so this year&apos;s monthly cash pay is higher than the average shown here.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the TFR?</h3><p>The trattamento di fine rapporto: 6.91% of your salary accrued each year, paid when you leave — not monthly.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
