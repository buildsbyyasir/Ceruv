"use client";

import { useMemo, useState } from "react";
import { formatUSD } from "@/lib/money";
import { overtimePay } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, inputClass } from "@/components/calculator/CalculatorShell";
import { FrequencyTable } from "@/components/calculator/Breakdown";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function HourlyPayCalculator() {
  const [rate, setRate] = useState("25");
  const [hours, setHours] = useState("45");
  const [weeks, setWeeks] = useState("52");
  const [tips, setTips] = useState("0");
  const [autoOt, setAutoOt] = useState(true);
  const [secondRate, setSecondRate] = useState("");
  const [secondHours, setSecondHours] = useState("");

  const out = useMemo(() => {
    const r = num(rate);
    const h = num(hours);
    const w = num(weeks);
    if (rate.trim() === "" || hours.trim() === "" || weeks.trim() === "" || r <= 0 || w <= 0) return null;
    const regularHours = autoOt ? Math.min(h, 40) : h;
    const otHours = autoOt ? Math.max(0, h - 40) : 0;
    const ot = overtimePay({ hourlyRate: r, regularHoursPerWeek: regularHours, overtimeHoursPerWeek: otHours });
    const second = secondRate.trim() !== "" ? num(secondRate) * num(secondHours) : 0;
    const tipsWeekly = num(tips);
    const weekly = ot.totalWeekly + second + tipsWeekly;
    const annual = weekly * w;
    return { regularHours, otHours, ot, second, tipsWeekly, weekly, annual, weeks: w };
  }, [rate, hours, weeks, tips, autoOt, secondRate, secondHours]);

  return (
    <CalculatorShell
      title="Hourly pay calculator"
      intro="See what your hours add up to across a week or a year — with overtime over 40 hours a week at time-and-a-half, an optional second rate, and tips."
      breadcrumb="Hourly pay"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/overtime", name: "Overtime calculator" },
        { href: "/calculators/salary-to-hourly", name: "Salary to hourly calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Hourly pay inputs">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Hourly rate (USD)" htmlFor="rate">
            <input id="rate" inputMode="decimal" value={rate} onChange={(e) => setRate(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Hours / week" htmlFor="hours">
            <input id="hours" inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Weeks / year" htmlFor="weeks">
            <input id="weeks" inputMode="decimal" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Tips / commissions per week (USD)" htmlFor="tips">
            <input id="tips" inputMode="decimal" value={tips} onChange={(e) => setTips(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Second hourly rate (USD, optional)" htmlFor="rate2" hint="A second job or a different rate — e.g. weekend shifts.">
            <input id="rate2" inputMode="decimal" value={secondRate} onChange={(e) => setSecondRate(e.target.value)} className={inputClass} placeholder="Leave blank if none" />
          </Field>
          <Field label="Hours / week at second rate" htmlFor="hours2">
            <input id="hours2" inputMode="decimal" value={secondHours} onChange={(e) => setSecondHours(e.target.value)} className={inputClass} />
          </Field>
        </div>
        <label className="mt-6 flex items-start gap-3 text-sm font-semibold">
          <input type="checkbox" checked={autoOt} onChange={(e) => setAutoOt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#c56f4d]" />
          <span>Apply overtime automatically over 40 hours / week (1.5×)
            <span className="block text-xs font-normal text-[var(--muted)]">FLSA rule for nonexempt employees. Uncheck if your employer pays straight time, or use the overtime calculator for double time and daily-overtime rules.</span>
          </span>
        </label>
      </section>

      {out ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">Gross pay · per week</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">{formatUSD(out.weekly)}</p>
            <div className="mt-5 grid grid-cols-2 gap-4 border-t border-[var(--line)] pt-5 text-sm md:grid-cols-4">
              <div><p className="text-xs text-[var(--muted)]">Regular ({out.regularHours}h)</p><p className="mt-1 font-bold">{formatUSD(out.ot.regularPay)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Overtime ({out.otHours}h at 1.5×)</p><p className="mt-1 font-bold">{formatUSD(out.ot.overtimePay)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Tips / second rate</p><p className="mt-1 font-bold">{formatUSD(out.tipsWeekly + out.second)}</p></div>
              <div><p className="text-xs text-[var(--muted)]">Annual gross</p><p className="mt-1 font-bold">{formatUSD(out.annual)}</p></div>
            </div>
            {out.otHours > 0 && (
              <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
                Qualified overtime premium (the “half” that counts for the 2025–2028 overtime deduction): {formatUSD(out.ot.qualifiedPremiumWeekly)} a week, {formatUSD(out.ot.qualifiedPremiumWeekly * out.weeks)} a year. It is a deduction claimed at filing — see the overtime calculator.
              </p>
            )}
          </section>
          <FrequencyTable rows={[
            { label: "Weekly", gross: out.weekly },
            { label: "Every 2 weeks", gross: out.weekly * 2 },
            { label: "Monthly (average)", gross: out.annual / 12 },
            { label: "Annual", gross: out.annual },
          ]} />
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">
            Gross pay before taxes and deductions, assuming the same schedule each week. For an estimated take-home paycheck, enter the annual figure above in the paycheck calculator.
          </p>
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter a valid hourly rate, hours per week and weeks per year.</p>
      )}
    </CalculatorShell>
  );
}
