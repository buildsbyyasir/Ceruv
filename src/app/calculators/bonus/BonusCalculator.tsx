"use client";

import { useMemo, useState } from "react";
import { formatUSD, type Frequency } from "@/lib/money";
import { bonusWithholding } from "@/lib/tax/us-2026";
import type { FilingStatus } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";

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

  const out = useMemo(() => {
    const b = num(bonus);
    const s = num(salary);
    if (bonus.trim() === "" || b <= 0 || salary.trim() === "" || s <= 0) return null;
    return bonusWithholding({
      bonus: b, annualSalary: s, status, frequency: freq,
      ytdWagesBefore: num(ytd), ytdSupplementalBefore: num(ytdSupp),
    });
  }, [bonus, salary, status, freq, ytd, ytdSupp]);

  return (
    <CalculatorShell
      title="Bonus calculator"
      intro="A bonus is taxed as ordinary income — but how much is withheld depends on the method your employer uses. Compare the 22% flat method with the aggregate method, and see what you actually owe."
      breadcrumb="Bonus tax"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Bonus inputs">
        <div className="grid gap-5 sm:grid-cols-2">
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
      </section>

      {out ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">What you actually owe on the bonus (annual liability)</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(out.annualLiabilityOnBonus)}</p>
            <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
              Withholding is only a prepayment. If more was withheld than you owe, the difference comes back when you file; if less, you owe the difference.
              Flat method withholds {formatUSD(out.flatFederal)} ({formatUSD(out.flatFederal - out.annualLiabilityOnBonus)} {out.flatFederal >= out.annualLiabilityOnBonus ? "more than you owe" : "less than you owe"}).
            </p>
          </section>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
              <h2 className="font-bold">Flat method — 22%</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">Your employer withholds a flat 22% federal tax (Pub. 15 §7). The choice of method is the employer&apos;s.</p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt>Federal withholding</dt><dd className="font-semibold tabular-nums">{formatUSD(out.flatFederal)}</dd></div>
                <div className="flex justify-between"><dt>Social Security (6.2%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.socialSecurity)}</dd></div>
                <div className="flex justify-between"><dt>Medicare (1.45%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.medicare)}</dd></div>
                {out.fica.additionalMedicare > 0 && <div className="flex justify-between"><dt>Additional Medicare (0.9%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.additionalMedicare)}</dd></div>}
                <div className="flex justify-between border-t border-[var(--line)] pt-2 font-bold"><dt>You keep</dt><dd className="tabular-nums">{formatUSD(out.netFlat)}</dd></div>
              </dl>
            </div>
            <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
              <h2 className="font-bold">Aggregate method</h2>
              <p className="mt-1 text-sm text-[var(--muted)]">The bonus is added to one regular paycheck and withholding is figured on the total (Pub. 15-T), minus what was already withheld on the regular pay.</p>
              <dl className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between"><dt>Federal withholding</dt><dd className="font-semibold tabular-nums">{formatUSD(out.aggregateFederal)}</dd></div>
                <div className="flex justify-between"><dt>Social Security (6.2%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.socialSecurity)}</dd></div>
                <div className="flex justify-between"><dt>Medicare (1.45%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.medicare)}</dd></div>
                {out.fica.additionalMedicare > 0 && <div className="flex justify-between"><dt>Additional Medicare (0.9%)</dt><dd className="font-semibold tabular-nums">{formatUSD(out.fica.additionalMedicare)}</dd></div>}
                <div className="flex justify-between border-t border-[var(--line)] pt-2 font-bold"><dt>You keep</dt><dd className="tabular-nums">{formatUSD(out.netAggregate)}</dd></div>
              </dl>
            </div>
          </div>
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">
            Sources: IRS Publication 15 (2026) §7 — supplemental wages: flat 22% (37% on supplemental wages over $1M in the calendar year); aggregate method per Pub. 15-T. FICA on the bonus follows your year-to-date wages. State tax is not included. There is no separate “bonus tax” — a bonus is ordinary income on your return.
          </p>
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid bonus and annual salary to see the result.</p>
      )}
    </CalculatorShell>
  );
}
