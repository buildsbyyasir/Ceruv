"use client";

import { useMemo, useState } from "react";
import { formatUSD, type Frequency } from "@/lib/money";
import { bonusWithholding } from "@/lib/tax/us-2026";
import type { FilingStatus } from "@/lib/tax/us-2026";
import {
  CalculatorShell,
  Field,
  GradientBanner,
  cardClass,
  cardTitleClass,
  columnTitleClass,
  inputClass,
  primaryButtonClass,
  scrollToResults,
  secondaryButtonClass,
  selectClass,
} from "@/components/calculator/CalculatorShell";
import { ExportPanel } from "@/components/calculator/ExportPanel";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function BonusCalculator() {
  const [bonus, setBonus] = useState("5000");
  const [salary, setSalary] = useState("65000");
  const [status, setStatus] = useState<FilingStatus>("single");
  const [freq, setFreq] = useState<Frequency>("biweekly");
  const [ytd, setYtd] = useState("65000");
  const [ytdSupp, setYtdSupp] = useState("0");

  const resetForm = () => {
    setBonus("5000");
    setSalary("65000");
    setStatus("single");
    setFreq("biweekly");
    setYtd("65000");
    setYtdSupp("0");
  };

  const out = useMemo(() => {
    const b = num(bonus);
    const s = num(salary);
    if (bonus.trim() === "" || b <= 0 || salary.trim() === "" || s <= 0) return null;
    return bonusWithholding({
      bonus: b, annualSalary: s, status, frequency: freq,
      ytdWagesBefore: num(ytd), ytdSupplementalBefore: num(ytdSupp),
    });
  }, [bonus, salary, status, freq, ytd, ytdSupp]);

  const exportLines = out
    ? [
        { label: "Bonus amount", value: formatUSD(num(bonus)) },
        { label: "Annual salary", value: formatUSD(num(salary)) },
        { label: "Annual liability on the bonus", value: formatUSD(out.annualLiabilityOnBonus) },
        { label: "Flat method — federal withholding (22%)", value: formatUSD(out.flatFederal) },
        { label: "Aggregate method — federal withholding", value: formatUSD(out.aggregateFederal) },
        { label: "Social Security (6.2%)", value: formatUSD(out.fica.socialSecurity) },
        { label: "Medicare (1.45%)", value: formatUSD(out.fica.medicare) },
        ...(out.fica.additionalMedicare > 0
          ? [{ label: "Additional Medicare (0.9%)", value: formatUSD(out.fica.additionalMedicare) }]
          : []),
        { label: "You keep (flat method)", value: formatUSD(out.netFlat) },
        { label: "You keep (aggregate method)", value: formatUSD(out.netAggregate) },
      ]
    : [];

  return (
    <CalculatorShell
      title="Bonus calculator"
      heading="Bonus Calculator"
      intro="A bonus is taxed as ordinary income — but how much is withheld depends on the method your employer uses. Compare the 22% flat method with the aggregate method, and see what you actually owe."
      breadcrumb="Bonus tax"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
      ]}
    >
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Your Bonus</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Bonus inputs">
            <h3 className={cardTitleClass}>Enter Your Bonus &amp; Pay</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <Field label="Bonus amount (USD)" htmlFor="bonus">
                <input id="bonus" inputMode="decimal" value={bonus} onChange={(e) => setBonus(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Annual salary (USD)" htmlFor="salary">
                <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Filing status" htmlFor="status">
                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FilingStatus)} className={selectClass}>
                  <option value="single">Single</option>
                  <option value="married-joint">Married filing jointly</option>
                  <option value="head-of-household">Head of household</option>
                  <option value="married-separate">Married filing separately</option>
                </select>
              </Field>
              <Field label="Pay frequency" htmlFor="freq">
                <select id="freq" value={freq} onChange={(e) => setFreq(e.target.value as Frequency)} className={selectClass}>
                  <option value="weekly">Weekly</option>
                  <option value="biweekly">Every 2 weeks</option>
                  <option value="semimonthly">Twice a month</option>
                  <option value="monthly">Monthly</option>
                </select>
              </Field>
              <Field label="Wages paid so far this year, same employer (USD)" htmlFor="ytd" hint="For Social Security cap and Additional Medicare on the bonus.">
                <input id="ytd" inputMode="decimal" value={ytd} onChange={(e) => setYtd(e.target.value)} className={inputClass} />
              </Field>
              <Field label="Supplemental wages already paid this year (USD)" htmlFor="ytdsupp" hint="Other bonuses/commissions this year. Over $1M, the excess is withheld at 37%.">
                <input id="ytdsupp" inputMode="decimal" value={ytdSupp} onChange={(e) => setYtdSupp(e.target.value)} className={inputClass} />
              </Field>
            </div>
            <div className="mt-6 flex flex-wrap gap-3">
              <button type="button" className={primaryButtonClass} onClick={scrollToResults}>
                Calculate Bonus Tax
              </button>
              <button type="button" className={secondaryButtonClass} onClick={resetForm}>
                Reset Form
              </button>
            </div>
          </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {out ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className={cardTitleClass}>What You Owe on the Bonus</h3>
                <span className="rounded-full bg-[#f4f6fa] px-3 py-1 text-xs font-semibold text-[#4b5563]">Annual Liability</span>
              </div>
              <div className="mt-4">
                <GradientBanner
                  label="What you actually owe on the bonus (annual liability)"
                  value={formatUSD(out.annualLiabilityOnBonus)}
                  footnote={`Withholding is only a prepayment. If more was withheld than you owe, the difference comes back when you file; if less, you owe the difference. Flat method withholds ${formatUSD(out.flatFederal)} (${formatUSD(out.flatFederal - out.annualLiabilityOnBonus)} ${out.flatFederal >= out.annualLiabilityOnBonus ? "more than you owe" : "less than you owe"}).`}
                />
              </div>
              <dl className="mt-5 divide-y divide-[#e6eaf0] text-sm">
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Bonus amount</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(num(bonus))}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Flat method — federal withholding (22%)</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.flatFederal)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">Aggregate method — federal withholding</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.aggregateFederal)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="font-semibold text-[#0f1524]">You keep (flat method)</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.netFlat)}</dd>
                </div>
                <div className="flex items-baseline justify-between gap-4 border-t-2 border-[#0f1524] py-3">
                  <dt className="font-bold text-[#0f1524]">You keep (aggregate method)</dt>
                  <dd className="font-bold tabular-nums text-[#0f1524]">{formatUSD(out.netAggregate)}</dd>
                </div>
              </dl>
              <div className="mt-6 border-t border-[#e6eaf0] pt-5">
                <ExportPanel
                  bare
                  hideLines
                  title="Bonus Calculator"
                  filename="ceruv-bonus"
                  lines={exportLines}
                  url="https://ceruv.com/calculators/bonus"
                />
              </div>
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid bonus and annual salary to see the result.</p>
          )}
        </div>
      </div>

      {out && (
        <>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className={`${cardClass} p-6`}>
              <h2 className="font-bold text-[#0f1524]">Flat method — 22%</h2>
              <p className="mt-1 text-sm text-[#4b5563]">Your employer withholds a flat 22% federal tax (Pub. 15 §7). The choice of method is the employer&apos;s.</p>
              <dl className="mt-4 space-y-2 text-sm text-[#0f1524]">
                <div className="flex justify-between"><dt>Federal withholding</dt><dd className="font-semibold tabular-nums">{formatUSD(out.flatFederal)}</dd></div>
                <div className="flex justify-between"><dt>Social Security (6.2%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.socialSecurity)}</dd></div>
                <div className="flex justify-between"><dt>Medicare (1.45%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.medicare)}</dd></div>
                {out.fica.additionalMedicare > 0 && <div className="flex justify-between"><dt>Additional Medicare (0.9%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.additionalMedicare)}</dd></div>}
                <div className="flex justify-between border-t border-[#e6eaf0] pt-2 font-bold"><dt>You keep</dt><dd className="tabular-nums">{formatUSD(out.netFlat)}</dd></div>
              </dl>
            </div>
            <div className={`${cardClass} p-6`}>
              <h2 className="font-bold text-[#0f1524]">Aggregate method</h2>
              <p className="mt-1 text-sm text-[#4b5563]">The bonus is added to one regular paycheck and withholding is figured on the total (Pub. 15-T), minus what was already withheld on the regular pay.</p>
              <dl className="mt-4 space-y-2 text-sm text-[#0f1524]">
                <div className="flex justify-between"><dt>Federal withholding</dt><dd className="font-semibold tabular-nums">{formatUSD(out.aggregateFederal)}</dd></div>
                <div className="flex justify-between"><dt>Social Security (6.2%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.socialSecurity)}</dd></div>
                <div className="flex justify-between"><dt>Medicare (1.45%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.medicare)}</dd></div>
                {out.fica.additionalMedicare > 0 && <div className="flex justify-between"><dt>Additional Medicare (0.9%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.additionalMedicare)}</dd></div>}
                <div className="flex justify-between border-t border-[#e6eaf0] pt-2 font-bold"><dt>You keep</dt><dd className="tabular-nums">{formatUSD(out.netAggregate)}</dd></div>
              </dl>
            </div>
          </div>
          <p className="mt-5 text-xs leading-5 text-[#4b5563]">
            Sources: IRS Publication 15 (2026) §7 — supplemental wages: flat 22% (37% on supplemental wages over $1M in the calendar year); aggregate method per Pub. 15-T. FICA on the bonus follows your year-to-date wages. State tax is not included. There is no separate “bonus tax” — a bonus is ordinary income on your return.
          </p>
        </>
      )}

      <section className="mt-10" aria-label="Frequently asked questions">
        <h2 className="text-2xl font-bold text-[#0f1524]">Frequently asked questions</h2>
        <div className="mt-4 space-y-5 text-sm leading-7 text-[#4b5563]">
          <div><h3 className="font-bold text-[#0f1524]">Is a bonus taxed at a higher rate than my salary?</h3><p>No — there is no separate “bonus tax”. A bonus is ordinary income on your return, taxed at your normal marginal rates. What differs is only the withholding: your employer may withhold a flat 22% (or use the aggregate method), which can be more or less than the tax you actually owe. The difference settles when you file.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">What is the flat 22% method?</h3><p>Under IRS Publication 15 §7, an employer may withhold a flat 22% federal income tax on supplemental wages (bonuses, commissions, overtime paid separately). The choice of withholding method is the employer&apos;s, not yours — you cannot choose it, and it does not change the tax you ultimately owe.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">When is a bonus withheld at 37%?</h3><p>When your supplemental wages for the calendar year exceed $1,000,000, the excess is withheld at 37% (the top marginal rate). The 22% flat rate applies up to that $1M threshold.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Does Social Security tax apply to my bonus?</h3><p>Yes. Social Security (6.2%) applies to the bonus until your year-to-date wages reach the 2026 wage base of $184,500, and Medicare (1.45%) applies to all of it, plus the 0.9% Additional Medicare Tax on wages over $200,000. That is why the calculator asks for your year-to-date wages.</p></div>
          <div><h3 className="font-bold text-[#0f1524]">Is state tax included?</h3><p>No — this calculator shows federal withholding and FICA only. State tax on a bonus follows your state&apos;s rules; some states withhold a flat rate on supplemental wages and others use their normal tables. Check your state&apos;s withholding schedule or the <a className="text-[#4f46e5] underline" href="/calculators/paycheck">paycheck calculator</a> for state-specific pages.</p></div>
        </div>
      </section>
    </CalculatorShell>
  );
}
