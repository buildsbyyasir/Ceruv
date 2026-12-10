"use client";

import { useMemo, useState } from "react";
import { formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { southCarolinaPaycheck } from "@/lib/tax/us-states-a";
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

export default function SouthCarolinaPaycheckCalculator() {
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("65000");
  const [hourlyRate, setHourlyRate] = useState("22");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("8");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [allowances, setAllowances] = useState("0");

  const annualGross = useMemo(() => {
    if (payType === "salary") return num(salary);
    return Math.round((num(hourlyRate) * num(regHours) + num(hourlyRate) * 1.5 * num(otHours)) * 52 * 100) / 100;
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0) return null;
    try {
      return southCarolinaPaycheck({
        grossAnnual: annualGross,
        frequency: freq,
        status,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        scW4Allowances: Math.floor(num(allowances)),
      });
    } catch {
      return null;
    }
  }, [annualGross, freq, status, ytd, k401Pct, allowances]);

  const scGap = result ? Math.round((result.stateWithholdingAnnual - result.stateLiabilityAnnual) * 100) / 100 : 0;

  return (
    <CalculatorShell
      title="South Carolina Paycheck Calculator"
      intro="Calculate your South Carolina take-home pay for 2026. Enter your salary or hourly pay and see your SC paycheck after federal tax, South Carolina tax, Social Security and Medicare — per pay period."
      breadcrumb="South Carolina paycheck"
      related={[
        { href: "/calculators/paycheck", name: "US paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
        ...TIER_A_STATES.filter((s) => s.href !== "/calculators/south-carolina-paycheck").map((s) => ({ href: s.href, name: `${s.name} paycheck calculator` })),
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm md:p-8" aria-label="South Carolina paycheck inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="change-state" hint="South Carolina is fixed on this page — pick another Tier A state to switch.">
            <select id="change-state" value="/calculators/south-carolina-paycheck" onChange={(e) => { if (e.target.value) window.location.assign(e.target.value); }} className={selectClass}>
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
          <Field label="SC W-4 allowances" htmlFor="allowances" hint="0 allowances: no $5,000-per-allowance or 10% standard deduction under WH-1603F. Default 0.">
            <input id="allowances" inputMode="decimal" value={allowances} onChange={(e) => setAllowances(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
            <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal and SC withholding wages. Still subject to Social Security and Medicare.">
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
              <div><p className="text-xs text-white/50">SC withheld, annual</p><p className="mt-1 font-bold">{formatUSD(result.stateWithholdingAnnual)}</p></div>
              <div><p className="text-xs text-white/50">SC liability (Act 110), annual</p><p className="mt-1 font-bold">{formatUSD(result.stateLiabilityAnnual)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-white/50">
              Annual federal tax liability (est.): {formatUSD(result.federalLiabilityAnnual)} · Federal withheld over the year (est.): {formatUSD(result.federalWithholdingAnnual)}
              {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />

          <section className="mt-6 rounded-2xl border border-amber-300 bg-amber-50 p-5 text-sm leading-6" role="alert">
            <p className="font-bold">South Carolina withholds more than you will owe in 2026 — read this</p>
            <p className="mt-1">
              Act 110 of 2026 rewrote the annual tax: SC taxable income under $30,000 is taxed at <strong>1.99%</strong>, and $30,000 or more at <strong>5.21% minus $966</strong>. Your 2026 SC liability is <strong>{formatUSD(result.stateLiabilityAnnual)}</strong> a year. But the 2026 withholding formula (SCDOR WH-1603F, Rev. 11/4/25) was published <em>before</em> Act 110 and still withholds at up to <strong>6%</strong>, so <strong>{formatUSD(result.stateWithholdingAnnual)}</strong> is withheld over the year — <strong>{formatUSD(scGap)} more</strong> than the liability. The difference usually comes back as a refund. Withholding and liability are different computations and are never averaged: the per-paycheck line uses WH-1603F, the annual line uses Act 110.
            </p>
            <p className="mt-2 text-xs text-[var(--muted)]">
              SC taxable income starts from federal AGI less the SC Income Adjusted Deduction (SCIAD: $15,000 single / $22,500 head of household / $30,000 joint, phasing out as income rises) — the federal standard deduction does not reduce SC income. Sources: SCDOR Information Letter #26-20 (Act 110); SCDOR WH-1603F. The WH-1603F formula is corroborated (official PDF text via search index plus agreeing transcriptions; the direct SCDOR fetch was rate-limited) — it must be re-fetched directly before publish.
            </p>
          </section>

          <ExportPanel
            title="South Carolina Paycheck Calculator — Your take-home pay estimate"
            filename="ceruv-south-carolina-paycheck-2026-take-home"
            url="https://ceruv.com/calculators/south-carolina-paycheck"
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
              { label: "SC income tax withheld (WH-1603F) per paycheck", value: formatUSD(result.stateWithholdingPerPeriod) },
              { label: "SC income tax withheld (WH-1603F) per year", value: formatUSD(result.stateWithholdingAnnual) },
              { label: "SC income tax liability (Act 110) per year — separate from withholding", value: formatUSD(result.stateLiabilityAnnual) },
              { label: "SC over-withholding (withheld minus liability) per year", value: formatUSD(scGap) },
            ]}
          />

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={2026}
            sources={result.sources}
            assumptions={[
              "W-2 employee, one job, no W-4 Step 2 box, no Step 3 credits or Step 4 amounts; SC W-4 allowances as entered (default 0).",
              "Per-paycheck SC tax uses the WH-1603F formula (0% / 3% / 6%); the annual SC tax uses Act 110 (1.99% / 5.21% − $966) on federal AGI less the SCIAD.",
              "Hourly pay annualises the entered week over 52 weeks; real overtime varies week to week.",
            ]}
            exclusions={[
              "SC dependent / age-65 deduction amounts (not stated in IL26-20 — not modelled).",
              "No SC local income tax input (no authoritative citation for the $0 local-tax claim yet).",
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
        <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A. Social Security (6.2%) applies only to the first $184,500 of wages in 2026; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. South Carolina is the unusual one in 2026: the withholding formula on your pay stub and the tax on your return use different rate structures, because Act 110 (signed 30 March 2026) changed the annual tax after the withholding tables were published. Overtime follows the federal FLSA: hours over 40 in a workweek at not less than 1.5× the regular rate.</p>
        <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example — $65,000, single, biweekly</h2>
        <p className="mt-2">Gross $2,500.00 per paycheck. Federal withholding $216.15, SC withholding $124.77, Social Security $155.00, Medicare $36.25 — take-home <strong className="text-[var(--ink)]">$1,967.83</strong> per paycheck. SC liability under Act 110 is $1,993.80 a year (SCIAD $8,190), while $3,243.90 is withheld — $1,250.10 over-withheld, refundable at filing.</p>
      </section>
    </CalculatorShell>
  );
}
