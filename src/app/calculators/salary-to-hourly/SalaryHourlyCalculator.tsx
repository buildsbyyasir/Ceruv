"use client";

import { useMemo, useState } from "react";
import { formatUSD } from "@/lib/money";
import { CalculatorShell, Field, inputClass, selectClass } from "@/components/calculator/CalculatorShell";
import { FrequencyTable } from "@/components/calculator/Breakdown";

const num = (raw: string, fallback = 0): number => {
  const n = Number(raw.replace(/[$,\s]/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : fallback;
};

export default function SalaryHourlyCalculator() {
  const [mode, setMode] = useState<"salary-to-hourly" | "hourly-to-salary">("salary-to-hourly");
  const [salary, setSalary] = useState("65000");
  const [hourly, setHourly] = useState("31.25");
  const [hours, setHours] = useState("40");
  const [weeks, setWeeks] = useState("52");

  const out = useMemo(() => {
    const h = num(hours);
    const w = num(weeks);
    if (h <= 0 || w <= 0) return null;
    const annualHours = h * w;
    if (mode === "salary-to-hourly") {
      const s = num(salary);
      if (salary.trim() === "" || s <= 0) return null;
      return { annual: s, hourly: s / annualHours, annualHours };
    }
    const r = num(hourly);
    if (hourly.trim() === "" || r <= 0) return null;
    return { annual: r * annualHours, hourly: r, annualHours };
  }, [mode, salary, hourly, hours, weeks]);

  return (
    <CalculatorShell
      title="Salary to hourly calculator"
      intro="Translate a yearly salary into an equivalent hourly rate — or an hourly rate into an annual salary — on the schedule you actually work."
      breadcrumb="Salary ↔ hourly"
      related={[
        { href: "/calculators/paycheck", name: "Paycheck calculator" },
        { href: "/calculators/hourly-pay", name: "Hourly pay calculator" },
        { href: "/calculators/pay-raise", name: "Pay raise calculator" },
      ]}
    >
      <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8" aria-label="Conversion inputs">
        <div className="grid gap-5 sm:grid-cols-3">
          <Field label="Direction" htmlFor="mode">
            <select id="mode" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)} className={selectClass}>
              <option value="salary-to-hourly">Salary → hourly</option>
              <option value="hourly-to-salary">Hourly → salary</option>
            </select>
          </Field>
          {mode === "salary-to-hourly" ? (
            <Field label="Annual salary (USD)" htmlFor="salary">
              <input id="salary" inputMode="decimal" value={salary} onChange={(e) => setSalary(e.target.value)} className={inputClass} />
            </Field>
          ) : (
            <Field label="Hourly rate (USD)" htmlFor="hourly">
              <input id="hourly" inputMode="decimal" value={hourly} onChange={(e) => setHourly(e.target.value)} className={inputClass} />
            </Field>
          )}
          <Field label="Hours / week" htmlFor="hours" hint="Standard full-time is 40 hours, 2,080 a year.">
            <input id="hours" inputMode="decimal" value={hours} onChange={(e) => setHours(e.target.value)} className={inputClass} />
          </Field>
          <Field label="Weeks / year" htmlFor="weeks" hint="52 weeks minus unpaid time off.">
            <input id="weeks" inputMode="decimal" value={weeks} onChange={(e) => setWeeks(e.target.value)} className={inputClass} />
          </Field>
        </div>
      </section>

      {out ? (
        <>
          <section className="mt-8 rounded-3xl border border-[var(--line)] bg-white p-6 shadow-[0_18px_45px_rgba(23,35,31,.06)] md:p-8" aria-live="polite">
            <p className="text-sm font-semibold text-[var(--muted)]">{mode === "salary-to-hourly" ? "Equivalent hourly gross rate" : "Equivalent annual gross salary"}</p>
            <p className="mt-2 text-5xl font-bold tracking-tight">
              {mode === "salary-to-hourly" ? `${formatUSD(out.hourly)} / hour` : formatUSD(out.annual)}
            </p>
            <p className="mt-3 text-sm text-[var(--muted)]">
              Based on {out.annualHours.toLocaleString("en-US")} scheduled hours a year ({num(hours)} hours/week × {num(weeks)} weeks).
              {mode === "salary-to-hourly" ? ` Annual salary ${formatUSD(out.annual)}.` : ` Hourly rate ${formatUSD(out.hourly)}.`}
            </p>
          </section>
          <FrequencyTable rows={[
            { label: "Hourly", gross: out.hourly },
            { label: "Weekly", gross: out.hourly * num(hours) },
            { label: "Every 2 weeks", gross: out.hourly * num(hours) * 2 },
            { label: "Monthly (average)", gross: out.annual / 12 },
            { label: "Annual", gross: out.annual },
          ]} />
          <p className="mt-5 text-xs leading-5 text-[var(--muted)]">
            Gross figures before taxes and deductions, on the schedule entered. Two jobs with the same annual salary can have very different hourly rates if the hours differ — compare on hours, not just salary. For take-home pay, enter the annual figure in the paycheck calculator.
          </p>
        </>
      ) : (
        <p role="alert" className="mt-6 text-sm text-red-700">Enter valid values and non-zero work hours and weeks.</p>
      )}
    </CalculatorShell>
  );
}
