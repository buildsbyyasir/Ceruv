"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { INDIANA_COUNTIES, indianaPaycheck } from "@/lib/tax/us-states-a";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const TIER_A_STATES = [
  { href: "/calculators/north-carolina-paycheck", name: "North Carolina" },
  { href: "/calculators/tennessee-paycheck", name: "Tennessee" },
  { href: "/calculators/south-carolina-paycheck", name: "South Carolina" },
  { href: "/calculators/indiana-paycheck", name: "Indiana" },
  { href: "/calculators/ohio-paycheck", name: "Ohio" },
  { href: "/calculators/virginia-paycheck", name: "Virginia" },
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function IndianaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("22");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("6");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [countyCode, setCountyCode] = useState("");
  const [personal, setPersonal] = useState("1");
  const [dependents, setDependents] = useState("0");
  const [firstTime, setFirstTime] = useState("0");
  const [adopted, setAdopted] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return indianaPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        countyCode: countyCode || undefined,
        exemptions: {
          personal: Math.floor(num(personal)),
          dependents: Math.floor(num(dependents)),
          firstTimeDependents: Math.floor(num(firstTime)),
          adoptedChildren: Math.floor(num(adopted)),
        },
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, countyCode, personal, dependents, firstTime, adopted]);

  return (
    <CalculatorShell
      title="Indiana Paycheck Calculator"
      intro="Work out your Indiana take-home pay. Enter your salary or hourly pay, pay frequency and county to see your net pay per paycheck and per year."
      breadcrumb="Indiana paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...TIER_A_STATES.filter((s) => s.href !== "/calculators/indiana-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm md:p-8" aria-label="Indiana paycheck inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="Indiana is fixed on this page — pick another Tier A state to switch.">
            <select id="change-state" value="/calculators/indiana-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
              {TIER_A_STATES.map((s) => <option key={s.href} value={s.href}>{s.name}</option>)}
            </select>
          </Field>
          <Field label="Pay type" htmlFor="paytype">
            <select id="paytype" value={payType} onChange={(e) => setPayType(e.target.value as "salary" | "hourly")} className={selectClass}>
              <option value="salary">Annual salary</option>
              <option value="hourly">Hourly rate</option>
            </select>
          </Field>
          {payType === "salary" ? (
            <Field label="Annual salary (USD)" htmlFor="salary">
              <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
            </Field>
          ) : (
            <>
              <Field label="Hourly rate (USD)" htmlFor="rate">
                <input id="rate" inputMode="decimal" value={hourlyRate} onChange={(e) => setHourlyRate(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Regular hours per week" htmlFor="reghours">
                <input id="reghours" inputMode="decimal" value={regHours} onChange={(e) => setRegHours(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="Hours over 40 in a workweek, paid at time-and-a-half (FLSA).">
                <input id="othours" inputMode="decimal" value={otHours} onChange={(e) => setOtHours(e.target.value)} className={inputClass} />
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
          <Field label="Indiana county (required for county tax)" htmlFor="county" hint="County of residence as of 1 January (or work county if you live out of state). Rates are the DN1 withholding rates effective 1 Oct 2026.">
            <select id="county" value={countyCode} onChange={(e) => setCountyCode(e.target.value)} className={selectClass}>
              <option value="">No county selected — county tax excluded</option>
              {INDIANA_COUNTIES.map((c) => (
                <option key={c.code} value={c.code}>{c.county} — {(c.rate * 100).toFixed(2)}%</option>
              ))}
            </select>
          </Field>
          <Field label="WH-4 personal exemptions" htmlFor="personal" hint="$1,000 each per year (WH-4 line 5). Default 1.">
            <input id="personal" inputMode="decimal" value={personal} onChange={(e) => setPersonal(e.target.value)} className={inputClass} />
          </Field>
          <Field label="WH-4 dependent exemptions" htmlFor="dependents" hint="$1,500 each per year (WH-4 line 6).">
            <input id="dependents" inputMode="decimal" value={dependents} onChange={(e) => setDependents(e.target.value)} className={inputClass} />
          </Field>
          <Field label="WH-4 first-time dependent exemptions" htmlFor="firsttime" hint="$1,500 each per year (WH-4 line 7).">
            <input id="firsttime" inputMode="decimal" value={firstTime} onChange={(e) => setFirstTime(e.target.value)} className={inputClass} />
          </Field>
          <Field label="WH-4 adopted child exemptions" htmlFor="adopted" hint="$3,000 each per year (WH-4 line 8).">
            <input id="adopted" inputMode="decimal" value={adopted} onChange={(e) => setAdopted(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages. Still subject to Social Security and Medicare.">
            <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </section>

      {result ? (
        <>
          <section className="mt-8 rounded-3xl bg-[var(--ink)] p-6 text-white md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-white/60">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-white/50">Gross per paycheck</p><p className="mt-1 font-bold">{formatUSD(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-white/50">Take-home, annual</p><p className="mt-1 font-bold">{formatUSD(result.netAnnual)}</p></div>
              <div><p className="text-xs text-white/50">Indiana state tax, annual</p><p className="mt-1 font-bold">{formatUSD(result.stateTaxAnnual - result.countyTaxAnnual)}</p></div>
              <div><p className="text-xs text-white/50">County tax, annual</p><p className="mt-1 font-bold">{result.countyName ? formatUSD(result.countyTaxAnnual) : "Not selected"}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-white/50">
              Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
              {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />

          {!result.countyName && (
            <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6" role="alert">
              <p className="font-bold">County tax excluded — select your county</p>
              <p className="mt-1">Indiana counties levy their own income tax on top of the flat 2.95% state rate — from 0.50% (Porter) to 3.00% (Randolph). With no county selected, the county line above is $0.00 and your take-home is overstated by the county tax. Pick your county of residence as of 1 January above (Marion 2.02%, Lake 1.50%, Allen 1.59%, Hamilton 1.10%, St. Joseph 1.75%).</p>
            </section>
          )}

          <ExportPanel
            title="Indiana Paycheck Calculator — Your take-home pay estimate"
            filename="ceruv-indiana-paycheck-2026-take-home"
            url="https://ceruv.com/calculators/indiana-paycheck"
            lines={[
              { label: "Take-home pay per paycheck", value: formatUSD(result.netPerPeriod) },
              { label: "Take-home pay per year", value: formatUSD(result.netAnnual) },
              { label: "Gross pay per paycheck", value: formatUSD(result.grossPerPeriod) },
              { label: "Gross pay per year", value: formatUSD(result.grossAnnual) },
              { label: "Federal income tax withheld (Pub. 15-T) per paycheck", value: formatUSD(result.federalWithholdingPerPeriod) },
              { label: "Federal income tax withheld (Pub. 15-T) per year", value: formatUSD(result.federalWithholdingAnnual) },
              { label: "Annual federal tax liability (est.) — separate from withholding", value: formatUSD(result.federalLiabilityAnnual) },
              { label: "Social Security per paycheck", value: formatUSD(result.socialSecurityPerPeriod) },
              { label: "Medicare per paycheck", value: formatUSD(result.medicarePerPeriod + result.additionalMedicarePerPeriod) },
              { label: "Indiana state income tax withheld (2.95%) per paycheck", value: formatUSD(result.stateTaxPerPeriod - result.countyTaxPerPeriod) },
              { label: "Indiana state income tax withheld (2.95%) per year", value: formatUSD(result.stateTaxAnnual - result.countyTaxAnnual) },
              { label: "County tax per paycheck", value: result.countyName ? `${formatUSD(result.countyTaxPerPeriod)} (${result.countyName} County)` : "$0.00 — no county selected, excluded" },
              { label: "County tax per year", value: result.countyName ? formatUSD(result.countyTaxAnnual) : "$0.00 — no county selected, excluded" },
            ]}
          />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={2026}
            sources={result.sources}
            assumptions={[
              "W-2 employee, one job, no W-4 Step 2 box, no Step 3 credits or Step 4 amounts.",
              "Indiana state tax is a flat 2.95% on withholding taxable wages (gross less WH-4 deduction constants).",
              "County tax uses the DN1 (R47 / 10-26) withholding rate for the selected county, effective 1 Oct 2026; county is determined as of 1 January.",
              "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
            ]}
            exclusions={[
              "The IT-40 annual-return treatment (annual exemptions, taxable-income definition, SB 243 deductions) was not verified — the annual figure is the withholding total, not a return liability.",
              "Boone County's claimed 1.7025% blended annual rate (IB #32 not read) — the 1.71% withholding rate is used.",
              "Bonuses and supplemental wages — see the bonus calculator.",
              "Age 65+ / blindness additions to the federal standard deduction.",
            ]}
            warnings={result.warnings}
          />
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary or hourly rate above $0 to see your estimated take-home pay.</p>
      )}

      <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A. Social Security (6.2%) applies only to the first $184,500 of wages in 2026; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. Indiana then withholds 2.95% on your taxable wages (gross less your WH-4 exemptions: $1,000 personal, $1,500 per dependent, $1,500 first-time dependent, $3,000 per adopted child), plus your county&apos;s rate — all 92 counties are in the list, from 0.50% in Porter to 3.00% in Randolph.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $65,000, single, biweekly, no county</h2>
        <p className="mt-2">Gross $2,500.00 per paycheck. Federal withholding $216.15, Social Security $155.00, Medicare $36.25, Indiana state tax $72.62 (on $2,461.54 after the $38.46 biweekly WH-4 constant), county $0.00 — take-home <strong className="text-[var(--ink)]">$2,019.98</strong> per paycheck. In Marion County (2.02%) the same paycheck would carry $21.39 of county tax.</p>
      </section>
    </CalculatorShell>
  );
}
