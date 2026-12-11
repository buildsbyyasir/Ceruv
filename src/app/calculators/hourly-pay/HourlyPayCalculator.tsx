"use client";

import { useMemo, useState } from "react";
import { formatUSD } from "@/lib/money";
import { overtimePay } from "@/lib/tax/us-2026";
import { CalculatorShell, Field, GradientBanner, VisualBreakdownBar, SEGMENT_COLORS, cardClass, cardTitleClass, columnTitleClass, inputClass } from "@/components/calculator/CalculatorShell";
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
      <div className="mt-8 grid items-start gap-6 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <h2 className={columnTitleClass}>Pay &amp; Hours Input</h2>
          <section className={`mt-4 ${cardClass} p-6`} aria-label="Hourly pay inputs">
            <h3 className={cardTitleClass}>Enter Your Hours &amp; Rates</h3>
            <div className="mt-5 grid gap-5 sm:grid-cols-2">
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
              <input type="checkbox" checked={autoOt} onChange={(e) => setAutoOt(e.target.checked)} className="mt-1 h-4 w-4 accent-[#4f46e5]" />
              <span>Apply overtime automatically over 40 hours / week (1.5×)
                <span className="block text-xs font-normal text-[#4b5563]">FLSA rule for nonexempt employees. Uncheck if your employer pays straight time, or use the overtime calculator for double time and daily-overtime rules.</span>
              </span>
            </label>
          </section>
        </div>

        <div id="calculator-results">
          <h2 className={columnTitleClass}>Calculation Results &amp; Breakdown</h2>
          {out ? (
            <div className={`mt-4 ${cardClass} p-6`}>
              <GradientBanner
                label="Gross Pay"
                value={formatUSD(out.weekly)}
                secondary={{ label: "Annual gross", value: formatUSD(out.annual) }}
                stats={[
                  { label: `Regular (${out.regularHours}h)`, value: formatUSD(out.ot.regularPay) },
                  { label: `Overtime (${out.otHours}h at 1.5×)`, value: formatUSD(out.ot.overtimePay) },
                  { label: "Tips / second rate", value: formatUSD(out.tipsWeekly + out.second) },
                ]}
                footnote={
                  out.otHours > 0
                    ? `Qualified overtime premium (the “half” that counts for the 2025–2028 overtime deduction): ${formatUSD(out.ot.qualifiedPremiumWeekly)} a week, ${formatUSD(out.ot.qualifiedPremiumWeekly * out.weeks)} a year. It is a deduction claimed at filing — see the overtime calculator.`
                    : undefined
                }
              />
              <VisualBreakdownBar
                title="Visual Breakdown"
                rightLabel="Gross Pay / Week"
                rightValue={formatUSD(out.weekly)}
                segments={[
                  { label: "Regular Pay", value: out.ot.regularPay, color: SEGMENT_COLORS.indigo, display: formatUSD(out.ot.regularPay) },
                  { label: "Overtime", value: out.ot.overtimePay, color: SEGMENT_COLORS.violet, display: formatUSD(out.ot.overtimePay) },
                  { label: "Tips & second rate", value: out.tipsWeekly + out.second, color: SEGMENT_COLORS.sky, display: formatUSD(out.tipsWeekly + out.second) },
                ]}
              />
            </div>
          ) : (
            <p role="alert" className="mt-4 text-sm text-red-700">Enter a valid hourly rate, hours per week and weeks per year.</p>
          )}
        </div>
      </div>

      {out && (
        <>
          <FrequencyTable rows={[
            { label: "Weekly", gross: out.weekly },
            { label: "Every 2 weeks", gross: out.weekly * 2 },
            { label: "Monthly (average)", gross: out.annual / 12 },
            { label: "Annual", gross: out.annual },
          ]} />
          <p className="mt-5 text-xs leading-5 text-[#4b5563]">
            Gross pay before taxes and deductions, assuming the same schedule each week. For an estimated take-home paycheck, enter the annual figure above in the paycheck calculator.
          </p>
        </>
      )}
    </CalculatorShell>
  );
}
