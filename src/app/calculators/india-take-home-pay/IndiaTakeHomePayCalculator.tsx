"use client";

import { useMemo, useState } from "react";
import { formatINR, formatPct, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, type PaycheckResult } from "@/lib/tax/engine";
import { IN_PT_STATE_LABELS, type InAgeBand, type InPtGender, type InPtState, type InRegime } from "@/lib/tax/in-2026";
import { CalculatorShell, Field, GradientBanner, cardClass, cardTitleClass, columnTitleClass, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["monthly", "fortnightly", "weekly"];
const REGIMES: InRegime[] = ["new", "old"];
const REGIME_LABELS: Record<InRegime, string> = {
  new: "New regime (s.115BAC) — default, no deductions",
  old: "Old regime (opt-in) — deductions allowed",
};
const AGE_BANDS: InAgeBand[] = ["under60", "60-79", "80plus"];
const AGE_LABELS: Record<InAgeBand, string> = {
  under60: "Under 60",
  "60-79": "60–79 years old (senior citizen — old regime nil to ₹3 lakh)",
  "80plus": "80 or over (super senior — old regime nil to ₹5 lakh)",
};
const PT_STATES: InPtState[] = ["none", "maharashtra", "karnataka", "west-bengal", "telangana", "delhi", "other"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[₹,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function IndiaTakeHomePayCalculator() {
  const [salary, setSalary] = useState("1500000");
  const [salaryBasis, setSalaryBasis] = useState<"annual" | "monthly">("annual");
  const [regime, setRegime] = useState<InRegime>("new");
  const [ageBand, setAgeBand] = useState<InAgeBand>("under60");
  const [resident, setResident] = useState<"resident" | "non-resident">("resident");
  const [basicDa, setBasicDa] = useState("50000");
  const [epfCapped, setEpfCapped] = useState<"capped" | "full">("capped");
  const [epfCeiling, setEpfCeiling] = useState<"25000" | "15000">("25000");
  const [ptState, setPtState] = useState<InPtState>("maharashtra");
  const [ptGender, setPtGender] = useState<InPtGender>("male");
  const [customPt, setCustomPt] = useState("200");
  const [hraReceived, setHraReceived] = useState("0");
  const [rentPaid, setRentPaid] = useState("0");
  const [hraMetro, setHraMetro] = useState<"non-metro" | "metro">("non-metro");
  const [deductions80C, setDeductions80C] = useState("150000");
  const [otherDeductions, setOtherDeductions] = useState("0");
  const [freq, setFreq] = useState<Frequency>("monthly");
  const [otHours, setOtHours] = useState("0");
  const [otRate, setOtRate] = useState("500");
  const [otMultiplier, setOtMultiplier] = useState("200");

  const otHoursWeekly = num(otHours);
  const otHourlyRate = num(otRate);
  const otMultiplierValue = num(otMultiplier, 200) / 100;

  const annualGross = useMemo(() => {
    const s = num(salary);
    if (salaryBasis === "annual") return s;
    return s * 12;
  }, [salary, salaryBasis]);

  const buildInput = (frequency: Frequency) => ({
    countryCode: "IN" as const,
    taxYear: 2026,
    filingStatus: "single" as const, // India has no filing status for a single employee's tax; the IN adapter ignores this.
    annualGross,
    frequency,
    inRegime: regime,
    inAgeBand: ageBand,
    inResident: resident === "resident",
    inBasicDaMonthly: num(basicDa),
    inEpfCapped: epfCapped === "capped",
    inEpfCeilingMonthly: Number(epfCeiling) as 25000 | 15000,
    inPtState: ptState,
    inPtGender: ptGender,
    inCustomPtMonthly: num(customPt),
    inHraReceivedAnnual: num(hraReceived) * 12,
    inRentPaidAnnual: num(rentPaid) * 12,
    inHraMetro: hraMetro === "metro",
    inDeductions80CAnnual: num(deductions80C),
    inOtherDeductionsAnnual: num(otherDeductions),
    inOtHoursWeekly: otHoursWeekly,
    inOtHourlyRate: otHourlyRate,
    inOtMultiplier: otMultiplierValue,
  });

  const { result, error } = useMemo<{ result: PaycheckResult | null; error: string | null }>(() => {
    if (salary.trim() === "" || annualGross <= 0) return { result: null, error: null };
    try {
      return { result: calculatePaycheck(buildInput(freq)), error: null };
    } catch (e) {
      return { result: null, error: e instanceof Error ? e.message : "This salary cannot be calculated." };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [annualGross, freq, regime, ageBand, resident, basicDa, epfCapped, epfCeiling, ptState, ptGender, customPt, hraReceived, rentPaid, hraMetro, deductions80C, otherDeductions, otHoursWeekly, otHourlyRate, otMultiplierValue]);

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
  }, [result, annualGross, regime, ageBand, resident, basicDa, epfCapped, epfCeiling, ptState, ptGender, customPt, hraReceived, rentPaid, hraMetro, deductions80C, otherDeductions, otHoursWeekly, otHourlyRate, otMultiplierValue]);

  const showOldInputs = regime === "old";

  return (
    <CalculatorShell
      title="India take-home pay calculator"
      intro="Enter your gross salary (CTC salary, not the offer CTC) to see an estimated in-hand salary for FY 2025–26 (AY 2026–27): income tax under BOTH regimes side by side — the new regime (s.115BAC, default) with the ₹60,000 §87A rebate and marginal relief, and the old regime with the HRA exemption (Rule 2A), §80C and other Chapter VI-A deductions — plus surcharge with marginal relief, 4% cess, EPF 12% with the ₹25,000/month ceiling and the capped/full toggle, ESI 0.75% and professional tax for five verified states. The monthly tax figure is the annual liability ÷ 12 — an estimate of the TDS your employer deducts (s.192), not a statutory monthly table."
      breadcrumb="India · Take-home pay · FY 2025–26"
      related={[
        { href: "/calculators/singapore-take-home-pay", name: "Singapore take-home pay calculator" },
        { href: "/calculators/australia-take-home-pay", name: "Australia take-home pay calculator" },
        { href: "/calculators/uk-take-home-pay", name: "UK take-home pay calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Tax Inputs</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Take-home pay inputs">
            <h3 className={cardTitleClass}>Enter Your Salary &amp; Details</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field label="Gross salary — annual salary (₹)" htmlFor="salary" hint="Your annual gross salary (the salary on your payslip, not the CTC — CTC also includes the employer's EPF, gratuity and other employer costs that never reach your payslip). Enter it annually, or monthly and let the calculator annualise it × 12.">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Salary entered as" htmlFor="salarybasis">
            <select id="salarybasis" value={salaryBasis} onChange={(e) => setSalaryBasis(e.target.value as "annual" | "monthly")} className={selectClass}>
              <option value="annual">Annual salary</option>
              <option value="monthly">Monthly salary</option>
            </select>
          </Field>
          <Field label="Tax regime — headline result" htmlFor="regime" hint="The new regime (s.115BAC) is the default from FY 2023-24: lower slabs, ₹75,000 standard deduction, ₹60,000 §87A rebate at taxable income up to ₹12 lakh, almost no deductions. The old regime is opt-in: ₹50,000 standard deduction, HRA exemption, §80C (₹1,50,000), §80D, home-loan interest and more. Both regimes are always computed and shown side by side — the comparison line tells you which one leaves more in hand.">
            <select id="regime" value={regime} onChange={(e) => setRegime(e.target.value as InRegime)} className={selectClass}>
              {REGIMES.map((r) => <option key={r} value={r}>{REGIME_LABELS[r]}</option>)}
            </select>
          </Field>
          <Field label="Age band — for the old-regime slabs" htmlFor="age" hint="The new-regime slabs are the same for all ages. The old regime gives senior citizens (60–79) a nil band to ₹3 lakh and super seniors (80+) a nil band to ₹5 lakh, instead of ₹2.5 lakh.">
            <select id="age" value={ageBand} onChange={(e) => setAgeBand(e.target.value as InAgeBand)} className={selectClass}>
              {AGE_BANDS.map((a) => <option key={a} value={a}>{AGE_LABELS[a]}</option>)}
            </select>
          </Field>
          <Field label="Residency" htmlFor="resident" hint="The §87A rebate is for resident individuals only — non-residents get no rebate. The new-regime slabs are the same either way.">
            <select id="resident" value={resident} onChange={(e) => setResident(e.target.value as "resident" | "non-resident")} className={selectClass}>
              <option value="resident">Resident individual (§87A rebate applies)</option>
              <option value="non-resident">Non-resident (no §87A rebate)</option>
            </select>
          </Field>
          <Field label="Basic pay + DA per month (₹)" htmlFor="basicda" hint="Your basic pay plus dearness allowance per month, from your payslip. EPF (12%) and the HRA exemption are both computed on basic + DA — not on the gross salary. If you leave the default, the calculator assumes basic + DA is 40% of your monthly gross (a common CTC structure) and says so in the assumptions.">
            <input id="basicda" inputMode="decimal" value={basicDa} onChange={(e) => setBasicDa(e.target.value)} className={inputClass} />
          </Field>
          <Field label="EPF basis" htmlFor="epfbasis" hint="Capped: 12% of basic + DA up to the wage ceiling (₹25,000/month from 17 Sep 2026) — ₹3,000/month at the ceiling. Full: 12% of your whole basic + DA, as many employers do. Never assume one silently — it is the commonest competitor error (ClearTax assumes full basic).">
            <select id="epfbasis" value={epfCapped} onChange={(e) => setEpfCapped(e.target.value as "capped" | "full")} className={selectClass}>
              <option value="capped">Capped at the wage ceiling (statutory)</option>
              <option value="full">Full basic + DA (employer contributes on full basic)</option>
            </select>
          </Field>
          <Field label="EPF wage ceiling" htmlFor="epfceiling" hint="₹25,000/month from 17 Sep 2026 (Ministry of Labour Notification S.O. 5109(E)). ₹15,000/month is the ceiling that applied to FY 2025-26 payslips — pick it if you are checking a payslip from before 17 Sep 2026. September 2026 is a split month (₹15,000 1–16 Sep, ₹25,000 17–30 Sep) — this annual calculation uses one ceiling for the whole year and does not blend it.">
            <select id="epfceiling" value={epfCeiling} onChange={(e) => setEpfCeiling(e.target.value as "25000" | "15000")} className={selectClass}>
              <option value="25000">₹25,000/month (from 17 Sep 2026 — current)</option>
              <option value="15000">₹15,000/month (FY 2025-26 payslips)</option>
            </select>
          </Field>
          <Field label="State — for professional tax" htmlFor="ptstate" hint="Professional tax is a state levy, capped at ₹2,500/year per person (Constitution art. 276) — never a single national figure. Only the states whose 2026 slabs were verified are offered. Tamil Nadu is not offered (half-yearly, levied by local bodies, published bands conflict) — pick 'Other state' and enter your amount. Delhi does not levy it.">
            <select id="ptstate" value={ptState} onChange={(e) => setPtState(e.target.value as InPtState)} className={selectClass}>
              {PT_STATES.map((s) => <option key={s} value={s}>{IN_PT_STATE_LABELS[s]}</option>)}
            </select>
          </Field>
          {ptState === "maharashtra" && (
            <Field label="Gender — Maharashtra professional tax" htmlFor="ptgender" hint="Maharashtra has separate slabs: women pay nothing up to ₹25,000/month; men pay nothing up to ₹7,500, ₹175/month to ₹10,000, then ₹200/month (₹300 in February). Applying the men's slab to everyone deducts tax the Act exempts.">
              <select id="ptgender" value={ptGender} onChange={(e) => setPtGender(e.target.value as InPtGender)} className={selectClass}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </Field>
          )}
          {ptState === "other" && (
            <Field label="Your monthly professional tax (₹)" htmlFor="custompt" hint="Your actual monthly professional-tax deduction, from your payslip. The annual figure is 12 × this. For Tamil Nadu, enter your half-yearly amount ÷ 6.">
              <input id="custompt" inputMode="decimal" value={customPt} onChange={(e) => setCustomPt(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Pay frequency" htmlFor="freq" hint="Indian salary is monthly as standard. Monthly figures are the annual net ÷ 12 — an average.">
            <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
              {FREQUENCIES.map((f) => <option key={f} value={f}>{FREQUENCY_LABELS[f]}</option>)}
            </select>
          </Field>
          <Field label="Overtime hours per week" htmlFor="othours" hint="Hours beyond 9 hours/day or 48 hours/week. Factories Act, 1948 s.59 pays them at TWICE (2×) the ordinary rate; Shops & Establishments Acts usually also 2× with state-specific thresholds; IT/ITeS is often policy-based 1.5×–2×. Enter the multiplier below; 200% is the Factories Act default. Overtime is ordinary taxable income and is generally NOT part of PF wages.">
            <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
          </Field>
          {otHoursWeekly > 0 && (
            <>
              <Field label="Ordinary gross hourly rate (₹)" htmlFor="otrate" hint="The rate your overtime is calculated from. Ordinary rate = (basic + DA + regular allowances) ÷ 26 days ÷ 8 hours.">
                <input id="otrate" inputMode="decimal" value={otRate} onChange={(e) => setOtRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime multiplier (% of ordinary rate)" htmlFor="otmult" hint="200% = twice the ordinary rate (Factories Act s.59). 150% is a common IT/ITeS policy rate. Cap 50 hours/quarter, 60 hours/week incl. overtime.">
                <input id="otmult" inputMode="decimal" value={otMultiplier} onChange={(e) => setOtMultiplier(e.target.value)} className={inputClass} />
              </Field>
            </>
          )}
        </div>

        {showOldInputs && (
          <>
            <h3 className="mt-8 text-base font-bold">Old-regime deductions</h3>
            <p className="mt-1 text-sm text-[var(--muted)]">These apply only in the old regime. The new regime gives no HRA benefit and no §80C / §80D deductions (except the employer NPS contribution under §80CCD(2), which is not modelled here).</p>
            <div className="mt-4 grid gap-5 sm:grid-cols-2">
              <Field label="HRA received per month (₹)" htmlFor="hra" hint="The house rent allowance on your payslip, per month. The exemption is the LEAST of: HRA received, rent paid − 10% of (basic + DA), and 50% of (basic + DA) in a metro / 40% elsewhere (s.10(13A), Rule 2A).">
                <input id="hra" inputMode="decimal" value={hraReceived} onChange={(e) => setHraReceived(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Rent paid per month (₹)" htmlFor="rent" hint="The rent you actually pay for your residential accommodation. If your rent is below 10% of your basic + DA, the exemption is nil — whatever the HRA on your payslip says.">
                <input id="rent" inputMode="decimal" value={rentPaid} onChange={(e) => setRentPaid(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Rented city" htmlFor="metro" hint="Metro cities for FY 2025-26 are Delhi, Mumbai, Kolkata and Chennai ONLY (50% limb). Bengaluru, Hyderabad, Pune and Ahmedabad are 40% cities for FY 2025-26 — they join the 50% list only from FY 2026-27 (Rule 279, Income-tax Rules 2026).">
                <select id="metro" value={hraMetro} onChange={(e) => setHraMetro(e.target.value as "non-metro" | "metro")} className={selectClass}>
                  <option value="non-metro">Non-metro city (40% of basic + DA)</option>
                  <option value="metro">Metro — Delhi, Mumbai, Kolkata or Chennai (50%)</option>
                </select>
              </Field>
              <Field label="§80C deductions per year (₹)" htmlFor="deductions80c" hint="Life insurance premium, PPF, ELSS, tuition fees, NSC, home-loan principal — combined limit ₹1,50,000. Your employee EPF contribution counts toward this limit, so do not add it again on top of your EPF.">
                <input id="deductions80c" inputMode="decimal" value={deductions80C} onChange={(e) => setDeductions80C(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Other Chapter VI-A deductions per year (₹)" htmlFor="otherded" hint="§80D health insurance (₹25,000 / ₹50,000), §24(b) home-loan interest (₹2,00,000 self-occupied), §80CCD(1B) NPS (₹50,000) and the rest, as one figure. Not itemised — the calculator does not check the individual limits.">
                <input id="otherded" inputMode="decimal" value={otherDeductions} onChange={(e) => setOtherDeductions(e.target.value)} className={inputClass} />
              </Field>
            </div>
          </>
        )}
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
                label={`Estimated in-hand salary · per ${FREQUENCY_LABELS[freq].toLowerCase()} · ${regime === "new" ? "new regime" : "old regime"} · FY 2025–26`}
                value={formatINR(result.netPerPeriod)}
                secondary={{ label: "In-hand, annual", value: formatINR(result.netAnnual) }}
                stats={[
                  { label: `Gross per ${FREQUENCY_LABELS[freq].toLowerCase()}`, value: formatINR(result.grossPerPeriod) },
                  { label: `Income tax, annual (${regime === "new" ? "new" : "old"})`, value: formatINR(result.annualFederalLiability) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                  { label: "EPF, annual", value: formatINR(result.inEpfAnnual ?? 0) },
                ]}
                footnote={
                  <>
                    {regime === "new" ? "New regime" : "Old regime"} tax {formatINR(result.annualFederalLiability)}/yr · {(result.inRegime === "new" ? result.inOldTaxAnnual : result.inNewTaxAnnual) !== undefined ? `${regime === "new" ? "Old regime" : "New regime"} would be ${formatINR(regime === "new" ? (result.inOldTaxAnnual ?? 0) : (result.inNewTaxAnnual ?? 0))}/yr — the ${result.inBetterRegime} regime leaves more in hand` : ""} · EPF {formatINR(result.inEpfAnnual ?? 0)}/yr · ESI {formatINR(result.inEsiAnnual ?? 0)}/yr · Professional tax {formatINR(result.inPtAnnual ?? 0)}/yr
                    {(result.inSurchargeAnnual ?? 0) > 0 ? ` · Surcharge ${formatINR(result.inSurchargeAnnual ?? 0)}` : ""}
                    {(result.inMarginalRelief87AAnnual ?? 0) > 0 ? ` · §87A marginal relief ${formatINR(result.inMarginalRelief87AAnnual ?? 0)}` : ""}
                  </>
                }
              />
            </div>
            <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} format={formatINR} plain />
            <div className="mt-6 border-t border-[#e6eaf0] pt-5">
              <ExportPanel
                bare
                hideLines
                title="India Take-Home Pay Calculator"
                filename="ceruv-india-take-home-pay-result"
                lines={[
                  { label: "Annual CTC (INR)", value: formatINR(num(salary)) },
                  { label: "Tax regime", value: regime === "new" ? "New regime" : "Old regime" },
                  { label: "Pay frequency", value: FREQUENCY_LABELS[freq] },
                  { label: `Gross per ${FREQUENCY_LABELS[freq].toLowerCase()}`, value: formatINR(result.grossPerPeriod) },
                  { label: "In-hand per period", value: formatINR(result.netPerPeriod) },
                  { label: "In-hand, annual", value: formatINR(result.netAnnual) },
                  { label: "Income tax, annual", value: formatINR(result.annualFederalLiability) },
                  { label: "EPF, annual", value: formatINR(result.inEpfAnnual ?? 0) },
                  { label: "ESI, annual", value: formatINR(result.inEsiAnnual ?? 0) },
                  { label: "Professional tax, annual", value: formatINR(result.inPtAnnual ?? 0) },
                  { label: "Marginal rate", value: formatPct(result.marginalRate) },
                ]}
                url="https://ceruv.com/calculators/india-take-home-pay"
              />
            </div>
          </div>

        </>
      ) : (
        <p role="alert" className="mt-4 text-sm leading-6 text-red-700">
          {error ?? "Enter a valid salary above ₹0 to see your estimated in-hand salary."}
        </p>
      )}
        </div>
      </div>

      {result && (
        <>
          <h2 className="mt-10 text-2xl font-bold text-[#0f1524]">Same salary, every pay frequency</h2>
          <p className="mt-1 text-sm text-[#4b5563]">Monthly figures are the annual net ÷ 12 — an average. Indian salary is monthly as standard; the weekly and fortnightly figures are the annual figures divided by the periods. The monthly tax figure is the annual liability ÷ 12 — an estimate of the TDS your employer deducts (s.192), not a statutory monthly table; the final liability is settled when you file your return.</p>
          <FrequencyTable rows={freqRows} format={formatINR} />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={result.assumptions}
            exclusions={result.exclusions}
            warnings={result.warnings}
            footerNote="This is an estimate based on the rules above, not tax advice and not a guarantee of your actual pay. Your employer's payroll system, CTC structure, pension plan and benefits can change the result. For an authoritative check, compare against your payslip (Form 16) or the Income Tax Department's guidance."
          />
        </>
      )}

      <section className="mt-10" aria-label="How the India take-home pay calculator works">
        <h2 className="text-2xl font-bold text-[#0f1524]">How it works</h2>
        <p className="mt-3 text-sm leading-7 text-[#4b5563]">Indian in-hand salary is built in six steps. First, the gross salary you enter — the salary on your payslip, not the CTC: CTC also includes the employer&apos;s EPF, gratuity and other employer costs that never reach your payslip — plus any overtime pay (Factories Act 2× by default). Second, income tax under BOTH regimes, side by side. The new regime (s.115BAC, the default): taxable income is gross minus the ₹75,000 standard deduction; slabs nil to ₹4 lakh, 5% to ₹8 lakh, 10% to ₹12 lakh, 15% to ₹16 lakh, 20% to ₹20 lakh, 25% to ₹24 lakh, 30% above; a resident whose taxable income is ₹12 lakh or less gets the §87A rebate of up to ₹60,000, so the tax is nil — and just above ₹12 lakh, marginal relief caps the tax at the excess over ₹12 lakh (so ₹12.5 lakh of taxable income pays ₹50,000 of tax, not ₹67,500). The old regime (opt-in): taxable income is gross minus the ₹50,000 standard deduction, minus the HRA exemption, minus §80C (capped at ₹1,50,000) and other Chapter VI-A deductions; slabs nil to ₹2.5 lakh, 5% to ₹5 lakh, 20% to ₹10 lakh, 30% above (nil to ₹3 lakh for 60–79, nil to ₹5 lakh for 80+); the §87A rebate is up to ₹12,500 at taxable income up to ₹5 lakh, with no marginal relief.</p>
        <p className="mt-3">Third, surcharge and cess. Surcharge is a percentage of the tax (not of the income) once total income crosses ₹50 lakh: 10% to ₹1 crore, 15% to ₹2 crore, 25% to ₹5 crore, and 25% above ₹5 crore in the new regime (capped) but 37% in the old regime — with marginal relief at each threshold, so the tax plus surcharge cannot exceed the tax at the threshold plus the excess income (at ₹51 lakh of taxable income the surcharge is cut from ₹1,11,000 to ₹70,000). Then the Health &amp; Education Cess: 4% of (tax + surcharge). Fourth, EPF: you pay 12% of your PF wages (basic + DA) — capped at the ₹25,000/month wage ceiling from 17 Sep 2026 (Notification S.O. 5109(E)), or on your full basic + DA if your employer contributes that way; the toggle matters, because the two give ₹3,000/month and ₹6,000/month on a ₹50,000 basic. Your employer pays another 12% (8.33% to EPS, capped at the ceiling, + 3.67% to EPF) on top of your pay — never deducted from it.</p>
        <p className="mt-3">Fifth, ESI: 0.75% of your gross wages — but only when you are covered, which means a monthly gross of ₹21,000 or less (₹25,000 for persons with disability). The ceiling is a coverage test, not a cap on the base: a covered employee contributes on full gross wages, and above the ceiling the contribution is ₹0. Your employer pays 3.25% on top. Sixth, professional tax: a state levy, capped at ₹2,500 a year per person, with different slabs in every state — Maharashtra charges men nothing to ₹7,500/month, ₹175 to ₹10,000 and ₹200/month (₹300 in February) above, while women pay nothing to ₹25,000/month; Karnataka charges nothing below ₹25,000/month and ₹200/month (₹300 in February) from ₹25,000; West Bengal has five bands from ₹110 to ₹200 a month; Telangana charges ₹150 to ₹20,000 and ₹200 above; Delhi charges nothing. A flat ₹200/month is wrong for many states — which is why the calculator asks for your state.</p>
        <p className="mt-3">Three Indian traps this calculator handles explicitly. The EPF ceiling: it rose from ₹15,000 to ₹25,000 a month on 17 Sep 2026, and many calculators still use the old ceiling — or assume full-basic contributions without saying so. The §87A marginal relief: just above ₹12 lakh of taxable income, the tax is capped at the excess over ₹12 lakh — without it, a ₹12.5 lakh income would be taxed ₹67,500 instead of ₹50,000. And the regime comparison: the new regime wins for most salaried people without large deductions, but the old regime can win when the HRA exemption, §80C, §80D, home-loan interest and NPS add up — the calculator always shows both figures, so you can see the crossover instead of guessing. TDS is your employer&apos;s monthly estimate of the annual tax (s.192) — the monthly figure here is the annual liability ÷ 12, and the final liability is settled when you file your return.</p>
      </section>

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">New regime or old regime — which should I choose?</h3><p>The new regime has lower rates, a ₹12,75,000 standard deduction and a §87A rebate up to ₹12,00,000 of taxable income. The old regime lets you claim HRA and §80C/§80D deductions. This calculator shows both — the regime that leaves more in hand is the better one for you.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is EPF?</h3><p>The Employees&apos; Provident Fund: 12% of your basic + DA from you, and 12% from your employer. Your share is deducted from your pay; the employer&apos;s share is on top.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is professional tax?</h3><p>A state tax, usually ₹200 a month — ₹2,500 a year maximum in Maharashtra, ₹2,400 a year in Karnataka.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does overtime change my tax?</h3><p>Overtime is ordinary taxable income. The Factories Act pays 2× the ordinary rate for hours beyond 9 a day or 48 a week.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
