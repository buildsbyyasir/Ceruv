import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Overtime Pay Rules: How to Calculate Extra Hours",
  description:
    "Time-and-a-half, double time, the FLSA 40-hour week, and the 2026 qualified-overtime deduction at filing — what overtime is actually worth.",
};

export default function OvertimePayRules() {
  return (
    <main className="mx-auto max-w-[760px] px-5 py-14 md:px-8 md:py-20">
      <p className="text-sm font-semibold text-[var(--muted)]">
        <Link href="/guides" className="underline underline-offset-2">← All guides</Link>
      </p>
      <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-[-.04em] md:text-5xl">
        Overtime Pay Rules: How to Calculate Extra Hours
      </h1>
      <p className="mt-5 text-base leading-8 text-[var(--muted)]">
        Extra hours are worth more than regular hours — but not as much as the headline rate suggests, because
        overtime pay is taxed like any other income. This guide covers the rules and the maths.
      </p>

      <h2 className="mt-10 text-2xl font-bold">The FLSA 40-hour week</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Under the Fair Labor Standards Act, non-exempt employees must be paid at least 1.5× their regular rate for
        hours over 40 in a workweek (US Department of Labor, Fact Sheet #23). The &ldquo;regular rate&rdquo; is not
        always the hourly rate on the offer letter: shift differentials, commissions and non-discretionary bonuses
        go into it; discretionary bonuses, gifts and pay for time not worked do not. Worked two different rates in
        one week? The FLSA requires a weighted average — see the{" "}
        <Link href="/calculators/weighted-average-overtime" className="font-semibold text-[var(--ink)] underline underline-offset-2">weighted average overtime calculator</Link>.
        Not every worker is covered: some salaried, executive, administrative and professional roles are exempt, and
        some industries have their own rules.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Time-and-a-half, double time, and California</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Time-and-a-half (1.5×) is the federal floor for overtime. Double time (2×) is not a federal requirement —
        it comes from an employment contract, a union agreement, or state law. California is the main exception in
        practice: state law requires 1.5× over 8 hours in a day (or 40 in a week) and 2× over 12 hours in a day,
        plus rules for the seventh consecutive day of work. Use the{" "}
        <Link href="/calculators/california-overtime" className="font-semibold text-[var(--ink)] underline underline-offset-2">California overtime calculator</Link>{" "}
        for California hours, and the{" "}
        <Link href="/calculators/overtime" className="font-semibold text-[var(--ink)] underline underline-offset-2">overtime calculator</Link>{" "}
        for the general case.
      </p>

      <h2 className="mt-10 text-2xl font-bold">Overtime is taxed — the 2026 deduction is at filing</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        Overtime pay is taxable income, subject to federal withholding, Social Security and Medicare just like
        regular pay. A separate 2026 deduction for qualified overtime — the FLSA &ldquo;half&rdquo; of time-and-a-half
        only, up to $12,500 a year ($25,000 married filing jointly) — is claimed when you file your return, not
        taken out of your paycheck, unless you put it on a new W-4. The deduction phases out over $150,000 of
        modified adjusted gross income ($300,000 joint). Overtime is never &ldquo;tax-free&rdquo; in your paycheck.
      </p>

      <h2 className="mt-10 text-2xl font-bold">A quick example</h2>
      <p className="mt-3 text-base leading-8 text-[var(--muted)]">
        At $25 an hour, 45 hours in a week: 40 hours at $25 ($1,000) plus 5 overtime hours at $37.50 ($187.50)
        gives $1,187.50 gross for the week — before tax. The take-home figure is lower; the{" "}
        <Link href="/calculators/overtime" className="font-semibold text-[var(--ink)] underline underline-offset-2">overtime calculator</Link>{" "}
        shows the net figure for your own rate and hours.
      </p>

      <section className="mt-12 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-6 text-sm leading-7 text-[var(--muted)]">
        <h2 className="text-base font-bold text-[var(--ink)]">Sources</h2>
        <ul className="mt-2 list-disc pl-5">
          <li>US Department of Labor, Wage and Hour Division — Fact Sheet #23 (Overtime Pay Requirements of the FLSA)</li>
          <li>29 CFR 778.115 — weighted-average (multi-rate) overtime</li>
          <li>IRS Publication 15-T (2026) and Rev. Proc. 2025-32 — withholding and the qualified-overtime deduction</li>
        </ul>
        <p className="mt-3">Estimates only — not tax or legal advice.</p>
      </section>
    </main>
  );
}
