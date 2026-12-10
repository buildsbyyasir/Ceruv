"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { calculateMissouriPaycheck, MO_DATASET, type MissouriEarningsCity } from "@/lib/tax/us-states-b";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const TIER_A_STATES = [
  { href: "/calculators/california-paycheck", name: "California" },
  { href: "/calculators/michigan-paycheck", name: "Michigan" },
  { href: "/calculators/maryland-paycheck", name: "Maryland" },
  { href: "/calculators/missouri-paycheck", name: "Missouri" },
  { href: "/calculators/oklahoma-paycheck", name: "Oklahoma" },
];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function MissouriPaycheckCalculator() {
  const router = useRouter();
  const [payType, setPayType] = useState<"salary" | "hourly">("salary");
  const [salary, setSalary] = useState("52000");
  const [hourlyRate, setHourlyRate] = useState("25");
  const [regHours, setRegHours] = useState("40");
  const [otHours, setOtHours] = useState("0");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [spouseWorks, setSpouseWorks] = useState(true);
  const [preTax, setPreTax] = useState("0");
  const [postTax, setPostTax] = useState("0");
  const [earningsCity, setEarningsCity] = useState<MissouriEarningsCity>("none");

  const annualGross = useMemo(() => {
    if (payType === "hourly") {
      return (num(regHours) * num(hourlyRate) + num(otHours) * num(hourlyRate) * 1.5) * 52;
    }
    return num(salary);
  }, [payType, salary, hourlyRate, regHours, otHours]);

  const result = useMemo(() => {
    if (annualGross <= 0 || annualGross > 10_000_000) return null;
    try {
      return calculateMissouriPaycheck({
        grossAnnual: annualGross,
        status,
        frequency: freq,
        preTaxAnnual: num(preTax),
        postTaxAnnual: num(postTax),
        spouseWorks,
        earningsCity,
      });
    } catch {
      return null;
    }
  }, [annualGross, status, freq, preTax, postTax, spouseWorks, earningsCity]);

  const exportLines = useMemo(() => {
    if (!result) return [];
    const lines = result.lines.map((l) => ({
      label: l.label,
      value: `${formatUSD(l.amountPerPeriod)} / paycheck · ${formatUSD(l.amountAnnual)} / year`,
    }));
    lines.push({ label: "Take-home pay (net)", value: `${formatUSD(result.netPerPeriod)} / paycheck · ${formatUSD(result.netAnnual)} / year` });
    lines.push({ label: "Monthly take-home", value: formatUSD(result.netAnnual / 12) });
    lines.push({ label: "Effective tax rate", value: formatPct(result.effectiveRate) });
    return lines;
  }, [result]);

  const hourlyBelowFederal = payType === "hourly" && num(hourlyRate) > 0 && num(hourlyRate) < 7.25;

  return (
    <CalculatorShell
      title="Missouri Paycheck Calculator"
      intro="See your 2026 take-home pay after federal tax, FICA and Missouri withholding — per paycheck, per month and per year."
      breadcrumb="Missouri paycheck"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/california-paycheck", name: "California paycheck calculator" },
        { href: "/calculators/michigan-paycheck", name: "Michigan paycheck calculator" },
        { href: "/calculators/maryland-paycheck", name: "Maryland paycheck calculator" },
        { href: "/calculators/oklahoma-paycheck", name: "Oklahoma paycheck calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/bonus", name: "Bonus calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm md:p-8" aria-label="Missouri paycheck inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Change state" htmlFor="state-select" hint="You're viewing the Missouri calculator. Pick another state to open its calculator.">
            <select id="state-select" value="/calculators/missouri-paycheck" onChange={(e) => router.push(e.target.value)} className={selectClass}>
              {TIER_A_STATES.map((s) => (
                <option key={s.href} value={s.href}>{s.name}</option>
              ))}
            </select>
          </Field>
          <Field label="Pay type" htmlFor="paytype">
            <select id="paytype" value={payType} onChange={(e) => setPayType(e.target.value as "salary" | "hourly")} className={selectClass}>
              <option value="salary">Salary (annual)</option>
              <option value="hourly">Hourly</option>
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
              <Field label="Overtime hours per week (1.5×)" htmlFor="othours" hint="FLSA overtime: 1.5× the regular rate for hours over 40 in a workweek.">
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
          {status === "married-joint" && (
            <div className="flex items-end pb-1">
              <label className="flex items-start gap-3 text-sm font-semibold">
                <input type="checkbox" checked={spouseWorks} onChange={(e) => setSpouseWorks(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
                <span>My spouse also works <span className="block text-xs font-normal text-[var(--muted)]">Missouri standard deduction is $16,100 when your spouse works, $32,200 when they don&apos;t (MO W-4 Line 1).</span></span>
              </label>
            </div>
          )}
          <Field label="Pre-tax deductions, annual (USD)" htmlFor="pretax" hint="401(k)-type: lowers income-tax wages, but not Social Security/Medicare wages.">
            <input id="pretax" inputMode="decimal" value={preTax} onChange={(e) => setPreTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Post-tax deductions, annual (USD)" htmlFor="posttax" hint="Roth 401(k) and other post-tax deductions — reduce take-home only.">
            <input id="posttax" inputMode="decimal" value={postTax} onChange={(e) => setPostTax(e.target.value)} className={inputClass} />
          </Field>
          <Field label="City earnings tax" htmlFor="earnings" hint="St. Louis and Kansas City each levy a 1.0% earnings tax. No other Missouri city is verified as levying one.">
            <select id="earnings" value={earningsCity} onChange={(e) => setEarningsCity(e.target.value as MissouriEarningsCity)} className={selectClass}>
              <option value="none">None — no earnings tax</option>
              <option value="st-louis">St. Louis (1.0%)</option>
              <option value="kansas-city">Kansas City (1.0%)</option>
            </select>
          </Field>
        </div>
      </section>

      {hourlyBelowFederal && (
        <p role="alert" className="mt-6 text-sm text-red-700">Hourly rate is below the federal minimum wage of $7.25/hour.</p>
      )}

      {result ? (
        <>
          <section className="mt-8 rounded-3xl bg-[var(--ink)] p-6 text-white md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-white/60">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-white/15 pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-white/50">Gross per paycheck</p><p className="mt-1 font-bold">{formatUSD(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-white/50">Take-home, annual</p><p className="mt-1 font-bold">{formatUSD(result.netAnnual)}</p></div>
              <div><p className="text-xs text-white/50">Monthly take-home</p><p className="mt-1 font-bold">{formatUSD(result.netAnnual / 12)}</p></div>
              <div><p className="text-xs text-white/50">Effective tax rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-white/50">
              Marginal federal rate {formatPct(result.marginalFederalRate)} · Missouri top rate 4.7% ·
              Annual federal tax liability (est.) {formatUSD(result.federalLiabilityAnnual)} · Withheld over the year (est.) {formatUSD(result.federalWithholdingAnnual)}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />

          <ExportPanel
            title="Missouri Paycheck Calculator — Ceruv (2026)"
            filename="ceruv-missouri-paycheck-2026"
            lines={exportLines}
            url="https://ceruv.com/calculators/missouri-paycheck"
          />

          <section className="mt-6 rounded-2xl border border-[var(--line)] bg-white p-5 text-sm leading-6 shadow-sm" aria-label="Estimated withholding">
            <h2 className="font-bold">Estimated withholding — what your paycheck may actually show</h2>
            <p className="mt-2 text-[var(--muted)]">
              Federal withholding (IRS Pub. 15-T Worksheet 1A) {formatUSD(result.federalWithholdingPerPeriod)} per paycheck · Missouri withholding
              (DOR formula) {formatUSD(result.stateWithholdingPerPeriod ?? 0)} per paycheck · Social Security {formatUSD(result.socialSecurityPerPeriod)} ·
              Medicare {formatUSD(result.medicarePerPeriod)}.
              Estimated withheld take-home: <strong>{formatUSD(
                result.grossPerPeriod -
                  (result.federalWithholdingPerPeriod +
                    (result.stateWithholdingPerPeriod ?? 0) +
                    result.socialSecurityPerPeriod +
                    result.medicarePerPeriod +
                    Math.round((result.additionalMedicareWithheldAnnual / result.periods) * 100) / 100 +
                    Math.round((result.preTaxAnnual / result.periods) * 100) / 100 +
                    Math.round((result.postTaxAnnual / result.periods) * 100) / 100 +
                    (result.earningsTaxAnnual > 0 ? Math.round((result.earningsTaxAnnual / result.periods) * 100) / 100 : 0)),
              )}</strong> per paycheck.
            </p>
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              Withholding is your employer&apos;s per-paycheck estimate — it is not your final tax. The federal line in the main result is the ANNUAL
              LIABILITY divided by pay periods, not the Pub. 15-T withholding above — the two are different numbers and must not be confused. Missouri
              withholding is rounded to the nearest whole dollar per paycheck (DOR rule). Supplemental pay paid separately may be withheld at a flat 4.7%.
            </p>
          </section>

          <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
            <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
            <p className="mt-2">
              Missouri withholds on a graduated table: 0% on the first $1,348 of taxable income, then 2%, 2.5%, 3%, 3.5%, 4% and 4.5% up to $9,436,
              and 4.7% above that. The Missouri standard deduction follows the federal amounts — $16,100 single, $32,200 married when the spouse does
              not work, $24,150 head of household — and there is no separate state exemption step in the withholding formula. The Department of Revenue
              rounds each full bracket&apos;s tax to a whole dollar and rounds the per-paycheck withholding to the nearest whole dollar. Federal tax uses
              the 2026 brackets; Social Security (6.2%) stops at $184,500 of wages for the year and Medicare (1.45%) applies to all wages. St. Louis
              and Kansas City each add a 1.0% earnings tax on gross wages.
            </p>
            <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Worked example</h2>
            <p className="mt-2">
              Single, $25 an hour, 40 hours a week ($52,000 a year), biweekly: federal liability $4,060.00 a year ($156.15 per paycheck), Social
              Security $124.00, Medicare $29.00, Missouri withholding $58 per paycheck ($1,506.81 a year) — take-home $1,632.85 per paycheck. A
              St. Louis or Kansas City worker pays a further $20.00 per paycheck in earnings tax. The Department of Revenue&apos;s own example checks
              out exactly: married, spouse works, $35,000 a year → $707.81 of Missouri withholding a year ($59 a month).
            </p>
            <h2 className="mt-8 text-lg font-bold text-[var(--ink)]">Frequently asked questions</h2>
            <div className="mt-2 space-y-4">
              <div><p className="font-bold text-[var(--ink)]">Why are there two different federal numbers?</p><p>Because withholding and liability are different calculations. The main result shows the annual federal liability divided by pay periods; the withholding box shows the Pub. 15-T withholding your employer actually takes from each paycheck. They are close for steady pay, but they are not the same number.</p></div>
              <div><p className="font-bold text-[var(--ink)]">Why is Missouri withholding a whole dollar?</p><p>The Department of Revenue requires amounts withheld to be rounded to the nearest whole dollar. The annual Missouri figure is exact; the per-paycheck figure is the rounded one.</p></div>
              <div><p className="font-bold text-[var(--ink)]">Do I owe the 1% earnings tax?</p><p>Only in St. Louis or Kansas City. It is 1.0% of gross wages for residents, and for nonresidents on income earned inside the city. No other Missouri city is verified as levying an earnings tax.</p></div>
              <div><p className="font-bold text-[var(--ink)]">What happens when I pass the Social Security wage base?</p><p>Social Security stops. At $200,000 a year paid biweekly, paycheck 24 is the crossing paycheck ($469.77 of Social Security on the remaining base) and paychecks 25–26 have $0 Social Security, so they are larger.</p></div>
            </div>
          </section>

          <AssumptionsPanel
            datasetVersion={result.datasetVersion}
            verifiedAt={result.verifiedAt}
            taxYear={result.taxYear}
            sources={result.sources}
            assumptions={[
              "Federal line in the main result: ANNUAL LIABILITY (2026 brackets on taxable income after the standard deduction), divided by pay periods — labelled, not presented as withholding.",
              "Missouri line: DOR 2026 withholding formula (graduated table, DOR rounded-bracket base $263 + 4.7% over $9,436), rounded to the nearest whole dollar per paycheck.",
              "Missouri standard deduction: $16,100 single / spouse works, $32,200 married spouse does not work, $24,150 head of household. No separate state exemption step.",
              "No pre-tax deductions unless you enter them. Entered pre-tax deductions are treated as 401(k)-type: they reduce income-tax wages, not Social Security/Medicare wages.",
              "Earnings tax only when you select St. Louis or Kansas City (1.0% of gross wages).",
            ]}
            exclusions={[
              "The Missouri annual-liability (MO-1040) table — not separately verified; the DOR withholding formula is used and labelled as withholding.",
              "Any Missouri-specific overtime rule beyond FLSA — not verified.",
              "The St. Louis 0.5% employer payroll expense tax — employer-paid, not an employee deduction.",
              "Self-employment tax and estimated quarterly payments.",
            ]}
            warnings={result.warnings}
          />
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid pay amount above $0 (and up to $10,000,000 annualised) to see your estimated take-home pay.</p>
      )}

      <p className="mt-8 text-xs leading-5 text-[var(--muted)]">
        Tax year 2026 — figures verified 10 Dec 2026. Dataset {MO_DATASET.version}. The Missouri withholding formula was read directly from the
        Department of Revenue&apos;s 2026 PDF; the federal per-paycheck withholding (Pub. 15-T) and the FICA rates are from the already-verified
        federal dataset. The MO-1040 annual table was not separately verified.
      </p>
    </CalculatorShell>
  );
}
