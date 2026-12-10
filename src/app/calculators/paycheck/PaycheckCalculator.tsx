"use client";

import { useMemo, useState } from "react";
import { formatPct, formatUSD, FREQUENCY_LABELS, type Frequency } from "@/lib/money";
import { calculatePaycheck, US_NO_INCOME_TAX_STATES, US_STATE_NAMES, type PaycheckResult } from "@/lib/tax/engine";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { Breakdown, FrequencyTable } from "@/components/calculator/Breakdown";
import { AssumptionsPanel } from "@/components/calculator/AssumptionsPanel";

const FREQUENCIES: Frequency[] = ["weekly", "biweekly", "semimonthly", "monthly"];
const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s%]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function PaycheckCalculator({ embedded = false }: { embedded?: boolean } = {}) {
  const [salary, setSalary] = useState("75000");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [stateCode, setStateCode] = useState("");
  const [ytd, setYtd] = useState("0");
  const [k401Pct, setK401Pct] = useState("0");
  const [step2, setStep2] = useState(false);
  const [step3, setStep3] = useState("0");
  const [step4b, setStep4b] = useState("0");
  const [extra, setExtra] = useState("0");
  const [otPremium, setOtPremium] = useState("0");
  const [magi, setMagi] = useState("");
  const [otInW4, setOtInW4] = useState(false);

  const result = useMemo<PaycheckResult | null>(() => {
    const annualGross = num(salary);
    if (salary.trim() === "" || annualGross <= 0) return null;
    try {
      return calculatePaycheck({
        countryCode: "US",
        taxYear: 2026,
        filingStatus: status,
        annualGross,
        frequency: freq,
        stateCode: stateCode || undefined,
        ytdWagesBefore: num(ytd),
        preTax401kAnnual: (annualGross * num(k401Pct)) / 100,
        step2Checked: step2,
        step3CreditsAnnual: num(step3),
        step4bDeductionsAnnual: num(step4b),
        extraWithholdingPerPeriod: num(extra),
        qualifiedOTPremiumAnnual: num(otPremium),
        magiAnnual: magi.trim() === "" ? annualGross : num(magi),
        otDeductionInW4: otInW4,
      });
    } catch {
      return null;
    }
  }, [salary, freq, status, stateCode, ytd, k401Pct, step2, step3, step4b, extra, otPremium, magi, otInW4]);

  const freqRows = useMemo(() => {
    if (!result) return [];
    return FREQUENCIES.map((f) => {
      try {
        const r = calculatePaycheck({
          countryCode: "US", taxYear: 2026, filingStatus: status,
          annualGross: num(salary), frequency: f,
          stateCode: stateCode || undefined,
          ytdWagesBefore: num(ytd),
          preTax401kAnnual: (num(salary) * num(k401Pct)) / 100,
          step2Checked: step2, step3CreditsAnnual: num(step3),
          step4bDeductionsAnnual: num(step4b), extraWithholdingPerPeriod: num(extra),
          qualifiedOTPremiumAnnual: num(otPremium),
          magiAnnual: magi.trim() === "" ? num(salary) : num(magi),
          otDeductionInW4: otInW4,
        });
        return { label: FREQUENCY_LABELS[f], gross: r.grossPerPeriod, net: r.netPerPeriod };
      } catch {
        return { label: FREQUENCY_LABELS[f], gross: 0, net: 0 };
      }
    });
  }, [result, salary, status, stateCode, ytd, k401Pct, step2, step3, step4b, extra, otPremium, magi, otInW4]);

  const stateOptions = useMemo(
    () =>
      Object.entries(US_STATE_NAMES).sort((a, b) => a[1].localeCompare(b[1])),
    [],
  );

  return (
    <CalculatorShell
      embedded={embedded}
      title={embedded ? undefined : "Paycheck calculator"}
      intro={
        embedded
          ? undefined
          : "Enter your salary and W-4 details to see an estimated take-home paycheck for 2026 — federal withholding (IRS Pub. 15-T), Social Security, and Medicare, line by line."
      }
      breadcrumb={embedded ? undefined : "Take-home pay"}
      related={
        embedded
          ? undefined
          : [
              { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
              { href: "/calculators/overtime", name: "Overtime calculator" },
              { href: "/calculators/bonus", name: "Bonus calculator" },
              { href: "/calculators/pay-raise", name: "Pay raise calculator" },
            ]
      }
    >
      <section className={embedded ? "" : "mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-sm md:p-8"} aria-label="Paycheck inputs">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Annual salary (USD)" htmlFor="salary">
            <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
          </Field>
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
          <Field label="State where you work" htmlFor="state" hint="No-income-tax states are calculated at $0. Other states are not implemented yet — the result will say so clearly instead of guessing.">
            <select id="state" value={stateCode} onChange={(e) => setStateCode(e.target.value)} className={selectClass}>
              <option value="">Federal only (no state selected)</option>
              {stateOptions.map(([code, name]) => (
                <option key={code} value={code}>{name}{US_NO_INCOME_TAX_STATES[code] ? " — no state income tax" : ""}</option>
              ))}
            </select>
          </Field>
          {!embedded && (
            <>
              <Field label="Wages already paid this year, same employer (USD)" htmlFor="ytd" hint="Used for the Social Security wage-base cap ($184,500) and Additional Medicare threshold. Leave 0 in January.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Pre-tax 401(k) contribution (% of salary)" htmlFor="k401" hint="Lowers federal withholding wages. Still subject to Social Security and Medicare.">
                <input id="k401" inputMode="decimal" value={k401Pct} onChange={(e) => setK401Pct(e.target.value)} className={inputClass} />
              </Field>
            </>
          )}
        </div>

        {!embedded && (
          <>
            <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[var(--muted)]">W-4 (2020 or later)</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Step 3 — Child / dependent credits, annual (USD)" htmlFor="step3" hint="e.g. $2,000 per qualifying child under 17, $500 per other dependent.">
            <input id="step3" inputMode="decimal" value={step3} onChange={(e) => setStep3(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Step 4(b) — Deductions, annual (USD)" htmlFor="step4b" hint="Deductions beyond the standard deduction, as on your W-4.">
            <input id="step4b" inputMode="decimal" value={step4b} onChange={(e) => setStep4b(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Extra withholding per paycheck (Step 4(c), USD)" htmlFor="extra">
            <input id="extra" inputMode="decimal" value={extra} onChange={(e) => setExtra(e.target.value)} className={inputClass} />
          </Field>
          <div className="flex items-end pb-1">
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={step2} onChange={(e) => setStep2(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
              <span>Step 2 — Two jobs, or spouse also works <span className="block text-xs font-normal text-[var(--muted)]">Uses the standard tables with the line-1g amount set to $0; the separate two-job tables are not implemented yet, so this is an approximation (flagged in the result).</span></span>
            </label>
          </div>
        </div>

        <h2 className="mt-8 text-sm font-bold uppercase tracking-widest text-[var(--muted)]">Qualified overtime (optional)</h2>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <Field label="Qualified overtime premium, annual (USD)" htmlFor="ot" hint="The FLSA “half” of time-and-a-half only — from W-2 Box 12, Code TT. This is a deduction claimed at filing, not in withholding.">
            <input id="ot" inputMode="decimal" value={otPremium} onChange={(e) => setOtPremium(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Modified AGI, annual (USD)" htmlFor="magi" hint="For the deduction phase-out (over $150,000 single / $300,000 joint). Defaults to your salary.">
            <input id="magi" inputMode="decimal" value={magi} onChange={(e) => setMagi(e.target.value)} className={inputClass} placeholder="Same as salary" />
          </Field>
          <div className="flex items-end pb-1 sm:col-span-2">
            <label className="flex items-start gap-3 text-sm font-semibold">
              <input type="checkbox" checked={otInW4} onChange={(e) => setOtInW4(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
              <span>I already put this overtime deduction on W-4 Step 4(b) <span className="block text-xs font-normal text-[var(--muted)]">Only check this if you filed a new W-4 with the expected deduction — otherwise the saving shows at filing, not in your paycheck.</span></span>
            </label>
          </div>
        </div>
          </>
        )}
      </section>

      {result ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Estimated take-home pay · per {FREQUENCY_LABELS[freq].toLowerCase()}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(result.netPerPeriod)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Gross per paycheck</p><p className="mt-1 font-bold">{formatUSD(result.grossPerPeriod)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Take-home, annual</p><p className="mt-1 font-bold">{formatUSD(result.netAnnual)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Marginal tax rate</p><p className="mt-1 font-bold">{formatPct(result.marginalRate)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Effective federal rate</p><p className="mt-1 font-bold">{formatPct(result.effectiveRate)}</p></div>
            </div>
            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Annual federal tax liability (est.): {formatUSD(result.annualFederalLiability)} · Withheld over the year (est.): {formatUSD(result.annualWithholding)}
              {result.ssCapPaycheck ? ` · Social Security cap reached in paycheck #${result.ssCapPaycheck} — later paychecks are larger.` : " · Social Security cap not reached this year."}
            </p>
          </section>

          <Breakdown lines={result.lines} netAnnual={result.netAnnual} netPerPeriod={result.netPerPeriod} periodLabel={FREQUENCY_LABELS[freq].toLowerCase()} />

          {result.otDeductionAnnual > 0 && (
            <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--mint)] p-5 text-sm leading-6">
              <p className="font-bold">Qualified overtime — claimed at filing, not in your paycheck</p>
              <p className="mt-1">Deductible overtime premium: <strong>{formatUSD(result.otDeductionAnnual)}</strong> a year. Estimated tax saving at filing: <strong>{formatUSD(result.otTaxSavingAnnual)}</strong> a year. Overtime pay is still subject to withholding, Social Security and Medicare. {otInW4 ? "You indicated this is already on your W-4 Step 4(b), so it is reflected in the withholding above." : "To get it in your paycheck instead, file a new W-4 with the expected deduction on Step 4(b) — then check the box above."}</p>
            </section>
          )}

          {embedded ? (
            <p className="mt-5 text-sm leading-6 text-[var(--muted)]">
              2026 rules · IRS Pub. 15-T · Dataset {result.datasetVersion} · Verified {result.verifiedAt}.{" "}
              <a href="/calculators/paycheck" className="font-semibold text-[var(--ink)] underline underline-offset-2">
                Open the full calculator
              </a>{" "}
              to add 401(k), year-to-date wages and W-4 details.
            </p>
          ) : (
            <>
              <h2 className="mt-10 text-lg font-bold">Same salary, every pay frequency</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Biweekly pay means 26 paychecks — in some years you get three paychecks in a month.</p>
              <FrequencyTable rows={freqRows} />

              <AssumptionsPanel
                datasetVersion={result.datasetVersion}
                verifiedAt={result.verifiedAt}
                taxYear={result.taxYear}
                sources={result.sources}
                assumptions={result.assumptions}
                exclusions={result.exclusions}
                warnings={result.warnings}
              />
            </>
          )}
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid salary above $0 to see your estimated take-home pay.</p>
      )}

      {!embedded && (
        <section className="mt-10 text-sm leading-7 text-[var(--muted)]">
          <h2 className="text-lg font-bold text-[var(--ink)]">How it works</h2>
          <p className="mt-2">Your gross pay is split by pay frequency. Federal withholding is figured with IRS Publication 15-T Worksheet 1A: your annual wages are adjusted for the W-4 items you entered, run through the 2026 Percentage Method tables, and divided back into paychecks. Social Security (6.2%) applies only to the first $184,500 of wages in 2026, so paychecks after the cap are larger; Medicare (1.45%) applies to all wages, plus 0.9% Additional Medicare on wages over $200,000. The annual liability next to the result uses the 2026 brackets and your standard deduction — withholding and liability are related but not the same number.</p>
        </section>
      )}
    </CalculatorShell>
  );
}
